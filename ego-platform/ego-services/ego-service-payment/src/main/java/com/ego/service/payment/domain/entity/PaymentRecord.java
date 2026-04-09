package com.ego.service.payment.domain.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.ego.common.core.domain.TenantEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("pay_record")
public class PaymentRecord extends TenantEntity {
    private String payNo;
    private String orderNo;
    private Long userId;
    private Long merchantId;
    private BigDecimal payAmount;
    private Integer payType;
    private Integer payStatus;
    private String transactionId;
    private LocalDateTime payTime;
    private String notifyData;
    private String remark;
}
