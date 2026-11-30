package com.smartstock.dto;

public class CustomerStatsResponse {

    private long totalCustomers;

    public CustomerStatsResponse(long totalCustomers) {
        this.totalCustomers = totalCustomers;
    }

    public long getTotalCustomers() {
        return totalCustomers;
    }
}