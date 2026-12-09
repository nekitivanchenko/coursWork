package ru.spring.tracking.application.fithesstrackerapi.controllerTest;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import ru.spring.tracking.application.fithesstrackerapi.config.myExeption.AccessDeniedException;
import ru.spring.tracking.application.fithesstrackerapi.config.myExeption.WorkoutNotFoundException;
import ru.spring.tracking.application.fithesstrackerapi.controller.WorkoutController;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.WorkoutResponseDTO;
import ru.spring.tracking.application.fithesstrackerapi.exeptionHandler.GlobalExceptionHandler;
import ru.spring.tracking.application.fithesstrackerapi.security.jwt.JwtFilter;
import ru.spring.tracking.application.fithesstrackerapi.service.WorkoutService;
import ru.spring.tracking.application.fithesstrackerapi.utilityClassForTest.TestDataFactory;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = WorkoutController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class WorkoutControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private WorkoutService workoutService;

    @MockitoBean
    private JwtFilter jwtFilter;

    @Test
    void getUserWorkouts_shouldReturnOkWithList() throws Exception {
        List<WorkoutResponseDTO> workouts = List.of(TestDataFactory.createWorkoutResponseDTO(1L));
        when(workoutService.getUserWorkouts()).thenReturn(workouts);

        mockMvc.perform(get("/api/v1/workouts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1));
    }

    @Test
    void createWorkout_shouldReturnCreated() throws Exception {
        WorkoutResponseDTO response = TestDataFactory.createWorkoutResponseDTO(1L);
        when(workoutService.createWorkout(any())).thenReturn(response);

        mockMvc.perform(post("/api/v1/workouts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"CARDIO\",\"durationMinutes\":45,\"caloriesBurned\":350}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1));
    }

    @Test
    void createWorkout_invalidDuration_shouldReturnBadRequest() throws Exception {
        mockMvc.perform(post("/api/v1/workouts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"CARDIO\",\"durationMinutes\":0,\"caloriesBurned\":350}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getWorkoutById_notFound_shouldReturnNotFound() throws Exception {
        when(workoutService.getWorkoutById(1L)).thenThrow(new WorkoutNotFoundException("Workout not found with id: 1"));

        mockMvc.perform(get("/api/v1/workouts/1"))
                .andExpect(status().isNotFound());
    }

    @Test
    void getWorkoutById_accessDenied_shouldReturnForbidden() throws Exception {
        when(workoutService.getWorkoutById(1L)).thenThrow(new AccessDeniedException("Access denied: Workout does not belong to user"));

        mockMvc.perform(get("/api/v1/workouts/1"))
                .andExpect(status().isForbidden());
    }

    @Test
    void updateWorkout_shouldReturnOk() throws Exception {
        WorkoutResponseDTO response = TestDataFactory.createWorkoutResponseDTO(1L);
        when(workoutService.updateWorkout(eq(1L), any())).thenReturn(response);

        mockMvc.perform(put("/api/v1/workouts/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"CARDIO\",\"durationMinutes\":45,\"caloriesBurned\":350}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1));
    }

    @Test
    void updateWorkout_workoutNotFound_shouldReturnNotFound() throws Exception {
        doThrow(new WorkoutNotFoundException("Workout not found with id: 1"))
                .when(workoutService).updateWorkout(eq(1L), any());

        mockMvc.perform(put("/api/v1/workouts/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"CARDIO\",\"durationMinutes\":45,\"caloriesBurned\":350}"))
                .andExpect(status().isNotFound());
    }

    @Test
    void deleteWorkout_shouldReturnNoContent() throws Exception {
        doNothing().when(workoutService).deleteWorkout(1L);

        mockMvc.perform(delete("/api/v1/workouts/1"))
                .andExpect(status().isNoContent());
    }

    @Test
    void deleteWorkout_workoutNotFound_shouldReturnNotFound() throws Exception {
        doThrow(new WorkoutNotFoundException("Workout not found with id: 1"))
                .when(workoutService).deleteWorkout(1L);

        mockMvc.perform(delete("/api/v1/workouts/1"))
                .andExpect(status().isNotFound());
    }
}
