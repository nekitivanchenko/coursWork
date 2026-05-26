package ru.spring.tracking.application.fithesstrackerapi.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import ru.spring.tracking.application.fithesstrackerapi.myEnum.WorkoutType;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WorkoutResponseDTO {
    private Long id;
    private WorkoutType type;
    private Integer durationMinutes;
    private Integer caloriesBurned;
    private LocalDateTime createdAt;
}