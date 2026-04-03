package com.recast.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.recast.dto.VideoScriptDto;
import com.recast.model.JobAssessment;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.http.MediaType;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class ScriptGenerationService {

    private final WebClient webClient;
    private final String model;
    private final ObjectMapper objectMapper;

    public ScriptGenerationService(
        @Value("${app.claude.api-key}") String apiKey,
        @Value("${app.claude.base-url}") String baseUrl,
        @Value("${app.claude.model}") String model
    ) {
        this.model = model;
        this.objectMapper = new ObjectMapper();
        this.webClient = WebClient.builder()
            .baseUrl(baseUrl)
            .defaultHeader("x-api-key", apiKey)
            .defaultHeader("anthropic-version", "2023-06-01")
            .defaultHeader("content-type", MediaType.APPLICATION_JSON_VALUE)
            .build();
    }

    public VideoScriptDto generateScript(JobAssessment assessment, String userName) {
        String prompt = buildPrompt(assessment, userName);
        log.info("Generating creative video script for: {}", userName);

        Map<String, Object> requestBody = Map.of(
            "model", model,
            "max_tokens", 3000,
            "messages", List.of(Map.of("role", "user", "content", prompt))
        );

        String response = webClient.post()
            .uri("/messages")
            .bodyValue(requestBody)
            .retrieve()
            .bodyToMono(String.class)
            .block();

        return parseScript(response, userName);
    }

    private String buildPrompt(JobAssessment a, String userName) {
        String companiesList = a.getCompanies() != null ? String.join(", ", a.getCompanies()) : "various companies";
        String strengthsList = a.getStrengthSkills() != null ? String.join(", ", a.getStrengthSkills()) : "";
        String nextRoles = a.getIdealNextRoles() != null ? String.join(", ", a.getIdealNextRoles()) : "";
        String atRisk = a.getAtRiskAspects() != null ? String.join("; ", a.getAtRiskAspects()) : "";
        String actions = a.getRecommendedActions() != null ? String.join("; ", a.getRecommendedActions()) : "";

        return """
            You are a creative video scriptwriter specializing in engaging career journey videos.
            Analyze the career data below and create a dynamic 30-second video script.

            Output ONLY a valid JSON object with these fields:
            {
              "title": "catchy, punchy video title",
              "scenes": [
                {
                  "sceneNumber": 1,
                  "duration": 5,
                  "voiceoverText": "warm, funny, conversational narration",
                  "onScreenText": "[HIGHLIGHT]BIG TEXT[/HIGHLIGHT]\\n[POP]Secondary line[/POP]\\n[FADE]Subtle detail[/FADE]",
                  "visualCues": "describe how this scene should look and animate",
                  "soundEffectCues": "whoosh | pop | dramatic-reveal | subtle | none"
                }
              ]
            }

            RULES:
            - Exactly 6 scenes. Scene durations must sum to EXACTLY 30 seconds.
            - Scene structure: 1=Intro(5s) 2=Career Journey(6s) 3=Superpowers(5s) 4=Honest Truth(4s) 5=Next Chapter(7s) 6=Outro(3s)
            - onScreenText uses ONLY these markers: [HIGHLIGHT]...[/HIGHLIGHT], [POP]...[/POP], [FADE]...[/FADE]
            - Separate text lines with \\n inside the JSON string
            - Keep onScreenText SHORT — 2-4 lines max per scene, punchy words
            - voiceoverText should feel like a confident friend telling their story — conversational, warm, a little funny
            - Find the interesting narrative arc: surprising pivots, impressive jumps, ironic contrasts
            - Build TENSION before the Next Chapter reveal (scene 5) — it's the money moment
            - Add at least one unexpected/funny observation — self-deprecating humor works great
            - soundEffectCues: use "dramatic-reveal" for scene 5, "whoosh" for transitions, "pop" for stat reveals, "none" for calm moments

            CAREER DATA:
            - Name: %s
            - Current Title: %s
            - Location: %s
            - Companies: %s
            - Top Strengths: %s
            - Ideal Next Roles: %s
            - At Risk Aspects: %s
            - Market Trend: %s
            - Summary: %s
            - Recommended Actions: %s

            Respond ONLY with the JSON. No markdown, no explanation.
            """.formatted(
                userName,
                a.getCurrentTitle() != null ? a.getCurrentTitle() : "Professional",
                a.getLocation() != null ? a.getLocation() : "USA",
                companiesList,
                strengthsList,
                nextRoles,
                atRisk,
                a.getMarketTrend() != null ? a.getMarketTrend() : "",
                a.getSummary() != null ? a.getSummary() : "",
                actions
            );
    }

    private VideoScriptDto parseScript(String rawResponse, String userName) {
        try {
            JsonNode root = objectMapper.readTree(rawResponse);
            String content = root.path("content").get(0).path("text").asText();
            content = content.replaceAll("```json\\s*", "").replaceAll("```\\s*", "").trim();

            JsonNode json = objectMapper.readTree(content);
            String title = json.path("title").asText(userName + "'s ReCast");

            List<VideoScriptDto.SceneDto> scenes = new ArrayList<>();
            for (JsonNode sceneNode : json.path("scenes")) {
                scenes.add(new VideoScriptDto.SceneDto(
                    sceneNode.path("sceneNumber").asInt(),
                    sceneNode.path("duration").asInt(5),
                    sceneNode.path("voiceoverText").asText(""),
                    sceneNode.path("onScreenText").asText(""),
                    sceneNode.path("visualCues").asText("default"),
                    sceneNode.path("soundEffectCues").asText("none")
                ));
            }

            log.info("Generated script '{}' with {} scenes", title, scenes.size());
            return new VideoScriptDto(title, scenes);

        } catch (Exception e) {
            log.error("Failed to parse script response, using fallback", e);
            return buildFallbackScript(userName);
        }
    }

    /** Safety net: if Claude returns garbage, use a plain script */
    private VideoScriptDto buildFallbackScript(String userName) {
        String first = userName.split(" ")[0];
        return new VideoScriptDto(
            userName + "'s ReCast",
            List.of(
                new VideoScriptDto.SceneDto(1, 5, "Meet " + first + ".", "[HIGHLIGHT]" + userName.toUpperCase() + "[/HIGHLIGHT]\n[FADE]A career story[/FADE]", "name springs in", "whoosh"),
                new VideoScriptDto.SceneDto(2, 6, "Here's where the journey started.", "[POP]THE JOURNEY[/POP]", "timeline slides in", "subtle"),
                new VideoScriptDto.SceneDto(3, 5, "And these are the superpowers.", "[POP]SUPERPOWERS[/POP]", "cards pop in", "pop"),
                new VideoScriptDto.SceneDto(4, 4, "But here's the honest truth about the market.", "[HIGHLIGHT]HONEST TRUTH[/HIGHLIGHT]", "bars animate", "subtle"),
                new VideoScriptDto.SceneDto(5, 7, "So what's next? Something big.", "[HIGHLIGHT]WHAT'S NEXT[/HIGHLIGHT]", "dramatic reveal", "dramatic-reveal"),
                new VideoScriptDto.SceneDto(6, 3, "This is ReCast.", "[POP]ReCast[/POP]", "logo pulses", "none")
            )
        );
    }
}
