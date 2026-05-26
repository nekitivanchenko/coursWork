package ru.spring.tracking.application.fithesstrackerapi.serviceTest;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import ru.spring.tracking.application.fithesstrackerapi.dto.JWT.JwtAuthenticationDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.JWT.RefreshTokenDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.JWT.UserCredentialsDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.UserRequestDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.UserResponseDTO;
import ru.spring.tracking.application.fithesstrackerapi.entity.MyUser;
import ru.spring.tracking.application.fithesstrackerapi.mapper.UserMapper;
import ru.spring.tracking.application.fithesstrackerapi.repository.UserRepository;
import ru.spring.tracking.application.fithesstrackerapi.security.jwt.JwtService;
import ru.spring.tracking.application.fithesstrackerapi.service.UserService;
import ru.spring.tracking.application.fithesstrackerapi.utilityClassForTest.TestDataFactory;

import javax.security.sasl.AuthenticationException;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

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
    private UserRequestDTO testUserRequestDTO;
    private UserResponseDTO testUserResponseDTO;
    private UserCredentialsDTO testUserCredentialsDTO;
    private JwtAuthenticationDTO testJwtAuthDTO;

    @BeforeEach
    void setUp() {
        testUser = TestDataFactory.createMyUser(TestDataFactory.TEST_USER_ID);
        testUserRequestDTO = TestDataFactory.createUserRequestDTO();
        testUserResponseDTO = TestDataFactory.createUserResponseDTO(TestDataFactory.TEST_USER_ID);
        testUserCredentialsDTO = new UserCredentialsDTO();
        testUserCredentialsDTO.setEmail("test@example.com");
        testUserCredentialsDTO.setPassword("password123");

        testJwtAuthDTO = new JwtAuthenticationDTO();
        testJwtAuthDTO.setToken("test-access-token");
        testJwtAuthDTO.setRefreshToken("test-refresh-token");
    }

    @Test
    void register_ValidUser_ShouldReturnResponseDTO() {
        when(userRepository.existsByUsername(testUserRequestDTO.getUsername())).thenReturn(false);
        when(userRepository.existsByEmail(testUserRequestDTO.getEmail())).thenReturn(false);
        when(userMapper.toEntity(testUserRequestDTO)).thenReturn(testUser);
        when(passwordEncoder.encode(anyString())).thenReturn("encodedPassword");
        when(userRepository.save(testUser)).thenReturn(testUser);
        when(userMapper.toResponse(testUser)).thenReturn(testUserResponseDTO);

        UserResponseDTO result = userService.register(testUserRequestDTO);

        assertNotNull(result);
        assertEquals(TestDataFactory.TEST_USER_ID, result.getId());
        verify(userRepository).save(testUser);
        verify(passwordEncoder).encode(anyString());
    }

    @Test
    void register_UsernameExists_ShouldThrowException() {
        when(userRepository.existsByUsername(testUserRequestDTO.getUsername())).thenReturn(true);

        assertThrows(RuntimeException.class,
                () -> userService.register(testUserRequestDTO));
    }

    @Test
    void register_EmailExists_ShouldThrowException() {
        when(userRepository.existsByUsername(testUserRequestDTO.getUsername())).thenReturn(false);
        when(userRepository.existsByEmail(testUserRequestDTO.getEmail())).thenReturn(true);

        assertThrows(RuntimeException.class,
                () -> userService.register(testUserRequestDTO));
    }

    @Test
    void getAll_ShouldReturnList() {
        List<MyUser> users = Arrays.asList(testUser);
        List<UserResponseDTO> responseList = Arrays.asList(testUserResponseDTO);

        when(userRepository.findAll()).thenReturn(users);
        when(userMapper.toResponseList(users)).thenReturn(responseList);

        List<UserResponseDTO> result = userService.getAll();

        assertNotNull(result);
        assertEquals(1, result.size());
        verify(userRepository).findAll();
    }

    @Test
    void getById_ValidId_ShouldReturnUser() {
        when(userRepository.findById(TestDataFactory.TEST_USER_ID)).thenReturn(Optional.of(testUser));
        when(userMapper.toResponse(testUser)).thenReturn(testUserResponseDTO);

        UserResponseDTO result = userService.getById(TestDataFactory.TEST_USER_ID);

        assertNotNull(result);
        assertEquals(TestDataFactory.TEST_USER_ID, result.getId());
        verify(userRepository).findById(TestDataFactory.TEST_USER_ID);
    }

    @Test
    void getById_UserNotFound_ShouldThrowException() {
        when(userRepository.findById(anyLong())).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class,
                () -> userService.getById(TestDataFactory.TEST_USER_ID));
    }

    @Test
    void signIn_ValidCredentials_ShouldReturnJwtAuthDTO() throws AuthenticationException {
        when(userRepository.findByEmail(testUserCredentialsDTO.getEmail())).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches(testUserCredentialsDTO.getPassword(), testUser.getPassword())).thenReturn(true);
        when(jwtService.generateAuthToken(testUser.getEmail())).thenReturn(testJwtAuthDTO);

        JwtAuthenticationDTO result = userService.singIn(testUserCredentialsDTO);

        assertNotNull(result);
        assertEquals("test-access-token", result.getToken());
        verify(userRepository).findByEmail(testUserCredentialsDTO.getEmail());
    }

    @Test
    void signIn_InvalidPassword_ShouldThrowAuthenticationException() throws AuthenticationException {
        when(userRepository.findByEmail(testUserCredentialsDTO.getEmail())).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches(testUserCredentialsDTO.getPassword(), testUser.getPassword())).thenReturn(false);

        assertThrows(AuthenticationException.class,
                () -> userService.singIn(testUserCredentialsDTO));
    }

    @Test
    void signIn_UserNotFound_ShouldThrowAuthenticationException() throws AuthenticationException {
        when(userRepository.findByEmail(testUserCredentialsDTO.getEmail())).thenReturn(Optional.empty());

        assertThrows(AuthenticationException.class,
                () -> userService.singIn(testUserCredentialsDTO));
    }

    @Test
    void refresh_ValidToken_ShouldReturnNewTokens() throws Exception {
        RefreshTokenDTO refreshTokenDTO = new RefreshTokenDTO();
        refreshTokenDTO.setRefreshToken("valid-refresh-token");

        when(jwtService.validateJwtToken("valid-refresh-token")).thenReturn(true);
        when(jwtService.getEmailFromToken("valid-refresh-token")).thenReturn("test@example.com");
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(testUser));
        when(jwtService.refreshBaseToken(testUser.getEmail(), "valid-refresh-token")).thenReturn(testJwtAuthDTO);

        JwtAuthenticationDTO result = userService.refresh(refreshTokenDTO);

        assertNotNull(result);
        verify(jwtService).validateJwtToken("valid-refresh-token");
        verify(jwtService).refreshBaseToken(testUser.getEmail(), "valid-refresh-token");
    }

    @Test
    void refresh_InvalidToken_ShouldThrowException() throws Exception {
        RefreshTokenDTO refreshTokenDTO = new RefreshTokenDTO();
        refreshTokenDTO.setRefreshToken("invalid-refresh-token");

        when(jwtService.validateJwtToken("invalid-refresh-token")).thenReturn(false);

        assertThrows(AuthenticationException.class,
                () -> userService.refresh(refreshTokenDTO));
    }

    @Test
    void delete_ValidId_ShouldDeleteUser() {
        when(userRepository.existsById(TestDataFactory.TEST_USER_ID)).thenReturn(true);
        doNothing().when(userRepository).deleteById(TestDataFactory.TEST_USER_ID);

        userService.delete(TestDataFactory.TEST_USER_ID);

        verify(userRepository).deleteById(TestDataFactory.TEST_USER_ID);
    }

    @Test
    void delete_UserNotFound_ShouldThrowException() {
        when(userRepository.existsById(TestDataFactory.TEST_USER_ID)).thenReturn(false);

        assertThrows(RuntimeException.class,
                () -> userService.delete(TestDataFactory.TEST_USER_ID));
    }
}