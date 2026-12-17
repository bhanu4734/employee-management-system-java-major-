package com.ems.repository;

import com.ems.entity.Attendance;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    Page<Attendance> findByEmployeeId(Long employeeId, Pageable pageable);
    Optional<Attendance> findByEmployeeIdAndAttendanceDate(Long employeeId, LocalDate date);
    List<Attendance> findByEmployeeIdAndAttendanceDateBetween(Long employeeId, LocalDate start, LocalDate end);

    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.attendanceDate = :date AND a.status = 'PRESENT'")
    long countPresentByDate(@Param("date") LocalDate date);

    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.attendanceDate BETWEEN :start AND :end AND a.employee.id = :empId AND a.status = 'PRESENT'")
    long countPresentBetweenDates(@Param("empId") Long empId, @Param("start") LocalDate start, @Param("end") LocalDate end);

    @Query("SELECT a.status, COUNT(a) FROM Attendance a WHERE a.employee.id = :empId GROUP BY a.status")
    List<Object[]> getAttendanceSummaryByEmployee(@Param("empId") Long empId);

    @Modifying
    @Query("DELETE FROM Attendance x WHERE x.employee.id = :empId")
    void deleteByEmployeeId(@Param("empId") Long empId);
}
