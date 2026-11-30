
package com.smartstock.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;

import com.smartstock.entity.Product;




@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
	
	List<Product> findByCategoryIgnoreCase(String category);
	
	List<Product> findByProductNameContainingIgnoreCase(String productName);
	
	List<Product> findByProductNameContainingIgnoreCaseAndCategoryIgnoreCase(
	        String productName, String category);
	
	List<Product> findByPriceBetween(
	        BigDecimal minPrice, BigDecimal maxPrice);
	
	List<Product> findByQuantityLessThanEqual(Integer quantity);
	
	long countByQuantityLessThanEqual(Integer quantity);
	
	@Query("SELECT COALESCE(SUM(p.quantity), 0) FROM Product p")
	long getTotalUnits();
	
	List<Product> findByCategoryIgnoreCaseAndQuantityGreaterThan(
	        String category, Integer quantity);
	
	List<Product> findByQuantityBetween(Integer minQuantity, Integer maxQuantity);

}
