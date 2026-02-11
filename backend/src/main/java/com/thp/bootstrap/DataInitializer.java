package com.thp.bootstrap;

import com.thp.employee.EmailGenerator;
import com.thp.employee.Employee;
import com.thp.employee.EmployeeRepository;
import com.thp.employee.Role;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {
    private final EmployeeRepository employeeRepository;
    private final EmailGenerator emailGenerator;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
        EmployeeRepository employeeRepository,
        EmailGenerator emailGenerator,
        PasswordEncoder passwordEncoder
    ) {
        this.employeeRepository = employeeRepository;
        this.emailGenerator = emailGenerator;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (employeeRepository.count() > 0) {
            return;
        }

        Employee admin = new Employee();
        admin.setFirstName("Admin");
        admin.setLastName("User");
        admin.setComment("Admin account");
        admin.setRole(Role.ADMIN);
        admin.setEmail(emailGenerator.generateUniqueEmail(admin.getFirstName(), admin.getLastName()));
        admin.setPasswordHash(passwordEncoder.encode("admin"));
        employeeRepository.save(admin);

        Employee basic = new Employee();
        basic.setFirstName("Basic");
        basic.setLastName("User");
        basic.setComment("Basic account");
        basic.setRole(Role.BASIC);
        basic.setEmail(emailGenerator.generateUniqueEmail(basic.getFirstName(), basic.getLastName()));
        basic.setPasswordHash(passwordEncoder.encode("basic"));
        employeeRepository.save(basic);
    }
}
