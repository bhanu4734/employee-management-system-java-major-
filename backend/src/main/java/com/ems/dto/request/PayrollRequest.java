package com.ems.dto.request;

import com.ems.entity.Payroll;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class PayrollRequest {
    @NotNull(message = "Employee ID is required")
    private Long employeeId;

    @NotNull(message = "Basic salary is required")
    @PositiveOrZero(message = "Basic salary cannot be negative")
    private BigDecimal basicSalary;

    @PositiveOrZero(message = "Allowances cannot be negative")
    private BigDecimal allowances;

    @PositiveOrZero(message = "Deductions cannot be negative")
    private BigDecimal deductions;

    @NotNull(message = "Payment date is required")
    private LocalDate paymentDate;

    @NotNull(message = "Pay month is required")
    @Min(value = 1, message = "Pay month must be between 1 and 12")
    @Max(value = 12, message = "Pay month must be between 1 and 12")
    private Integer payMonth;

    private Payroll.PayrollStatus status;

    @NotNull(message = "Pay year is required")
    private Integer payYear;
}
