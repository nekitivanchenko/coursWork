package ru.spring.tracking.application.fithesstrackerapi.controllerTest;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import ru.spring.tracking.application.fithesstrackerapi.controller.UserController;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.UserRequestDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.UserResponseDTO;
import ru.spring.tracking.application.fithesstrackerapi.exeptionHandler.GlobalExceptionHandler;
import ru.spring.tracking.application.fithesstrackerapi.service.UserService;
import ru.spring.tracking.application.fithesstrackerapi.utilityClassForTest.TestDataFactory;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class UserControllerWebTest {

    private MockMvc mockMvc;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Mock
    private UserService userService;

    @InjectMocks
    private UserController userController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(userController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void register_shouldReturnCreated() throws Exception {
        UserResponseDTO response = TestDataFactory.createUserResponseDTO(1L);
        when(userService.register(any(UserRequestDTO.class))).thenReturn(response);

        mockMvc.perform(post("/api/v1/users/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"john_doe\",\"email\":\"john@example.com\",\"password\":\"securePass123\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1));
    }

    @Test
    void getAll_shouldReturnOkWithList() throws Exception {
        when(userService.getAll()).thenReturn(List.of(TestDataFactory.createUserResponseDTO(1L)));

        mockMvc.perform(get("/api/v1/users"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1));
    }

    @Test
    void getById_shouldReturnOk() throws Exception {
        when(userService.getById(1L)).thenReturn(TestDataFactory.createUserResponseDTO(1L));

        mockMvc.perform(get("/api/v1/users/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1));
    }

    @Test
    void getById_userNotFound_shouldReturnInternalServerError() throws Exception {
        when(userService.getById(1L)).thenThrow(new RuntimeException("User not found"));

        mockMvc.perform(get("/api/v1/users/1"))
                .andExpect(status().isInternalServerError());
    }

    @Test
    void delete_shouldReturnNoContent() throws Exception {
        doNothing().when(userService).delete(1L);

        mockMvc.perform(delete("/api/v1/users/1"))
                .andExpect(status().isNoContent());
    }

    @Test
    void delete_userNotFound_shouldReturnInternalServerError() throws Exception {
        doThrow(new RuntimeException("User not found")).when(userService).delete(2L);

        mockMvc.perform(delete("/api/v1/users/2"))
                .andExpect(status().isInternalServerError());
    }
}
