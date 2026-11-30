
package com.smartstock.service;

import java.util.List;

import org.springframework.stereotype.Service;
import com.smartstock.exception.ProductNotFoundException;

import com.smartstock.entity.Product;
import com.smartstock.repository.ProductRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.domain.PageRequest;
import java.math.BigDecimal;


@Service
public class ProductService {

    private final ProductRepository productRepository;

    // Constructor injection
    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    // Get all products
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    // Get product by ID
    public Product getProductById(Long id) {

        return productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(
                        "Product not found with ID: " + id
                ));
    }

    // Save product
    public Product saveProduct(Product product) {
        return productRepository.save(product);
    }

    // Delete product
    public void deleteProduct(Long id) {

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(
                        "Product not found with ID: " + id
                ));

        productRepository.delete(product);
    }
    

    // Update existing product
    public Product updateProduct(Long id, Product updatedProduct) {

        Product existingProduct = productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(
                        "Product not found with ID: " + id
                ));

        existingProduct.setProductName(updatedProduct.getProductName());
        existingProduct.setDescription(updatedProduct.getDescription());
        existingProduct.setPrice(updatedProduct.getPrice());
        existingProduct.setQuantity(updatedProduct.getQuantity());
        existingProduct.setCategory(updatedProduct.getCategory());

        return productRepository.save(existingProduct);
    }
    
    public Page<Product> getAllProducts(Pageable pageable) {
        return productRepository.findAll(pageable);
    }
    
    public List<Product> getAllProductsSorted(String field) {
        return productRepository.findAll(Sort.by(Sort.Direction.ASC, field));
    }
    
    public Page<Product> getProductsWithPaginationAndSorting(
            int page, int size, String field) {

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.Direction.ASC,
                field
        );

        return productRepository.findAll(pageable);
    }
    
    public List<Product> getAllProductsSorted(String field, String direction) {

        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(Sort.Direction.DESC, field)
                : Sort.by(Sort.Direction.ASC, field);

        return productRepository.findAll(sort);
    }
    
    public List<Product> searchProductsByName(String productName) {
        return productRepository.findByProductNameContainingIgnoreCase(productName);
    }
    
    public List<Product> searchProductsByNameAndCategory(
            String productName, String category) {

        return productRepository
                .findByProductNameContainingIgnoreCaseAndCategoryIgnoreCase(
                        productName, category);
    }
    public List<Product> getProductsByPriceRange(
            BigDecimal minPrice, BigDecimal maxPrice) {

        return productRepository.findByPriceBetween(minPrice, maxPrice);
    }
}
