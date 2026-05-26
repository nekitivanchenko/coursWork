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
import org.springframework.data.jpa.domain.Specification;
import ru.spring.tracking.application.fithesstrackerapi.config.myExeption.AccessDeniedException;
import ru.spring.tracking.application.fithesstrackerapi.config.myExeption.UserNotFoundException;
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

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WorkoutServiceTest {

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
    void findWithCriteria_ShouldReturnPage() {
        WorkoutCriteriaDTO criteria = TestDataFactory.createWorkoutCriteriaDTO();
        Pageable pageable = PageRequest.of(0, 10);
        List<Workout> workoutList = Arrays.asList(testWorkout);
        Page<Workout> workoutPage = TestDataFactory.createPage(workoutList, pageable);

        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(workoutRepository.findAll(any(Specification.class), any(Pageable.class))).thenReturn(workoutPage);
        when(workoutMapper.toResponse(any(Workout.class))).thenReturn(testWorkoutResponseDTO);

        Page<WorkoutResponseDTO> result = workoutService.findWithCriteria(criteria, pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
        verify(workoutRepository).findAll(any(Specification.class), any(Pageable.class));
    }

    @Test
    void getUserWorkouts_ShouldReturnList() {
        List<Workout> workoutList = Arrays.asList(testWorkout);
        List<WorkoutResponseDTO> responseList = Arrays.asList(testWorkoutResponseDTO);

        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(workoutRepository.findByUserId(TestDataFactory.TEST_USER_ID)).thenReturn(workoutList);
        when(workoutMapper.toResponseList(workoutList)).thenReturn(responseList);

        List<WorkoutResponseDTO> result = workoutService.getUserWorkouts();

        assertNotNull(result);
        assertEquals(1, result.size());
        verify(workoutRepository).findByUserId(TestDataFactory.TEST_USER_ID);
    }

    @Test
    void getWorkoutById_ValidId_ShouldReturnDTO() {
        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(workoutRepository.findById(TestDataFactory.TEST_WORKOUT_ID)).thenReturn(Optional.of(testWorkout));
        when(workoutMapper.toResponse(testWorkout)).thenReturn(testWorkoutResponseDTO);

        WorkoutResponseDTO result = workoutService.getWorkoutById(TestDataFactory.TEST_WORKOUT_ID);

        assertNotNull(result);
        assertEquals(TestDataFactory.TEST_WORKOUT_ID, result.getId());
        verify(workoutRepository).findById(TestDataFactory.TEST_WORKOUT_ID);
    }

    @Test
    void getWorkoutById_WorkoutNotFound_ShouldThrowException() {
        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(workoutRepository.findById(anyLong())).thenReturn(Optional.empty());

        assertThrows(WorkoutNotFoundException.class,
                () -> workoutService.getWorkoutById(TestDataFactory.TEST_WORKOUT_ID));
    }

    @Test
    void getWorkoutById_UnauthorizedAccess_ShouldThrowAccessDeniedException() {
        MyUser otherUser = TestDataFactory.createMyUser(999L);
        Workout otherUserWorkout = TestDataFactory.createWorkout(TestDataFactory.TEST_WORKOUT_ID, otherUser);

        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(workoutRepository.findById(TestDataFactory.TEST_WORKOUT_ID)).thenReturn(Optional.of(otherUserWorkout));

        assertThrows(AccessDeniedException.class,
                () -> workoutService.getWorkoutById(TestDataFactory.TEST_WORKOUT_ID));
    }

    @Test
    void createWorkout_ValidRequest_ShouldReturnDTO() {
        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(userRepository.findById(TestDataFactory.TEST_USER_ID)).thenReturn(Optional.of(testUser));
        when(workoutMapper.toEntity(testWorkoutRequestDTO)).thenReturn(testWorkout);
        when(workoutRepository.save(any(Workout.class))).thenReturn(testWorkout);
        when(workoutMapper.toResponse(testWorkout)).thenReturn(testWorkoutResponseDTO);

        WorkoutResponseDTO result = workoutService.createWorkout(testWorkoutRequestDTO);

        assertNotNull(result);
        verify(workoutRepository).save(any(Workout.class));
        verify(userRepository).findById(TestDataFactory.TEST_USER_ID);
    }

    @Test
    void createWorkout_UserNotFound_ShouldThrowException() {
        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(userRepository.findById(TestDataFactory.TEST_USER_ID)).thenReturn(Optional.empty());

        assertThrows(UserNotFoundException.class,
                () -> workoutService.createWorkout(testWorkoutRequestDTO));
    }

    @Test
    void updateWorkout_ValidRequest_ShouldReturnUpdatedDTO() {
        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(workoutRepository.findById(TestDataFactory.TEST_WORKOUT_ID)).thenReturn(Optional.of(testWorkout));
        when(workoutRepository.save(any(Workout.class))).thenReturn(testWorkout);
        when(workoutMapper.toResponse(testWorkout)).thenReturn(testWorkoutResponseDTO);

        WorkoutResponseDTO result = workoutService.updateWorkout(TestDataFactory.TEST_WORKOUT_ID, testWorkoutRequestDTO);

        assertNotNull(result);
        verify(workoutRepository).save(testWorkout);
    }

    @Test
    void updateWorkout_UnauthorizedAccess_ShouldThrowAccessDeniedException() {
        MyUser otherUser = TestDataFactory.createMyUser(999L);
        Workout otherUserWorkout = TestDataFactory.createWorkout(TestDataFactory.TEST_WORKOUT_ID, otherUser);

        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(workoutRepository.findById(TestDataFactory.TEST_WORKOUT_ID)).thenReturn(Optional.of(otherUserWorkout));

        assertThrows(AccessDeniedException.class,
                () -> workoutService.updateWorkout(TestDataFactory.TEST_WORKOUT_ID, testWorkoutRequestDTO));
    }

    @Test
    void deleteWorkout_ValidId_ShouldDeleteWorkout() {
        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(workoutRepository.findById(TestDataFactory.TEST_WORKOUT_ID)).thenReturn(Optional.of(testWorkout));
        doNothing().when(workoutRepository).delete(testWorkout);

        workoutService.deleteWorkout(TestDataFactory.TEST_WORKOUT_ID);

        verify(workoutRepository).delete(testWorkout);
    }

    @Test
    void deleteWorkout_UnauthorizedAccess_ShouldThrowAccessDeniedException() {

        MyUser otherUser = TestDataFactory.createMyUser(999L);
        Workout otherUserWorkout = TestDataFactory.createWorkout(TestDataFactory.TEST_WORKOUT_ID, otherUser);

        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(workoutRepository.findById(TestDataFactory.TEST_WORKOUT_ID)).thenReturn(Optional.of(otherUserWorkout));

        assertThrows(AccessDeniedException.class,
                () -> workoutService.deleteWorkout(TestDataFactory.TEST_WORKOUT_ID));
    }

    @Test
    void findWithCriteria_EmptyCriteria_ShouldReturnAllUserWorkouts() {
        WorkoutCriteriaDTO emptyCriteria = new WorkoutCriteriaDTO();
        Pageable pageable = PageRequest.of(0, 10);
        List<Workout> workoutList = Arrays.asList(testWorkout);
        Page<Workout> workoutPage = TestDataFactory.createPage(workoutList, pageable);

        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(workoutRepository.findAll(any(Specification.class), any(Pageable.class))).thenReturn(workoutPage);
        when(workoutMapper.toResponse(any(Workout.class))).thenReturn(testWorkoutResponseDTO);

        Page<WorkoutResponseDTO> result = workoutService.findWithCriteria(emptyCriteria, pageable);

        assertNotNull(result);
        verify(workoutRepository).findAll(any(Specification.class), any(Pageable.class));
    }
}