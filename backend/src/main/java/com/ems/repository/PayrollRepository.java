package com.ems.repository;

import com.ems.entity.Payroll;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface PayrollRepository extends JpaRepository<Payroll, Long> {
    Page<Payroll> findByEmployeeId(Long employeeId, Pageable pageable);
    Optional<Payroll> findByEmployeeIdAndPayMonthAndPayYear(Long employeeId, Integer month, Integer year);

    @Query("SELECT SUM(p.netSalary) FROM Payroll p WHERE p.payMonth = :month AND p.payYear = :year")
    BigDecimal getTotalPayrollByMonthAndYear(@Param("month") Integer month, @Param("year") Integer year);

    @Query("SELECT p.payMonth, SUM(p.netSalary) FROM Payroll p WHERE p.payYear = :year GROUP BY p.payMonth ORDER BY p.payMonth")
    List<Object[]> getMonthlyPayrollSummary(@Param("year") Integer year);

    @Modifying
    @Query("DELETE FROM Payroll x WHERE x.employee.id = :empId")
    void deleteByEmployeeId(@Param("empId") Long empId);
}
