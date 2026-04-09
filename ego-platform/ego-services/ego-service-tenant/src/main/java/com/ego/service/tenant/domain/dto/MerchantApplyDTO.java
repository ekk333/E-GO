package com.ego.service.tenant.domain.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.util.List;

@Data
public class MerchantApplyDTO {
    @NotBlank(message = "商家名称不能为空")
    private String merchantName;

    @NotBlank(message = "联系人不能为空")
    private String contactName;

    @NotBlank(message = "联系电话不能为空")
    private String contactPhone;

    private String contactEmail;

    @NotBlank(message = "营业执照不能为空")
    private String businessLicense;

    @NotBlank(message = "法人姓名不能为空")
    private String legalPersonName;

    @NotBlank(message = "法人身份证号不能为空")
    private String legalPersonIdCard;

    @NotBlank(message = "身份证正面照不能为空")
    private String legalPersonIdCardFront;

    @NotBlank(message = "身份证背面照不能为空")
    private String legalPersonIdCardBack;

    private String communityLicense;

    @NotBlank(message = "详细地址不能为空")
    private String address;

    private String province;
    private String city;
    private String district;

    private List<String> materials;
    private String remark;
}
