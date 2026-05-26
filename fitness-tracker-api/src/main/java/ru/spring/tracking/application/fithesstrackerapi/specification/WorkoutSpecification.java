package ru.spring.tracking.application.fithesstrackerapi.specification;

import org.springframework.data.jpa.domain.Specification;
import ru.spring.tracking.application.fithesstrackerapi.entity.Workout;
import ru.spring.tracking.application.fithesstrackerapi.myEnum.WorkoutType;

import java.time.LocalDateTime;

public class WorkoutSpecification extends BaseSpecification<Workout> {

    public static Specification<Workout> hasUserId(Long userId) {
        return equalIfNotNull("user", userId, "id");
    }

    public static Specification<Workout> hasType(WorkoutType type) {
        return equalIfNotNull("type", type);
    }

    public static Specification<Workout> hasStartDate(LocalDateTime startDate) {
        return greaterThanOrEqualIfNotNull("createdAt", startDate);
    }

    public static Specification<Workout> hasEndDate(LocalDateTime endDate) {
        return lessThanOrEqualIfNotNull("createdAt", endDate);
    }

    public static Specification<Workout> hasMinDuration(Integer minDuration) {
        return greaterThanOrEqualIfNotNull("durationMinutes", minDuration);
    }

    public static Specification<Workout> hasMaxDuration(Integer maxDuration) {
        return lessThanOrEqualIfNotNull("durationMinutes", maxDuration);
    }

    public static Specification<Workout> hasMinCalories(Integer minCalories) {
        return greaterThanOrEqualIfNotNull("caloriesBurned", minCalories);
    }

    public static Specification<Workout> hasMaxCalories(Integer maxCalories) {
        return lessThanOrEqualIfNotNull("caloriesBurned", maxCalories);
    }
}