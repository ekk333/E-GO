package com.ego.service.marketing.domain.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.ego.common.core.domain.TenantEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mkt_coupon")
public class Coupon extends TenantEntity {
    private String couponName;
    private Integer couponType;
    private BigDecimal discountAmount;
    private BigDecimal minOrderAmount;
    private BigDecimal discountRate;
    private Integer totalCount;
    private Integer usedCount;
    private Integer perLimit;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer status;
    private Long merchantId;
    private String remark;
}
