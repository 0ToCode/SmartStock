
package com.smartstock.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;

import com.smartstock.entity.OrderItem;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
	
	@Query("SELECT COALESCE(SUM(oi.quantity), 0) FROM OrderItem oi "
		     + "WHERE UPPER(oi.order.status) <> 'CANCELLED'")
		Long getTotalProductsSold();
}
