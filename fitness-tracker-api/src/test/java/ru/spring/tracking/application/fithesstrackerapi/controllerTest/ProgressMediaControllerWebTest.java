package ru.spring.tracking.application.fithesstrackerapi.controllerTest;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import ru.spring.tracking.application.fithesstrackerapi.config.myExeption.AccessDeniedException;
import ru.spring.tracking.application.fithesstrackerapi.config.myExeption.ProgressMediaNotFoundException;
import ru.spring.tracking.application.fithesstrackerapi.config.myExeption.WorkoutNotFoundException;
import ru.spring.tracking.application.fithesstrackerapi.controller.ProgressMediaController;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.ProgressMediaResponseDTO;
import ru.spring.tracking.application.fithesstrackerapi.exeptionHandler.GlobalExceptionHandler;
import ru.spring.tracking.application.fithesstrackerapi.service.ProgressMediaService;
import ru.spring.tracking.application.fithesstrackerapi.utilityClassForTest.TestDataFactory;

import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class ProgressMediaControllerWebTest {

    private MockMvc mockMvc;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Mock
    private ProgressMediaService progressMediaService;

    @InjectMocks
    private ProgressMediaController progressMediaController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(progressMediaController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void getUserMedia_shouldReturnOkWithList() throws Exception {
        when(progressMediaService.getUserMedia()).thenReturn(List.of(TestDataFactory.createProgressMediaResponseDTO(1L)));

        mockMvc.perform(get("/api/v1/media"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1));
    }

    @Test
    void getMediaByWorkoutType_shouldReturnOk() throws Exception {
        when(progressMediaService.getMediaByWorkoutType("CARDIO")).thenReturn(List.of(TestDataFactory.createProgressMediaResponseDTO(1L)));

        mockMvc.perform(get("/api/v1/media/type/CARDIO"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1));
    }

    @Test
    void getMediaByWorkoutType_invalidType_shouldReturnBadRequest() throws Exception {
        when(progressMediaService.getMediaByWorkoutType("INVALID"))
                .thenThrow(new IllegalArgumentException("Invalid workout type: INVALID"));

        mockMvc.perform(get("/api/v1/media/type/INVALID"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getMediaByWorkoutType_workoutNotFound_shouldReturnNotFound() throws Exception {
        when(progressMediaService.getMediaByWorkoutType("CARDIO"))
                .thenThrow(new WorkoutNotFoundException("Workout not found with id: null"));

        mockMvc.perform(get("/api/v1/media/type/CARDIO"))
                .andExpect(status().isNotFound());
    }

    @Test
    void getMediaByWorkout_shouldReturnOk() throws Exception {
        when(progressMediaService.getWorkoutMedia(1L)).thenReturn(List.of(TestDataFactory.createProgressMediaResponseDTO(1L)));

        mockMvc.perform(get("/api/v1/media/workout/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1));
    }

    @Test
    void getMediaByWorkout_workoutNotFound_shouldReturnNotFound() throws Exception {
        when(progressMediaService.getWorkoutMedia(1L))
                .thenThrow(new WorkoutNotFoundException("Workout not found with id: 1"));

        mockMvc.perform(get("/api/v1/media/workout/1"))
                .andExpect(status().isNotFound());
    }

    @Test
    void getMediaById_shouldReturnOk() throws Exception {
        when(progressMediaService.getMediaById(1L)).thenReturn(TestDataFactory.createProgressMediaResponseDTO(1L));

        mockMvc.perform(get("/api/v1/media/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1));
    }

    @Test
    void getMediaById_notFound_shouldReturnNotFound() throws Exception {
        when(progressMediaService.getMediaById(1L))
                .thenThrow(new ProgressMediaNotFoundException("Media not found with id: 1"));

        mockMvc.perform(get("/api/v1/media/1"))
                .andExpect(status().isNotFound());
    }

    @Test
    void getMediaById_accessDenied_shouldReturnForbidden() throws Exception {
        when(progressMediaService.getMediaById(1L))
                .thenThrow(new AccessDeniedException("Access denied: Media does not belong to user"));

        mockMvc.perform(get("/api/v1/media/1"))
                .andExpect(status().isForbidden());
    }

    @Test
    void uploadMedia_shouldReturnCreated() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "test.jpg",
                MediaType.IMAGE_JPEG_VALUE,
                "test-data".getBytes(StandardCharsets.UTF_8));

        when(progressMediaService.uploadMedia(any(), eq(1L)))
                .thenReturn(TestDataFactory.createProgressMediaResponseDTO(1L));

        mockMvc.perform(multipart("/api/v1/media")
                        .file(file)
                        .param("workoutId", "1"))
                .andExpect(status().isCreated());
    }

    @Test
    void downloadMedia_shouldReturnOk() throws Exception {
        when(progressMediaService.downloadMedia(1L)).thenReturn("test-image-data".getBytes(StandardCharsets.UTF_8));

        mockMvc.perform(get("/api/v1/media/1/download"))
                .andExpect(status().isOk());
    }

    @Test
    void deleteMedia_shouldReturnNoContent() throws Exception {
        doNothing().when(progressMediaService).deleteMedia(1L);

        mockMvc.perform(delete("/api/v1/media/1"))
                .andExpect(status().isNoContent());
    }

    @Test
    void deleteMedia_notFound_shouldReturnNotFound() throws Exception {
        doThrow(new ProgressMediaNotFoundException("Media not found with id: 1"))
                .when(progressMediaService).deleteMedia(1L);

        mockMvc.perform(delete("/api/v1/media/1"))
                .andExpect(status().isNotFound());
    }
}
