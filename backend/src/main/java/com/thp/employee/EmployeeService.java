package com.thp.employee;

import com.thp.employee.dto.CommentUpdateRequest;
import com.thp.employee.dto.EmployeeCreateRequest;
import com.thp.employee.dto.EmployeeResponse;
import com.thp.employee.dto.EmployeeUpdateRequest;
import com.thp.security.SecurityUtils;
import jakarta.persistence.EntityNotFoundException;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class EmployeeService {
    private final EmployeeRepository employeeRepository;
    private final EmailGenerator emailGenerator;
    private final PasswordEncoder passwordEncoder;

    public EmployeeService(
        EmployeeRepository employeeRepository,
        EmailGenerator emailGenerator,
        PasswordEncoder passwordEncoder
    ) {
        this.employeeRepository = employeeRepository;
        this.emailGenerator = emailGenerator;
        this.passwordEncoder = passwordEncoder;
    }

    public List<EmployeeResponse> getAll(String query) {
        List<Employee> employees;
        if (query == null || query.isBlank()) {
            employees = employeeRepository.findAll(Sort.by("id"));
        } else {
            employees = employeeRepository
                .findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
                    query,
                    query,
                    query
                );
        }

        return employees.stream()
            .map(EmployeeResponse::from)
            .collect(Collectors.toList());
    }

    public EmployeeResponse getById(Long id) {
        Employee employee = employeeRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Employee not found"));
        return EmployeeResponse.from(employee);
    }

    public EmployeeResponse getCurrentEmployee() {
        String email = SecurityUtils.getCurrentUserEmail();
        Employee employee = employeeRepository.findByEmail(email)
            .orElseThrow(() -> new EntityNotFoundException("Employee not found"));
        return EmployeeResponse.from(employee);
    }

    public EmployeeResponse create(EmployeeCreateRequest request) {
        Employee employee = new Employee();
        employee.setFirstName(request.getFirstName());
        employee.setLastName(request.getLastName());
        employee.setComment(request.getComment());
        employee.setRole(request.getRole());
        employee.setEmail(emailGenerator.generateUniqueEmail(
            request.getFirstName(),
            request.getLastName()
        ));
        employee.setPasswordHash(passwordEncoder.encode(request.getPassword()));

        return EmployeeResponse.from(employeeRepository.save(employee));
    }

    public EmployeeResponse update(Long id, EmployeeUpdateRequest request) {
        Employee employee = employeeRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Employee not found"));

        boolean nameChanged = !employee.getFirstName().equals(request.getFirstName())
            || !employee.getLastName().equals(request.getLastName());

        employee.setFirstName(request.getFirstName());
        employee.setLastName(request.getLastName());
        employee.setComment(request.getComment());
        employee.setRole(request.getRole());

        if (nameChanged) {
            employee.setEmail(emailGenerator.generateUniqueEmail(
                request.getFirstName(),
                request.getLastName(),
                employee.getId()
            ));
        }

        return EmployeeResponse.from(employeeRepository.save(employee));
    }

    public void delete(Long id) {
        if (!employeeRepository.existsById(id)) {
            throw new EntityNotFoundException("Employee not found");
        }
        employeeRepository.deleteById(id);
    }

    public EmployeeResponse updateOwnComment(CommentUpdateRequest request) {
        String email = SecurityUtils.getCurrentUserEmail();
        Employee employee = employeeRepository.findByEmail(email)
            .orElseThrow(() -> new EntityNotFoundException("Employee not found"));
        employee.setComment(request.getComment());
        return EmployeeResponse.from(employeeRepository.save(employee));
    }
}
