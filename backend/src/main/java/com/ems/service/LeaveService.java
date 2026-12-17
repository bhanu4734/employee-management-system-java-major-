package com.ems.service;

import com.ems.dto.request.LeaveRequestDto;
import com.ems.entity.Employee;
import com.ems.entity.LeaveRequest;
import com.ems.entity.User;
import com.ems.exception.BadRequestException;
import com.ems.exception.ResourceNotFoundException;
import com.ems.repository.EmployeeRepository;
import com.ems.repository.LeaveRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class LeaveService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final EmployeeRepository employeeRepository;

    @Transactional
    public LeaveRequest applyLeave(Long employeeId, LeaveRequestDto request) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", employeeId));

        if (request.getEndDate().isBefore(request.getStartDate())) {
            throw new BadRequestException("End date cannot be before start date");
        }

        LeaveRequest leaveRequest = LeaveRequest.builder()
                .employee(employee)
                .leaveType(request.getLeaveType())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .reason(request.getReason())
                .status(LeaveRequest.LeaveStatus.PENDING)
                .build();

        return leaveRequestRepository.save(leaveRequest);
    }

    public Page<LeaveRequest> getEmployeeLeaves(Long employeeId, Pageable pageable) {
        return leaveRequestRepository.findByEmployeeId(employeeId, pageable);
    }

    public Page<LeaveRequest> getAllLeaves(LeaveRequest.LeaveStatus status, Pageable pageable) {
        if (status != null) {
            return leaveRequestRepository.findByStatus(status, pageable);
        }
        return leaveRequestRepository.findAll(pageable);
    }

    public LeaveRequest getLeaveById(Long id) {
        return leaveRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave Request", "id", id));
    }

    @Transactional
    public LeaveRequest reviewLeave(Long id, LeaveRequest.LeaveStatus status, String comments, User reviewer) {
        if (status != LeaveRequest.LeaveStatus.APPROVED && status != LeaveRequest.LeaveStatus.REJECTED) {
            throw new BadRequestException("Review status must be APPROVED or REJECTED");
        }
        LeaveRequest leaveRequest = getLeaveById(id);
        if (leaveRequest.getStatus() != LeaveRequest.LeaveStatus.PENDING) {
            throw new BadRequestException("Only pending leave requests can be reviewed");
        }
        leaveRequest.setStatus(status);
        leaveRequest.setReviewerComments(comments);
        leaveRequest.setReviewedBy(reviewer);
        leaveRequest.setReviewedAt(LocalDateTime.now());
        return leaveRequestRepository.save(leaveRequest);
    }

    @Transactional
    public void cancelLeave(Long id) {
        LeaveRequest leaveRequest = getLeaveById(id);
        if (leaveRequest.getStatus() != LeaveRequest.LeaveStatus.PENDING) {
            throw new BadRequestException("Only pending leave requests can be cancelled");
        }
        leaveRequest.setStatus(LeaveRequest.LeaveStatus.CANCELLED);
        leaveRequestRepository.save(leaveRequest);
    }
}
