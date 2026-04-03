package com.recast.service;

import com.recast.dto.ResumeDto;
import com.recast.dto.UserProfileDto;
import com.recast.model.JobAssessment;
import com.recast.model.Resume;
import com.recast.model.User;
import com.recast.repository.JobAssessmentRepository;
import com.recast.repository.ResumeRepository;
import com.recast.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
@Slf4j
public class ResumeProcessingService {

    private final UserRepository userRepository;
    private final ResumeRepository resumeRepository;
    private final JobAssessmentRepository assessmentRepository;
    private final StorageService s3Service;
    private final PdfParserService pdfParserService;
    private final ClaudeService claudeService;
    private final JobMarketService jobMarketService;
    private final ScriptGenerationService scriptGenerationService;
    private final DIdService dIdService;
    private final VideoGenerationService videoGenerationService;

    @Transactional
    public ResumeDto.UploadResponse initiateProcessing(MultipartFile file, Long userId) {
        validateFile(file);

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        String s3Key = s3Service.upload(file, "resumes/" + userId + "/" + System.currentTimeMillis() + ".pdf");

        Resume resume = resumeRepository.save(Resume.builder()
            .user(user)
            .originalFileName(file.getOriginalFilename())
            .s3Key(s3Key)
            .status(Resume.ProcessingStatus.PENDING)
            .build());

        processAsync(resume.getId());

        return new ResumeDto.UploadResponse(resume.getId(), resume.getStatus().name());
    }

    @Async
    public void processAsync(Long resumeId) {
        Resume resume = resumeRepository.findById(resumeId).orElseThrow();
        try {
            // Step 1: Parse PDF
            updateStatus(resume, Resume.ProcessingStatus.PARSING);
            String rawText = pdfParserService.extractText(resume.getS3Key());
            resume.setRawText(rawText);
            resumeRepository.save(resume);

            // Step 2: Analyze with Claude + market data
            updateStatus(resume, Resume.ProcessingStatus.ANALYZING);
            var marketData = jobMarketService.fetchMarketSnapshot();
            JobAssessment assessment = claudeService.analyze(rawText, marketData);
            assessment.setResume(resume);
            assessment = assessmentRepository.save(assessment);   // save first, get ID back
            resume.setJobAssessment(assessment);
            resumeRepository.save(resume);
            log.info("Assessment {} saved for resume {}", assessment.getId(), resumeId);

            // Step 3: Generate creative video script with Claude
            updateStatus(resume, Resume.ProcessingStatus.GENERATING_VIDEO);
            String userName = resume.getUser().getName();
            boolean isPaid = resume.getUser().isPaid();
            var script = scriptGenerationService.generateScript(assessment, userName);
            log.info("Script '{}' generated with {} scenes", script.getTitle(), script.getScenes().size());

            // Step 4: Generate D-ID talking avatar (optional — skipped if no photo or key)
            String photoUrl = resume.getUser().getPhotoUrl();
            String introVoiceover = script.getScenes().isEmpty() ? "" : script.getScenes().get(0).getVoiceoverText();
            String avatarVideoUrl = dIdService.generateAvatarVideo(photoUrl, introVoiceover)
                .orElse(null);
            if (avatarVideoUrl != null) {
                log.info("D-ID avatar video generated: {}", avatarVideoUrl);
            }

            // Step 5: Render video via Remotion using the script + optional avatar
            String videoUrl = videoGenerationService.generate(script, avatarVideoUrl, isPaid);
            assessment.setVideoUrl(videoUrl);
            assessmentRepository.save(assessment);   // explicit save — don't rely on cascade
            log.info("Video URL saved for assessment {}: {}", assessment.getId(), videoUrl);

            updateStatus(resume, Resume.ProcessingStatus.COMPLETED);
            log.info("Resume {} processed successfully", resumeId);

        } catch (Exception e) {
            log.error("Failed to process resume {}", resumeId, e);
            updateStatus(resume, Resume.ProcessingStatus.FAILED);
        }
    }

    @Transactional(readOnly = true)
    public ResumeDto.StatusResponse getStatus(Long resumeId, Long userId) {
        Resume resume = resumeRepository.findById(resumeId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resume not found"));

        if (!resume.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }

        return new ResumeDto.StatusResponse(resume.getId(), resume.getStatus());
    }

    @Transactional(readOnly = true)
    public UserProfileDto.AssessmentDto getAssessment(Long resumeId, Long userId) {
        Resume resume = resumeRepository.findById(resumeId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resume not found"));

        if (!resume.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }

        if (resume.getJobAssessment() == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Assessment not ready yet");
        }

        return UserProfileDto.AssessmentDto.from(resume.getJobAssessment());
    }

    private void updateStatus(Resume resume, Resume.ProcessingStatus status) {
        resume.setStatus(status);
        resumeRepository.save(resume);
    }

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No file provided");
        }
        String contentType = file.getContentType();
        if (!"application/pdf".equals(contentType)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only PDF files are accepted");
        }
        if (file.getSize() > 10 * 1024 * 1024) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File exceeds 10MB limit");
        }
    }
}
