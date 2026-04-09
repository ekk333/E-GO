package com.ego.service.promoter.domain.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.ego.common.core.domain.TenantEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("promoter_order")
public class PromoterOrder extends TenantEntity {
    private Long promoterId;
    private Long orderId;
    private String orderNo;
    private Long productId;
    private String productName;
    private BigDecimal orderAmount;
    private BigDecimal commissionRate;
    private BigDecimal commissionAmount;
    private Integer status;
    private Long merchantId;
}
