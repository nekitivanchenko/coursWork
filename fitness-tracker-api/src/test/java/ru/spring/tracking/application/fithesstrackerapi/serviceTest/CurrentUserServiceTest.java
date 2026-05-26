package ru.spring.tracking.application.fithesstrackerapi.serviceTest;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import ru.spring.tracking.application.fithesstrackerapi.entity.MyUser;
import ru.spring.tracking.application.fithesstrackerapi.security.CustomUserDetails;
import ru.spring.tracking.application.fithesstrackerapi.service.CurrentUserService;
import ru.spring.tracking.application.fithesstrackerapi.utilityClassForTest.TestDataFactory;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CurrentUserServiceTest {

    @Mock
    private Authentication authentication;

    @Mock
    private SecurityContext securityContext;

    private CurrentUserService currentUserService;
    private MyUser testUser;
    private CustomUserDetails userDetails;

    @BeforeEach
    void setUp() {
        currentUserService = new CurrentUserService();
        testUser = TestDataFactory.createMyUser(TestDataFactory.TEST_USER_ID);
        userDetails = new CustomUserDetails(testUser);
        
        SecurityContextHolder.setContext(securityContext);
    }

    @Test
    void getCurrentUserId_AuthenticatedUser_ShouldReturnUserId() {
        when(securityContext.getAuthentication()).thenReturn(authentication);
        when(authentication.getPrincipal()).thenReturn(userDetails);

        Long userId = currentUserService.getCurrentUserId();

        assertEquals(TestDataFactory.TEST_USER_ID, userId);
        verify(securityContext).getAuthentication();
    }

    @Test
    void getCurrentUserId_NotAuthenticated_ShouldThrowSecurityException() {
        when(securityContext.getAuthentication()).thenReturn(null);

        assertThrows(SecurityException.class,
            () -> currentUserService.getCurrentUserId());
    }

    @Test
    void getCurrentUserId_WrongPrincipalType_ShouldThrowSecurityException() {
        when(securityContext.getAuthentication()).thenReturn(authentication);
        when(authentication.getPrincipal()).thenReturn("anonymousUser");

        assertThrows(SecurityException.class,
            () -> currentUserService.getCurrentUserId());
    }

    @Test
    void getCurrentUserDetails_AuthenticatedUser_ShouldReturnUserDetails() {
        when(securityContext.getAuthentication()).thenReturn(authentication);
        when(authentication.getPrincipal()).thenReturn(userDetails);

        CustomUserDetails result = currentUserService.getCurrentUserDetails();

        assertNotNull(result);
        assertEquals(testUser, result.user());
        verify(securityContext).getAuthentication();
    }

    @Test
    void getCurrentUserDetails_NotAuthenticated_ShouldThrowSecurityException() {
        when(securityContext.getAuthentication()).thenReturn(null);

        assertThrows(SecurityException.class,
            () -> currentUserService.getCurrentUserDetails());
    }

    @Test
    void getCurrentUserDetails_WrongPrincipalType_ShouldThrowSecurityException() {
        when(securityContext.getAuthentication()).thenReturn(authentication);
        when(authentication.getPrincipal()).thenReturn("anonymousUser");

        assertThrows(SecurityException.class,
            () -> currentUserService.getCurrentUserDetails());
    }
}