package com.recast.dto;

import com.recast.model.Resume;

public class ResumeDto {

    public record UploadResponse(Long resumeId, String status) {}

    public record StatusResponse(Long resumeId, Resume.ProcessingStatus status) {}
}
