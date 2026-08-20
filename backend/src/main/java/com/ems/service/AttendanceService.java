package com.ems.service;

import com.ems.dto.request.AttendanceRequest;
import com.ems.entity.Attendance;
import com.ems.entity.Employee;
import com.ems.exception.DuplicateResourceException;
import com.ems.exception.ResourceNotFoundException;
import com.ems.repository.AttendanceRepository;
import com.ems.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Duration;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;

    @Transactional
    public Attendance markAttendance(AttendanceRequest request) {
        if (attendanceRepository.findByEmployeeIdAndAttendanceDate(
                request.getEmployeeId(), request.getAttendanceDate()).isPresent()) {
            throw new DuplicateResourceException("Attendance already marked for this date");
        }

        Employee employee = employeeRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", request.getEmployeeId()));

        Double workingHours = null;
        if (request.getCheckIn() != null && request.getCheckOut() != null) {
            workingHours = (double) Duration.between(request.getCheckIn(), request.getCheckOut()).toMinutes() / 60;
        }

        Attendance attendance = Attendance.builder()
                .employee(employee)
                .attendanceDate(request.getAttendanceDate())
                .checkIn(request.getCheckIn())
                .checkOut(request.getCheckOut())
                .workingHours(workingHours)
                .status(request.getStatus())
                .build();

        return attendanceRepository.save(attendance);
    }

    public Page<Attendance> getEmployeeAttendance(Long employeeId, Pageable pageable) {
        return attendanceRepository.findByEmployeeId(employeeId, pageable);
    }

    public Page<Attendance> getAllAttendance(Pageable pageable) {
        return attendanceRepository.findAll(pageable);
    }

    public List<Attendance> getAttendanceBetweenDates(Long employeeId, LocalDate start, LocalDate end) {
        return attendanceRepository.findByEmployeeIdAndAttendanceDateBetween(employeeId, start, end);
    }

    @Transactional
    public Attendance updateAttendance(Long id, AttendanceRequest request) {
        Attendance attendance = attendanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Attendance", "id", id));

        attendance.setCheckIn(request.getCheckIn());
        attendance.setCheckOut(request.getCheckOut());
        attendance.setStatus(request.getStatus());

        if (request.getCheckIn() != null && request.getCheckOut() != null) {
            double hours = (double) Duration.between(request.getCheckIn(), request.getCheckOut()).toMinutes() / 60;
            attendance.setWorkingHours(hours);
        }

        return attendanceRepository.save(attendance);
    }

    @Transactional
    public void deleteAttendance(Long id) {
        if (!attendanceRepository.existsById(id)) {
            throw new ResourceNotFoundException("Attendance", "id", id);
        }
        attendanceRepository.deleteById(id);
    }
}
