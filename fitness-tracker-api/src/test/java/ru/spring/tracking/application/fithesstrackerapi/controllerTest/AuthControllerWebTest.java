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
import ru.spring.tracking.application.fithesstrackerapi.controller.AuthController;
import ru.spring.tracking.application.fithesstrackerapi.dto.JWT.JwtAuthenticationDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.JWT.RefreshTokenDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.JWT.UserCredentialsDTO;
import ru.spring.tracking.application.fithesstrackerapi.exeptionHandler.GlobalExceptionHandler;
import ru.spring.tracking.application.fithesstrackerapi.service.UserService;

import javax.security.sasl.AuthenticationException;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class AuthControllerWebTest {

    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Mock
    private UserService userService;

    @InjectMocks
    private AuthController authController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(authController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void signIn_withValidCredentials_returnsToken() throws Exception {
        UserCredentialsDTO creds = new UserCredentialsDTO("john@example.com", "password123");
        JwtAuthenticationDTO tokens = JwtAuthenticationDTO.builder()
                .token("access-token")
                .refreshToken("refresh-token")
                .build();

        when(userService.singIn(any(UserCredentialsDTO.class))).thenReturn(tokens);

        mockMvc.perform(post("/api/v1/users/auth/sign-in")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(creds)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("access-token"))
                .andExpect(jsonPath("$.refreshToken").value("refresh-token"));
    }

    @Test
    void signIn_withInvalidCredentials_shouldReturn401() throws Exception {
        UserCredentialsDTO creds = new UserCredentialsDTO("john@example.com", "wrong");

        when(userService.singIn(any(UserCredentialsDTO.class)))
                .thenThrow(new AuthenticationException("Email or password is not correct."));

        mockMvc.perform(post("/api/v1/users/auth/sign-in")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(creds)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Authentication failed"))
                .andExpect(jsonPath("$.message").value("Email or password is not correct."));
    }

    @Test
    void refresh_withInvalidToken_shouldReturn401() throws Exception {
        RefreshTokenDTO refresh = new RefreshTokenDTO("bad-refresh-token");

        when(userService.refresh(any(RefreshTokenDTO.class)))
                .thenThrow(new AuthenticationException("Invalid refresh token"));

        mockMvc.perform(post("/api/v1/users/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(refresh)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Authentication failed"));
    }

    @Test
    void signIn_withEmptyBody_shouldReturn400ValidationError() throws Exception {
        mockMvc.perform(post("/api/v1/users/auth/sign-in")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }
}
