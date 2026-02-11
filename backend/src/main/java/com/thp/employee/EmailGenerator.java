package com.thp.employee;

import com.thp.config.AppProperties;
import java.text.Normalizer;
import java.util.Locale;
import org.springframework.stereotype.Component;

@Component
public class EmailGenerator {
    private final EmployeeRepository employeeRepository;
    private final AppProperties appProperties;

    public EmailGenerator(EmployeeRepository employeeRepository, AppProperties appProperties) {
        this.employeeRepository = employeeRepository;
        this.appProperties = appProperties;
    }

    public String generateUniqueEmail(String firstName, String lastName) {
        return generateUniqueEmail(firstName, lastName, null);
    }

    public String generateUniqueEmail(String firstName, String lastName, Long excludeEmployeeId) {
        String base = normalize(firstName) + "." + normalize(lastName);
        String domain = appProperties.getEmail().getDomain();
        String email = base + "@" + domain;

        int suffix = 2;
        while (emailExists(email, excludeEmployeeId)) {
            email = base + suffix + "@" + domain;
            suffix++;
        }

        return email;
    }

    private boolean emailExists(String email, Long excludeEmployeeId) {
        if (excludeEmployeeId == null) {
            return employeeRepository.existsByEmail(email);
        }
        return employeeRepository.existsByEmailAndIdNot(email, excludeEmployeeId);
    }

    private String normalize(String value) {
        if (value == null) {
            return "";
        }
        String trimmed = value.trim().toLowerCase(Locale.ROOT);
        String normalized = Normalizer.normalize(trimmed, Normalizer.Form.NFD)
            .replaceAll("\\p{M}", "");
        return normalized.replaceAll("[^a-z0-9]+", ".")
            .replaceAll("\\.+", ".")
            .replaceAll("^\\.|\\.$", "");
    }
}
