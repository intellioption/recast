package com.recast.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import java.util.Map;
import java.util.Optional;

/**
 * Generates a personalized talking-head avatar video using the D-ID API.
 * Takes a user photo URL + script text → returns a video URL.
 */
@Service
@Slf4j
public class DIdService {

    private final WebClient client;
    private final ObjectMapper objectMapper;
    private final boolean enabled;

    public DIdService(
        @Value("${app.did.api-key:}") String rawApiKey
    ) {
        this.objectMapper = new ObjectMapper();
        this.enabled = rawApiKey != null && !rawApiKey.isBlank();

        if (this.enabled) {
            // D-ID key format: "{base64(email)}:{secret}"
            // We need: Authorization: Basic base64("{email}:{secret}")
            String authHeader = buildAuthHeader(rawApiKey);
            this.client = WebClient.builder()
                .baseUrl("https://api.d-id.com")
                .defaultHeader("Authorization", authHeader)
                .defaultHeader("Content-Type", MediaType.APPLICATION_JSON_VALUE)
                .codecs(c -> c.defaultCodecs().maxInMemorySize(10 * 1024 * 1024))
                .build();
            log.info("D-ID service initialized");
        } else {
            this.client = null;
            log.warn("D-ID API key not configured — avatar videos disabled");
        }
    }

    /**
     * Generates a ~5-8 second talking avatar video.
     *
     * @param photoUrl    publicly accessible URL of the user's photo
     * @param scriptText  the intro voiceover text for the avatar to speak
     * @return URL of the rendered avatar video, or empty if generation failed
     */
    public Optional<String> generateAvatarVideo(String photoUrl, String scriptText) {
        if (!enabled) {
            log.info("D-ID disabled — skipping avatar generation");
            return Optional.empty();
        }
        if (photoUrl == null || photoUrl.startsWith("local://") || photoUrl.startsWith("http://localhost")) {
            log.info("Photo URL is local — D-ID requires a public URL. Skipping avatar.");
            return Optional.empty();
        }

        try {
            // Step 1: Submit the talking video job
            String talkId = submitTalk(photoUrl, scriptText);
            log.info("D-ID talk submitted: {}", talkId);

            // Step 2: Poll for completion
            String videoUrl = pollForCompletion(talkId);
            log.info("D-ID avatar video ready: {}", videoUrl);
            return Optional.of(videoUrl);

        } catch (Exception e) {
            log.error("D-ID avatar generation failed — video will render without avatar", e);
            return Optional.empty();
        }
    }

    private String submitTalk(String photoUrl, String scriptText) throws Exception {
        Map<String, Object> script = Map.of(
            "type", "text",
            "input", scriptText,
            "provider", Map.of(
                "type", "microsoft",
                "voice_id", "en-US-AriaNeural"   // warm, natural female voice
            )
        );

        Map<String, Object> config = Map.of(
            "fluent", true,
            "pad_audio", 0.0,
            "stitch", true
        );

        Map<String, Object> body = Map.of(
            "source_url", photoUrl,
            "script", script,
            "config", config
        );

        String response = client.post()
            .uri("/talks")
            .bodyValue(body)
            .retrieve()
            .onStatus(status -> !status.is2xxSuccessful(), resp ->
                resp.bodyToMono(String.class).map(err -> {
                    log.error("D-ID submit error: {}", err);
                    return new RuntimeException("D-ID talk submission failed: " + err);
                })
            )
            .bodyToMono(String.class)
            .block(Duration.ofSeconds(30));

        JsonNode json = objectMapper.readTree(response);
        String id = json.path("id").asText();
        if (id == null || id.isBlank()) {
            throw new RuntimeException("D-ID response missing talk id: " + response);
        }
        return id;
    }

    private String pollForCompletion(String talkId) throws InterruptedException {
        for (int attempt = 0; attempt < 30; attempt++) {
            Thread.sleep(5_000);

            String response = client.get()
                .uri("/talks/" + talkId)
                .retrieve()
                .bodyToMono(String.class)
                .block(Duration.ofSeconds(15));

            try {
                JsonNode json = objectMapper.readTree(response);
                String status = json.path("status").asText();
                log.debug("D-ID talk {} status: {}", talkId, status);

                switch (status) {
                    case "done" -> {
                        String url = json.path("result_url").asText();
                        if (url == null || url.isBlank()) {
                            throw new RuntimeException("D-ID done but result_url missing");
                        }
                        return url;
                    }
                    case "error", "rejected" -> throw new RuntimeException(
                        "D-ID talk failed with status: " + status + " — " + json.path("error").asText()
                    );
                }
            } catch (RuntimeException e) {
                throw e;
            } catch (Exception e) {
                log.warn("Poll attempt {} parse error: {}", attempt, e.getMessage());
            }
        }
        throw new RuntimeException("D-ID avatar generation timed out for talk: " + talkId);
    }

    /**
     * D-ID key format: "{base64(email)}:{secret}"
     * HTTP Basic auth needs: "Basic " + base64("{email}:{secret}")
     */
    private String buildAuthHeader(String rawKey) {
        try {
            int colonIdx = rawKey.indexOf(':');
            if (colonIdx > 0) {
                String b64Email = rawKey.substring(0, colonIdx);
                String secret = rawKey.substring(colonIdx + 1);
                // Try to decode the email part
                String email = new String(Base64.getDecoder().decode(b64Email), StandardCharsets.UTF_8);
                String credentials = email + ":" + secret;
                String encoded = Base64.getEncoder().encodeToString(credentials.getBytes(StandardCharsets.UTF_8));
                log.debug("D-ID auth built for: {}", email);
                return "Basic " + encoded;
            }
        } catch (Exception e) {
            log.warn("Could not decode D-ID key, using as-is: {}", e.getMessage());
        }
        // Fallback: use key directly
        return "Basic " + rawKey;
    }
}
