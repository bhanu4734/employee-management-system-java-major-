package com.ems.repository;

import com.ems.entity.PerformanceReview;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PerformanceReviewRepository extends JpaRepository<PerformanceReview, Long> {
    Page<PerformanceReview> findByEmployeeId(Long employeeId, Pageable pageable);

    @Query("SELECT AVG(p.rating) FROM PerformanceReview p")
    Double getAverageRating();

    @Query("SELECT AVG(p.rating) FROM PerformanceReview p WHERE p.employee.id = :empId")
    Double getAverageRatingByEmployee(@Param("empId") Long empId);

    @Query("SELECT p.rating, COUNT(p) FROM PerformanceReview p GROUP BY p.rating")
    List<Object[]> getRatingDistribution();

    @Modifying
    @Query("DELETE FROM PerformanceReview x WHERE x.employee.id = :empId")
    void deleteByEmployeeId(@Param("empId") Long empId);
}
