package com.smartstock.dto;

import java.math.BigDecimal;

public class OrderStatsResponse {

    private long totalOrders;
    private BigDecimal totalRevenue;
    private Long totalProductsSold;

    public OrderStatsResponse(
            long totalOrders,
            BigDecimal totalRevenue,
            Long totalProductsSold) {

        this.totalOrders = totalOrders;
        this.totalRevenue = totalRevenue;
        this.totalProductsSold = totalProductsSold;
    }

    public long getTotalOrders() {
        return totalOrders;
    }

    public BigDecimal getTotalRevenue() {
        return totalRevenue;
    }

    public Long getTotalProductsSold() {
        return totalProductsSold;
    }
}