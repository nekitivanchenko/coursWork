package ru.spring.tracking.application.fithesstrackerapi.specification;

import org.springframework.data.jpa.domain.Specification;
import ru.spring.tracking.application.fithesstrackerapi.entity.ProgressMedia;
import ru.spring.tracking.application.fithesstrackerapi.myEnum.WorkoutType;

import java.time.LocalDateTime;

public class ProgressMediaSpecification extends BaseSpecification<ProgressMedia> {

    public static Specification<ProgressMedia> hasUserId(Long userId) {
        return equalIfNotNull("user", userId, "id");
    }

    public static Specification<ProgressMedia> hasWorkoutType(WorkoutType workoutType) {
        return equalIfNotNull("workout", workoutType, "type");
    }

    public static Specification<ProgressMedia> hasStartDate(LocalDateTime startDate) {
        return greaterThanOrEqualIfNotNull("uploadedAt", startDate);
    }

    public static Specification<ProgressMedia> hasEndDate(LocalDateTime endDate) {
        return lessThanOrEqualIfNotNull("uploadedAt", endDate);
    }

    public static Specification<ProgressMedia> hasWorkoutId(Long workoutId) {
        return equalIfNotNull("workout", workoutId, "id");
    }
}