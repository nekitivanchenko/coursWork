package ru.spring.tracking.application.fithesstrackerapi.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import ru.spring.tracking.application.fithesstrackerapi.myEnum.WorkoutType;

import java.time.LocalDateTime;

@Data
@Schema(description = "Criteria for filtering progress media with pagination")
public class ProgressMediaCriteriaDTO {

    @Schema(
            description = "User ID to filter by (optional)",
            example = "1"
    )
    private Long userId;

    @Schema(
            description = "Workout type to filter by (optional)",
            example = "CARDIO"
    )
    private WorkoutType workoutType;

    @Schema(
            description = "Start date for filtering media (optional)",
            example = "2024-01-01T00:00:00"
    )
    private LocalDateTime startDate;

    @Schema(
            description = "End date for filtering media (optional)",
            example = "2024-12-31T23:59:59"
    )
    private LocalDateTime endDate;

    @Schema(
            description = "Field to sort by",
            example = "uploadedAt",
            defaultValue = "uploadedAt"
    )
    private String sortBy = "uploadedAt";

    @Schema(
            description = "Sort order (ASC or DESC)",
            example = "DESC",
            allowableValues = {"ASC", "DESC"},
            defaultValue = "DESC"
    )
    private String sortOrder = "DESC";

    @Schema(
            description = "Page number (zero-based)",
            example = "0",
            minimum = "0",
            defaultValue = "0"
    )
    private Integer pageNumber = 0;

    @Schema(
            description = "Number of items per page",
            example = "10",
            minimum = "1",
            maximum = "100",
            defaultValue = "10"
    )
    private Integer pageSize = 10;
}