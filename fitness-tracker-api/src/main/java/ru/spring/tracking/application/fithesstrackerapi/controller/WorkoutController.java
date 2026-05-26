package ru.spring.tracking.application.fithesstrackerapi.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ru.spring.tracking.application.fithesstrackerapi.SwaggerInterfaces.WorkoutControllerDocs;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.WorkoutCriteriaDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.WorkoutRequestDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.WorkoutResponseDTO;
import ru.spring.tracking.application.fithesstrackerapi.service.WorkoutService;

import java.util.List;

@RestController
@RequestMapping("/api/v1/workouts")
@RequiredArgsConstructor
public class WorkoutController implements WorkoutControllerDocs {

    private final WorkoutService workoutService;

    @PostMapping("/filter")
    @Override
    public ResponseEntity<Page<WorkoutResponseDTO>> getWorkoutsWithFilters(
            @Valid @RequestBody WorkoutCriteriaDTO criteria,
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable) {
        return ResponseEntity.ok(workoutService.findWithCriteria(criteria, pageable));
    }

    @GetMapping
    @Override
    public ResponseEntity<List<WorkoutResponseDTO>> getUserWorkouts() {
        return ResponseEntity.ok(workoutService.getUserWorkouts());
    }

    @GetMapping("/{id}")
    @Override
    public ResponseEntity<WorkoutResponseDTO> getWorkoutById(@PathVariable Long id) {
        return ResponseEntity.ok(workoutService.getWorkoutById(id));
    }

    @PostMapping
    @Override
    public ResponseEntity<WorkoutResponseDTO> createWorkout(@Valid @RequestBody WorkoutRequestDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(workoutService.createWorkout(request));
    }

    @PutMapping("/{id}")
    @Override
    public ResponseEntity<WorkoutResponseDTO> updateWorkout(@PathVariable Long id, @Valid @RequestBody WorkoutRequestDTO request) {
        return ResponseEntity.ok(workoutService.updateWorkout(id, request));
    }

    @DeleteMapping("/{id}")
    @Override
    public ResponseEntity<Void> deleteWorkout(@PathVariable Long id) {
        workoutService.deleteWorkout(id);
        return ResponseEntity.noContent().build();
    }
}