package ru.spring.tracking.application.fithesstrackerapi.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.web.multipart.MultipartFile;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Request for uploading progress media")
public class ProgressMediaRequestDTO {

    @Schema(
            description = "ID of the associated workout (optional)",
            example = "1",
            nullable = true
    )
    private Long workoutId;

    @Schema(
            description = "Media file to upload (image/video)",
            required = true
    )
    private MultipartFile file;
}