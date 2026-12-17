package com.ems.repository;

import com.ems.entity.LeaveRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {
    Page<LeaveRequest> findByEmployeeId(Long employeeId, Pageable pageable);
    Page<LeaveRequest> findByStatus(LeaveRequest.LeaveStatus status, Pageable pageable);
    long countByStatus(LeaveRequest.LeaveStatus status);
    long countByEmployeeIdAndStatus(Long employeeId, LeaveRequest.LeaveStatus status);

    @Query("SELECT l.leaveType, COUNT(l) FROM LeaveRequest l WHERE l.status = 'APPROVED' GROUP BY l.leaveType")
    List<Object[]> getLeaveTypeStats();

    @Query("SELECT COUNT(l) FROM LeaveRequest l WHERE l.employee.id = :empId AND l.status = 'APPROVED' AND l.leaveType = :type")
    long countApprovedLeavesByType(@Param("empId") Long empId, @Param("type") LeaveRequest.LeaveType type);

    @Modifying
    @Query("DELETE FROM LeaveRequest x WHERE x.employee.id = :empId")
    void deleteByEmployeeId(@Param("empId") Long empId);
}
