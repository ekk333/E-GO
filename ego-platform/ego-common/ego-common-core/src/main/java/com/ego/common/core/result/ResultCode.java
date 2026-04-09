package com.ego.common.core.result;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum ResultCode {
    SUCCESS(200, "操作成功"),
    FAILED(500, "操作失败"),
    VALIDATE_FAILED(400, "参数校验失败"),
    UNAUTHORIZED(401, "未登录或token已过期"),
    FORBIDDEN(403, "没有相关权限"),
    NOT_FOUND(404, "资源不存在"),
    METHOD_NOT_ALLOWED(405, "请求方法不允许"),
    TOO_MANY_REQUESTS(429, "请求过于频繁"),
    INTERNAL_SERVER_ERROR(500, "服务器内部错误"),
    SERVICE_UNAVAILABLE(503, "服务不可用"),

    TENANT_NOT_EXIST(10001, "租户不存在"),
    TENANT_DISABLED(10002, "租户已禁用"),
    TENANT_EXPIRED(10003, "租户已过期"),

    USER_NOT_EXIST(20001, "用户不存在"),
    USER_DISABLED(20002, "用户已禁用"),
    USER_PASSWORD_ERROR(20003, "密码错误"),
    USER_PHONE_EXIST(20004, "手机号已存在"),
    USER_ACCOUNT_FROZEN(20005, "账号已被冻结"),

    MERCHANT_NOT_EXIST(30001, "商户不存在"),
    MERCHANT_AUDITING(30002, "商户正在审核中"),
    MERCHANT_AUDIT_FAILED(30003, "商户审核未通过"),
    MERCHANT_DISABLED(30004, "商户已禁用"),

    PRODUCT_NOT_EXIST(40001, "商品不存在"),
    PRODUCT_OFF_SHELF(40002, "商品已下架"),
    PRODUCT_STOCK_NOT_ENOUGH(40003, "商品库存不足"),

    ORDER_NOT_EXIST(50001, "订单不存在"),
    ORDER_STATUS_ERROR(50002, "订单状态异常"),
    ORDER_ALREADY_PAID(50003, "订单已支付"),
    ORDER_ALREADY_CANCELLED(50004, "订单已取消"),

    PAY_ERROR(60001, "支付失败"),
    PAY_TIMEOUT(60002, "支付超时"),

    PROMOTER_NOT_EXIST(70001, "团长不存在"),
    PROMOTER_AUDITING(70002, "团长资质审核中"),
    PROMOTER_AUDIT_FAILED(70003, "团长资质审核未通过");

    private final Integer code;
    private final String message;
}
