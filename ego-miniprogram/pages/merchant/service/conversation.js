Page({
  data: {
    conversationList: [],
    filteredList: [],

    filterTabs: [
      { id: 'all', name: '全部' },
      { id: 'pending', name: '待回复' },
      { id: 'processing', name: '处理中' },
      { id: 'completed', name: '已完成' }
    ],
    activeFilter: 'all',

    searchKeyword: '',

    currentConversation: null,
    showDetailModal: false
  },

  onLoad() {
    this.loadConversations();
  },

  onShow() {
    this.loadConversations();
  },

  onPullDownRefresh() {
    this.loadConversations();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  loadConversations() {
    try {
      let list = wx.getStorageSync('conversationList') || this.getMockData();
      list = list.map(item => {
        const lastMessageTime = this.formatTime(new Date(item.lastMessageTime));
        const unreadClass = item.unreadCount > 0 ? 'unread' : '';
        return { ...item, lastMessageTime, unreadClass };
      });
      this.setData({ conversationList: list });
      this.applyFilters();
    } catch (e) {}
  },

  getMockData() {
    return [
      {
        id: 1,
        customerId: 1,
        customerName: '张三',
        customerAvatar: '',
        customerPhone: '138****1234',
        orderNo: 'MG202604050001',
        serviceName: '小红',
        serviceType: 'online',
        type: 'consult',
        typeName: '商品咨询',
        status: 'pending',
        lastMessage: '您好，请问这件衣服有更多颜色可选吗？',
        lastMessageTime: new Date(Date.now() - 300000),
        unreadCount: 2,
        messageCount: 5,
        source: 'order'
      },
      {
        id: 2,
        customerId: 2,
        customerName: '李四',
        customerAvatar: '',
        customerPhone: '139****5678',
        orderNo: 'MG202604050002',
        serviceName: '小华',
        serviceType: 'aftersale',
        type: 'aftersale',
        typeName: '售后咨询',
        status: 'processing',
        lastMessage: '好的，我已经申请了退货，请问什么时候可以收到退款？',
        lastMessageTime: new Date(Date.now() - 1800000),
        unreadCount: 0,
        messageCount: 12,
        source: 'aftersale'
      },
      {
        id: 3,
        customerId: 3,
        customerName: '王五',
        customerAvatar: '',
        customerPhone: '137****9012',
        orderNo: '',
        serviceName: '小红',
        serviceType: 'online',
        type: 'complaint',
        typeName: '投诉反馈',
        status: 'completed',
        lastMessage: '感谢您的反馈，我们会尽快改进！',
        lastMessageTime: new Date(Date.now() - 86400000),
        unreadCount: 0,
        messageCount: 8,
        source: 'complaint'
      },
      {
        id: 4,
        customerId: 4,
        customerName: '赵六',
        customerAvatar: '',
        customerPhone: '136****7890',
        orderNo: 'MG202604030004',
        serviceName: '小丽',
        serviceType: 'complaint',
        type: 'complaint',
        typeName: '投诉反馈',
        status: 'pending',
        lastMessage: '等了3天了还没收到货，能不能帮忙查一下？',
        lastMessageTime: new Date(Date.now() - 600000),
        unreadCount: 1,
        messageCount: 3,
        source: 'order'
      }
    ];
  },

  applyFilters() {
    let filtered = [...this.data.conversationList];

    if (this.data.activeFilter !== 'all') {
      filtered = filtered.filter(item => item.status === this.data.activeFilter);
    }

    if (this.data.searchKeyword) {
      const keyword = this.data.searchKeyword.toLowerCase();
      filtered = filtered.filter(item =>
        item.customerName.toLowerCase().includes(keyword) ||
        item.orderNo.toLowerCase().includes(keyword) ||
        item.lastMessage.toLowerCase().includes(keyword)
      );
    }

    this.setData({ filteredList: filtered });
  },

  switchFilter(e) {
    const filterId = e.currentTarget.dataset.id;
    this.setData({ activeFilter: filterId });
    this.applyFilters();
  },

  onSearchInput(e) {
    this.setData({ searchKeyword: e.detail.value });
    this.applyFilters();
  },

  goToChat(e) {
    const id = e.currentTarget.dataset.id;
    const conversation = this.data.conversationList.find(c => c.id === id);
    if (conversation) {
      conversation.unreadCount = 0;
      try {
        const list = [...this.data.conversationList];
        const index = list.findIndex(c => c.id === id);
        if (index > -1) {
          list[index].unreadCount = 0;
          wx.setStorageSync('conversationList', list);
        }
      } catch (e) {}
      wx.navigateTo({ url: `/pages/merchant/service/chat?id=${id}` });
    }
  },

  showConversationDetail(e) {
    const id = e.currentTarget.dataset.id;
    const conversation = this.data.conversationList.find(c => c.id === id);
    if (conversation) {
      this.setData({ currentConversation: conversation, showDetailModal: true });
    }
  },

  closeDetailModal() {
    this.setData({ showDetailModal: false });
  },

  transferConversation() {
    wx.showToast({ title: '转接功能开发中', icon: 'none' });
  },

  closeConversation() {
    const { currentConversation } = this.data;
    if (!currentConversation) return;

    wx.showModal({
      title: '确认关闭',
      content: '确定要关闭该会话吗？',
      success: (res) => {
        if (res.confirm) {
          try {
            const list = [...this.data.conversationList];
            const index = list.findIndex(c => c.id === currentConversation.id);
            if (index > -1) {
              list[index].status = 'completed';
              wx.setStorageSync('conversationList', list);
              this.setData({ conversationList: list, showDetailModal: false });
              this.applyFilters();
              wx.showToast({ title: '会话已关闭', icon: 'success' });
            }
          } catch (e) {}
        }
      }
    });
  },

  formatTime(date) {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;

    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${m}-${d}`;
  },

  getStatistics() {
    const list = this.data.conversationList;
    const pending = list.filter(c => c.status === 'pending').length;
    const processing = list.filter(c => c.status === 'processing').length;
    const total = list.length;
    return { pending, processing, total };
  },

  goToAccount() {
    wx.navigateTo({ url: '/pages/merchant/service/account' });
  },

  goToStats() {
    wx.navigateTo({ url: '/pages/merchant/service/stats' });
  },

  onShareAppMessage() {
    return {
      title: '客服会话',
      path: '/pages/merchant/service/conversation'
    };
  }
});