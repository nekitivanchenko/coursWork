package ru.spring.tracking.application.fithesstrackerapi.service.InterfaceForService;

import ru.spring.tracking.application.fithesstrackerapi.dto.JWT.JwtAuthenticationDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.JWT.RefreshTokenDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.JWT.UserCredentialsDTO;

import javax.security.sasl.AuthenticationException;

public interface UserServiceInterface {
    JwtAuthenticationDTO refresh(RefreshTokenDTO refreshTokenDTO) throws Exception;
    JwtAuthenticationDTO singIn(UserCredentialsDTO userCredentialsDTO) throws AuthenticationException;

}
