package com.recast.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.InputStream;

@Service
@Profile("!dev")
@Slf4j
public class S3Service implements StorageService {

    private final S3Client s3;
    private final String bucket;

    public S3Service(
        @Value("${app.aws.region}") String region,
        @Value("${app.aws.bucket-name}") String bucket,
        @Value("${app.aws.access-key}") String accessKey,
        @Value("${app.aws.secret-key}") String secretKey
    ) {
        this.bucket = bucket;
        this.s3 = S3Client.builder()
            .region(Region.of(region))
            .credentialsProvider(StaticCredentialsProvider.create(
                AwsBasicCredentials.create(accessKey, secretKey)
            ))
            .build();
    }

    public String uploadBytes(byte[] data, String key, String contentType) {
        try {
            s3.putObject(
                PutObjectRequest.builder()
                    .bucket(bucket)
                    .key(key)
                    .contentType(contentType)
                    .build(),
                RequestBody.fromBytes(data)
            );
            log.info("Uploaded {} bytes to S3 key {}", data.length, key);
            return key;
        } catch (Exception e) {
            throw new RuntimeException("Failed to upload bytes to S3", e);
        }
    }

    public String upload(MultipartFile file, String key) {
        try {
            s3.putObject(
                PutObjectRequest.builder()
                    .bucket(bucket)
                    .key(key)
                    .contentType(file.getContentType())
                    .build(),
                RequestBody.fromBytes(file.getBytes())
            );
            log.info("Uploaded {} to S3 key {}", file.getOriginalFilename(), key);
            return key;
        } catch (Exception e) {
            throw new RuntimeException("Failed to upload file to S3", e);
        }
    }

    public InputStream download(String key) {
        return s3.getObject(GetObjectRequest.builder()
            .bucket(bucket)
            .key(key)
            .build());
    }

    public String getPublicUrl(String key) {
        return "https://" + bucket + ".s3.amazonaws.com/" + key;
    }
}
