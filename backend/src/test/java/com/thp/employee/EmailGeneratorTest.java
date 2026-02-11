package com.thp.employee;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.thp.config.AppProperties;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class EmailGeneratorTest {
    @Mock
    private EmployeeRepository employeeRepository;

    private EmailGenerator emailGenerator;
    private AppProperties appProperties;

    @BeforeEach
    void setUp() {
        appProperties = new AppProperties();
        appProperties.setEmail(new AppProperties.EmailProperties());
        appProperties.getEmail().setDomain("example.com");

        emailGenerator = new EmailGenerator(employeeRepository, appProperties);
    }

    @Test
    void testGenerateBasicEmail() {
        // Arrange
        when(employeeRepository.existsByEmail("john.doe@example.com"))
            .thenReturn(false);

        // Act
        String email = emailGenerator.generateUniqueEmail("John", "Doe");

        // Assert
        assertEquals("john.doe@example.com", email);
    }

    @Test
    void testGenerateEmailWithSpecialCharacters() {
        // Arrange
        when(employeeRepository.existsByEmail("jose.garcia@example.com"))
            .thenReturn(false);

        // Act
        String email = emailGenerator.generateUniqueEmail("José", "García");

        // Assert
        assertEquals("jose.garcia@example.com", email);
    }

    @Test
    void testGenerateEmailWithWhitespace() {
        // Arrange
        when(employeeRepository.existsByEmail("john.doe@example.com"))
            .thenReturn(false);

        // Act
        String email = emailGenerator.generateUniqueEmail("  John  ", "  Doe  ");

        // Assert
        assertEquals("john.doe@example.com", email);
    }

    @Test
    void testGenerateUniqueEmailWhenBaseExists() {
        // Arrange
        when(employeeRepository.existsByEmail("john.doe@example.com"))
            .thenReturn(true);
        when(employeeRepository.existsByEmail("john.doe2@example.com"))
            .thenReturn(false);

        // Act
        String email = emailGenerator.generateUniqueEmail("John", "Doe");

        // Assert
        assertEquals("john.doe2@example.com", email);
    }

    @Test
    void testGenerateUniqueEmailWithMultipleSuffixes() {
        // Arrange
        when(employeeRepository.existsByEmail("john.doe@example.com"))
            .thenReturn(true);
        when(employeeRepository.existsByEmail("john.doe2@example.com"))
            .thenReturn(true);
        when(employeeRepository.existsByEmail("john.doe3@example.com"))
            .thenReturn(false);

        // Act
        String email = emailGenerator.generateUniqueEmail("John", "Doe");

        // Assert
        assertEquals("john.doe3@example.com", email);
    }

    @Test
    void testGenerateUniqueEmailExcludingEmployee() {
        // Arrange
        long existingEmployeeId = 5L;
        when(employeeRepository.existsByEmailAndIdNot("john.doe@example.com", existingEmployeeId))
            .thenReturn(false);

        // Act
        String email = emailGenerator.generateUniqueEmail("John", "Doe", existingEmployeeId);

        // Assert
        assertEquals("john.doe@example.com", email);
        verify(employeeRepository).existsByEmailAndIdNot("john.doe@example.com", existingEmployeeId);
    }

    @Test
    void testGenerateEmailWithLowercaseConversion() {
        // Arrange
        when(employeeRepository.existsByEmail("john.doe@example.com"))
            .thenReturn(false);

        // Act
        String email = emailGenerator.generateUniqueEmail("JOHN", "DOE");

        // Assert
        assertEquals("john.doe@example.com", email);
    }

    @Test
    void testGenerateEmailWithHyphens() {
        // Arrange
        when(employeeRepository.existsByEmail("mary.jane@example.com"))
            .thenReturn(false);

        // Act
        String email = emailGenerator.generateUniqueEmail("Mary-Jane", "Smith");

        // Assert
        assertEquals("mary.jane@example.com", email);
    }

    @Test
    void testEmailIncludesDomain() {
        // Arrange
        when(employeeRepository.existsByEmail("john.doe@example.com"))
            .thenReturn(false);

        // Act
        String email = emailGenerator.generateUniqueEmail("John", "Doe");

        // Assert
        assertTrue(email.endsWith("@example.com"));
    }
}
