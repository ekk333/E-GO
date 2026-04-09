package com.ego.service.order.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.ego.service.order.domain.entity.Order;

public interface OrderService extends IService<Order> {
    Order getByOrderNo(String orderNo);
    boolean createOrder(Order order);
    boolean cancelOrder(String orderNo, String reason);
    boolean paySuccess(String orderNo, String transactionId);
}
