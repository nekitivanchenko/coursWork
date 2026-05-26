package ru.spring.tracking.application.fithesstrackerapi.dto.JWT;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserCredentialsDTO {
    private String email;
    private String password;
}
