package com.ego.service.payment.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.ego.service.payment.domain.entity.PaymentRecord;
import java.math.BigDecimal;

public interface PaymentService extends IService<PaymentRecord> {
    String createPayment(String orderNo, BigDecimal amount, Integer payType);
    boolean paymentCallback(String payNo, String transactionId, String notifyData);
}
