package com.smartstock.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartstock.entity.Customer;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

    boolean existsByEmail(String email);

    List<Customer> findByCustomerNameContainingIgnoreCase(String customerName);
    
    Customer findByEmailIgnoreCase(String email);
}