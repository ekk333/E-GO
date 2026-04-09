package com.ego.service.payment.controller;

import com.ego.common.core.result.Result;
import com.ego.service.payment.domain.entity.PaymentRecord;
import com.ego.service.payment.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;

@Tag(name = "支付管理")
@RestController
@RequestMapping("/payment")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @Operation(summary = "创建支付")
    @PostMapping("/create")
    public Result<String> createPayment(@RequestParam String orderNo, 
                                        @RequestParam BigDecimal amount,
                                        @RequestParam Integer payType) {
        return Result.success(paymentService.createPayment(orderNo, amount, payType));
    }

    @Operation(summary = "支付回调")
    @PostMapping("/callback")
    public Result<Boolean> paymentCallback(@RequestParam String payNo,
                                           @RequestParam String transactionId,
                                           @RequestParam String notifyData) {
        return Result.success(paymentService.paymentCallback(payNo, transactionId, notifyData));
    }

    @Operation(summary = "获取支付记录")
    @GetMapping("/{id}")
    public Result<PaymentRecord> getById(@PathVariable Long id) {
        return Result.success(paymentService.getById(id));
    }
}
