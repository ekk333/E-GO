package com.ego.service.payment.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ego.common.core.exception.BusinessException;
import com.ego.common.core.result.ResultCode;
import com.ego.common.core.util.IdGenerator;
import com.ego.service.payment.domain.entity.PaymentRecord;
import com.ego.service.payment.mapper.PaymentRecordMapper;
import com.ego.service.payment.service.PaymentService;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
public class PaymentServiceImpl extends ServiceImpl<PaymentRecordMapper, PaymentRecord> implements PaymentService {

    @Override
    public String createPayment(String orderNo, BigDecimal amount, Integer payType) {
        PaymentRecord record = new PaymentRecord();
        record.setPayNo(IdGenerator.payNo());
        record.setOrderNo(orderNo);
        record.setPayAmount(amount);
        record.setPayType(payType);
        record.setPayStatus(0);
        save(record);
        return record.getPayNo();
    }

    @Override
    public boolean paymentCallback(String payNo, String transactionId, String notifyData) {
        PaymentRecord record = getOne(new LambdaQueryWrapper<PaymentRecord>()
                .eq(PaymentRecord::getPayNo, payNo));
        if (record == null) {
            throw new BusinessException(ResultCode.PAY_ERROR);
        }
        record.setPayStatus(1);
        record.setTransactionId(transactionId);
        record.setPayTime(LocalDateTime.now());
        record.setNotifyData(notifyData);
        return updateById(record);
    }
}
