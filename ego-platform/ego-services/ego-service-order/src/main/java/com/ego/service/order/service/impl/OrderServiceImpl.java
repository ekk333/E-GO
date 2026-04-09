package com.ego.service.order.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ego.common.core.enums.OrderStatusEnum;
import com.ego.common.core.exception.BusinessException;
import com.ego.common.core.result.ResultCode;
import com.ego.common.core.util.IdGenerator;
import com.ego.service.order.domain.entity.Order;
import com.ego.service.order.mapper.OrderMapper;
import com.ego.service.order.service.OrderService;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;

@Service
public class OrderServiceImpl extends ServiceImpl<OrderMapper, Order> implements OrderService {

    @Override
    public Order getByOrderNo(String orderNo) {
        return getOne(new LambdaQueryWrapper<Order>()
                .eq(Order::getOrderNo, orderNo));
    }

    @Override
    public boolean createOrder(Order order) {
        order.setOrderNo(IdGenerator.orderNo("ORD"));
        order.setStatus(OrderStatusEnum.PENDING_PAYMENT.getCode());
        order.setPayStatus(0);
        return save(order);
    }

    @Override
    public boolean cancelOrder(String orderNo, String reason) {
        Order order = getByOrderNo(orderNo);
        if (order == null) {
            throw new BusinessException(ResultCode.ORDER_NOT_EXIST);
        }
        if (!OrderStatusEnum.PENDING_PAYMENT.getCode().equals(order.getStatus())) {
            throw new BusinessException(ResultCode.ORDER_STATUS_ERROR);
        }
        order.setStatus(OrderStatusEnum.CANCELLED.getCode());
        order.setCancelReason(reason);
        order.setCancelTime(LocalDateTime.now());
        return updateById(order);
    }

    @Override
    public boolean paySuccess(String orderNo, String transactionId) {
        Order order = getByOrderNo(orderNo);
        if (order == null) {
            throw new BusinessException(ResultCode.ORDER_NOT_EXIST);
        }
        order.setStatus(OrderStatusEnum.PAID.getCode());
        order.setPayStatus(1);
        order.setPayTime(LocalDateTime.now());
        order.setPayTransactionId(transactionId);
        return updateById(order);
    }
}
