package com.thp.employee.dto;

import com.thp.employee.Employee;
import com.thp.employee.Role;

public class EmployeeResponse {
    private Long id;
    private String firstName;
    private String lastName;
    private String comment;
    private String email;
    private Role role;

    public static EmployeeResponse from(Employee employee) {
        EmployeeResponse response = new EmployeeResponse();
        response.id = employee.getId();
        response.firstName = employee.getFirstName();
        response.lastName = employee.getLastName();
        response.comment = employee.getComment();
        response.email = employee.getEmail();
        response.role = employee.getRole();
        return response;
    }

    public Long getId() {
        return id;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public String getComment() {
        return comment;
    }

    public String getEmail() {
        return email;
    }

    public Role getRole() {
        return role;
    }
}
