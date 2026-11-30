package com.smartstock.inventory;

import org.springframework.stereotype.Service;

import com.smartstock.repository.ProductRepository;
import com.smartstock.entity.Product;
import com.smartstock.dto.UpdateStockRequest;
import com.smartstock.exception.ProductNotFoundException;
import com.smartstock.dto.InventoryStatsResponse;
import org.springframework.beans.factory.annotation.Value;
import com.smartstock.dto.StockStatusResponse;

import java.util.List;

@Service
public class InventoryService {
	
	@Value("${smartstock.inventory.low-stock-threshold}")
	private int lowStockThreshold;

    private final ProductRepository productRepository;

    public InventoryService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<Product> getLowStockProducts() {

        return productRepository.findByQuantityLessThanEqual(
                lowStockThreshold
        );
    }
    public List<Product> getProductsByCategory(String category) {
        return productRepository.findByCategoryIgnoreCase(category);
    }
    
    public Product updateStock(Long productId, UpdateStockRequest request) {

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ProductNotFoundException(
                        "Product not found with ID: " + productId));

        product.setQuantity(request.getQuantity());

        return productRepository.save(product);
    }
    
    public long getTotalProducts() {
        return productRepository.count();
    }
    
    public long getTotalUnits() {

        return productRepository.getTotalUnits();
    }
    
    public long getLowStockCount() {

        return productRepository.countByQuantityLessThanEqual(
                lowStockThreshold
        );
    }
    
    public InventoryStatsResponse getInventoryStats() {

        long totalProducts = getTotalProducts();

        long totalUnits = getTotalUnits();

        long lowStockProducts = getLowStockCount();

        return new InventoryStatsResponse(
                totalProducts,
                totalUnits,
                lowStockProducts
        );
    }
    public Product adjustStock(Long productId, int adjustment) {

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ProductNotFoundException(
                        "Product not found with ID: " + productId));

        int newQuantity = product.getQuantity() + adjustment;

        if (newQuantity < 0) {
            throw new IllegalArgumentException(
                    "Stock quantity cannot be negative");
        }

        product.setQuantity(newQuantity);

        return productRepository.save(product);
    }
    
    public boolean isProductAvailable(Long productId) {

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ProductNotFoundException(
                        "Product not found with ID: " + productId));

        return product.getQuantity() > 0;
    }
    
    public StockStatusResponse getStockStatus(Long productId) {

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ProductNotFoundException(
                        "Product not found with ID: " + productId));

        String status;

        if (product.getQuantity() == 0) {
            status = "OUT_OF_STOCK";
        } else if (product.getQuantity() <= lowStockThreshold) {
            status = "LOW_STOCK";
        } else {
            status = "IN_STOCK";
        }

        return new StockStatusResponse(
                product.getProductId(),
                product.getProductName(),
                product.getQuantity(),
                status
        );
    }
    
    public List<Product> getAvailableProductsByCategory(String category) {

        if (category == null || category.isBlank()) {
            throw new IllegalArgumentException("Category cannot be empty");
        }

        return productRepository
                .findByCategoryIgnoreCaseAndQuantityGreaterThan(category, 0);
    }
    
    public List<Product> getProductsByStockRange(
            Integer minQuantity, Integer maxQuantity) {

        if (minQuantity == null || maxQuantity == null) {
            throw new IllegalArgumentException(
                    "Minimum and maximum quantity are required");
        }

        if (minQuantity < 0 || maxQuantity < 0) {
            throw new IllegalArgumentException(
                    "Stock quantity cannot be negative");
        }

        if (minQuantity > maxQuantity) {
            throw new IllegalArgumentException(
                    "Minimum quantity cannot be greater than maximum quantity");
        }

        return productRepository.findByQuantityBetween(
                minQuantity, maxQuantity);
    }
}