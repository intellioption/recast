package com.recast.service;

import com.recast.dto.AuthDto;
import com.recast.dto.UserProfileDto;
import com.recast.model.Resume;
import com.recast.model.User;
import com.recast.repository.ResumeRepository;
import com.recast.repository.UserRepository;
import com.recast.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final ResumeRepository resumeRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final StorageService storageService;

    @Transactional
    public AuthDto.TokenResponse signup(AuthDto.SignupRequest req) {
        if (userRepository.existsByEmail(req.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already in use");
        }
        if (userRepository.existsByUsername(req.username())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already taken");
        }

        User user = userRepository.save(User.builder()
            .name(req.name())
            .email(req.email())
            .username(req.username())
            .passwordHash(passwordEncoder.encode(req.password()))
            .build());

        return new AuthDto.TokenResponse(jwtUtil.generate(user.getId(), user.getEmail(), user.getUsername()));
    }

    public AuthDto.TokenResponse login(AuthDto.LoginRequest req) {
        User user = userRepository.findByEmail(req.email())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        return new AuthDto.TokenResponse(jwtUtil.generate(user.getId(), user.getEmail(), user.getUsername()));
    }

    @Transactional(readOnly = true)
    public UserProfileDto getMyProfile(Long userId) {
        User user = findUser(userId);
        return toDto(user, true);
    }

    @Transactional(readOnly = true)
    public UserProfileDto getPublicProfile(String username) {
        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not found"));

        if (!user.isPublic()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This profile is private");
        }

        return toDto(user, false);
    }

    @Transactional
    public void updateVisibility(Long userId, boolean isPublic) {
        User user = findUser(userId);
        user.setPublic(isPublic);
        userRepository.save(user);
    }

    private UserProfileDto toDto(User user, boolean includePrivate) {
        var latestResume = resumeRepository.findLatestByUser(user);
        var assessment = latestResume
            .filter(r -> r.getStatus() == Resume.ProcessingStatus.COMPLETED)
            .map(r -> r.getJobAssessment())
            .map(UserProfileDto.AssessmentDto::from)
            .orElse(null);

        String currentTitle = assessment != null ? assessment.currentTitle() : null;
        String location     = assessment != null ? assessment.idealNextRoles() != null ? null : null : null;

        // Pull location from assessment entity directly if available
        String loc = latestResume
            .filter(r -> r.getJobAssessment() != null)
            .map(r -> r.getJobAssessment().getLocation())
            .orElse(null);

        String edu = latestResume
            .filter(r -> r.getJobAssessment() != null)
            .map(r -> r.getJobAssessment().getEducation())
            .orElse(null);

        return new UserProfileDto(
            user.getName(),
            user.getUsername(),
            currentTitle,
            loc,
            edu,
            user.isPublic(),
            user.isPaid(),
            assessment
        );
    }

    @Transactional
    public String uploadPhoto(Long userId, MultipartFile photo) {
        User user = findUser(userId);
        String ext = "jpg";
        String ct = photo.getContentType();
        if (ct != null && ct.contains("png")) ext = "png";
        String key = "photos/" + userId + "/profile." + ext;
        storageService.upload(photo, key);
        String url = storageService.getPublicUrl(key);
        user.setPhotoUrl(url);
        userRepository.save(user);
        return url;
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}
