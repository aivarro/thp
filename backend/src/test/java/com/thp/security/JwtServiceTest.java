package com.thp.security;

import static org.junit.jupiter.api.Assertions.*;

import com.thp.config.AppProperties;
import com.thp.employee.Employee;
import com.thp.employee.Role;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.time.Instant;
import java.util.Date;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class JwtServiceTest {
    private JwtService jwtService;
    private AppProperties appProperties;
    private String testSecret = "test-secret-key-that-is-at-least-32-characters-long-for-hs256";

    @BeforeEach
    void setUp() {
        appProperties = new AppProperties();
        appProperties.setJwt(new AppProperties.JwtProperties());
        appProperties.getJwt().setSecret(testSecret);
        appProperties.getJwt().setExpirationMinutes(24 * 60); // 24 hours

        jwtService = new JwtService(appProperties);
    }

    @Test
    void testGenerateToken() {
        // Arrange
        Employee employee = new Employee();
        employee.setId(1L);
        employee.setEmail("test@example.com");
        employee.setFirstName("John");
        employee.setLastName("Doe");
        employee.setRole(Role.BASIC);

        // Act
        String token = jwtService.generateToken(employee);

        // Assert
        assertNotNull(token);
        assertFalse(token.isEmpty());
        assertTrue(jwtService.isTokenValid(token));
    }

    @Test
    void testExtractUsername() {
        // Arrange
        Employee employee = new Employee();
        employee.setId(1L);
        employee.setEmail("test@example.com");
        employee.setRole(Role.BASIC);

        String token = jwtService.generateToken(employee);

        // Act
        String username = jwtService.extractUsername(token);

        // Assert
        assertEquals("test@example.com", username);
    }

    @Test
    void testTokenExpirationValidation() {
        // Arrange - Create a token that expires immediately
        appProperties.getJwt().setExpirationMinutes(0); // 0 minutes = expired
        JwtService expiredService = new JwtService(appProperties);

        Employee employee = new Employee();
        employee.setId(1L);
        employee.setEmail("test@example.com");
        employee.setRole(Role.BASIC);

        String token = expiredService.generateToken(employee);

        // Act & Assert
        assertFalse(jwtService.isTokenValid(token));
    }

    @Test
    void testTokenContainsRole() {
        // Arrange
        Employee employee = new Employee();
        employee.setId(1L);
        employee.setEmail("admin@example.com");
        employee.setRole(Role.ADMIN);

        // Act
        String token = jwtService.generateToken(employee);

        // Assert
        Key signingKey = getSigningKey();
        Claims claims = Jwts.parserBuilder()
            .setSigningKey(signingKey)
            .build()
            .parseClaimsJws(token)
            .getBody();

        assertEquals("ADMIN", claims.get("role"));
    }

    @Test
    void testTokenContainsEmployeeId() {
        // Arrange
        Employee employee = new Employee();
        employee.setId(42L);
        employee.setEmail("test@example.com");
        employee.setRole(Role.BASIC);

        // Act
        String token = jwtService.generateToken(employee);

        // Assert
        Key signingKey = getSigningKey();
        Claims claims = Jwts.parserBuilder()
            .setSigningKey(signingKey)
            .build()
            .parseClaimsJws(token)
            .getBody();

        assertEquals(42, ((Number) claims.get("employeeId")).longValue());
    }

    @Test
    void testInvalidTokenReturnsInvalid() {
        // Arrange
        String invalidToken = "invalid.token.here";

        // Act & Assert
        assertThrows(Exception.class, () -> jwtService.isTokenValid(invalidToken));
    }

    private Key getSigningKey() {
        byte[] keyBytes = testSecret.length() >= 32
            ? testSecret.getBytes(StandardCharsets.UTF_8)
            : Decoders.BASE64.decode(testSecret);
        return Keys.hmacShaKeyFor(keyBytes);
    }
}
