package ru.spring.tracking.application.fithesstrackerapi.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProgressMediaResponseDTO {
    private Long id;
    private Long userId;
    private Long workoutId;
    private String fileName;
    private Long fileSize;
    private LocalDateTime uploadedAt;
    private String downloadUrl;
}