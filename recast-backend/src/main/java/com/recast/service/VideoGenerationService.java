package com.recast.service;

import com.recast.dto.VideoScriptDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.Duration;
import java.util.*;

@Service
@Slf4j
public class VideoGenerationService {

    private final WebClient remotionClient;
    private final StorageService storageService;
    private final String elevenLabsKey;

    public VideoGenerationService(
        @Value("${app.remotion.base-url:http://localhost:3001}") String remotionBaseUrl,
        @Value("${app.elevenlabs.api-key:}") String elevenLabsKey,
        StorageService storageService
    ) {
        this.storageService = storageService;
        this.elevenLabsKey = elevenLabsKey;
        this.remotionClient = WebClient.builder()
            .baseUrl(remotionBaseUrl)
            .codecs(c -> c.defaultCodecs().maxInMemorySize(500 * 1024 * 1024)) // 500MB
            .build();
    }

    /**
     * Renders a personalized career video via the Remotion service.
     *
     * @param script  the Claude-generated creative video script
     * @param isPaid  whether to render the full 30s or free 10s version
     */
    public String generate(VideoScriptDto script, String avatarVideoUrl, boolean isPaid) {
        Map<String, Object> payload = buildPayload(script, avatarVideoUrl, isPaid);

        log.info("Calling Remotion render service (paid={}, hasAvatar={})", isPaid, avatarVideoUrl != null);

        byte[] videoBytes = remotionClient.post()
            .uri("/render")
            .contentType(MediaType.APPLICATION_JSON)
            .bodyValue(payload)
            .retrieve()
            .onStatus(status -> !status.is2xxSuccessful(), resp ->
                resp.bodyToMono(String.class).map(body -> {
                    log.error("Remotion service error: {}", body);
                    return new RuntimeException("Remotion render failed: " + body);
                })
            )
            .bodyToMono(byte[].class)
            .timeout(Duration.ofMinutes(10))
            .block();

        if (videoBytes == null || videoBytes.length == 0) {
            throw new RuntimeException("Remotion returned empty video");
        }

        String renderId = UUID.randomUUID().toString().replace("-", "");
        String key = "videos/" + renderId + ".mp4";
        storageService.uploadBytes(videoBytes, key, "video/mp4");
        log.info("Stored {}MB Remotion video at key: {}", videoBytes.length / (1024 * 1024), key);

        return storageService.getPublicUrl(key);
    }

    private Map<String, Object> buildPayload(VideoScriptDto script, String avatarVideoUrl, boolean isPaid) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("script", script);
        payload.put("isPaid", isPaid);
        if (avatarVideoUrl != null) payload.put("avatarVideoUrl", avatarVideoUrl);
        if (elevenLabsKey != null && !elevenLabsKey.isBlank()) payload.put("elevenLabsKey", elevenLabsKey);
        return payload;
    }
}
