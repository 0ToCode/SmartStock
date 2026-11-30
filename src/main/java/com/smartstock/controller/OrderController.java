
package com.smartstock.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.smartstock.dto.OrderResponse;

import jakarta.validation.Valid;

import com.smartstock.dto.CreateOrderRequest;
import com.smartstock.entity.Order;
import com.smartstock.service.OrderService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import java.math.BigDecimal;
import com.smartstock.dto.OrderStatsResponse;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // Create a new order
    @PostMapping
    public ResponseEntity<OrderResponse> createOrder(
            @Valid @RequestBody CreateOrderRequest request) {

        Order order = orderService.createOrder(request);

        OrderResponse response =
                orderService.convertToOrderResponse(order);

        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<OrderResponse> getOrderById(
            @PathVariable Long id) {

        Order order = orderService.getOrderById(id);

        OrderResponse response =
                orderService.convertToOrderResponse(order);

        return ResponseEntity.ok(response);
    }
    
    @GetMapping
    public ResponseEntity<List<OrderResponse>> getAllOrders() {

        List<OrderResponse> orders =
                orderService.getAllOrdersResponse();

        return ResponseEntity.ok(orders);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOrder(@PathVariable Long id) {

        orderService.deleteOrder(id);

        return ResponseEntity.noContent().build();
    }
    
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<OrderResponse>> getOrdersByCustomerId(
            @PathVariable Long customerId) {

        List<Order> orders =
                orderService.getOrdersByCustomerId(customerId);

        List<OrderResponse> responses = orders.stream()
                .map(orderService::convertToOrderResponse)
                .toList();

        return ResponseEntity.ok(responses);
    }
    @GetMapping("/status")
    public ResponseEntity<List<OrderResponse>> getOrdersByStatus(
            @RequestParam String status) {

        List<Order> orders = orderService.getOrdersByStatus(status);

        List<OrderResponse> responses = orders.stream()
                .map(orderService::convertToOrderResponse)
                .toList();

        return ResponseEntity.ok(responses);
    }
    
    @GetMapping("/count")
    public ResponseEntity<Long> getTotalOrders() {

        long totalOrders = orderService.getTotalOrders();

        return ResponseEntity.ok(totalOrders);
    }
    
    @GetMapping("/revenue")
    public ResponseEntity<BigDecimal> getTotalRevenue() {

        BigDecimal revenue = orderService.getTotalRevenue();

        return ResponseEntity.ok(revenue);
    }
    
    @GetMapping("/revenue/status")
    public ResponseEntity<BigDecimal> getRevenueByStatus(
            @RequestParam String status) {

        BigDecimal revenue = orderService.getRevenueByStatus(status);

        return ResponseEntity.ok(revenue);
    }
    
    @GetMapping("/products-sold")
    public ResponseEntity<Long> getTotalProductsSold() {

        Long totalProductsSold = orderService.getTotalProductsSold();

        return ResponseEntity.ok(totalProductsSold);
    }
    
    @GetMapping("/stats")
    public ResponseEntity<OrderStatsResponse> getOrderStatistics() {

        OrderStatsResponse statistics =
                orderService.getOrderStatistics();

        return ResponseEntity.ok(statistics);
    }
    

@PutMapping("/{id}/status")
public ResponseEntity<OrderResponse> updateOrderStatus(
        @PathVariable Long id,
        @RequestParam String status) {

    Order order = orderService.updateOrderStatus(id, status);

    OrderResponse response = orderService.convertToOrderResponse(order);

    return ResponseEntity.ok(response);
}

}
