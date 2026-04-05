package com.example.inventory_service.dto;

import lombok.Data;

import java.util.Date;
import java.util.List;

@Data
public class ExportRequest {

    private String code;          // Mã phiếu (tự tạo hoặc FE gửi)
    private String exportType;    // SUPPLIER / INTERNAL / SALES
    private String status;        // PENDING, EXPORTED...

    private Long storeId;         // Kho xuất
    private Long supplierId;      // NCC (nếu SUPPLIER)
    private Long userId;          // Người lập phiếu
    private Long orderId;         // Nếu xuất theo đơn hàng

    private String note;
    private String description;

    private Date exportsDate;     // Ngày xuất

    private List<ExportDetailRequest> details;  // Danh sách sản phẩm
}
