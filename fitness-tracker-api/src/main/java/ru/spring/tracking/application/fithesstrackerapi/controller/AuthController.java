package ru.spring.tracking.application.fithesstrackerapi.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.spring.tracking.application.fithesstrackerapi.SwaggerInterfaces.AuthControllerDocs;
import ru.spring.tracking.application.fithesstrackerapi.dto.JWT.JwtAuthenticationDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.JWT.RefreshTokenDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.JWT.UserCredentialsDTO;
import ru.spring.tracking.application.fithesstrackerapi.service.UserService;

import javax.security.sasl.AuthenticationException;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/users/auth")
public class AuthController implements AuthControllerDocs {

    private final UserService userService;

    @PostMapping("/sign-in")
    @Override
    public ResponseEntity<JwtAuthenticationDTO> signIn(@RequestBody UserCredentialsDTO userCredentialsDTO) throws AuthenticationException {
        return ResponseEntity.ok(userService.singIn(userCredentialsDTO));
    }

    @PostMapping("/refresh")
    @Override
    public JwtAuthenticationDTO refresh(@RequestBody RefreshTokenDTO refreshTokenDto) throws Exception {
        return userService.refresh(refreshTokenDto);
    }
}