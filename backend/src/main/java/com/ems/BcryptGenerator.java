package com.ems;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class BcryptGenerator {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String hash = "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.";
        
        System.out.println("Matches 'password': " + encoder.matches("password", hash));
        System.out.println("Matches 'Admin@123': " + encoder.matches("Admin@123", hash));
        System.out.println("New hash for 'password': " + encoder.encode("password"));
        System.out.println("New hash for 'Admin@123': " + encoder.encode("Admin@123"));
    }
}
