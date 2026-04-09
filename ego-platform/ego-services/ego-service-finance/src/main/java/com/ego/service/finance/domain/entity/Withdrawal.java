package com.ego.service.finance.domain.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.ego.common.core.domain.TenantEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("fin_withdrawal")
public class Withdrawal extends TenantEntity {
    private Long userId;
    private Integer userType;
    private String withdrawalNo;
    private BigDecimal amount;
    private BigDecimal serviceFee;
    private BigDecimal actualAmount;
    private Integer status;
    private Integer bankType;
    private String bankName;
    private String bankAccount;
    private String accountName;
    private String remark;
    private String auditRemark;
    private Long auditBy;
}
