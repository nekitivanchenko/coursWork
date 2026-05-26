package ru.spring.tracking.application.fithesstrackerapi.utilityClassForTest;

import lombok.experimental.UtilityClass;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.*;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.*;
import ru.spring.tracking.application.fithesstrackerapi.entity.MyUser;
import ru.spring.tracking.application.fithesstrackerapi.entity.ProgressMedia;
import ru.spring.tracking.application.fithesstrackerapi.entity.Workout;
import ru.spring.tracking.application.fithesstrackerapi.myEnum.Role;
import ru.spring.tracking.application.fithesstrackerapi.myEnum.WorkoutType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Arrays;
import java.util.Collections;

@UtilityClass
public class TestDataFactory {

    public static MyUser createMyUser(Long id) {
        return MyUser.builder()
                .id(id)
                .username("testuser" + id)
                .email("user" + id + "@example.com")
                .password("password123")
                .role(Role.ROLE_USER)
                .build();
    }

    public static List<WorkoutResponseDTO> createWorkoutResponseList() {
        return Arrays.asList(
                createWorkoutResponseDTO(1L),
                createWorkoutResponseDTO(2L),
                createWorkoutResponseDTO(3L)
        );
    }

    public static MyUser createAdminUser(Long id) {
        return MyUser.builder()
                .id(id)
                .username("admin" + id)
                .email("admin" + id + "@example.com")
                .password("admin123")
                .role(Role.ROLE_ADMIN)
                .build();
    }

    public static Workout createWorkout(Long id, MyUser user) {
        return Workout.builder()
                .id(id)
                .user(user)
                .type(WorkoutType.CARDIO)
                .durationMinutes(45)
                .caloriesBurned(350)
                .createdAt(LocalDateTime.of(2024, 1, 15, 10, 30))
                .build();
    }

    public static Workout createWorkout(Long id, MyUser user, WorkoutType type) {
        return Workout.builder()
                .id(id)
                .user(user)
                .type(type)
                .durationMinutes(60)
                .caloriesBurned(500)
                .createdAt(LocalDateTime.of(2024, 2, 1, 14, 0))
                .build();
    }

    public static ProgressMedia createProgressMedia(Long id, MyUser user, Workout workout) {
        return ProgressMedia.builder()
                .id(id)
                .user(user)
                .workout(workout)
                .fileName("test_image.jpg")
                .fileData("test_image_data".getBytes())
                .uploadedAt(LocalDateTime.of(2024, 1, 20, 15, 45))
                .build();
    }

    public static ProgressMedia createProgressMedia(Long id, MyUser user) {
        return createProgressMedia(id, user, null);
    }

    public static UserRequestDTO createUserRequestDTO() {
        return UserRequestDTO.builder()
                .username("newuser")
                .email("newuser@example.com")
                .password("securePass123")
                .build();
    }

    public static WorkoutRequestDTO createWorkoutRequestDTO() {
        return WorkoutRequestDTO.builder()
                .type(WorkoutType.STRENGTH)
                .durationMinutes(60)
                .caloriesBurned(400)
                .build();
    }

    public static ProgressMediaRequestDTO createProgressMediaRequestDTO() {
        ProgressMediaRequestDTO dto = new ProgressMediaRequestDTO();
        dto.setWorkoutId(1L);
        // file should be mocked in tests
        return dto;
    }

    public static WorkoutCriteriaDTO createWorkoutCriteriaDTO() {
        return WorkoutCriteriaDTO.builder()
                .type(WorkoutType.CARDIO)
                .startDate(LocalDateTime.of(2024, 1, 1, 0, 0))
                .endDate(LocalDateTime.of(2024, 12, 31, 23, 59))
                .minDuration(30)
                .maxDuration(120)
                .minCalories(200)
                .maxCalories(1000)
                .sortBy("createdAt")
                .sortOrder("DESC")
                .pageNumber(0)
                .pageSize(10)
                .build();
    }

