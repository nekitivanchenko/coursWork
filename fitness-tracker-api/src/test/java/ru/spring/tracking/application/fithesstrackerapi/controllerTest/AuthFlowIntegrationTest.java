package ru.spring.tracking.application.fithesstrackerapi.controllerTest;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("loadtest")
class AuthFlowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    private String uniqueEmail() {
        return "it_" + UUID.randomUUID() + "@example.com";
    }

    private String registerAndSignIn(String email, String password) throws Exception {
        String username = "it_" + UUID.randomUUID().toString().substring(0, 8);
        mockMvc.perform(post("/api/v1/users/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + username + "\",\"email\":\"" + email
                                + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isCreated());

        MvcResult result = mockMvc.perform(post("/api/v1/users/auth/sign-in")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.refreshToken").isNotEmpty())
                .andReturn();

        String body = result.getResponse().getContentAsString();
        int start = body.indexOf("\"token\":\"") + 9;
        return body.substring(start, body.indexOf('"', start));
    }

    @Test
    @DisplayName("Full scenario: registration, sign-in, workout creation and retrieval")
    void fullAuthFlow_createAndReadWorkouts() throws Exception {
        String token = registerAndSignIn(uniqueEmail(), "secret123");
        String auth = "Bearer " + token;

        mockMvc.perform(post("/api/v1/workouts")
                        .header("Authorization", auth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"CARDIO\",\"durationMinutes\":45,\"caloriesBurned\":350}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.type").value("CARDIO"));

        mockMvc.perform(post("/api/v1/workouts")
                        .header("Authorization", auth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"STRENGTH\",\"durationMinutes\":60,\"caloriesBurned\":500}"))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/v1/workouts").header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));

        mockMvc.perform(post("/api/v1/workouts/filter")
                        .header("Authorization", auth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"CARDIO\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].type").value("CARDIO"));
    }

    @Test
    @DisplayName("A request without an authentication token is rejected with 401")
    void requestWithoutToken_returnsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/v1/workouts"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("An invalid token is rejected by the filter with 401")
    void requestWithGarbageToken_returnsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/v1/workouts")
                        .header("Authorization", "Bearer not-a-jwt"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Registering with the same e-mail twice does not create a second user")
    void duplicateRegistration_isRejected() throws Exception {
        String email = uniqueEmail();
        registerAndSignIn(email, "secret123");

        mockMvc.perform(post("/api/v1/users/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"another\",\"email\":\"" + email
                                + "\",\"password\":\"secret123\"}"))
                .andExpect(status().is5xxServerError());
    }

    @Test
    @DisplayName("Registration with a short password is rejected by validation with 400")
    void registerWithShortPassword_returnsBadRequest() throws Exception {
        mockMvc.perform(post("/api/v1/users/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"shorty\",\"email\":\"shorty@example.com\",\"password\":\"123\"}"))
                .andExpect(status().isBadRequest());
    }
}
