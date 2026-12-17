package com.ems.service;

import com.ems.dto.request.DepartmentRequest;
import com.ems.entity.Department;
import com.ems.exception.DuplicateResourceException;
import com.ems.exception.ResourceNotFoundException;
import com.ems.repository.DepartmentRepository;
import com.ems.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;

    @Transactional
    public Department createDepartment(DepartmentRequest request) {
        String name = request.getDepartmentName().trim();
        if (departmentRepository.existsByDepartmentName(name)) {
            throw new DuplicateResourceException("Department already exists: " + name);
        }
        Department department = Department.builder()
                .departmentName(name)
                .description(request.getDescription())
                .build();
        return departmentRepository.save(department);
    }

    public List<Department> getAllDepartments() {
        return departmentRepository.findAll();
    }

    public Department getDepartmentById(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", id));
    }

    @Transactional
    public Department updateDepartment(Long id, DepartmentRequest request) {
        Department department = getDepartmentById(id);
        String name = request.getDepartmentName().trim();
        departmentRepository.findByDepartmentName(name)
                .filter(other -> !other.getId().equals(id))
                .ifPresent(other -> {
                    throw new DuplicateResourceException("Department already exists: " + name);
                });
        department.setDepartmentName(name);
        department.setDescription(request.getDescription());
        return departmentRepository.save(department);
    }

    @Transactional
    public void deleteDepartment(Long id) {
        if (!departmentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Department", "id", id);
        }
        // Employees in this department become unassigned instead of blocking the delete
        employeeRepository.unassignDepartment(id);
        departmentRepository.deleteById(id);
    }
}
