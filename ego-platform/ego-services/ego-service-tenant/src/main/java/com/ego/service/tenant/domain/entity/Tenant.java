package com.ego.service.tenant.domain.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.ego.common.core.domain.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sys_tenant")
public class Tenant extends BaseEntity {
    private String tenantCode;
    private String tenantName;
    private String logo;
    private String domain;
    private Integer status;
    private LocalDateTime expireTime;
    private Integer maxUserCount;
    private Integer maxMerchantCount;
    private String contactName;
    private String contactPhone;
    private String contactEmail;
    private String address;
    private String remark;
}
