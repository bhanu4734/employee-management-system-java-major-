package com.ems.controller;

import com.ems.dto.request.PerformanceReviewRequest;
import com.ems.dto.response.ApiResponse;
import com.ems.entity.PerformanceReview;
import com.ems.entity.User;
import com.ems.service.PerformanceReviewService;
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

@RestController
@RequestMapping("/api/performance")
@RequiredArgsConstructor
@Tag(name = "Performance Reviews", description = "Performance review endpoints")
public class PerformanceReviewController {

    private final PerformanceReviewService performanceReviewService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<ApiResponse<PerformanceReview>> createReview(
            @Valid @RequestBody PerformanceReviewRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success(
                performanceReviewService.createReview(request, currentUser),
                "Performance review created successfully"));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<ApiResponse<Page<PerformanceReview>>> getAllReviews(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<PerformanceReview> reviews = performanceReviewService.getAllReviews(
                PageRequest.of(page, size, Sort.by("reviewDate").descending()));
        return ResponseEntity.ok(ApiResponse.success(reviews, "Reviews retrieved successfully"));
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<ApiResponse<Page<PerformanceReview>>> getEmployeeReviews(
            @PathVariable Long employeeId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<PerformanceReview> reviews = performanceReviewService.getEmployeeReviews(
                employeeId, PageRequest.of(page, size, Sort.by("reviewDate").descending()));
        return ResponseEntity.ok(ApiResponse.success(reviews, "Reviews retrieved successfully"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PerformanceReview>> getReviewById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(performanceReviewService.getReviewById(id), "Review retrieved"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<ApiResponse<PerformanceReview>> updateReview(
            @PathVariable Long id, @Valid @RequestBody PerformanceReviewRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                performanceReviewService.updateReview(id, request), "Review updated successfully"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteReview(@PathVariable Long id) {
        performanceReviewService.deleteReview(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Review deleted successfully"));
    }
}
