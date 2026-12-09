package ru.spring.tracking.application.fithesstrackerapi.serviceTest;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import ru.spring.tracking.application.fithesstrackerapi.config.myExeption.UserNotFoundException;
import ru.spring.tracking.application.fithesstrackerapi.dto.JWT.JwtAuthenticationDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.JWT.RefreshTokenDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.JWT.UserCredentialsDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.UserRequestDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.UserResponseDTO;
import ru.spring.tracking.application.fithesstrackerapi.entity.MyUser;
import ru.spring.tracking.application.fithesstrackerapi.mapper.UserMapper;
import ru.spring.tracking.application.fithesstrackerapi.myEnum.Role;
import ru.spring.tracking.application.fithesstrackerapi.repository.UserRepository;
import ru.spring.tracking.application.fithesstrackerapi.security.jwt.JwtService;
import ru.spring.tracking.application.fithesstrackerapi.service.UserService;

import javax.security.sasl.AuthenticationException;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceGapTest {

    @Mock
    private JwtService jwtService;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserMapper userMapper;

    @InjectMocks
    private UserService userService;

    private MyUser testUser;
    private UserRequestDTO request;

    @BeforeEach
    void setUp() {
        testUser = MyUser.builder()
                .id(1L)
                .username("john_doe")
                .email("john@example.com")
                .password("password123")
                .role(Role.ROLE_USER)
                .build();

        request = UserRequestDTO.builder()
                .username("john_doe")
                .email("john@example.com")
                .password("password123")
                .build();
    }

    @Test
    void getById_whenUserMissing_shouldThrowUserNotFoundException() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(UserNotFoundException.class, () -> userService.getById(99L));
    }

    @Test
    void delete_whenUserMissing_shouldThrowUserNotFoundException() {
        when(userRepository.existsById(99L)).thenReturn(false);

        assertThrows(UserNotFoundException.class, () -> userService.delete(99L));
    }

    @Test
    void register_whenEmailExists_shouldThrowIllegalArgumentException() {
        when(userRepository.existsByUsername(request.getUsername())).thenReturn(false);
        when(userRepository.existsByEmail(request.getEmail())).thenReturn(true);

        assertThrows(IllegalArgumentException.class, () -> userService.register(request));
    }

    @Test
    void register_whenUsernameExists_shouldThrowIllegalArgumentException() {
        when(userRepository.existsByUsername(request.getUsername())).thenReturn(true);

        assertThrows(IllegalArgumentException.class, () -> userService.register(request));
    }

    @Test
    void register_validRequest_encodesPasswordAndReturnsResponse() {
        UserResponseDTO response = UserResponseDTO.builder()
                .id(1L).username("john_doe").email("john@example.com").role(Role.ROLE_USER).build();

        when(userRepository.existsByUsername(request.getUsername())).thenReturn(false);
        when(userRepository.existsByEmail(request.getEmail())).thenReturn(false);
        when(userMapper.toEntity(request)).thenReturn(testUser);
        when(passwordEncoder.encode("password123")).thenReturn("encodedPassword");
        when(userRepository.save(any(MyUser.class))).thenReturn(testUser);
        when(userMapper.toResponse(testUser)).thenReturn(response);

        UserResponseDTO result = userService.register(request);

        assertNotNull(result);
        assertEquals(1L, result.getId());
        verify(passwordEncoder).encode("password123");
        verify(userRepository).save(any(MyUser.class));
    }

    @Test
    void refresh_whenTokenIsNull_shouldThrowAuthenticationException() {
        RefreshTokenDTO dto = new RefreshTokenDTO();
        dto.setRefreshToken(null);

        assertThrows(AuthenticationException.class, () -> userService.refresh(dto));
    }

    @Test
    void refresh_whenTokenIsBlank_shouldThrowAuthenticationException() throws Exception {
        RefreshTokenDTO dto = new RefreshTokenDTO();
        dto.setRefreshToken("   ");
        when(jwtService.validateJwtToken("   ")).thenReturn(false);

        assertThrows(AuthenticationException.class, () -> userService.refresh(dto));
    }

    @Test
    void signIn_whenEmailNotFound_shouldThrowAuthenticationException() {
        UserCredentialsDTO creds = new UserCredentialsDTO("missing@example.com", "password123");
        when(userRepository.findByEmail("missing@example.com")).thenReturn(Optional.empty());

        assertThrows(AuthenticationException.class, () -> userService.singIn(creds));
    }
}
