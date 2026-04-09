package com.ego.service.message.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.ego.service.message.domain.entity.Notification;

public interface NotificationService extends IService<Notification> {
    boolean sendNotification(Long userId, String title, String content, Integer type, String bizType, Long bizId);
    boolean markAsRead(Long id);
    int getUnreadCount(Long userId);
}
