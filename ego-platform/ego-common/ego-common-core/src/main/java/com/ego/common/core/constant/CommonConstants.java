package com.ego.common.core.constant;

public interface CommonConstants {
    String DEFAULT_TENANT_ID = "0";
    String TENANT_HEADER = "X-Tenant-Id";
    String TOKEN_HEADER = "Authorization";
    String TOKEN_PREFIX = "Bearer ";
    String USER_TYPE_HEADER = "X-User-Type";
    String USER_ID_HEADER = "X-User-Id";
    String MERCHANT_ID_HEADER = "X-Merchant-Id";

    Integer PAGE_DEFAULT = 1;
    Integer PAGE_SIZE_DEFAULT = 10;
    Integer PAGE_SIZE_MAX = 100;
}
