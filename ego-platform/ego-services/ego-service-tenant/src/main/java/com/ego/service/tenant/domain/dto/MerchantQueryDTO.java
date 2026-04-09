package com.ego.service.tenant.domain.dto;

import lombok.Data;

@Data
public class MerchantQueryDTO {
    private String merchantName;
    private String contactName;
    private String contactPhone;
    private Integer status;
    private String startTime;
    private String endTime;
    private Integer pageNum = 1;
    private Integer pageSize = 10;
}
