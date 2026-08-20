package com.ems;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@SuppressWarnings("null")
public class EmployeeManagementSystemApplication {
    public static void main(String[] args) {
        SpringApplication.run(EmployeeManagementSystemApplication.class, args);
    }

    @org.springframework.context.annotation.Bean
    public org.springframework.boot.CommandLineRunner initData(
            com.ems.repository.UserRepository userRepository,
            com.ems.repository.EmployeeRepository employeeRepository,
            org.springframework.security.crypto.password.PasswordEncoder passwordEncoder) {
        return args -> {
            System.out.println("====== Running Database Initialization & Sync ======");
            java.util.List<com.ems.entity.User> users = userRepository.findAll();
            for (com.ems.entity.User user : users) {
                // Re-encode password if it has a legacy hash, literal text, or default passwords
                if (user.getPassword().startsWith("$2a$10$92IXUN") || user.getPassword().equals("password") || user.getPassword().equals("Admin@123")) {
                    String encoded = passwordEncoder.encode("password");
                    user.setPassword(encoded);
                    userRepository.save(user);
                    System.out.println("Updated password to 'password' for user: " + user.getEmail());
                }

                // Check for missing employee profile
                if (user.getRole() == com.ems.entity.User.Role.EMPLOYEE) {
                    if (employeeRepository.findByUserId(user.getId()).isEmpty()) {
                        com.ems.entity.Employee employee = com.ems.entity.Employee.builder()
                                .employeeId("EMP" + String.format("%04d", user.getId()))
                                .user(user)
                                .designation("Associate")
                                .joiningDate(java.time.LocalDate.now())
                                .salary(java.math.BigDecimal.valueOf(50000.00))
                                .status(com.ems.entity.Employee.EmployeeStatus.ACTIVE)
                                .address("Default Address")
                                .emergencyContact("+91-9999999999")
                                .dateOfBirth(java.time.LocalDate.of(1990, 1, 1))
                                .build();
                        employeeRepository.save(employee);
                        System.out.println("Created missing Employee profile for user: " + user.getEmail());
                    }
                }
            }
            System.out.println("====== Database Initialization & Sync Finished ======");
        };
    }
}
