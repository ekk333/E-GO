Page({
  data: {
    activeTab: 'all',

    tabs: [
      { id: 'all', name: '全部' },
      { id: 'system', name: '系统通知' },
      { id: 'order', name: '订单通知' },
      { id: 'after_sale', name: '售后通知' },
      { id: 'promotion', name: '晋升通知', leaderOnly: true },
      { id: 'commission', name: '佣金通知', leaderOnly: true },
      { id: 'activity', name: '活动通知' },
      { id: 'store', name: '门店通知' }
    ],

    messages: [],
    filteredMessages: [],

    unreadCount: 0,
    tabUnreadCounts: {},

    showMessageDetail: false,
    currentMessage: null,

    isLeader: false
  },

  onLoad(options) {
    this.checkUserRole();
    this.loadMessages();
    this.calculateUnreadCounts();
  },

  onShow() {
    this.loadMessages();
    this.calculateUnreadCounts();
  },

  onUnload() {
  },

  checkUserRole() {
    try {
      const userInfo = wx.getStorageSync('userInfo');
      if (userInfo && userInfo.isLeader) {
        this.setData({ isLeader: true });
      }
    } catch (e) {}
  },

  loadMessages() {
    try {
      let messages = wx.getStorageSync('messages') || this.getMockMessages();
      const now = Date.now();
      const sevenDays = 7 * 24 * 60 * 60 * 1000;

      messages = messages.map(msg => ({
        ...msg,
        expired: now - new Date(msg.createTime).getTime() > sevenDays && msg.read
      }));

      wx.setStorageSync('messages', messages);

      this.setData({ messages });
      this.filterMessages();
    } catch (e) {
      console.error('加载消息失败', e);
    }
  },

  getMockMessages() {
    const now = Date.now();
    return [
      {
        id: 1,
        type: 'order',
        title: '订单支付成功',
        content: '您的订单 DD202604050001 已支付成功，金额 ¥199.00，请到自提点取货',
        createTime: this.formatTime(now - 2 * 60 * 60 * 1000),
        read: false,
        orderId: 1,
        orderNo: 'DD202604050001',
        priority: 'high'
      },
      {
        id: 2,
        type: 'order',
        title: '待自提提醒',
        content: '您的订单 DD202604050002 已备货完成，请尽快到自提点取货，取货码：876543',
        createTime: this.formatTime(now - 5 * 60 * 60 * 1000),
        read: false,
        orderId: 2,
        orderNo: 'DD202604050002',
        pickupCode: '876543',
        priority: 'high'
      },
      {
        id: 3,
        type: 'order',
        title: '核销成功',
        content: '恭喜！您的订单 DD202604050003 已完成核销，感谢您的支持',
        createTime: this.formatTime(now - 24 * 60 * 60 * 1000),
        read: true,
        orderId: 3,
        orderNo: 'DD202604050003',
        priority: 'normal'
      },
      {
        id: 4,
        type: 'after_sale',
        title: '售后进度更新',
        content: '您的售后申请已通过审核，退款 ¥199.00 将在1-7个工作日内原路返回',
        createTime: this.formatTime(now - 2 * 24 * 60 * 60 * 1000),
        read: false,
        afterSaleId: 1,
        status: '退款中',
        priority: 'high'
      },
      {
        id: 5,
        type: 'promotion',
        title: '晋升进度更新',
        content: '恭喜！您已成功晋升为"全民团长"，解锁更多推广权益，期待您的精彩表现！',
        createTime: this.formatTime(now - 3 * 24 * 60 * 60 * 1000),
        read: true,
        newLevel: '全民团长',
        priority: 'high'
      },
      {
        id: 6,
        type: 'commission',
        title: '佣金到账通知',
        content: '您有一笔佣金 ¥35.00 已到账，来自订单 DD202604010003，继续加油！',
        createTime: this.formatTime(now - 4 * 24 * 60 * 60 * 1000),
        read: true,
        amount: 35.00,
        orderNo: 'DD202604010003',
        priority: 'high'
      },
      {
        id: 7,
        type: 'group',
        title: '拼团进度提醒',
        content: '您参与的拼团还差2人即可成团，快邀请好友一起参与吧！',
        createTime: this.formatTime(now - 6 * 60 * 60 * 1000),
        read: false,
        groupId: 1,
        remainPeople: 2,
        priority: 'normal'
      },
      {
        id: 8,
        type: 'group',
        title: '拼团失败通知',
        content: '很遗憾，您参与的拼团未达到最低成团人数，已发起退款 ¥169.00',
        createTime: this.formatTime(now - 12 * 60 * 60 * 1000),
        read: false,
        groupId: 2,
        refundAmount: 169.00,
        priority: 'high'
      },
      {
        id: 9,
        type: 'system',
        title: '系统升级通知',
        content: 'E-GO小程序已更新至最新版本，新增多项功能，优化用户体验',
        createTime: this.formatTime(now - 5 * 24 * 60 * 60 * 1000),
        read: true,
        priority: 'normal'
      },
      {
        id: 10,
        type: 'activity',
        title: '新活动上线',
        content: '【限时秒杀】爆款商品低至5折，限时今日，错过不再有！',
        createTime: this.formatTime(now - 8 * 60 * 60 * 1000),
        read: false,
        activityId: 1,
        priority: 'normal'
      },
      {
        id: 11,
        type: 'store',
        title: '门店上新通知',
        content: '您关注的 易购社区小店自提点(南山店) 上新了5款商品，点击查看',
        createTime: this.formatTime(now - 10 * 60 * 60 * 1000),
        read: true,
        storeId: 1,
        priority: 'normal'
      },
      {
        id: 12,
        type: 'promotion',
        title: '晋升进度提醒',
        content: '您距晋升"全民团长"还差5个有效订单，继续加油！',
        createTime: this.formatTime(now - 7 * 24 * 60 * 60 * 1000),
        read: true,
        currentProgress: 15,
        targetProgress: 20,
        priority: 'normal'
      }
    ];
  },

  formatTime(timestamp) {
    const date = new Date(timestamp);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day} ${hours}:${minutes}`;
  },

  filterMessages() {
    let filtered = this.data.messages;

    if (this.data.activeTab !== 'all') {
      if (this.data.activeTab === 'group') {
        filtered = filtered.filter(m =>
          m.type === 'group' || m.type === 'group_buy'
        );
      } else {
        filtered = filtered.filter(m => m.type === this.data.activeTab);
      }
    }

    filtered = filtered.sort((a, b) => {
      if (a.read !== b.read) return a.read ? 1 : -1;
      return new Date(b.createTime) - new Date(a.createTime);
    });

    this.setData({ filteredMessages: filtered });
  },

  calculateUnreadCounts() {
    const counts = { all: 0 };
    const messages = this.data.messages || [];

    messages.forEach(msg => {
      if (!msg.read && !msg.expired) {
        counts.all++;
        counts[msg.type] = (counts[msg.type] || 0) + 1;
      }
    });

    this.setData({
      unreadCount: counts.all,
      tabUnreadCounts: counts
    });
  },

  switchTab(e) {
    const tabId = e.currentTarget.dataset.id;
    this.setData({ activeTab: tabId });
    this.filterMessages();
  },

  viewMessage(e) {
    const messageId = e.currentTarget.dataset.id;
    const message = this.data.messages.find(m => m.id === messageId);

    if (message && !message.read) {
      this.markAsRead(messageId);
    }

    this.setData({
      showMessageDetail: true,
      currentMessage: message
    });
  },

  closeMessageDetail() {
    this.setData({
      showMessageDetail: false,
      currentMessage: null
    });
  },

  markAsRead(messageId) {
    try {
      let messages = wx.getStorageSync('messages') || [];
      const index = messages.findIndex(m => m.id === messageId);
      if (index > -1) {
        messages[index].read = true;
        wx.setStorageSync('messages', messages);
        this.setData({ messages });
        this.calculateUnreadCounts();
        this.filterMessages();
      }
    } catch (e) {}
  },

  markAllAsRead() {
    wx.showModal({
      title: '提示',
      content: '确定将所有消息标记为已读？',
      success: (res) => {
        if (res.confirm) {
          try {
            let messages = wx.getStorageSync('messages') || [];
            messages = messages.map(m => ({ ...m, read: true }));
            wx.setStorageSync('messages', messages);
            this.setData({ messages });
            this.calculateUnreadCounts();
            this.filterMessages();
            wx.showToast({ title: '已全部已读', icon: 'success' });
          } catch (e) {}
        }
      }
    });
  },

  goToOrder(e) {
    const orderId = e.currentTarget.dataset.orderid;
    if (orderId) {
      wx.navigateTo({ url: `/pages/order/detail?id=${orderId}` });
    }
  },

  goToAfterSale(e) {
    const afterSaleId = e.currentTarget.dataset.aftersaleid;
    if (afterSaleId) {
      wx.navigateTo({ url: `/pages/after-sale/detail?id=${afterSaleId}` });
    }
  },

  goToActivity(e) {
    const activityId = e.currentTarget.dataset.activityid;
    if (activityId) {
      wx.navigateTo({ url: `/pages/marketing/index?id=${activityId}` });
    }
  },

  goToStore(e) {
    const storeId = e.currentTarget.dataset.storeid;
    if (storeId) {
      wx.navigateTo({ url: `/pages/store/detail?id=${storeId}` });
    }
  },

  goToSettings() {
    wx.navigateTo({ url: '/pages/message/settings' });
  },

  deleteMessage(e) {
    const messageId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '确定删除该消息？',
      success: (res) => {
        if (res.confirm) {
          try {
            let messages = wx.getStorageSync('messages') || [];
            messages = messages.filter(m => m.id !== messageId);
            wx.setStorageSync('messages', messages);
            this.setData({ messages });
            this.calculateUnreadCounts();
            this.filterMessages();
            wx.showToast({ title: '已删除', icon: 'success' });
          } catch (e) {}
        }
      }
    });
  },

  clearExpiredMessages() {
    wx.showModal({
      title: '提示',
      content: '确定清空所有已过期消息？',
      success: (res) => {
        if (res.confirm) {
          try {
            let messages = wx.getStorageSync('messages') || [];
            messages = messages.filter(m => !m.expired);
            wx.setStorageSync('messages', messages);
            this.setData({ messages });
            this.calculateUnreadCounts();
            this.filterMessages();
            wx.showToast({ title: '已清空', icon: 'success' });
          } catch (e) {}
        }
      }
    });
  },

  onShareAppMessage() {
    return {
      title: '消息中心',
      path: '/pages/message/index'
    };
  }
});