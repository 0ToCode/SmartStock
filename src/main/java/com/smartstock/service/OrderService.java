
package com.smartstock.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smartstock.dto.CreateOrderRequest;
import com.smartstock.dto.OrderItemRequest;
import com.smartstock.dto.OrderItemResponse;
import com.smartstock.dto.OrderResponse;
import com.smartstock.dto.OrderStatsResponse;
import com.smartstock.entity.Customer;
import com.smartstock.entity.Order;
import com.smartstock.entity.OrderItem;
import com.smartstock.entity.Product;
import com.smartstock.exception.CustomerNotFoundException;
import com.smartstock.exception.InsufficientStockException;
import com.smartstock.exception.OrderNotFoundException;
import com.smartstock.exception.ProductNotFoundException;
import com.smartstock.repository.CustomerRepository;
import com.smartstock.repository.OrderItemRepository;
import com.smartstock.repository.OrderRepository;
import com.smartstock.repository.ProductRepository;

@Service
public class OrderService {

    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;

    public OrderService(
            CustomerRepository customerRepository,
            ProductRepository productRepository,
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository) {

        this.customerRepository = customerRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
    }

    // Get order by ID
    public Order getOrderById(Long id) {

        return orderRepository.findById(id)
                .orElseThrow(() -> new OrderNotFoundException(
                        "Order not found with ID: " + id
                ));
    }

    // Get all orders
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    // Get all orders as response DTOs
    public List<OrderResponse> getAllOrdersResponse() {

        List<Order> orders = orderRepository.findAll();

        return orders.stream()
                .map(this::convertToOrderResponse)
                .toList();
    }

    // Create a new order
    @Transactional
    public Order createOrder(CreateOrderRequest request) {

        // 1. Find customer
        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new CustomerNotFoundException(
                        "Customer not found with ID: " + request.getCustomerId()
                ));

        // 2. Get and validate default order status
        String status = request.getStatus();

        if (status == null || status.trim().isEmpty()) {
            status = "PLACED";
        }

        status = status.trim().toUpperCase();

        List<String> allowedStatuses = List.of(
                "PLACED",
                "SHIPPED",
                "DELIVERED",
                "CANCELLED"
        );

        if (!allowedStatuses.contains(status)) {
            throw new IllegalArgumentException(
                    "Invalid order status. Allowed values: PLACED, SHIPPED, DELIVERED, CANCELLED"
            );
        }

        // 3. Create new order
        Order order = new Order();

        order.setCustomer(customer);
        order.setOrderDate(LocalDateTime.now());
        order.setStatus(status);
        order.setTotalAmount(BigDecimal.ZERO);

        // 4. Save order
        order = orderRepository.save(order);

        BigDecimal totalAmount = BigDecimal.ZERO;

        // 5. Process each product
        for (OrderItemRequest itemRequest : request.getItems()) {

            Product product = productRepository.findById(itemRequest.getProductId())
                    .orElseThrow(() -> new ProductNotFoundException(
                            "Product not found with ID: " + itemRequest.getProductId()
                    ));

            // 6. Check and reduce stock only for non-cancelled orders
            if (!"CANCELLED".equals(status)) {

                if (product.getQuantity() < itemRequest.getQuantity()) {
                    throw new InsufficientStockException(
                            "Insufficient stock for product: " + product.getProductName()
                    );
                }

                product.setQuantity(
                        product.getQuantity() - itemRequest.getQuantity()
                );

                productRepository.save(product);
            }

            // 7. Calculate item total
            BigDecimal itemTotal = product.getPrice()
                    .multiply(BigDecimal.valueOf(itemRequest.getQuantity()));

            totalAmount = totalAmount.add(itemTotal);

            // 8. Create order item
            OrderItem orderItem = new OrderItem();

            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setQuantity(itemRequest.getQuantity());
            orderItem.setPrice(product.getPrice());

            orderItemRepository.save(orderItem);
        }

        // 9. Update total amount
        order.setTotalAmount(totalAmount);

