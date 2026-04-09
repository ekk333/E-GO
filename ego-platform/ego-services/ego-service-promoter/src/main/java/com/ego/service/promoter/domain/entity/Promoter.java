package com.ego.service.promoter.domain.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.ego.common.core.domain.TenantEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("promoter")
public class Promoter extends TenantEntity {
    private Long userId;
    private String promoterCode;
    private String promoterName;
    private String phone;
    private String avatar;
    private Integer status;
    private Integer auditStatus;
    private String auditRemark;
    private Long parentPromoterId;
    private Integer level;
    private BigDecimal totalCommission;
    private BigDecimal availableCommission;
    private BigDecimal frozenCommission;
    private Integer totalOrders;
    private BigDecimal totalSales;
    private Integer totalCustomers;
    private LocalDateTime auditTime;
    private Long auditBy;
    private String inviteCode;
}
