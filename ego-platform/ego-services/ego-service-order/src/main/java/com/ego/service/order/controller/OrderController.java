package com.ego.service.order.controller;

import com.ego.common.core.result.Result;
import com.ego.service.order.domain.entity.Order;
import com.ego.service.order.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@Tag(name = "订单管理")
@RestController
@RequestMapping("/order")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @Operation(summary = "根据订单号获取订单")
    @GetMapping("/no/{orderNo}")
    public Result<Order> getByOrderNo(@PathVariable String orderNo) {
        return Result.success(orderService.getByOrderNo(orderNo));
    }

    @Operation(summary = "根据ID获取订单")
    @GetMapping("/{id}")
    public Result<Order> getById(@PathVariable Long id) {
        return Result.success(orderService.getById(id));
    }

    @Operation(summary = "取消订单")
    @PostMapping("/cancel")
    public Result<Boolean> cancelOrder(@RequestParam String orderNo, @RequestParam String reason) {
        return Result.success(orderService.cancelOrder(orderNo, reason));
    }

    @Operation(summary = "支付成功回调")
    @PostMapping("/pay-success")
    public Result<Boolean> paySuccess(@RequestParam String orderNo, @RequestParam String transactionId) {
        return Result.success(orderService.paySuccess(orderNo, transactionId));
    }
}
