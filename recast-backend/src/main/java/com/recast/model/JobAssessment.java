package com.recast.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.List;

@Entity
@Table(name = "job_assessments")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class JobAssessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id", nullable = false)
    private Resume resume;

    // Parsed profile fields
    private String currentTitle;
    private String location;
    private String education;

    @ElementCollection
    @CollectionTable(name = "assessment_companies", joinColumns = @JoinColumn(name = "assessment_id"))
    @Column(name = "company", columnDefinition = "TEXT")
    private List<String> companies;

    @ElementCollection
    @CollectionTable(name = "assessment_skills", joinColumns = @JoinColumn(name = "assessment_id"))
    @Column(name = "skill", columnDefinition = "TEXT")
    private List<String> strengthSkills;

    // Assessment outputs
    @ElementCollection
    @CollectionTable(name = "assessment_next_roles", joinColumns = @JoinColumn(name = "assessment_id"))
    @Column(name = "role", columnDefinition = "TEXT")
    private List<String> idealNextRoles;

    @ElementCollection
    @CollectionTable(name = "assessment_at_risk", joinColumns = @JoinColumn(name = "assessment_id"))
    @Column(name = "aspect", columnDefinition = "TEXT")
    private List<String> atRiskAspects;

    @Column(columnDefinition = "TEXT")
    private String marketTrend;

    @ElementCollection
    @CollectionTable(name = "assessment_actions", joinColumns = @JoinColumn(name = "assessment_id"))
    @Column(name = "action", columnDefinition = "TEXT")
    private List<String> recommendedActions;

    @Column(columnDefinition = "TEXT")
    private String summary;

    // Video
    private String videoUrl;
    private String thumbnailUrl;
    private String shotstackRenderId;

    @CreationTimestamp
    private Instant createdAt;
}
