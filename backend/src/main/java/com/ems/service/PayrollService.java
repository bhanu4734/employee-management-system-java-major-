package com.ems.service;

import com.ems.dto.request.PayrollRequest;
import com.ems.entity.Employee;
import com.ems.entity.Payroll;
import com.ems.exception.DuplicateResourceException;
import com.ems.exception.ResourceNotFoundException;
import com.ems.repository.EmployeeRepository;
import com.ems.repository.PayrollRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class PayrollService {

    private final PayrollRepository payrollRepository;
    private final EmployeeRepository employeeRepository;

    @Transactional
    public Payroll createPayroll(PayrollRequest request) {
        if (payrollRepository.findByEmployeeIdAndPayMonthAndPayYear(
                request.getEmployeeId(), request.getPayMonth(), request.getPayYear()).isPresent()) {
            throw new DuplicateResourceException("Payroll already exists for this month and year");
        }

        Employee employee = employeeRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", request.getEmployeeId()));

        BigDecimal allowances = request.getAllowances() != null ? request.getAllowances() : BigDecimal.ZERO;
        BigDecimal deductions = request.getDeductions() != null ? request.getDeductions() : BigDecimal.ZERO;
        BigDecimal netSalary = request.getBasicSalary().add(allowances).subtract(deductions);

        Payroll payroll = Payroll.builder()
                .employee(employee)
                .basicSalary(request.getBasicSalary())
                .allowances(allowances)
                .deductions(deductions)
                .netSalary(netSalary)
                .paymentDate(request.getPaymentDate())
                .payMonth(request.getPayMonth())
                .payYear(request.getPayYear())
                .status(Payroll.PayrollStatus.PROCESSED)
                .build();

        return payrollRepository.save(payroll);
    }

    public Page<Payroll> getEmployeePayroll(Long employeeId, Pageable pageable) {
        return payrollRepository.findByEmployeeId(employeeId, pageable);
    }

    public Page<Payroll> getAllPayroll(Pageable pageable) {
        return payrollRepository.findAll(pageable);
    }

    public Payroll getPayrollById(Long id) {
        return payrollRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payroll", "id", id));
    }

    @Transactional
    public Payroll updatePayroll(Long id, PayrollRequest request) {
        Payroll payroll = getPayrollById(id);

        BigDecimal allowances = request.getAllowances() != null ? request.getAllowances() : BigDecimal.ZERO;
        BigDecimal deductions = request.getDeductions() != null ? request.getDeductions() : BigDecimal.ZERO;
        BigDecimal netSalary = request.getBasicSalary().add(allowances).subtract(deductions);

        payroll.setBasicSalary(request.getBasicSalary());
        payroll.setAllowances(allowances);
        payroll.setDeductions(deductions);
        payroll.setNetSalary(netSalary);
        payroll.setPaymentDate(request.getPaymentDate());

        return payrollRepository.save(payroll);
    }

    @Transactional
    public void deletePayroll(Long id) {
        if (!payrollRepository.existsById(id)) {
            throw new ResourceNotFoundException("Payroll", "id", id);
        }
        payrollRepository.deleteById(id);
    }
}
