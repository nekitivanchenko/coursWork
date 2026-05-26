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
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.multipart.MultipartFile;
import ru.spring.tracking.application.fithesstrackerapi.config.myExeption.ProgressMediaNotFoundException;
import ru.spring.tracking.application.fithesstrackerapi.config.myExeption.UserNotFoundException;
import ru.spring.tracking.application.fithesstrackerapi.config.myExeption.WorkoutNotFoundException;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.ProgressMediaCriteriaDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.ProgressMediaResponseDTO;
import ru.spring.tracking.application.fithesstrackerapi.entity.MyUser;
import ru.spring.tracking.application.fithesstrackerapi.entity.ProgressMedia;
import ru.spring.tracking.application.fithesstrackerapi.entity.Workout;
import ru.spring.tracking.application.fithesstrackerapi.mapper.ProgressMediaMapper;
import ru.spring.tracking.application.fithesstrackerapi.repository.ProgressMediaRepository;
import ru.spring.tracking.application.fithesstrackerapi.repository.UserRepository;
import ru.spring.tracking.application.fithesstrackerapi.repository.WorkoutRepository;
import ru.spring.tracking.application.fithesstrackerapi.service.CurrentUserService;
import ru.spring.tracking.application.fithesstrackerapi.service.ProgressMediaService;
import ru.spring.tracking.application.fithesstrackerapi.utilityClassForTest.TestDataFactory;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProgressMediaServiceTest {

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
    private ProgressMediaResponseDTO testMediaResponseDTO;

    @BeforeEach
    void setUp() {
        testUser = TestDataFactory.createMyUser(TestDataFactory.TEST_USER_ID);
        testWorkout = TestDataFactory.createWorkout(TestDataFactory.TEST_WORKOUT_ID, testUser);
        testMedia = TestDataFactory.createProgressMedia(TestDataFactory.TEST_MEDIA_ID, testUser, testWorkout);
        testMediaResponseDTO = TestDataFactory.createProgressMediaResponseDTO(TestDataFactory.TEST_MEDIA_ID);
    }

    @Test
    void findWithCriteria_ShouldReturnPage() {
        ProgressMediaCriteriaDTO criteria = TestDataFactory.createProgressMediaCriteriaDTO();
        Pageable pageable = PageRequest.of(0, 10);
        List<ProgressMedia> mediaList = Arrays.asList(testMedia);
        Page<ProgressMedia> mediaPage = TestDataFactory.createPage(mediaList, pageable);

        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(mediaRepository.findAll(any(Specification.class), any(Pageable.class))).thenReturn(mediaPage);
        when(mediaMapper.toResponse(any(ProgressMedia.class))).thenReturn(testMediaResponseDTO);

        Page<ProgressMediaResponseDTO> result = progressMediaService.findWithCriteria(criteria, pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
        verify(mediaRepository).findAll(any(Specification.class), any(Pageable.class));
    }

    @Test
    void getMediaByWorkoutType_ShouldReturnList() {
        String workoutType = "CARDIO";
        List<ProgressMedia> mediaList = Arrays.asList(testMedia);
        List<ProgressMediaResponseDTO> responseList = Arrays.asList(testMediaResponseDTO);

        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(mediaRepository.findByUserIdAndWorkoutType(anyLong(), any())).thenReturn(mediaList);
        when(mediaMapper.toResponseList(mediaList)).thenReturn(responseList);

        List<ProgressMediaResponseDTO> result = progressMediaService.getMediaByWorkoutType(workoutType);

        assertNotNull(result);
        assertEquals(1, result.size());
        verify(mediaRepository).findByUserIdAndWorkoutType(TestDataFactory.TEST_USER_ID,
                ru.spring.tracking.application.fithesstrackerapi.myEnum.WorkoutType.CARDIO);
    }

    @Test
    void getMediaByWorkoutType_InvalidType_ShouldThrowException() {
        String invalidType = "INVALID_TYPE";

        assertThrows(IllegalArgumentException.class,
                () -> progressMediaService.getMediaByWorkoutType(invalidType));
    }

    @Test
    void getUserMedia_ShouldReturnList() {
        List<ProgressMedia> mediaList = Arrays.asList(testMedia);
        List<ProgressMediaResponseDTO> responseList = Arrays.asList(testMediaResponseDTO);

        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(mediaRepository.findByUserId(TestDataFactory.TEST_USER_ID)).thenReturn(mediaList);
        when(mediaMapper.toResponseList(mediaList)).thenReturn(responseList);

        List<ProgressMediaResponseDTO> result = progressMediaService.getUserMedia();

        assertNotNull(result);
        assertEquals(1, result.size());
        verify(mediaRepository).findByUserId(TestDataFactory.TEST_USER_ID);
    }

    @Test
    void getWorkoutMedia_ValidWorkout_ShouldReturnList() {
        List<ProgressMedia> mediaList = Arrays.asList(testMedia);
        List<ProgressMediaResponseDTO> responseList = Arrays.asList(testMediaResponseDTO);

        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(workoutRepository.findById(TestDataFactory.TEST_WORKOUT_ID)).thenReturn(Optional.of(testWorkout));
        when(mediaRepository.findByUserIdAndWorkoutId(TestDataFactory.TEST_USER_ID, TestDataFactory.TEST_WORKOUT_ID))
                .thenReturn(mediaList);
        when(mediaMapper.toResponseList(mediaList)).thenReturn(responseList);

        List<ProgressMediaResponseDTO> result = progressMediaService.getWorkoutMedia(TestDataFactory.TEST_WORKOUT_ID);

        assertNotNull(result);
        assertEquals(1, result.size());
        verify(workoutRepository).findById(TestDataFactory.TEST_WORKOUT_ID);
    }

    @Test
    void getWorkoutMedia_WorkoutNotFound_ShouldThrowException() {
        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(workoutRepository.findById(anyLong())).thenReturn(Optional.empty());

        assertThrows(WorkoutNotFoundException.class,
                () -> progressMediaService.getWorkoutMedia(TestDataFactory.TEST_WORKOUT_ID));
    }

    @Test
    void getWorkoutMedia_UnauthorizedAccess_ShouldThrowAccessDeniedException() {
        MyUser otherUser = TestDataFactory.createMyUser(999L);
        Workout otherUserWorkout = TestDataFactory.createWorkout(TestDataFactory.TEST_WORKOUT_ID, otherUser);

        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(workoutRepository.findById(TestDataFactory.TEST_WORKOUT_ID)).thenReturn(Optional.of(otherUserWorkout));

        assertThrows(AccessDeniedException.class,
                () -> progressMediaService.getWorkoutMedia(TestDataFactory.TEST_WORKOUT_ID));
    }

    @Test
    void getMediaById_ValidMedia_ShouldReturnDTO() {
        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(mediaRepository.findById(TestDataFactory.TEST_MEDIA_ID)).thenReturn(Optional.of(testMedia));
        when(mediaMapper.toResponse(testMedia)).thenReturn(testMediaResponseDTO);

        ProgressMediaResponseDTO result = progressMediaService.getMediaById(TestDataFactory.TEST_MEDIA_ID);

        assertNotNull(result);
        assertEquals(TestDataFactory.TEST_MEDIA_ID, result.getId());
        verify(mediaRepository).findById(TestDataFactory.TEST_MEDIA_ID);
    }

    @Test
    void getMediaById_MediaNotFound_ShouldThrowException() {
        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(mediaRepository.findById(anyLong())).thenReturn(Optional.empty());

        assertThrows(ProgressMediaNotFoundException.class,
                () -> progressMediaService.getMediaById(TestDataFactory.TEST_MEDIA_ID));
    }

    @Test
    void getMediaById_UnauthorizedAccess_ShouldThrowAccessDeniedException() {
        MyUser otherUser = TestDataFactory.createMyUser(999L);
        ProgressMedia otherUserMedia = TestDataFactory.createProgressMedia(TestDataFactory.TEST_MEDIA_ID, otherUser);

        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(mediaRepository.findById(TestDataFactory.TEST_MEDIA_ID)).thenReturn(Optional.of(otherUserMedia));

        assertThrows(AccessDeniedException.class,
                () -> progressMediaService.getMediaById(TestDataFactory.TEST_MEDIA_ID));
    }

    @Test
    void uploadMedia_ValidData_ShouldReturnDTO() throws IOException {
        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(userRepository.findById(TestDataFactory.TEST_USER_ID)).thenReturn(Optional.of(testUser));
        when(workoutRepository.findById(TestDataFactory.TEST_WORKOUT_ID)).thenReturn(Optional.of(testWorkout));
        when(multipartFile.getOriginalFilename()).thenReturn("test.jpg");
        when(multipartFile.getBytes()).thenReturn("test data".getBytes());
        when(mediaRepository.save(any(ProgressMedia.class))).thenReturn(testMedia);
        when(mediaMapper.toResponse(testMedia)).thenReturn(testMediaResponseDTO);

        ProgressMediaResponseDTO result = progressMediaService.uploadMedia(multipartFile, TestDataFactory.TEST_WORKOUT_ID);

        assertNotNull(result);
        verify(mediaRepository).save(any(ProgressMedia.class));
    }

    @Test
    void uploadMedia_UserNotFound_ShouldThrowException() {
        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(userRepository.findById(TestDataFactory.TEST_USER_ID)).thenReturn(Optional.empty());

        assertThrows(UserNotFoundException.class,
                () -> progressMediaService.uploadMedia(multipartFile, TestDataFactory.TEST_WORKOUT_ID));
    }

    @Test
    void uploadMedia_WorkoutNotFound_ShouldThrowException() {
        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(userRepository.findById(TestDataFactory.TEST_USER_ID)).thenReturn(Optional.of(testUser));
        when(workoutRepository.findById(TestDataFactory.TEST_WORKOUT_ID)).thenReturn(Optional.empty());

        assertThrows(WorkoutNotFoundException.class,
                () -> progressMediaService.uploadMedia(multipartFile, TestDataFactory.TEST_WORKOUT_ID));
    }

    @Test
    void downloadMedia_ValidMedia_ShouldReturnFileData() {
        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(mediaRepository.findById(TestDataFactory.TEST_MEDIA_ID)).thenReturn(Optional.of(testMedia));

        byte[] result = progressMediaService.downloadMedia(TestDataFactory.TEST_MEDIA_ID);

        assertNotNull(result);
        assertEquals("test_image_data", new String(result));
    }

    @Test
    void deleteMedia_ValidMedia_ShouldDelete() {
        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(mediaRepository.findById(TestDataFactory.TEST_MEDIA_ID)).thenReturn(Optional.of(testMedia));
        doNothing().when(mediaRepository).delete(testMedia);

        progressMediaService.deleteMedia(TestDataFactory.TEST_MEDIA_ID);

        verify(mediaRepository).delete(testMedia);
    }

    @Test
    void deleteMedia_UnauthorizedAccess_ShouldThrowAccessDeniedException() {
        MyUser otherUser = TestDataFactory.createMyUser(999L);
        ProgressMedia otherUserMedia = TestDataFactory.createProgressMedia(TestDataFactory.TEST_MEDIA_ID, otherUser);

        when(currentUserService.getCurrentUserId()).thenReturn(TestDataFactory.TEST_USER_ID);
        when(mediaRepository.findById(TestDataFactory.TEST_MEDIA_ID)).thenReturn(Optional.of(otherUserMedia));

        assertThrows(AccessDeniedException.class,
                () -> progressMediaService.deleteMedia(TestDataFactory.TEST_MEDIA_ID));
    }
}