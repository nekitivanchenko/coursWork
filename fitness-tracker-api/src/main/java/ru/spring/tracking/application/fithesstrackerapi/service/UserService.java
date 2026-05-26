package ru.spring.tracking.application.fithesstrackerapi.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import ru.spring.tracking.application.fithesstrackerapi.dto.JWT.JwtAuthenticationDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.JWT.RefreshTokenDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.JWT.UserCredentialsDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.request.UserRequestDTO;
import ru.spring.tracking.application.fithesstrackerapi.dto.response.UserResponseDTO;
import ru.spring.tracking.application.fithesstrackerapi.mapper.UserMapper;
import ru.spring.tracking.application.fithesstrackerapi.entity.MyUser;
import ru.spring.tracking.application.fithesstrackerapi.repository.UserRepository;
import ru.spring.tracking.application.fithesstrackerapi.security.jwt.JwtService;
import ru.spring.tracking.application.fithesstrackerapi.service.InterfaceForService.UserServiceInterface;

import javax.security.sasl.AuthenticationException;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService implements UserServiceInterface {
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    private final UserMapper userMapper;

    public UserResponseDTO register(UserRequestDTO request) {
        if (userRepository.existsByUsername(request.getUsername())) 
            throw new RuntimeException("Username exists");
        if (userRepository.existsByEmail(request.getEmail())) 
            throw new RuntimeException("Email exists");

        MyUser user = userMapper.toEntity(request);
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        return userMapper.toResponse(userRepository.save(user));
    }
    
    public List<UserResponseDTO> getAll() {
        return userMapper.toResponseList(userRepository.findAll());
    }
    
    public UserResponseDTO getById(Long id) {
        return userMapper.toResponse(userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found")));
    }

    @Override
    public JwtAuthenticationDTO singIn(UserCredentialsDTO userCredentialsDTO) throws AuthenticationException {
        MyUser user = findByCredentials(userCredentialsDTO);
        return jwtService.generateAuthToken(user.getEmail()) ;
    }

    @Override
    public JwtAuthenticationDTO refresh(RefreshTokenDTO refreshTokenDTO) throws Exception {
        String refreshToken = refreshTokenDTO.getRefreshToken();
        if(refreshToken != null && jwtService.validateJwtToken(refreshToken)) {
            MyUser user = findByEmail(jwtService.getEmailFromToken(refreshToken));
            return jwtService.refreshBaseToken(user.getEmail(), refreshToken);
        }
        throw new AuthenticationException("Invalid refresh token");
    }
    
    public void delete(Long id) {
        if (!userRepository.existsById(id)) 
            throw new RuntimeException("User not found");
        userRepository.deleteById(id);
    }

    private MyUser findByCredentials(UserCredentialsDTO userCredentialsDTO) throws AuthenticationException {
        Optional<MyUser> optionalUser = userRepository.findByEmail(userCredentialsDTO.getEmail());
        if(optionalUser.isPresent()) {
            MyUser user = optionalUser.get();
            if(passwordEncoder.matches(userCredentialsDTO.getPassword(), user.getPassword()))
                return user;
        }

        throw new AuthenticationException("Email or password is not correct.");
    }

    private MyUser findByEmail(String email) throws Exception {
        return userRepository.findByEmail(email).orElseThrow(() -> new Exception(String.format("User with %s email not found.", email)));
    }
}