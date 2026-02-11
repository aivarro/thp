package com.thp.auth;

import com.thp.employee.Role;

public class LoginResponse {
    private String token;
    private Long employeeId;
    private String email;
    private String firstName;
    private String lastName;
    private Role role;

    public LoginResponse(
        String token,
        Long employeeId,
        String email,
        String firstName,
        String lastName,
        Role role
    ) {
        this.token = token;
        this.employeeId = employeeId;
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
        this.role = role;
    }

    public String getToken() {
        return token;
    }

    public Long getEmployeeId() {
        return employeeId;
    }

    public String getEmail() {
        return email;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public Role getRole() {
        return role;
    }
}
