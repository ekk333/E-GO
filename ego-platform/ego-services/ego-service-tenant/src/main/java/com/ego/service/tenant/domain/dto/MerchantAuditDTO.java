package com.ego.service.tenant.domain.dto;

import lombok.Data;

@Data
public class MerchantAuditDTO {
    private Long applyId;
    private Integer status;
    private String auditRemark;
}
