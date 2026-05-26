package ru.spring.tracking.application.fithesstrackerapi.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import ru.spring.tracking.application.fithesstrackerapi.entity.ProgressMedia;
import ru.spring.tracking.application.fithesstrackerapi.myEnum.WorkoutType;

import java.util.List;

public interface ProgressMediaRepository extends JpaRepository<ProgressMedia, Long> {
    List<ProgressMedia> findByUserId(Long userId);
    List<ProgressMedia> findByWorkoutId(Long workoutId);
    List<ProgressMedia> findByUserIdAndWorkoutId(Long userId, Long workoutId);

    Page<ProgressMedia> findAll(Specification<ProgressMedia> spec, Pageable pageable);

    List<ProgressMedia> findByUserIdAndWorkoutType(Long userId, WorkoutType type);
}