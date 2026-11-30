package com.smartstock.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.smartstock.entity.Order;
import java.math.BigDecimal;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByCustomer_CustomerId(Long customerId);

    List<Order> findByStatusIgnoreCase(String status);
    
    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE UPPER(o.status) <> 'CANCELLED'")
    BigDecimal getTotalRevenue();
    
    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE UPPER(o.status) = UPPER(:status)")
    BigDecimal getRevenueByStatus(@Param("status") String status);
}