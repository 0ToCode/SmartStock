package com.smartstock.inventory;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;
import com.smartstock.entity.Product;
import org.springframework.web.bind.annotation.GetMapping;

import org.springframework.web.bind.annotation.PathVariable;
import com.smartstock.dto.UpdateStockRequest;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import com.smartstock.dto.InventoryStatsResponse;
import com.smartstock.dto.StockAdjustmentRequest;
import com.smartstock.dto.StockStatusResponse;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {
	private final InventoryService inventoryService;

	public InventoryController(InventoryService inventoryService) {
	    this.inventoryService = inventoryService;
	}
	@GetMapping("/low-stock")
	public List<Product> getLowStockProducts() {
	    return inventoryService.getLowStockProducts();
	}
	
	@GetMapping("/category/{category}")
	public List<Product> getProductsByCategory(
	        @PathVariable String category) {

	    return inventoryService.getProductsByCategory(category);
	}
	
	@PutMapping("/stock/{productId}")
	public ResponseEntity<Product> updateStock(
	        @PathVariable Long productId,
	        @Valid @RequestBody UpdateStockRequest request) {

	    Product updatedProduct = inventoryService.updateStock(productId, request);

	    return ResponseEntity.ok(updatedProduct);
	}
	@GetMapping("/stats")
	public ResponseEntity<InventoryStatsResponse> getInventoryStats() {

	    InventoryStatsResponse stats = inventoryService.getInventoryStats();

	    return ResponseEntity.ok(stats);
	}
	

	@PutMapping("/adjust-stock/{productId}")
	public Product adjustStock(
	        @PathVariable Long productId,
	        @Valid @RequestBody StockAdjustmentRequest request) {

	    return inventoryService.adjustStock(
	            productId,
	            request.getAdjustment()
	    );
	}
	@GetMapping("/availability/{productId}")
	public boolean isProductAvailable(@PathVariable Long productId) {

	    return inventoryService.isProductAvailable(productId);
	}
	@GetMapping("/status/{productId}")
	public StockStatusResponse getStockStatus(@PathVariable Long productId) {

	    return inventoryService.getStockStatus(productId);
	}
	
	@GetMapping("/available/category/{category}")
	public List<Product> getAvailableProductsByCategory(
	        @PathVariable String category) {

	    return inventoryService.getAvailableProductsByCategory(category);
	}
	@GetMapping("/stock-range")
	public List<Product> getProductsByStockRange(
	        @RequestParam Integer minQuantity,
	        @RequestParam Integer maxQuantity) {

	    return inventoryService.getProductsByStockRange(
	            minQuantity, maxQuantity);
	}
}