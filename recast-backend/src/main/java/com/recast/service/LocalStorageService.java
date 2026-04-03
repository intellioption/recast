package com.recast.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Service
@Profile("dev")
@Slf4j
public class LocalStorageService implements StorageService {

    private final Path storageRoot;

    public LocalStorageService(@Value("${app.local-storage.dir:./dev-storage}") String dir) {
        this.storageRoot = Paths.get(dir).toAbsolutePath();
        try {
            Files.createDirectories(storageRoot);
            log.info("Dev local storage at: {}", storageRoot);
        } catch (Exception e) {
            throw new RuntimeException("Could not create local storage directory", e);
        }
    }

    @Override
    public String uploadBytes(byte[] data, String key, String contentType) {
        try {
            Path target = resolveKey(key);
            Files.createDirectories(target.getParent());
            Files.write(target, data);
            log.info("[DEV] Saved {} bytes → {}", data.length, target);
            return key;
        } catch (Exception e) {
            throw new RuntimeException("Failed to save bytes locally: " + key, e);
        }
    }

    @Override
    public String upload(MultipartFile file, String key) {
        try {
            Path target = resolveKey(key);
            Files.createDirectories(target.getParent());
            Files.write(target, file.getBytes());
            log.info("[DEV] Saved {} → {}", file.getOriginalFilename(), target);
            return key;
        } catch (Exception e) {
            throw new RuntimeException("Failed to save file locally: " + key, e);
        }
    }

    @Override
    public InputStream download(String key) {
        try {
            return Files.newInputStream(resolveKey(key));
        } catch (Exception e) {
            throw new RuntimeException("Failed to read local file: " + key, e);
        }
    }

    @Override
    public String getPublicUrl(String key) {
        return "http://localhost:9090/dev-files/" + key;
    }

    private Path resolveKey(String key) {
        // Split on / and resolve each segment individually — safe on all platforms
        Path resolved = storageRoot;
        for (String segment : key.split("/")) {
            if (segment.equals("..") || segment.equals(".") || segment.isBlank()) {
                throw new SecurityException("Path traversal attempt blocked: " + key);
            }
            resolved = resolved.resolve(segment);
        }
        return resolved.normalize();
    }
}
