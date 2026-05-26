package ru.spring.tracking.application.fithesstrackerapi.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Request for user registration")
public class UserRequestDTO {

    @NotBlank(message = "Username is required")
    @Size(min = 3, max = 100, message = "Username must be 3-100 characters")
    @Schema(
            description = "Username for the new account",
            example = "john_doe",
            minLength = 3,
            maxLength = 100,
            required = true
    )
    private String username;

    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    @Schema(
            description = "Email address",
            example = "john.doe@example.com",
            format = "email",
            required = true
    )
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    @Schema(
            description = "Password for the account",
            example = "securePassword123",
            minLength = 6,
            required = true
    )
    private String password;
}