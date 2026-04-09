package com.ego.service.tenant.domain.vo;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class MerchantApplyVO {
    private Long id;
    private String merchantName;
    private String merchantCode;
    private String contactName;
    private String contactPhone;
    private String contactEmail;
    private String businessLicense;
    private String legalPersonName;
    private String legalPersonIdCard;
    private String legalPersonIdCardFront;
    private String legalPersonIdCardBack;
    private String communityLicense;
    private String address;
    private String province;
    private String city;
    private String district;
    private Integer status;
    private String auditRemark;
    private String auditByName;
    private LocalDateTime auditTime;
    private Long tenantId;
    private List<String> materials;
    private String remark;
    private LocalDateTime createTime;
}
