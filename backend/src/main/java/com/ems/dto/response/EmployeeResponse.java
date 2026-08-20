package com.ems.dto.response;

import com.ems.entity.Employee;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class EmployeeResponse {
    private Long id;
    private String employeeId;
    private Long userId;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String designation;
    private Long departmentId;
    private String departmentName;
    private LocalDate joiningDate;
    private BigDecimal salary;
    private Employee.EmployeeStatus status;
    private String address;
    private String emergencyContact;
    private LocalDate dateOfBirth;
    private LocalDateTime createdAt;
}
