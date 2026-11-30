package com.smartstock.dto;

public class StockStatusResponse {

    private Long productId;
    private String productName;
    private Integer quantity;
    private String status;

    public StockStatusResponse(
            Long productId,
            String productName,
            Integer quantity,
            String status) {

        this.productId = productId;
        this.productName = productName;
        this.quantity = quantity;
        this.status = status;
    }

    public Long getProductId() {
        return productId;
    }

    public String getProductName() {
        return productName;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public String getStatus() {
        return status;
    }
}