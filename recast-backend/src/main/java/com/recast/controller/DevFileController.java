package com.recast.controller;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletRequest;
import java.nio.file.Path;
import java.nio.file.Paths;

@RestController
@RequestMapping("/dev-files")
@Profile("dev")
@Slf4j
public class DevFileController {

    private final Path storageRoot;

    public DevFileController(@Value("${app.local-storage.dir:./dev-storage}") String dir) {
        this.storageRoot = Paths.get(dir).toAbsolutePath();
    }

    @GetMapping("/**")
    public ResponseEntity<Resource> serveFile(HttpServletRequest request) {
        String path = request.getRequestURI().replaceFirst("/dev-files/", "");

        // Prevent path traversal
        if (path.contains("..")) {
            return ResponseEntity.badRequest().build();
        }

        Path filePath = storageRoot.resolve(path.replace("/", java.io.File.separator)).normalize();

        if (!filePath.startsWith(storageRoot)) {
            return ResponseEntity.badRequest().build();
        }

        Resource resource = new FileSystemResource(filePath);
        if (!resource.exists()) {
            log.warn("Dev file not found: {}", filePath);
            return ResponseEntity.notFound().build();
        }

        MediaType mediaType = path.endsWith(".mp4") ? MediaType.parseMediaType("video/mp4")
            : path.endsWith(".pdf") ? MediaType.APPLICATION_PDF
            : MediaType.APPLICATION_OCTET_STREAM;

        return ResponseEntity.ok()
            .contentType(mediaType)
            .header(HttpHeaders.ACCEPT_RANGES, "bytes")
            .body(resource);
    }
}
