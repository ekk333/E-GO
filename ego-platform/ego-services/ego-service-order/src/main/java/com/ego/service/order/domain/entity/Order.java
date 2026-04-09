package com.ego.service.order.domain.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.ego.common.core.domain.TenantEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("oms_order")
public class Order extends TenantEntity {
    private String orderNo;
    private Long userId;
    private Long merchantId;
    private Integer orderType;
    private Integer status;
    private BigDecimal totalAmount;
    private BigDecimal payAmount;
    private BigDecimal discountAmount;
    private BigDecimal freightAmount;
    private Integer payType;
    private Integer payStatus;
    private LocalDateTime payTime;
    private String payTransactionId;
    private Long promoterId;
    private BigDecimal promoterCommission;
    private Integer deliveryType;
    private String deliveryAddress;
    private String deliveryPhone;
    private String deliveryName;
    private LocalDateTime deliveryTime;
    private Integer pickupStatus;
    private String pickupCode;
    private LocalDateTime pickupTime;
    private Long pickupStoreId;
    private String remark;
    private String cancelReason;
    private LocalDateTime cancelTime;
}
