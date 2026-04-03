package com.recast.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

@Service
@Slf4j
public class JobMarketService {

    private final WebClient blsClient;
    private final WebClient adzunaClient;
    private final String blsApiKey;
    private final String adzunaAppId;
    private final String adzunaApiKey;

    // BLS series for key occupations (software devs, managers, admin, etc.)
    private static final String[] BLS_SERIES = {
        "OEUN000000015-2031",  // Software developers
        "OEUN000000011-3021",  // Computer support specialists
        "OEUN000000013-1111",  // Management analysts
        "OEUN000000043-4051",  // Customer service reps
        "OEUN000000011-1021",  // General & operations managers
    };

    public JobMarketService(
        @Value("${app.bls.api-key}") String blsApiKey,
        @Value("${app.bls.base-url}") String blsBaseUrl,
        @Value("${app.adzuna.app-id}") String adzunaAppId,
        @Value("${app.adzuna.api-key}") String adzunaApiKey,
        @Value("${app.adzuna.base-url}") String adzunaBaseUrl
    ) {
        this.blsApiKey = blsApiKey;
        this.adzunaAppId = adzunaAppId;
        this.adzunaApiKey = adzunaApiKey;
        this.blsClient = WebClient.builder().baseUrl(blsBaseUrl).build();
        this.adzunaClient = WebClient.builder().baseUrl(adzunaBaseUrl).build();
    }

    public String fetchMarketSnapshot() {
        StringBuilder sb = new StringBuilder();

        try {
            sb.append(fetchBlsOutlook());
        } catch (Exception e) {
            log.warn("BLS fetch failed, using cached context: {}", e.getMessage());
            sb.append(getStaticMarketContext());
        }

        try {
            sb.append("\n\nRECENT JOB DEMAND (Adzuna):\n");
            sb.append(fetchAdzunaTrends());
        } catch (Exception e) {
            log.warn("Adzuna fetch failed: {}", e.getMessage());
        }

        return sb.toString();
    }

    private String fetchBlsOutlook() {
        Map<String, Object> body = Map.of(
            "seriesid", BLS_SERIES,
            "startyear", "2023",
            "endyear", "2024",
            "registrationkey", blsApiKey
        );

        String response = blsClient.post()
            .uri("/timeseries/data/")
            .bodyValue(body)
            .retrieve()
            .bodyToMono(String.class)
            .block();

        return "BLS EMPLOYMENT DATA:\n" + response;
    }

    private String fetchAdzunaTrends() {
        String response = adzunaClient.get()
            .uri(uriBuilder -> uriBuilder
                .path("/jobs/us/histogram")
                .queryParam("app_id", adzunaAppId)
                .queryParam("app_key", adzunaApiKey)
                .queryParam("content-type", "application/json")
                .build())
            .retrieve()
            .bodyToMono(String.class)
            .block();

        return response != null ? response : "No data available";
    }

    // Fallback static context when APIs are unavailable (e.g. dev/test)
    private String getStaticMarketContext() {
        return """
            BLS EMPLOYMENT PROJECTIONS 2022-2032 (static fallback):
            - Software developers/QA: +25% growth projected
            - Data scientists: +35% growth projected
            - Customer service reps: -5% decline (AI automation)
            - Administrative assistants: -12% decline (automation)
            - Management analysts: +10% growth
            - Cybersecurity analysts: +32% growth
            - AI/ML engineers: +40% growth projected
            - Graphic designers: -3% (generative AI impact)
            - Paralegals: +4% modest growth
            - Financial analysts: +8% growth

            HIGH AI DISPLACEMENT RISK (2024-2028):
            - Data entry clerks, telemarketers, basic customer support,
              routine accounting, simple legal document review,
              basic content writing, repetitive QA testing
            """;
    }
}
