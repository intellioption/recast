package com.recast.controller;

import com.recast.dto.ResumeDto;
import com.recast.dto.UserProfileDto;
import com.recast.service.ResumeProcessingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/resume")
@RequiredArgsConstructor
public class ResumeController {

    private final ResumeProcessingService resumeProcessingService;

    @PostMapping("/upload")
    public ResponseEntity<ResumeDto.UploadResponse> upload(
        @RequestParam("file") MultipartFile file,
        Authentication auth
    ) {
        Long userId = (Long) auth.getPrincipal();
        var response = resumeProcessingService.initiateProcessing(file, userId);
        return ResponseEntity.accepted().body(response);
    }

    @GetMapping("/{resumeId}/status")
    public ResponseEntity<ResumeDto.StatusResponse> getStatus(
        @PathVariable Long resumeId,
        Authentication auth
    ) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(resumeProcessingService.getStatus(resumeId, userId));
    }

    @GetMapping("/{resumeId}/assessment")
    public ResponseEntity<UserProfileDto.AssessmentDto> getAssessment(
        @PathVariable Long resumeId,
        Authentication auth
    ) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(resumeProcessingService.getAssessment(resumeId, userId));
    }
}
