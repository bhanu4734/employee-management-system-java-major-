package com.ems.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class PayrollRequest {
    @NotNull(message = "Employee ID is required")
    private Long employeeId;

    @NotNull(message = "Basic salary is required")
    private BigDecimal basicSalary;

    private BigDecimal allowances;
    private BigDecimal deductions;

    @NotNull(message = "Payment date is required")
    private LocalDate paymentDate;

    @NotNull(message = "Pay month is required")
    private Integer payMonth;

    @NotNull(message = "Pay year is required")
    private Integer payYear;
}
