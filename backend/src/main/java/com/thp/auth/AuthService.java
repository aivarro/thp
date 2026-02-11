package com.thp.auth;

import com.thp.employee.Employee;
import com.thp.employee.EmployeeRepository;
import com.thp.security.JwtService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final AuthenticationManager authenticationManager;
    private final EmployeeRepository employeeRepository;
    private final JwtService jwtService;

    public AuthService(
        AuthenticationManager authenticationManager,
        EmployeeRepository employeeRepository,
        JwtService jwtService
    ) {
        this.authenticationManager = authenticationManager;
        this.employeeRepository = employeeRepository;
        this.jwtService = jwtService;
    }

    public LoginResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        String email = authentication.getName();
        Employee employee = employeeRepository.findByEmail(email)
            .orElseThrow(() -> new EntityNotFoundException("Employee not found"));

        String token = jwtService.generateToken(employee);
        return new LoginResponse(
            token,
            employee.getId(),
            employee.getEmail(),
            employee.getFirstName(),
            employee.getLastName(),
            employee.getRole()
        );
    }
}
