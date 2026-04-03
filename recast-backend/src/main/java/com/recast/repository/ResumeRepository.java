package com.recast.repository;

import com.recast.model.Resume;
import com.recast.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface ResumeRepository extends JpaRepository<Resume, Long> {
    @Query("SELECT r FROM Resume r WHERE r.user = :user ORDER BY r.createdAt DESC LIMIT 1")
    Optional<Resume> findLatestByUser(User user);
}
