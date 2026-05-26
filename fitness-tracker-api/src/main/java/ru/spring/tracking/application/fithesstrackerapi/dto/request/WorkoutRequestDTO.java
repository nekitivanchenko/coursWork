package ru.spring.tracking.application.fithesstrackerapi.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import ru.spring.tracking.application.fithesstrackerapi.myEnum.WorkoutType;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Request for creating or updating a workout")
public class WorkoutRequestDTO {

    @NotNull(message = "Workout type is required")
    @Schema(
            description = "Type of workout",
            example = "CARDIO",
            required = true
    )
    private WorkoutType type;

    @NotNull(message = "Duration is required")
    @Min(value = 1, message = "Duration must be at least 1 minute")
    @Schema(
            description = "Duration of workout in minutes",
            example = "45",
            minimum = "1",
            required = true
    )
    private Integer durationMinutes;

    @NotNull(message = "Calories burned is required")
    @Min(value = 1, message = "Calories burned must be at least 1")
    @Schema(
            description = "Calories burned during workout",
            example = "350",
            minimum = "1",
            required = true
    )
    private Integer caloriesBurned;
}