    public static WorkoutCriteriaDTO createSimpleWorkoutCriteriaDTO() {
        return WorkoutCriteriaDTO.builder()
                .type(WorkoutType.CARDIO)
                .build();
    }

    public static ProgressMediaCriteriaDTO createProgressMediaCriteriaDTO() {
        ProgressMediaCriteriaDTO dto = new ProgressMediaCriteriaDTO();
        dto.setWorkoutType(WorkoutType.CARDIO);
        dto.setStartDate(LocalDateTime.of(2024, 1, 1, 0, 0));
        dto.setEndDate(LocalDateTime.of(2024, 12, 31, 23, 59));
        dto.setSortBy("uploadedAt");
        dto.setSortOrder("DESC");
        dto.setPageNumber(0);
        dto.setPageSize(10);
        return dto;
    }

    public static UserResponseDTO createUserResponseDTO(Long id) {
        return UserResponseDTO.builder()
                .id(id)
                .username("testuser" + id)
                .email("user" + id + "@example.com")
                .role(Role.ROLE_USER)
                .build();
    }

    public static WorkoutResponseDTO createWorkoutResponseDTO(Long id) {
        return WorkoutResponseDTO.builder()
                .id(id)
                .type(WorkoutType.CARDIO)
                .durationMinutes(45)
                .caloriesBurned(350)
                .createdAt(LocalDateTime.of(2024, 1, 15, 10, 30))
                .build();
    }

    public static ProgressMediaResponseDTO createProgressMediaResponseDTO(Long id) {
        return new ProgressMediaResponseDTO(
                id,
                1L,
                1L,
                "test_image.jpg",
                1024L,
                LocalDateTime.of(2024, 1, 20, 15, 45),
                "/api/v1/media/" + id + "/download"
        );
    }

    public static ErrorResponse createErrorResponse() {
        return new ErrorResponse(
                LocalDateTime.now(),
                HttpStatus.NOT_FOUND.value(),
                "Not Found",
                "Resource not found",
                "/api/v1/resource/999"
        );
    }

    public static <T> Page<T> createPage(List<T> content) {
        return new PageImpl<>(content, PageRequest.of(0, 10), content.size());
    }

    public static <T> Page<T> createPage(List<T> content, Pageable pageable) {
        return new PageImpl<>(content, pageable, content.size());
    }

    public static Page<WorkoutResponseDTO> createWorkoutResponsePage() {
        List<WorkoutResponseDTO> content = Arrays.asList(
                createWorkoutResponseDTO(1L),
                createWorkoutResponseDTO(2L),
                createWorkoutResponseDTO(3L)
        );
        return createPage(content);
    }

    public static Page<ProgressMediaResponseDTO> createProgressMediaResponsePage() {
        List<ProgressMediaResponseDTO> content = Arrays.asList(
                createProgressMediaResponseDTO(1L),
                createProgressMediaResponseDTO(2L),
                createProgressMediaResponseDTO(3L)
        );
        return createPage(content);
    }

    public static List<Workout> createWorkoutList(MyUser user) {
        return Arrays.asList(
                createWorkout(1L, user, WorkoutType.CARDIO),
                createWorkout(2L, user, WorkoutType.STRENGTH),
                createWorkout(3L, user, WorkoutType.YOGA)
        );
    }

    public static List<ProgressMedia> createProgressMediaList(MyUser user, Workout workout) {
        return Arrays.asList(
                createProgressMedia(1L, user, workout),
                createProgressMedia(2L, user, workout),
                createProgressMedia(3L, user, null)
        );
    }

    public static final Long TEST_USER_ID = 1L;
    public static final Long TEST_WORKOUT_ID = 1L;
    public static final Long TEST_MEDIA_ID = 1L;
    public static final String TEST_USERNAME = "testuser";
    public static final String TEST_EMAIL = "test@example.com";
    public static final WorkoutType TEST_WORKOUT_TYPE = WorkoutType.CARDIO;
    public static final LocalDateTime TEST_DATE = LocalDateTime.of(2024, 1, 15, 10, 30);
}