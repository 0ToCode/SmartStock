
package com.smartstock.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.smartstock.entity.Customer;
import com.smartstock.exception.CustomerNotFoundException;
import com.smartstock.repository.CustomerRepository;
import com.smartstock.dto.CustomerStatsResponse;
@Service
public class CustomerService {

    private final CustomerRepository customerRepository;

    // Constructor injection
    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    // Get all customers
    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    // Get customer by ID
    public Customer getCustomerById(Long id) {

        return customerRepository.findById(id)
                .orElseThrow(() -> new CustomerNotFoundException(
                        "Customer not found with ID: " + id
                ));
    }

    // Create customer with duplicate email validation
    public Customer saveCustomer(Customer customer) {

        if (customerRepository.existsByEmail(customer.getEmail())) {

            throw new IllegalArgumentException(
                    "Customer with this email already exists"
            );
        }

        return customerRepository.save(customer);
    }

    // Update customer
    public Customer updateCustomer(Long id, Customer updatedCustomer) {

        Customer existingCustomer = customerRepository.findById(id)
                .orElseThrow(() -> new CustomerNotFoundException(
                        "Customer not found with ID: " + id
                ));

        // Check whether another customer is using this email
        if (customerRepository.existsByEmail(updatedCustomer.getEmail())
                && !existingCustomer.getEmail().equalsIgnoreCase(
                        updatedCustomer.getEmail())) {

            throw new IllegalArgumentException(
                    "Customer with this email already exists"
            );
        }

        existingCustomer.setCustomerName(updatedCustomer.getCustomerName());
        existingCustomer.setEmail(updatedCustomer.getEmail());
        existingCustomer.setPhone(updatedCustomer.getPhone());
        existingCustomer.setAddress(updatedCustomer.getAddress());

        return customerRepository.save(existingCustomer);
    }

    // Delete customer
    public void deleteCustomer(Long id) {

        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new CustomerNotFoundException(
                        "Customer not found with ID: " + id
                ));

        customerRepository.delete(customer);
    }
    
 // Search customers by name
    public List<Customer> searchCustomersByName(String customerName) {

        return customerRepository
                .findByCustomerNameContainingIgnoreCase(customerName);
    }
    
 // Search customer by email
    public Customer searchCustomerByEmail(String email) {

        Customer customer = customerRepository.findByEmailIgnoreCase(email);

        if (customer == null) {
            throw new CustomerNotFoundException(
                    "Customer not found with email: " + email
            );
        }

        return customer;
    }
    
 // Get total number of customers
    public long getTotalCustomers() {
        return customerRepository.count();
    }
    
    public CustomerStatsResponse getCustomerStatistics() {

        long totalCustomers = customerRepository.count();

        return new CustomerStatsResponse(totalCustomers);
    }
    
    
}
