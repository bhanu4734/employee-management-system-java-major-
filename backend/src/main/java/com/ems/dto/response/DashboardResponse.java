package com.ems.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class DashboardResponse {
    private long totalEmployees;
    private long activeEmployees;
    private long totalDepartments;
    private long employeesOnLeave;
    private long pendingLeaveRequests;
    private double attendanceRate;
    private BigDecimal totalPayroll;
    private double averagePerformanceRating;
    private List<Map<String, Object>> recentActivities;
    private List<Map<String, Object>> monthlyPayrollTrend;
    private List<Map<String, Object>> departmentDistribution;
    private List<Map<String, Object>> attendanceTrend;
    private List<Map<String, Object>> leaveTypeDistribution;
}
