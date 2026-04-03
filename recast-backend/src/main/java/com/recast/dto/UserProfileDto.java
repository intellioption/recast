package com.recast.dto;

import com.recast.model.JobAssessment;

import java.time.Instant;
import java.util.List;

public record UserProfileDto(
    String name,
    String username,
    String currentTitle,
    String location,
    String education,
    boolean isPublic,
    boolean isPaid,
    AssessmentDto latestAssessment
) {
    public record AssessmentDto(
        Long id,
        String summary,
        String currentTitle,
        List<String> idealNextRoles,
        List<String> strengthSkills,
        List<String> atRiskAspects,
        String marketTrend,
        List<String> recommendedActions,
        String videoUrl,
        String thumbnailUrl,
        Instant createdAt
    ) {
        public static AssessmentDto from(JobAssessment a) {
            return new AssessmentDto(
                a.getId(),
                a.getSummary(),
                a.getCurrentTitle(),
                a.getIdealNextRoles(),
                a.getStrengthSkills(),
                a.getAtRiskAspects(),
                a.getMarketTrend(),
                a.getRecommendedActions(),
                a.getVideoUrl(),
                a.getThumbnailUrl(),
                a.getCreatedAt()
            );
        }
    }
}
