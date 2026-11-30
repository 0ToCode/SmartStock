
package com.smartstock.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.smartstock.entity.Product;
import com.smartstock.service.ProductService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.RequestParam;
import java.math.BigDecimal;


@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    // Constructor injection
    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    // 1. Get all products
    @GetMapping
    public List<Product> getAllProducts() {
        return productService.getAllProducts();
    }

    // 2. Get product by ID
    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable Long id) {

        Product product = productService.getProductById(id);

        return ResponseEntity.ok(product);
    }

    // 3. Add new product
    @PostMapping
    public ResponseEntity<Product> addProduct(
            @Valid @RequestBody Product product) {

        Product savedProduct = productService.saveProduct(product);

        return ResponseEntity.ok(savedProduct);
    }

    // 4. Update existing product
    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody Product product) {

        Product updatedProduct = productService.updateProduct(id, product);

        return ResponseEntity.ok(updatedProduct);
    }

    // 5. Delete product
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {

        productService.deleteProduct(id);

        return ResponseEntity.noContent().build();
    }
    
    @GetMapping("/page")
    public ResponseEntity<Page<Product>> getAllProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        if (page < 0) {
            throw new IllegalArgumentException(
                    "Page number cannot be negative"
            );
        }

        if (size <= 0) {
            throw new IllegalArgumentException(
                    "Page size must be greater than zero"
            );
        }

        Pageable pageable = PageRequest.of(page, size);

        return ResponseEntity.ok(
                productService.getAllProducts(pageable)
        );
    }
    
    @GetMapping("/sort")
    public ResponseEntity<List<Product>> getAllProductsSorted(
            @RequestParam(defaultValue = "productName") String field) {

        // Allowed sorting fields
        List<String> allowedFields = List.of(
                "productId",
                "productName",
                "price",
                "quantity",
                "category"
        );

        // Validate sorting field
        if (!allowedFields.contains(field)) {
            throw new IllegalArgumentException(
                    "Invalid sorting field: " + field
            );
        }

        return ResponseEntity.ok(
                productService.getAllProductsSorted(field)
        );
    }
    @GetMapping("/page-sort")
    public ResponseEntity<Page<Product>> getProductsWithPaginationAndSorting(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(defaultValue = "productName") String field) {

        // Validate page
        if (page < 0) {
            throw new IllegalArgumentException(
                    "Page number cannot be negative"
            );
        }

        // Validate size
        if (size <= 0) {
            throw new IllegalArgumentException(
                    "Page size must be greater than zero"
            );
        }

        // Validate sorting field
        List<String> allowedFields = List.of(
                "productId",
                "productName",
                "price",
                "quantity",
                "category"
        );

        if (!allowedFields.contains(field)) {
            throw new IllegalArgumentException(
                    "Invalid sorting field: " + field
            );
        }

        return ResponseEntity.ok(
                productService.getProductsWithPaginationAndSorting(
                        page, size, field
                )
        );
    }
    
    @GetMapping("/sort-order")
    public ResponseEntity<List<Product>> getAllProductsSortedByOrder(
            @RequestParam(defaultValue = "productName") String field,
            @RequestParam(defaultValue = "asc") String direction) {

        // Allowed sorting fields
        List<String> allowedFields = List.of(
                "productId",
                "productName",
                "price",
                "quantity",
                "category"
        );

        if (!allowedFields.contains(field)) {
            throw new IllegalArgumentException(
                    "Invalid sorting field: " + field
            );
        }

        // Validate sorting direction
        if (!direction.equalsIgnoreCase("asc") &&
                !direction.equalsIgnoreCase("desc")) {

            throw new IllegalArgumentException(
                    "Invalid sorting direction. Use asc or desc"
            );
        }

        return ResponseEntity.ok(
                productService.getAllProductsSorted(field, direction)
        );
    }
    
    @GetMapping("/search")
    public ResponseEntity<List<Product>> searchProducts(
            @RequestParam String keyword) {

        return ResponseEntity.ok(
                productService.searchProductsByName(keyword)
        );
    }
    
    @GetMapping("/search/filter")
    public ResponseEntity<List<Product>> searchProductsByNameAndCategory(
            @RequestParam String keyword,
            @RequestParam String category) {

        return ResponseEntity.ok(
                productService.searchProductsByNameAndCategory(keyword, category)
        );
    }
    
    @GetMapping("/price-range")
    public ResponseEntity<List<Product>> getProductsByPriceRange(
            @RequestParam BigDecimal minPrice,
            @RequestParam BigDecimal maxPrice) {

        // Step 1: Check whether prices are negative
        if (minPrice.compareTo(BigDecimal.ZERO) < 0 ||
                maxPrice.compareTo(BigDecimal.ZERO) < 0) {

            throw new IllegalArgumentException(
                    "Prices cannot be negative"
            );
        }

        // Step 2: Check whether minimum price is greater than maximum price
        if (minPrice.compareTo(maxPrice) > 0) {

            throw new IllegalArgumentException(
                    "Minimum price cannot be greater than maximum price"
            );
        }

        // Step 3: Get products within the given price range
        List<Product> products =
                productService.getProductsByPriceRange(minPrice, maxPrice);

        // Step 4: Return the products
        return ResponseEntity.ok(products);
    }
}
