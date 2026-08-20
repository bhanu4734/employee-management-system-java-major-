package com.ems.service;

import com.ems.dto.response.DashboardResponse;
import com.ems.entity.Employee;
import com.ems.entity.LeaveRequest;
import com.ems.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.Year;
import java.util.*;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final PayrollRepository payrollRepository;
    private final PerformanceReviewRepository performanceReviewRepository;

    public DashboardResponse getDashboardStats() {
        long totalEmployees = employeeRepository.count();
        long activeEmployees = employeeRepository.countByStatus(Employee.EmployeeStatus.ACTIVE);
        long totalDepartments = departmentRepository.count();
        long pendingLeaves = leaveRequestRepository.countByStatus(LeaveRequest.LeaveStatus.PENDING);
        long employeesOnLeave = leaveRequestRepository.countByStatus(LeaveRequest.LeaveStatus.APPROVED);

        // Attendance rate for today
        long presentToday = attendanceRepository.countPresentByDate(LocalDate.now());
        double attendanceRate = totalEmployees > 0 ? (double) presentToday / totalEmployees * 100 : 0;

        // Total payroll this month
        LocalDate now = LocalDate.now();
        var totalPayroll = payrollRepository.getTotalPayrollByMonthAndYear(now.getMonthValue(), now.getYear());

        // Average performance rating
        Double avgRating = performanceReviewRepository.getAverageRating();

        // Monthly payroll trend
        List<Object[]> monthlyPayroll = payrollRepository.getMonthlyPayrollSummary(Year.now().getValue());
        List<Map<String, Object>> payrollTrend = new ArrayList<>();
        for (Object[] row : monthlyPayroll) {
            Map<String, Object> item = new HashMap<>();
            item.put("month", row[0]);
            item.put("total", row[1]);
            payrollTrend.add(item);
        }

        // Leave type distribution
        List<Object[]> leaveStats = leaveRequestRepository.getLeaveTypeStats();
        List<Map<String, Object>> leaveDistribution = new ArrayList<>();
        for (Object[] row : leaveStats) {
            Map<String, Object> item = new HashMap<>();
            item.put("type", row[0].toString());
            item.put("count", row[1]);
            leaveDistribution.add(item);
        }

        return DashboardResponse.builder()
                .totalEmployees(totalEmployees)
                .activeEmployees(activeEmployees)
                .totalDepartments(totalDepartments)
                .employeesOnLeave(employeesOnLeave)
                .pendingLeaveRequests(pendingLeaves)
                .attendanceRate(Math.round(attendanceRate * 10.0) / 10.0)
                .totalPayroll(totalPayroll)
                .averagePerformanceRating(avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : 0)
                .monthlyPayrollTrend(payrollTrend)
                .leaveTypeDistribution(leaveDistribution)
                .build();
    }
}