        return orderRepository.save(order);
    }

    // Convert Order entity into OrderResponse DTO
    public OrderResponse convertToOrderResponse(Order order) {

        List<OrderItem> orderItems = orderItemRepository.findAll()
                .stream()
                .filter(item -> item.getOrder().getOrderId()
                        .equals(order.getOrderId()))
                .toList();

        List<OrderItemResponse> itemResponses = orderItems.stream()
                .map(item -> {

                    BigDecimal subtotal = item.getPrice()
                            .multiply(BigDecimal.valueOf(item.getQuantity()));

                    return new OrderItemResponse(
                            item.getProduct().getProductId(),
                            item.getProduct().getProductName(),
                            item.getQuantity(),
                            item.getPrice(),
                            subtotal
                    );
                })
                .toList();

        return new OrderResponse(
                order.getOrderId(),
                order.getCustomer().getCustomerId(),
                order.getOrderDate(),
                order.getStatus(),
                order.getTotalAmount(),
                itemResponses
        );
    }

    // Delete an order
    @Transactional
    public void deleteOrder(Long id) {

        Order order = getOrderById(id);

        List<OrderItem> orderItems = orderItemRepository.findAll()
                .stream()
                .filter(item -> item.getOrder().getOrderId().equals(id))
                .toList();

        // Restore stock only if the order was not already cancelled
        if (!"CANCELLED".equalsIgnoreCase(order.getStatus())) {

            for (OrderItem item : orderItems) {

                Product product = item.getProduct();

                product.setQuantity(
                        product.getQuantity() + item.getQuantity()
                );

                productRepository.save(product);
            }
        }

        // Delete order items first
        orderItemRepository.deleteAll(orderItems);

        // Delete order
        orderRepository.delete(order);
    }

    // Get all orders placed by a customer
    public List<Order> getOrdersByCustomerId(Long customerId) {

        customerRepository.findById(customerId)
                .orElseThrow(() -> new CustomerNotFoundException(
                        "Customer not found with ID: " + customerId
                ));

        return orderRepository.findByCustomer_CustomerId(customerId);
    }

    // Get orders by status
    public List<Order> getOrdersByStatus(String status) {

        if (status == null || status.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Order status cannot be empty"
            );
        }

        List<String> allowedStatuses = List.of(
                "PLACED",
                "SHIPPED",
                "DELIVERED",
                "CANCELLED"
        );

        if (!allowedStatuses.contains(status.trim().toUpperCase())) {
            throw new IllegalArgumentException(
                    "Invalid order status. Allowed values: PLACED, SHIPPED, DELIVERED, CANCELLED"
            );
        }

        return orderRepository.findByStatusIgnoreCase(status.trim());
    }

    // Update order status
    @Transactional
    public Order updateOrderStatus(Long id, String status) {

        Order order = getOrderById(id);

        if (status == null || status.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Order status cannot be empty"
            );
        }

        String newStatus = status.trim().toUpperCase();

        List<String> allowedStatuses = List.of(
                "PLACED",
                "SHIPPED",
                "DELIVERED",
                "CANCELLED"
        );

        if (!allowedStatuses.contains(newStatus)) {
            throw new IllegalArgumentException(
                    "Invalid order status. Allowed values: PLACED, SHIPPED, DELIVERED, CANCELLED"
            );
        }

        String currentStatus = order.getStatus() == null
                ? ""
                : order.getStatus().toUpperCase();

        // Do not allow changing a cancelled order
        if (currentStatus.equals("CANCELLED")) {
            throw new IllegalArgumentException(
                    "A cancelled order cannot be updated."
            );
        }

        // Do not allow cancelling an already delivered order
        if (currentStatus.equals("DELIVERED")
                && newStatus.equals("CANCELLED")) {

            throw new IllegalArgumentException(
                    "A delivered order cannot be cancelled."
            );
        }

        // Restore product stock when cancelling an order
        if (newStatus.equals("CANCELLED")) {

            List<OrderItem> orderItems = orderItemRepository.findAll()
                    .stream()
                    .filter(item -> item.getOrder().getOrderId().equals(id))
                    .toList();

            for (OrderItem item : orderItems) {

                Product product = item.getProduct();

                product.setQuantity(
                        product.getQuantity() + item.getQuantity()
                );

                productRepository.save(product);
            }
        }

        order.setStatus(newStatus);

        return orderRepository.save(order);
    }

    // Get total number of orders
    public long getTotalOrders() {
        return orderRepository.count();
    }

    // Calculate total revenue
    public BigDecimal getTotalRevenue() {

        return orderRepository.getTotalRevenue();
    }

    // Calculate revenue by order status
    public BigDecimal getRevenueByStatus(String status) {

        if (status == null || status.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Order status cannot be empty"
            );
        }

        List<String> allowedStatuses = List.of(
                "PLACED",
                "SHIPPED",
                "DELIVERED",
                "CANCELLED"
        );

        if (!allowedStatuses.contains(status.trim().toUpperCase())) {
            throw new IllegalArgumentException(
                    "Invalid order status. Allowed values: PLACED, SHIPPED, DELIVERED, CANCELLED"
            );
        }

        return orderRepository.getRevenueByStatus(status.trim());
    }

    // Get total number of product units sold
    public Long getTotalProductsSold() {

        return orderItemRepository.getTotalProductsSold();
    }

    // Get all order statistics
    public OrderStatsResponse getOrderStatistics() {

        long totalOrders = orderRepository.count();

        BigDecimal totalRevenue = orderRepository.getTotalRevenue();

        Long totalProductsSold = orderItemRepository.getTotalProductsSold();

        return new OrderStatsResponse(
                totalOrders,
                totalRevenue,
                totalProductsSold
        );
    }
}
