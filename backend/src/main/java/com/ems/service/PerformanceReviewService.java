package com.ems.service;

import com.ems.dto.request.PerformanceReviewRequest;
import com.ems.entity.Employee;
import com.ems.entity.PerformanceReview;
import com.ems.entity.User;
import com.ems.exception.ResourceNotFoundException;
import com.ems.repository.EmployeeRepository;
import com.ems.repository.PerformanceReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class PerformanceReviewService {

    private final PerformanceReviewRepository performanceReviewRepository;
    private final EmployeeRepository employeeRepository;

    @Transactional
    public PerformanceReview createReview(PerformanceReviewRequest request, User reviewer) {
        Employee employee = employeeRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", request.getEmployeeId()));

        PerformanceReview review = PerformanceReview.builder()
                .employee(employee)
                .reviewer(reviewer)
                .reviewDate(request.getReviewDate())
                .rating(request.getRating())
                .comments(request.getComments())
                .goals(request.getGoals())
                .reviewPeriod(request.getReviewPeriod())
                .reviewYear(request.getReviewYear())
                .build();

        return performanceReviewRepository.save(review);
    }

    public Page<PerformanceReview> getEmployeeReviews(Long employeeId, Pageable pageable) {
        return performanceReviewRepository.findByEmployeeId(employeeId, pageable);
    }

    public Page<PerformanceReview> getAllReviews(Pageable pageable) {
        return performanceReviewRepository.findAll(pageable);
    }

    public PerformanceReview getReviewById(Long id) {
        return performanceReviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Performance Review", "id", id));
    }

    @Transactional
    public PerformanceReview updateReview(Long id, PerformanceReviewRequest request) {
        PerformanceReview review = getReviewById(id);
        Long employeeId = request.getEmployeeId();
        if (!review.getEmployee().getId().equals(employeeId)) {
            review.setEmployee(employeeRepository.findById(employeeId)
                    .orElseThrow(() -> new ResourceNotFoundException("Employee", "id", employeeId)));
        }
        review.setRating(request.getRating());
        review.setComments(request.getComments());
        review.setGoals(request.getGoals());
        review.setReviewDate(request.getReviewDate());
        review.setReviewPeriod(request.getReviewPeriod());
        review.setReviewYear(request.getReviewYear());
        return performanceReviewRepository.save(review);
    }

    @Transactional
    public void deleteReview(Long id) {
        if (!performanceReviewRepository.existsById(id)) {
            throw new ResourceNotFoundException("Performance Review", "id", id);
        }
        performanceReviewRepository.deleteById(id);
    }
}
