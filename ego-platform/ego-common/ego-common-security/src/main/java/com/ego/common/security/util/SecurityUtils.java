package com.ego.common.security.util;

import cn.dev33.satoken.stp.StpUtil;
import com.ego.common.core.constant.CommonConstants;
import com.ego.common.core.enums.UserTypeEnum;

public class SecurityUtils {

    private SecurityUtils() {
    }

    public static Long getUserId() {
        return StpUtil.getLoginIdAsLong();
    }

    public static String getToken() {
        return StpUtil.getTokenValue();
    }

    public static void login(Long userId) {
        StpUtil.login(userId);
    }

    public static void logout() {
        StpUtil.logout();
    }

    public static boolean isLogin() {
        return StpUtil.isLogin();
    }

    public static boolean hasRole(String role) {
        return StpUtil.hasRole(role);
    }

    public static boolean hasPermission(String permission) {
        return StpUtil.hasPermission(permission);
    }

    public static void checkRole(String role) {
        StpUtil.checkRole(role);
    }

    public static void checkPermission(String permission) {
        StpUtil.checkPermission(permission);
    }

    public static Integer getUserType() {
        return StpUtil.getSession().getInt(CommonConstants.USER_TYPE_HEADER);
    }

    public static Long getTenantId() {
        return StpUtil.getSession().getLong(CommonConstants.TENANT_HEADER);
    }

    public static Long getMerchantId() {
        return StpUtil.getSession().getLong(CommonConstants.MERCHANT_ID_HEADER);
    }

    public static boolean isPlatformAdmin() {
        return UserTypeEnum.PLATFORM_ADMIN.getCode().equals(getUserType());
    }

    public static boolean isMerchantAdmin() {
        return UserTypeEnum.MERCHANT_ADMIN.getCode().equals(getUserType());
    }

    public static boolean isPromoter() {
        return UserTypeEnum.PROMOTER.getCode().equals(getUserType());
    }

    public static void setSessionData(String key, Object value) {
        StpUtil.getSession().set(key, value);
    }

    public static <T> T getSessionData(String key) {
        return (T) StpUtil.getSession().get(key);
    }
}
