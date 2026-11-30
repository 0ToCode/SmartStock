
package com.smartstock.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.smartstock.entity.Customer;
import com.smartstock.service.CustomerService;
import com.smartstock.dto.CustomerStatsResponse;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    // Get all customers
    @GetMapping
    public List<Customer> getAllCustomers() {
        return customerService.getAllCustomers();
    }

    // Get customer by ID
    @GetMapping("/{id}")
    public ResponseEntity<Customer> getCustomerById(@PathVariable Long id) {
        Customer customer = customerService.getCustomerById(id);
        return ResponseEntity.ok(customer);
    }

    // Add customer
    @PostMapping
    public ResponseEntity<Customer> createCustomer(
            @Valid @RequestBody Customer customer) {

        Customer savedCustomer = customerService.saveCustomer(customer);

        return ResponseEntity.status(HttpStatus.CREATED).body(savedCustomer);
    }

    // Update customer
    @PutMapping("/{id}")
    public ResponseEntity<Customer> updateCustomer(
            @PathVariable Long id,
            @Valid @RequestBody Customer customer) {

        Customer updatedCustomer = customerService.updateCustomer(id, customer);

        return ResponseEntity.ok(updatedCustomer);
    }
    // Delete customer
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCustomer(@PathVariable Long id) {

        customerService.deleteCustomer(id);
        return ResponseEntity.noContent().build();
    }
    
    @GetMapping("/search")
    public ResponseEntity<List<Customer>> searchCustomersByName(
            @RequestParam String keyword) {

        if (keyword == null || keyword.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Search keyword cannot be empty"
            );
        }

        List<Customer> customers =
                customerService.searchCustomersByName(keyword.trim());

        return ResponseEntity.ok(customers);
    }
    
    @GetMapping("/search/email")
    public ResponseEntity<Customer> searchCustomerByEmail(
            @RequestParam String email) {

        if (email == null || email.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Email cannot be empty"
            );
        }

        Customer customer =
                customerService.searchCustomerByEmail(email.trim());

        return ResponseEntity.ok(customer);
    }
    
    @GetMapping("/count")
    public ResponseEntity<Long> getTotalCustomers() {

        long totalCustomers = customerService.getTotalCustomers();

        return ResponseEntity.ok(totalCustomers);
    }
    @GetMapping("/stats")
    public CustomerStatsResponse getCustomerStatistics() {

        return customerService.getCustomerStatistics();
    }
}
