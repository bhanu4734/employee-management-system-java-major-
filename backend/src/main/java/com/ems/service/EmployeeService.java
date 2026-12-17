package com.ems.service;

import com.ems.dto.request.EmployeeRequest;
import com.ems.dto.response.EmployeeResponse;
import com.ems.entity.Department;
import com.ems.entity.Employee;
import com.ems.entity.User;
import com.ems.exception.DuplicateResourceException;
import com.ems.exception.ResourceNotFoundException;
import com.ems.repository.AttendanceRepository;
import com.ems.repository.DepartmentRepository;
import com.ems.repository.EmployeeRepository;
import com.ems.repository.LeaveRequestRepository;
import com.ems.repository.PayrollRepository;
import com.ems.repository.PerformanceReviewRepository;
import com.ems.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final PayrollRepository payrollRepository;
    private final PerformanceReviewRepository performanceReviewRepository;

    @Transactional
    public EmployeeResponse createEmployee(EmployeeRequest request) {
        String employeeCode = request.getEmployeeId().trim();
        if (employeeRepository.existsByEmployeeId(employeeCode)) {
            throw new DuplicateResourceException("Employee ID already exists: " + employeeCode);
        }

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getUserId()));

        if (employeeRepository.findByUserId(user.getId()).isPresent()) {
            throw new DuplicateResourceException("User " + user.getId() + " already has an employee profile");
        }

        Employee employee = Employee.builder()
                .employeeId(employeeCode)
                .user(user)
                .designation(request.getDesignation())
                .department(resolveDepartment(request.getDepartmentId()))
                .joiningDate(request.getJoiningDate())
                .salary(request.getSalary())
                .status(request.getStatus() != null ? request.getStatus() : Employee.EmployeeStatus.ACTIVE)
                .address(blankToNull(request.getAddress()))
                .emergencyContact(blankToNull(request.getEmergencyContact()))
                .dateOfBirth(request.getDateOfBirth())
                .build();

        return mapToResponse(employeeRepository.save(employee));
    }

    public Page<EmployeeResponse> getAllEmployees(String search, Pageable pageable) {
        Page<Employee> employees;
        if (search != null && !search.isBlank()) {
            employees = employeeRepository.searchEmployees(search.trim(), pageable);
        } else {
            employees = employeeRepository.findAll(pageable);
        }
        return employees.map(this::mapToResponse);
    }

    public EmployeeResponse getEmployeeById(Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", id));
        return mapToResponse(employee);
    }

    public EmployeeResponse getEmployeeByUserId(Long userId) {
        Employee employee = employeeRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found for user: " + userId));
        return mapToResponse(employee);
    }

    @Transactional
    public EmployeeResponse updateEmployee(Long id, EmployeeRequest request) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", id));

        String employeeCode = request.getEmployeeId().trim();
        if (!employeeCode.equals(employee.getEmployeeId()) && employeeRepository.existsByEmployeeId(employeeCode)) {
            throw new DuplicateResourceException("Employee ID already exists: " + employeeCode);
        }

        employee.setEmployeeId(employeeCode);
        employee.setDesignation(request.getDesignation());
        employee.setDepartment(resolveDepartment(request.getDepartmentId()));
        employee.setJoiningDate(request.getJoiningDate());
        employee.setSalary(request.getSalary());
        if (request.getStatus() != null) employee.setStatus(request.getStatus());
        // Optional fields: an empty value clears them
        employee.setAddress(blankToNull(request.getAddress()));
        employee.setEmergencyContact(blankToNull(request.getEmergencyContact()));
        employee.setDateOfBirth(request.getDateOfBirth());

        return mapToResponse(employeeRepository.save(employee));
    }

    @Transactional
    public void deleteEmployee(Long id) {
        if (!employeeRepository.existsById(id)) {
            throw new ResourceNotFoundException("Employee", "id", id);
        }
        // Remove dependent records first, otherwise the foreign keys block the delete
        attendanceRepository.deleteByEmployeeId(id);
        leaveRequestRepository.deleteByEmployeeId(id);
        payrollRepository.deleteByEmployeeId(id);
        performanceReviewRepository.deleteByEmployeeId(id);
        employeeRepository.deleteById(id);
    }

    private Department resolveDepartment(Long departmentId) {
        if (departmentId == null) return null;
        return departmentRepository.findById(departmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", departmentId));
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    public EmployeeResponse mapToResponse(Employee employee) {
        EmployeeResponse response = new EmployeeResponse();
        response.setId(employee.getId());
        response.setEmployeeId(employee.getEmployeeId());
        response.setUserId(employee.getUser().getId());
        response.setFirstName(employee.getUser().getFirstName());
        response.setLastName(employee.getUser().getLastName());
        response.setEmail(employee.getUser().getEmail());
        response.setPhone(employee.getUser().getPhone());
        response.setDesignation(employee.getDesignation());
        response.setDepartmentId(employee.getDepartment() != null ? employee.getDepartment().getId() : null);
        response.setDepartmentName(employee.getDepartment() != null ? employee.getDepartment().getDepartmentName() : null);
        response.setJoiningDate(employee.getJoiningDate());
        response.setSalary(employee.getSalary());
        response.setStatus(employee.getStatus());
        response.setAddress(employee.getAddress());
        response.setEmergencyContact(employee.getEmergencyContact());
        response.setDateOfBirth(employee.getDateOfBirth());
        response.setCreatedAt(employee.getCreatedAt());
        return response;
    }
}
