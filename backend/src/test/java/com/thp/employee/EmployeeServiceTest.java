package com.thp.employee;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.thp.employee.dto.CommentUpdateRequest;
import com.thp.employee.dto.EmployeeCreateRequest;
import com.thp.employee.dto.EmployeeResponse;
import com.thp.employee.dto.EmployeeUpdateRequest;
import jakarta.persistence.EntityNotFoundException;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class EmployeeServiceTest {
    @Mock
    private EmployeeRepository employeeRepository;

    @Mock
    private EmailGenerator emailGenerator;

    @Mock
    private PasswordEncoder passwordEncoder;

    private EmployeeService employeeService;

    @BeforeEach
    void setUp() {
        employeeService = new EmployeeService(employeeRepository, emailGenerator, passwordEncoder);
    }

    @Test
    void testGetAllEmployees() {
        // Arrange
        Employee emp1 = createEmployee(1L, "John", "Doe", "john.doe@example.com", Role.BASIC);
        Employee emp2 = createEmployee(2L, "Jane", "Smith", "jane.smith@example.com", Role.ADMIN);
        List<Employee> employees = List.of(emp1, emp2);

        when(employeeRepository.findAll(any(Sort.class)))
            .thenReturn(employees);

        // Act
        List<EmployeeResponse> result = employeeService.getAll(null);

        // Assert
        assertEquals(2, result.size());
        assertEquals("John", result.get(0).getFirstName());
        assertEquals("Jane", result.get(1).getFirstName());
        verify(employeeRepository).findAll(any(Sort.class));
    }

    @Test
    void testSearchEmployees() {
        // Arrange
        Employee emp1 = createEmployee(1L, "John", "Doe", "john.doe@example.com", Role.BASIC);
        List<Employee> employees = List.of(emp1);

        when(employeeRepository
            .findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
                "john",
                "john",
                "john"
            ))
            .thenReturn(employees);

        // Act
        List<EmployeeResponse> result = employeeService.getAll("john");

        // Assert
        assertEquals(1, result.size());
        assertEquals("John", result.get(0).getFirstName());
    }

    @Test
    void testGetEmployeeById() {
        // Arrange
        Employee emp = createEmployee(1L, "John", "Doe", "john.doe@example.com", Role.BASIC);
        when(employeeRepository.findById(1L))
            .thenReturn(Optional.of(emp));

        // Act
        EmployeeResponse result = employeeService.getById(1L);

        // Assert
        assertNotNull(result);
        assertEquals("John", result.getFirstName());
        assertEquals("Doe", result.getLastName());
    }

    @Test
    void testGetEmployeeByIdNotFound() {
        // Arrange
        when(employeeRepository.findById(999L))
            .thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(EntityNotFoundException.class,
            () -> employeeService.getById(999L));
    }

    @Test
    void testCreateEmployee() {
        // Arrange
        EmployeeCreateRequest request = new EmployeeCreateRequest();
        request.setFirstName("John");
        request.setLastName("Doe");
        request.setComment("Test comment");
        request.setRole(Role.BASIC);
        request.setPassword("password123");

        Employee createdEmployee = createEmployee(1L, "John", "Doe", "john.doe@example.com", Role.BASIC);

        when(emailGenerator.generateUniqueEmail("John", "Doe"))
            .thenReturn("john.doe@example.com");
        when(passwordEncoder.encode("password123"))
            .thenReturn("encoded-password");
        when(employeeRepository.save(any(Employee.class)))
            .thenReturn(createdEmployee);

        // Act
        EmployeeResponse result = employeeService.create(request);

        // Assert
        assertNotNull(result);
        assertEquals("john.doe@example.com", result.getEmail());
        assertEquals("John", result.getFirstName());
        verify(passwordEncoder).encode("password123");
        verify(employeeRepository).save(any(Employee.class));
    }

    @Test
    void testUpdateEmployee() {
        // Arrange
        Employee emp = createEmployee(1L, "John", "Doe", "john.doe@example.com", Role.BASIC);
        EmployeeUpdateRequest request = new EmployeeUpdateRequest();
        request.setFirstName("Jane");
        request.setLastName("Smith");
        request.setComment("Updated comment");
        request.setRole(Role.ADMIN);

        when(employeeRepository.findById(1L))
            .thenReturn(Optional.of(emp));
        when(emailGenerator.generateUniqueEmail("Jane", "Smith", 1L))
            .thenReturn("jane.smith@example.com");
        when(employeeRepository.save(any(Employee.class)))
            .thenReturn(emp);

        // Act
        EmployeeResponse result = employeeService.update(1L, request);

        // Assert
        assertNotNull(result);
        verify(employeeRepository).save(any(Employee.class));
    }

    @Test
    void testUpdateEmployeeNotFound() {
        // Arrange
        EmployeeUpdateRequest request = new EmployeeUpdateRequest();
        request.setFirstName("Jane");
        request.setLastName("Smith");
        request.setRole(Role.ADMIN);

        when(employeeRepository.findById(999L))
            .thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(EntityNotFoundException.class,
            () -> employeeService.update(999L, request));
    }

    @Test
    void testUpdateEmployeeWithoutNameChange() {
        // Arrange
        Employee emp = createEmployee(1L, "John", "Doe", "john.doe@example.com", Role.BASIC);
        EmployeeUpdateRequest request = new EmployeeUpdateRequest();
        request.setFirstName("John");
        request.setLastName("Doe");
        request.setComment("Updated comment");
        request.setRole(Role.BASIC);

        when(employeeRepository.findById(1L))
            .thenReturn(Optional.of(emp));
        when(employeeRepository.save(any(Employee.class)))
            .thenReturn(emp);

        // Act
        EmployeeResponse result = employeeService.update(1L, request);

        // Assert
        assertNotNull(result);
        verify(emailGenerator, never()).generateUniqueEmail(anyString(), anyString(), anyLong());
    }

    @Test
    void testDeleteEmployee() {
        // Arrange
        when(employeeRepository.existsById(1L))
            .thenReturn(true);

        // Act
        employeeService.delete(1L);

        // Assert
        verify(employeeRepository).deleteById(1L);
    }

    private Employee createEmployee(Long id, String firstName, String lastName, String email, Role role) {
        Employee emp = new Employee();
        emp.setId(id);
        emp.setFirstName(firstName);
        emp.setLastName(lastName);
        emp.setEmail(email);
        emp.setRole(role);
        emp.setPasswordHash("encoded-password");
        return emp;
    }
}
