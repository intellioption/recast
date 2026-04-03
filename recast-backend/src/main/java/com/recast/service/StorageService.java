package com.recast.service;

import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;

public interface StorageService {
    String upload(MultipartFile file, String key);
    String uploadBytes(byte[] data, String key, String contentType);
    InputStream download(String key);
    String getPublicUrl(String key);
}
