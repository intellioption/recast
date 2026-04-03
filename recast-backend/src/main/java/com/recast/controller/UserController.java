package com.recast.controller;

import com.recast.dto.UserProfileDto;
import com.recast.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<UserProfileDto> getMyProfile(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(userService.getMyProfile(userId));
    }

    @GetMapping("/{username}")
    public ResponseEntity<UserProfileDto> getPublicProfile(@PathVariable String username) {
        return ResponseEntity.ok(userService.getPublicProfile(username));
    }

    @PatchMapping("/me/visibility")
    public ResponseEntity<Void> updateVisibility(
        @RequestBody Map<String, Boolean> body,
        Authentication auth
    ) {
        Long userId = (Long) auth.getPrincipal();
        userService.updateVisibility(userId, body.get("isPublic"));
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/me/photo")
    public ResponseEntity<Map<String, String>> uploadPhoto(
        @RequestParam("photo") MultipartFile photo,
        Authentication auth
    ) {
        Long userId = (Long) auth.getPrincipal();
        String photoUrl = userService.uploadPhoto(userId, photo);
        return ResponseEntity.ok(Map.of("photoUrl", photoUrl));
    }
}
