package ru.spring.tracking.application.fithesstrackerapi.service.InterfaceForService;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.WorkoutCriteriaDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.WorkoutRequestDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.WorkoutResponseDTO;

import java.util.List;

public interface WorkoutServiceInterface {
    public Page<WorkoutResponseDTO> findWithCriteria(WorkoutCriteriaDTO criteria, Pageable pageable);
    List<WorkoutResponseDTO> getUserWorkouts();
    WorkoutResponseDTO getWorkoutById(Long id);
    WorkoutResponseDTO createWorkout(WorkoutRequestDTO request);
    WorkoutResponseDTO updateWorkout(Long id, WorkoutRequestDTO request);
    void deleteWorkout(Long id);
}