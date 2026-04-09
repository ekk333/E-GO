package com.ego.common.core.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum UserTypeEnum {
    PLATFORM_ADMIN(1, "平台管理员"),
    PLATFORM_OPERATOR(2, "平台运营员"),
    PLATFORM_FINANCE(3, "平台财务"),
    MERCHANT_ADMIN(4, "商户管理员"),
    MERCHANT_OPERATOR(5, "商户操作员"),
    CUSTOMER(6, "普通C端用户"),
    PROMOTER(7, "全民团长");

    private final Integer code;
    private final String desc;

    public static UserTypeEnum getByCode(Integer code) {
        for (UserTypeEnum type : values()) {
            if (type.getCode().equals(code)) {
                return type;
            }
        }
        return null;
    }
}
