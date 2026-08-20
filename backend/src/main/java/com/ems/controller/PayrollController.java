package com.ems.controller;

import com.ems.dto.request.PayrollRequest;
import com.ems.dto.response.ApiResponse;
import com.ems.entity.Payroll;
import com.ems.service.PayrollService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payroll")
@RequiredArgsConstructor
@Tag(name = "Payroll", description = "Payroll management endpoints")
public class PayrollController {

    private final PayrollService payrollService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<ApiResponse<Payroll>> createPayroll(@Valid @RequestBody PayrollRequest request) {
        return ResponseEntity.ok(ApiResponse.success(payrollService.createPayroll(request), "Payroll created successfully"));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<ApiResponse<Page<Payroll>>> getAllPayroll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<Payroll> payrolls = payrollService.getAllPayroll(
                PageRequest.of(page, size, Sort.by("paymentDate").descending()));
        return ResponseEntity.ok(ApiResponse.success(payrolls, "Payroll records retrieved successfully"));
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<ApiResponse<Page<Payroll>>> getEmployeePayroll(
            @PathVariable Long employeeId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<Payroll> payrolls = payrollService.getEmployeePayroll(
                employeeId, PageRequest.of(page, size, Sort.by("paymentDate").descending()));
        return ResponseEntity.ok(ApiResponse.success(payrolls, "Payroll records retrieved successfully"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Payroll>> getPayrollById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(payrollService.getPayrollById(id), "Payroll retrieved successfully"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<ApiResponse<Payroll>> updatePayroll(@PathVariable Long id, @Valid @RequestBody PayrollRequest request) {
        return ResponseEntity.ok(ApiResponse.success(payrollService.updatePayroll(id, request), "Payroll updated successfully"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deletePayroll(@PathVariable Long id) {
        payrollService.deletePayroll(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Payroll deleted successfully"));
    }
}
