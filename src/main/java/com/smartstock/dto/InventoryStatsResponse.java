package com.smartstock.dto;

public class InventoryStatsResponse {

    private long totalProducts;
    private long totalUnits;
    private long lowStockProducts;

    public InventoryStatsResponse(long totalProducts, long totalUnits, long lowStockProducts) {
        this.totalProducts = totalProducts;
        this.totalUnits = totalUnits;
        this.lowStockProducts = lowStockProducts;
    }

    public long getTotalProducts() {
        return totalProducts;
    }

    public long getTotalUnits() {
        return totalUnits;
    }

    public long getLowStockProducts() {
        return lowStockProducts;
    }
}