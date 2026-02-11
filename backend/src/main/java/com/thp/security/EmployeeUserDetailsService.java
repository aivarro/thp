package com.thp.security;

import com.thp.employee.Employee;
import com.thp.employee.EmployeeRepository;
import jakarta.persistence.EntityNotFoundException;
import java.util.List;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Service;

@Service
public class EmployeeUserDetailsService implements UserDetailsService {
    private final EmployeeRepository employeeRepository;

    public EmployeeUserDetailsService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String username) {
        Employee employee = employeeRepository.findByEmail(username)
            .orElseThrow(() -> new EntityNotFoundException("Employee not found"));

        return new User(
            employee.getEmail(),
            employee.getPasswordHash(),
            List.of(new SimpleGrantedAuthority("ROLE_" + employee.getRole().name()))
        );
    }
}
