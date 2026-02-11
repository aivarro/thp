package com.thp.auth;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.thp.employee.Employee;
import com.thp.employee.EmployeeRepository;
import com.thp.employee.Role;
import com.thp.security.JwtService;
import jakarta.persistence.EntityNotFoundException;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.Authentication;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {
    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private EmployeeRepository employeeRepository;

    @Mock
    private JwtService jwtService;

    @Mock
    private Authentication authentication;

    private AuthService authService;

    @BeforeEach
    void setUp() {
        authService = new AuthService(authenticationManager, employeeRepository, jwtService);
    }

    @Test
    void testLoginSuccess() {
        // Arrange
        LoginRequest loginRequest = new LoginRequest("test@example.com", "password");
        Employee employee = new Employee();
        employee.setId(1L);
        employee.setEmail("test@example.com");
        employee.setFirstName("John");
        employee.setLastName("Doe");
        employee.setRole(Role.BASIC);

        when(authenticationManager.authenticate(any()))
            .thenReturn(authentication);
        when(authentication.getName())
            .thenReturn("test@example.com");
        when(employeeRepository.findByEmail("test@example.com"))
            .thenReturn(Optional.of(employee));
        when(jwtService.generateToken(employee))
            .thenReturn("jwt-token");

        // Act
        LoginResponse response = authService.login(loginRequest);

        // Assert
        assertNotNull(response);
        assertEquals("jwt-token", response.getToken());
        assertEquals("test@example.com", response.getEmail());
        assertEquals("John", response.getFirstName());
        assertEquals("Doe", response.getLastName());
        assertEquals(Role.BASIC, response.getRole());
        verify(authenticationManager).authenticate(any());
        verify(employeeRepository).findByEmail("test@example.com");
        verify(jwtService).generateToken(employee);
    }

    @Test
    void testLoginWithInvalidCredentials() {
        // Arrange
        LoginRequest loginRequest = new LoginRequest("test@example.com", "wrongpassword");
        when(authenticationManager.authenticate(any()))
            .thenThrow(new org.springframework.security.core.AuthenticationException("Invalid credentials") {});

        // Act & Assert
        assertThrows(org.springframework.security.core.AuthenticationException.class,
            () -> authService.login(loginRequest));
    }

    @Test
    void testLoginWithNonExistentEmployee() {
        // Arrange
        LoginRequest loginRequest = new LoginRequest("nonexistent@example.com", "password");
        when(authenticationManager.authenticate(any()))
            .thenReturn(authentication);
        when(authentication.getName())
            .thenReturn("nonexistent@example.com");
        when(employeeRepository.findByEmail("nonexistent@example.com"))
            .thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(EntityNotFoundException.class,
            () -> authService.login(loginRequest));
    }

    @Test
    void testLoginWithAdminRole() {
        // Arrange
        LoginRequest loginRequest = new LoginRequest("admin@example.com", "password");
        Employee employee = new Employee();
        employee.setId(1L);
        employee.setEmail("admin@example.com");
        employee.setFirstName("Admin");
        employee.setLastName("User");
        employee.setRole(Role.ADMIN);

        when(authenticationManager.authenticate(any()))
            .thenReturn(authentication);
        when(authentication.getName())
            .thenReturn("admin@example.com");
        when(employeeRepository.findByEmail("admin@example.com"))
            .thenReturn(Optional.of(employee));
        when(jwtService.generateToken(employee))
            .thenReturn("admin-token");

        // Act
        LoginResponse response = authService.login(loginRequest);

        // Assert
        assertEquals(Role.ADMIN, response.getRole());
    }
}
