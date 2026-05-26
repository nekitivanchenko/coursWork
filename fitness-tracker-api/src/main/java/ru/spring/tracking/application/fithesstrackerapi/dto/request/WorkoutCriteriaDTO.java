package ru.spring.tracking.application.fithesstrackerapi.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import ru.spring.tracking.application.fithesstrackerapi.myEnum.WorkoutType;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Criteria for filtering workouts with pagination")
public class WorkoutCriteriaDTO {

    @Schema(
            description = "User ID to filter by (optional)",
            example = "1"
    )
    private Long userId;

    @Schema(
            description = "Workout type to filter by (optional)",
            example = "CARDIO"
    )
    private WorkoutType type;

    @Schema(
            description = "Start date for filtering workouts (optional)",
            example = "2024-01-01T00:00:00"
    )
    private LocalDateTime startDate;

    @Schema(
            description = "End date for filtering workouts (optional)",
            example = "2024-12-31T23:59:59"
    )
    private LocalDateTime endDate;

    @Schema(
            description = "Minimum duration in minutes (optional)",
            example = "30",
            minimum = "1"
    )
    private Integer minDuration;

    @Schema(
            description = "Maximum duration in minutes (optional)",
            example = "120",
            minimum = "1"
    )
    private Integer maxDuration;

    @Schema(
            description = "Minimum calories burned (optional)",
            example = "200",
            minimum = "1"
    )
    private Integer minCalories;

    @Schema(
            description = "Maximum calories burned (optional)",
            example = "1000",
            minimum = "1"
    )
    private Integer maxCalories;

    @Schema(
            description = "Field to sort by",
            example = "createdAt",
            defaultValue = "createdAt"
    )
    private String sortBy = "createdAt";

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