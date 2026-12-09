package ru.spring.tracking.application.fithesstrackerapi.serviceTest;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import ru.spring.tracking.application.fithesstrackerapi.config.myExeption.WorkoutNotFoundException;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.WorkoutCriteriaDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.WorkoutRequestDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.WorkoutResponseDTO;
import ru.spring.tracking.application.fithesstrackerapi.entity.MyUser;
import ru.spring.tracking.application.fithesstrackerapi.entity.Workout;
import ru.spring.tracking.application.fithesstrackerapi.mapper.WorkoutMapper;
import ru.spring.tracking.application.fithesstrackerapi.repository.UserRepository;
import ru.spring.tracking.application.fithesstrackerapi.repository.WorkoutRepository;
import ru.spring.tracking.application.fithesstrackerapi.service.CurrentUserService;
import ru.spring.tracking.application.fithesstrackerapi.service.WorkoutService;
import ru.spring.tracking.application.fithesstrackerapi.utilityClassForTest.TestDataFactory;


import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WorkoutServiceGapTest {

    @Mock
    private WorkoutRepository workoutRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private WorkoutMapper workoutMapper;

    @Mock
    private CurrentUserService currentUserService;

    @InjectMocks
    private WorkoutService workoutService;

    private MyUser testUser;
    private Workout testWorkout;
    private WorkoutRequestDTO testWorkoutRequestDTO;
    private WorkoutResponseDTO testWorkoutResponseDTO;

    @BeforeEach
    void setUp() {
        testUser = TestDataFactory.createMyUser(TestDataFactory.TEST_USER_ID);
        testWorkout = TestDataFactory.createWorkout(TestDataFactory.TEST_WORKOUT_ID, testUser);
        testWorkoutRequestDTO = TestDataFactory.createWorkoutRequestDTO();
        testWorkoutResponseDTO = TestDataFactory.createWorkoutResponseDTO(TestDataFactory.TEST_WORKOUT_ID);
    }

    @Test
    void updateWorkout_workoutNotFound_shouldThrowWorkoutNotFoundException() {
        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(workoutRepository.findById(TestDataFactory.TEST_WORKOUT_ID)).thenReturn(Optional.empty());

        assertThrows(WorkoutNotFoundException.class,
                () -> workoutService.updateWorkout(TestDataFactory.TEST_WORKOUT_ID, testWorkoutRequestDTO));
    }

    @Test
    void deleteWorkout_workoutNotFound_shouldThrowWorkoutNotFoundException() {
        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(workoutRepository.findById(TestDataFactory.TEST_WORKOUT_ID)).thenReturn(Optional.empty());

        assertThrows(WorkoutNotFoundException.class,
                () -> workoutService.deleteWorkout(TestDataFactory.TEST_WORKOUT_ID));
    }

    @Test
    void findWithCriteria_withAllCriteria_shouldReturnMappedPage() {
        WorkoutCriteriaDTO criteria = TestDataFactory.createWorkoutCriteriaDTO();
        Pageable pageable = PageRequest.of(0, 10);
        List<Workout> workoutList = List.of(testWorkout);
        Page<Workout> workoutPage = new PageImpl<>(workoutList, pageable, workoutList.size());
        WorkoutResponseDTO response = TestDataFactory.createWorkoutResponseDTO(TestDataFactory.TEST_WORKOUT_ID);

        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(workoutRepository.findAll(any(org.springframework.data.jpa.domain.Specification.class), any(Pageable.class)))
                .thenReturn(workoutPage);
        when(workoutMapper.toResponse(any(Workout.class))).thenReturn(response);

        Page<WorkoutResponseDTO> result = workoutService.findWithCriteria(criteria, pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
        verify(workoutRepository).findAll(any(org.springframework.data.jpa.domain.Specification.class), any(Pageable.class));
    }
}
