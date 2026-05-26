package ru.spring.tracking.application.fithesstrackerapi.service;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.spring.tracking.application.fithesstrackerapi.config.myExeption.AccessDeniedException;
import ru.spring.tracking.application.fithesstrackerapi.config.myExeption.UserNotFoundException;
import ru.spring.tracking.application.fithesstrackerapi.config.myExeption.WorkoutNotFoundException;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.WorkoutCriteriaDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.WorkoutRequestDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.WorkoutResponseDTO;
import ru.spring.tracking.application.fithesstrackerapi.entity.MyUser;
import ru.spring.tracking.application.fithesstrackerapi.entity.Workout;
import ru.spring.tracking.application.fithesstrackerapi.mapper.WorkoutMapper;
import ru.spring.tracking.application.fithesstrackerapi.service.InterfaceForService.WorkoutServiceInterface;
import ru.spring.tracking.application.fithesstrackerapi.specification.WorkoutSpecification;
import ru.spring.tracking.application.fithesstrackerapi.repository.UserRepository;
import ru.spring.tracking.application.fithesstrackerapi.repository.WorkoutRepository;
import ru.spring.tracking.application.fithesstrackerapi.security.CustomUserDetails;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class WorkoutService implements WorkoutServiceInterface {

    private final WorkoutRepository workoutRepository;
    private final UserRepository userRepository;
    private final WorkoutMapper workoutMapper;
    private final CurrentUserService currentUserService;

    @Override
    public Page<WorkoutResponseDTO> findWithCriteria(WorkoutCriteriaDTO criteria, Pageable pageable) {
        Long userId = currentUserService.getCurrentUserId();

        Specification<Workout> spec = Specification.where(WorkoutSpecification.hasUserId(userId));

        if (criteria.getType() != null) spec = spec.and(WorkoutSpecification.hasType(criteria.getType()));
        if (criteria.getStartDate() != null) spec = spec.and(WorkoutSpecification.hasStartDate(criteria.getStartDate()));
        if (criteria.getEndDate() != null) spec = spec.and(WorkoutSpecification.hasEndDate(criteria.getEndDate()));
        if (criteria.getMinDuration() != null) spec = spec.and(WorkoutSpecification.hasMinDuration(criteria.getMinDuration()));
        if (criteria.getMaxDuration() != null) spec = spec.and(WorkoutSpecification.hasMaxDuration(criteria.getMaxDuration()));
        if (criteria.getMinCalories() != null) spec = spec.and(WorkoutSpecification.hasMinCalories(criteria.getMinCalories()));
        if (criteria.getMaxCalories() != null) spec = spec.and(WorkoutSpecification.hasMaxCalories(criteria.getMaxCalories()));

        Page<Workout> workouts = workoutRepository.findAll(spec, pageable);

        return workouts.map(workoutMapper::toResponse);
    }
    @Override
    public List<WorkoutResponseDTO> getUserWorkouts() {
        Long userId = currentUserService.getCurrentUserId();
        return workoutMapper.toResponseList(workoutRepository.findByUserId(userId));
    }

    @Override
    public WorkoutResponseDTO getWorkoutById(Long id) {
        Long userId = currentUserService.getCurrentUserId();
        Workout workout = workoutRepository.findById(id)
                .orElseThrow(() -> new WorkoutNotFoundException("Workout not found with id: " + id));

        validateWorkoutOwnership(workout, userId);
        return workoutMapper.toResponse(workout);
    }

    @Override
    public WorkoutResponseDTO createWorkout(WorkoutRequestDTO request) {
        Long userId = currentUserService.getCurrentUserId();
        MyUser user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found with id: " + userId));

        Workout workout = workoutMapper.toEntity(request);
        workout.setUser(user);

        return workoutMapper.toResponse(workoutRepository.save(workout));
    }

    @Override
    public WorkoutResponseDTO updateWorkout(Long id, WorkoutRequestDTO request) {
        Long userId = currentUserService.getCurrentUserId();
        Workout workout = workoutRepository.findById(id)
                .orElseThrow(() -> new WorkoutNotFoundException("Workout not found with id: " + id));

        validateWorkoutOwnership(workout, userId);

        workout.setType(request.getType());
        workout.setDurationMinutes(request.getDurationMinutes());
        workout.setCaloriesBurned(request.getCaloriesBurned());

        return workoutMapper.toResponse(workoutRepository.save(workout));
    }

    @Override
    public void deleteWorkout(Long id) {
        Long userId = currentUserService.getCurrentUserId();
        Workout workout = workoutRepository.findById(id)
                .orElseThrow(() -> new WorkoutNotFoundException("Workout not found with id: " + id));

        validateWorkoutOwnership(workout, userId);
        workoutRepository.delete(workout);
    }

    private void validateWorkoutOwnership(Workout workout, Long userId) {
        if (!workout.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("Access denied: Workout does not belong to user");
        }
    }

}