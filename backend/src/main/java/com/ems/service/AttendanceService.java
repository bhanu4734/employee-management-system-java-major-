package com.ems.service;

import com.ems.dto.request.AttendanceRequest;
import com.ems.entity.Attendance;
import com.ems.entity.Employee;
import com.ems.exception.BadRequestException;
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

        Attendance attendance = Attendance.builder()
                .employee(employee)
                .attendanceDate(request.getAttendanceDate())
                .checkIn(request.getCheckIn())
                .checkOut(request.getCheckOut())
                .workingHours(calculateWorkingHours(request))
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

        Long employeeId = request.getEmployeeId();
        boolean keyChanged = !attendance.getEmployee().getId().equals(employeeId)
                || !attendance.getAttendanceDate().equals(request.getAttendanceDate());
        if (keyChanged) {
            attendanceRepository.findByEmployeeIdAndAttendanceDate(employeeId, request.getAttendanceDate())
                    .ifPresent(other -> {
                        throw new DuplicateResourceException("Attendance already marked for this date");
                    });
            if (!attendance.getEmployee().getId().equals(employeeId)) {
                attendance.setEmployee(employeeRepository.findById(employeeId)
                        .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", employeeId)));
            }
            attendance.setAttendanceDate(request.getAttendanceDate());
        }

        attendance.setCheckIn(request.getCheckIn());
        attendance.setCheckOut(request.getCheckOut());
        attendance.setStatus(request.getStatus());
        attendance.setWorkingHours(calculateWorkingHours(request));

        return attendanceRepository.save(attendance);
    }

    private Double calculateWorkingHours(AttendanceRequest request) {
        if (request.getCheckIn() == null || request.getCheckOut() == null) {
            return null;
        }
        if (request.getCheckOut().isBefore(request.getCheckIn())) {
            throw new BadRequestException("Check-out time cannot be before check-in time");
        }
        long minutes = Duration.between(request.getCheckIn(), request.getCheckOut()).toMinutes();
        return Math.round(minutes / 60.0 * 100) / 100.0;
    }

    @Transactional
    public void deleteAttendance(Long id) {
        if (!attendanceRepository.existsById(id)) {
            throw new ResourceNotFoundException("Attendance", "id", id);
        }
        attendanceRepository.deleteById(id);
    }
}
