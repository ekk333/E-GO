package com.ego.common.core.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum ProductStatusEnum {
    DRAFT(0, "草稿"),
    PENDING_AUDIT(1, "待审核"),
    AUDIT_REJECTED(2, "审核拒绝"),
    ON_SHELF(3, "已上架"),
    OFF_SHELF(4, "已下架");

    private final Integer code;
    private final String desc;
}
