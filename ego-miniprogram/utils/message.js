const MessageService = {
  sendMessage(message) {
    try {
      let messages = wx.getStorageSync('messages') || [];
      const newMessage = {
        id: Date.now(),
        createTime: this.formatTime(new Date()),
        read: false,
        ...message
      };
      messages.unshift(newMessage);
      wx.setStorageSync('messages', messages);

      this.notifyUser(newMessage);
      return newMessage;
    } catch (e) {
      console.error('发送消息失败', e);
      return null;
    }
  },

  notifyUser(message) {
    const settings = wx.getStorageSync('messageSettings') || {};
    const notificationSettings = wx.getStorageSync('messageNotificationSettings') || {};

    if (settings[message.type] === false) {
      return;
    }

    if (notificationSettings.disturbMode) {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const start = notificationSettings.disturbStart;
      const end = notificationSettings.disturbEnd;

      if (this.isInDisturbTime(currentTime, start, end)) {
        if (message.priority !== 'high') {
          return;
        }
      }
    }

    if (notificationSettings.sound) {
      wx.vibrateShort({ type: 'light' });
    }
  },

  isInDisturbTime(current, start, end) {
    if (start <= end) {
      return current >= start && current <= end;
    } else {
      return current >= start || current <= end;
    }
  },

  formatTime(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day} ${hours}:${minutes}`;
  },

  sendOrderPaidMessage(order) {
    return this.sendMessage({
      type: 'order',
      title: '订单支付成功',
      content: `您的订单 ${order.orderNo} 已支付成功，金额 ¥${order.totalAmount}，请到自提点取货`,
      orderId: order.id,
      orderNo: order.orderNo,
      priority: 'high'
    });
  },

  sendPickupReminderMessage(order) {
    return this.sendMessage({
      type: 'order',
      title: '待自提提醒',
      content: `您的订单 ${order.orderNo} 已备货完成，请尽快到自提点取货，取货码：${order.pickupCode}`,
      orderId: order.id,
      orderNo: order.orderNo,
      pickupCode: order.pickupCode,
      priority: 'high'
    });
  },

  sendPickupSuccessMessage(order) {
    return this.sendMessage({
      type: 'order',
      title: '核销成功',
      content: `恭喜！您的订单 ${order.orderNo} 已完成核销，感谢您的支持`,
      orderId: order.id,
      orderNo: order.orderNo,
      priority: 'normal'
    });
  },

  sendAfterSaleUpdateMessage(afterSale, status, refundAmount) {
    return this.sendMessage({
      type: 'after_sale',
      title: '售后进度更新',
      content: `您的售后申请已${status}，退款 ¥${refundAmount} 将在1-7个工作日内原路返回`,
      afterSaleId: afterSale.id,
      orderId: afterSale.orderId,
      status,
      refundAmount,
      priority: 'high'
    });
  },

  sendPromotionProgressMessage(progress) {
    const content = progress.type === 'success'
      ? `恭喜！您已成功晋升为"${progress.newLevel}"，解锁更多推广权益，期待您的精彩表现！`
      : `您距晋升"${progress.targetLevel}"还差${progress.remainOrders}个有效订单，继续加油！`;

    return this.sendMessage({
      type: 'promotion',
      title: progress.type === 'success' ? '晋升成功' : '晋升进度更新',
      content,
      newLevel: progress.newLevel,
      currentProgress: progress.currentProgress,
      targetProgress: progress.targetProgress,
      priority: 'high'
    });
  },

  sendCommissionMessage(order, commissionAmount) {
    return this.sendMessage({
      type: 'commission',
      title: '佣金到账通知',
      content: `您有一笔佣金 ¥${commissionAmount} 已到账，来自订单 ${order.orderNo}，继续加油！`,
      orderId: order.id,
      orderNo: order.orderNo,
      amount: commissionAmount,
      priority: 'high'
    });
  },

  sendGroupProgressMessage(group, remainPeople) {
    return this.sendMessage({
      type: 'group',
      title: '拼团进度提醒',
      content: `您参与的拼团还差${remainPeople}人即可成团，快邀请好友一起参与吧！`,
      groupId: group.id,
      remainPeople,
      priority: 'normal'
    });
  },

  sendGroupFailedMessage(group, refundAmount) {
    return this.sendMessage({
      type: 'group',
      title: '拼团失败通知',
      content: `很遗憾，您参与的拼团未达到最低成团人数，已发起退款 ¥${refundAmount}`,
      groupId: group.id,
      refundAmount,
      priority: 'high'
    });
  },

  sendActivityMessage(activity) {
    return this.sendMessage({
      type: 'activity',
      title: activity.title || '新活动上线',
      content: activity.content || '点击查看详情',
      activityId: activity.id,
      priority: 'normal'
    });
  },

  sendStoreMessage(store, newProductCount) {
    return this.sendMessage({
      type: 'store',
      title: '门店上新通知',
      content: `您关注的 ${store.name} 上新了${newProductCount}款商品，点击查看`,
      storeId: store.id,
      priority: 'normal'
    });
  },

  sendSystemMessage(title, content) {
    return this.sendMessage({
      type: 'system',
      title,
      content,
      priority: 'normal'
    });
  },

  markAsRead(messageId) {
    try {
      let messages = wx.getStorageSync('messages') || [];
      const index = messages.findIndex(m => m.id === messageId);
      if (index > -1) {
        messages[index].read = true;
        wx.setStorageSync('messages', messages);
      }
    } catch (e) {}
  },

  markAllAsRead() {
    try {
      let messages = wx.getStorageSync('messages') || [];
      messages = messages.map(m => ({ ...m, read: true }));
      wx.setStorageSync('messages', messages);
    } catch (e) {}
  },

  getUnreadCount() {
    try {
      const messages = wx.getStorageSync('messages') || [];
      return messages.filter(m => !m.read && !m.expired).length;
    } catch (e) {
      return 0;
    }
  },

  cleanExpiredMessages() {
    try {
      let messages = wx.getStorageSync('messages') || [];
      const now = Date.now();
      const sevenDays = 7 * 24 * 60 * 60 * 1000;

      messages = messages.map(msg => ({
        ...msg,
        expired: now - new Date(msg.createTime).getTime() > sevenDays && msg.read
      }));

      wx.setStorageSync('messages', messages);
      return messages;
    } catch (e) {
      return [];
    }
  }
};

module.exports = MessageService;