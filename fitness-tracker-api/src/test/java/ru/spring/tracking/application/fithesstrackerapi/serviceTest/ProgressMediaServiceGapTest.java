package ru.spring.tracking.application.fithesstrackerapi.serviceTest;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.multipart.MultipartFile;
import ru.spring.tracking.application.fithesstrackerapi.config.myExeption.UserNotFoundException;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.ProgressMediaResponseDTO;
import ru.spring.tracking.application.fithesstrackerapi.entity.MyUser;
import ru.spring.tracking.application.fithesstrackerapi.entity.ProgressMedia;
import ru.spring.tracking.application.fithesstrackerapi.entity.Workout;
import ru.spring.tracking.application.fithesstrackerapi.mapper.ProgressMediaMapper;
import ru.spring.tracking.application.fithesstrackerapi.myEnum.Role;
import ru.spring.tracking.application.fithesstrackerapi.myEnum.WorkoutType;
import ru.spring.tracking.application.fithesstrackerapi.repository.ProgressMediaRepository;
import ru.spring.tracking.application.fithesstrackerapi.repository.UserRepository;
import ru.spring.tracking.application.fithesstrackerapi.repository.WorkoutRepository;
import ru.spring.tracking.application.fithesstrackerapi.service.CurrentUserService;
import ru.spring.tracking.application.fithesstrackerapi.service.ProgressMediaService;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProgressMediaServiceGapTest {

    @Mock
    private ProgressMediaRepository mediaRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private WorkoutRepository workoutRepository;
    @Mock
    private ProgressMediaMapper mediaMapper;
    @Mock
    private CurrentUserService currentUserService;
    @Mock
    private MultipartFile multipartFile;

    @InjectMocks
    private ProgressMediaService progressMediaService;

    private MyUser testUser;
    private Workout testWorkout;
    private ProgressMedia testMedia;
    private ProgressMediaResponseDTO responseDTO;

    @BeforeEach
    void setUp() {
        testUser = MyUser.builder()
                .id(1L)
                .username("john_doe")
                .email("john@example.com")
                .password("encoded")
                .role(Role.ROLE_USER)
                .build();

        testWorkout = Workout.builder()
                .id(10L)
                .user(testUser)
                .type(WorkoutType.CARDIO)
                .durationMinutes(30)
                .caloriesBurned(250)
                .createdAt(LocalDateTime.now())
                .build();

        testMedia = ProgressMedia.builder()
                .id(100L)
                .user(testUser)
                .workout(testWorkout)
                .fileName("photo.jpg")
                .fileData("data".getBytes())
                .uploadedAt(LocalDateTime.now())
                .build();

        responseDTO = new ProgressMediaResponseDTO();
        responseDTO.setId(100L);
        responseDTO.setUserId(1L);
        responseDTO.setWorkoutId(10L);
        responseDTO.setFileName("photo.jpg");
    }

    @Test
    void getMediaByWorkoutType_lowercaseInput_shouldBeAccepted() {
        when(currentUserService.getCurrentUserId()).thenReturn(1L);
        when(mediaRepository.findByUserIdAndWorkoutType(1L, WorkoutType.CARDIO)).thenReturn(List.of(testMedia));
        when(mediaMapper.toResponseList(any())).thenReturn(List.of(responseDTO));

        List<ProgressMediaResponseDTO> result = progressMediaService.getMediaByWorkoutType("cardio");

        assertNotNull(result);
        assertEquals(1, result.size());
        verify(mediaRepository).findByUserIdAndWorkoutType(1L, WorkoutType.CARDIO);
    }

    @Test
    void getMediaByWorkoutType_invalidType_shouldThrowIllegalArgumentException() {
        when(currentUserService.getCurrentUserId()).thenReturn(1L);

        assertThrows(IllegalArgumentException.class,
                () -> progressMediaService.getMediaByWorkoutType("YOGA"));
    }

    @Test
    void uploadMedia_emptyFile_shouldThrowIllegalArgumentException() throws IOException {
        when(currentUserService.getCurrentUserId()).thenReturn(1L);
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(workoutRepository.findById(10L)).thenReturn(Optional.of(testWorkout));
        when(multipartFile.getOriginalFilename()).thenReturn("empty.jpg");
        when(multipartFile.getBytes()).thenReturn(new byte[0]);
        when(mediaRepository.save(any(ProgressMedia.class))).thenReturn(testMedia);
        when(mediaMapper.toResponse(any(ProgressMedia.class))).thenReturn(responseDTO);

        assertThrows(IllegalArgumentException.class,
                () -> progressMediaService.uploadMedia(multipartFile, 10L));

        verify(mediaRepository, never()).save(any());
    }

    @Test
    void uploadMedia_nonImageContentType_shouldThrowIllegalArgumentException() throws IOException {
        when(currentUserService.getCurrentUserId()).thenReturn(1L);
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(workoutRepository.findById(10L)).thenReturn(Optional.of(testWorkout));
        when(multipartFile.getOriginalFilename()).thenReturn("malware.exe");
        when(multipartFile.getBytes()).thenReturn("MZ-binary".getBytes());
        when(mediaRepository.save(any(ProgressMedia.class))).thenReturn(testMedia);
        when(mediaMapper.toResponse(any(ProgressMedia.class))).thenReturn(responseDTO);

        assertThrows(IllegalArgumentException.class,
                () -> progressMediaService.uploadMedia(multipartFile, 10L));

        verify(mediaRepository, never()).save(any());
    }

    @Test
    void uploadMedia_withoutWorkout_savesMediaForCurrentUser() throws IOException {
        when(currentUserService.getCurrentUserId()).thenReturn(1L);
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(multipartFile.getOriginalFilename()).thenReturn("progress.png");
        when(multipartFile.getBytes()).thenReturn("img".getBytes());
        when(mediaRepository.save(any(ProgressMedia.class))).thenReturn(testMedia);
        when(mediaMapper.toResponse(testMedia)).thenReturn(responseDTO);

        ProgressMediaResponseDTO result = progressMediaService.uploadMedia(multipartFile, null);

        assertNotNull(result);
        verify(workoutRepository, never()).findById(any());
        verify(mediaRepository).save(any(ProgressMedia.class));
    }

    @Test
    void uploadMedia_userNotFound_shouldThrowUserNotFoundException() {
        when(currentUserService.getCurrentUserId()).thenReturn(1L);
        when(userRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(UserNotFoundException.class,
                () -> progressMediaService.uploadMedia(multipartFile, null));
    }
}
