package com.ems.controller;

import com.ems.dto.request.LeaveRequestDto;
import com.ems.dto.response.ApiResponse;
import com.ems.entity.LeaveRequest;
import com.ems.entity.User;
import com.ems.exception.BadRequestException;
import com.ems.service.LeaveService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/leaves")
@RequiredArgsConstructor
@Tag(name = "Leave Management", description = "Leave request management endpoints")
public class LeaveController {

    private final LeaveService leaveService;

    @PostMapping("/apply/{employeeId}")
    public ResponseEntity<ApiResponse<LeaveRequest>> applyLeave(
            @PathVariable Long employeeId,
            @Valid @RequestBody LeaveRequestDto request) {
        return ResponseEntity.ok(ApiResponse.success(leaveService.applyLeave(employeeId, request), "Leave applied successfully"));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<ApiResponse<Page<LeaveRequest>>> getAllLeaves(
            @RequestParam(required = false) LeaveRequest.LeaveStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<LeaveRequest> leaves = leaveService.getAllLeaves(
                status, PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success(leaves, "Leave requests retrieved successfully"));
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<ApiResponse<Page<LeaveRequest>>> getEmployeeLeaves(
            @PathVariable Long employeeId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<LeaveRequest> leaves = leaveService.getEmployeeLeaves(
                employeeId, PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success(leaves, "Leave requests retrieved successfully"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<LeaveRequest>> getLeaveById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(leaveService.getLeaveById(id), "Leave request retrieved"));
    }

    @PutMapping("/{id}/review")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<ApiResponse<LeaveRequest>> reviewLeave(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User currentUser) {
        String rawStatus = body.get("status");
        if (rawStatus == null || rawStatus.isBlank()) {
            throw new BadRequestException("Review status is required");
        }
        LeaveRequest.LeaveStatus status;
        try {
            status = LeaveRequest.LeaveStatus.valueOf(rawStatus.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid review status: " + rawStatus);
        }
        String comments = body.get("comments");
        return ResponseEntity.ok(ApiResponse.success(
                leaveService.reviewLeave(id, status, comments, currentUser),
                "Leave request reviewed successfully"));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<Void>> cancelLeave(@PathVariable Long id) {
        leaveService.cancelLeave(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Leave request cancelled successfully"));
    }
}
