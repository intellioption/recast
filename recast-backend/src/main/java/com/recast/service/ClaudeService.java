package com.recast.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.recast.model.JobAssessment;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class ClaudeService {

    private final WebClient webClient;
    private final String model;
    private final ObjectMapper objectMapper;

    public ClaudeService(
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

    public JobAssessment analyze(String resumeText, String marketData) {
        String prompt = buildPrompt(resumeText, marketData);

        Map<String, Object> requestBody = Map.of(
            "model", model,
            "max_tokens", 2048,
            "messages", List.of(Map.of("role", "user", "content", prompt))
        );

        String response = webClient.post()
            .uri("/messages")
            .bodyValue(requestBody)
            .retrieve()
            .bodyToMono(String.class)
            .block();

        return parseResponse(response);
    }

    private String buildPrompt(String resumeText, String marketData) {
        return """
            You are a senior career advisor. Analyze the resume below and provide an honest, \
            specific career assessment — not generic advice. Be direct about risks.

            RESUME:
            %s

            CURRENT US JOB MARKET DATA:
            %s

            Respond ONLY with a valid JSON object matching this exact structure:
            {
              "currentTitle": "most recent job title",
              "location": "city/state if found, else null",
              "education": "highest degree and institution, else null",
              "companies": ["list of company names worked at"],
              "strengthSkills": ["5-8 genuine standout skills or areas"],
              "idealNextRoles": ["3-5 specific job titles this person should target next"],
              "atRiskAspects": ["2-4 specific roles or skills at risk from AI or market shift"],
              "marketTrend": "2-3 sentence honest assessment of where their market is heading",
              "recommendedActions": ["4-6 specific, actionable steps — not generic"],
              "summary": "One compelling sentence about their career story and where they're headed"
            }

            Be honest. If a role has high AI displacement risk, say so. \
            Base recommendations on their actual experience, not what sounds nice.
            """.formatted(resumeText, marketData);
    }

    private JobAssessment parseResponse(String rawResponse) {
        try {
            JsonNode root = objectMapper.readTree(rawResponse);
            String content = root.path("content").get(0).path("text").asText();

            // Strip markdown code fences if present
            content = content.replaceAll("```json\\s*", "").replaceAll("```\\s*", "").trim();

            JsonNode json = objectMapper.readTree(content);

            return JobAssessment.builder()
                .currentTitle(json.path("currentTitle").asText(null))
                .location(json.path("location").asText(null))
                .education(json.path("education").asText(null))
                .companies(readStringList(json, "companies"))
                .strengthSkills(readStringList(json, "strengthSkills"))
                .idealNextRoles(readStringList(json, "idealNextRoles"))
                .atRiskAspects(readStringList(json, "atRiskAspects"))
                .marketTrend(json.path("marketTrend").asText(null))
                .recommendedActions(readStringList(json, "recommendedActions"))
                .summary(json.path("summary").asText(null))
                .build();

        } catch (Exception e) {
            log.error("Failed to parse Claude response: {}", rawResponse, e);
            throw new RuntimeException("Failed to parse AI assessment response", e);
        }
    }

    private List<String> readStringList(JsonNode node, String field) {
        JsonNode arr = node.path(field);
        if (!arr.isArray()) return List.of();
        List<String> result = new java.util.ArrayList<>();
        arr.forEach(el -> result.add(el.asText()));
        return result;
    }
}
