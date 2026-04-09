Page({
  data: {
    conversationId: null,
    conversation: null,
    messageList: [],
    inputMessage: '',
    quickReplies: [],
    orderInfo: null
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ conversationId: parseInt(options.id) });
      this.loadConversation();
      this.loadMessages();
      this.loadQuickReplies();
    }
  },

  onShow() {
    this.loadMessages();
  },

  loadConversation() {
    try {
      const list = wx.getStorageSync('conversationList') || [];
      const conversation = list.find(c => c.id === this.data.conversationId);
      if (conversation) {
        this.setData({ conversation });

        if (conversation.orderNo) {
          const orders = wx.getStorageSync('merchantOrders') || [];
          const order = orders.find(o => o.orderNo === conversation.orderNo);
          if (order) {
            this.setData({ orderInfo: order });
          }
        }
      }
    } catch (e) {}
  },

  loadMessages() {
    try {
      const allMessages = wx.getStorageSync('chatMessages') || {};
      const messages = allMessages[this.data.conversationId] || this.getMockMessages();
      this.setData({ messageList: messages });
    } catch (e) {}
  },

  getMockMessages() {
    return [
      {
        id: 1,
        type: 'customer',
        content: '您好，请问这件衣服有更多颜色可选吗？',
        time: '10:30'
      },
      {
        id: 2,
        type: 'service',
        content: '您好，感谢您的咨询！这件衣服目前有白色、黑色和蓝色三种颜色可选。',
        time: '10:32'
      },
      {
        id: 3,
        type: 'customer',
        content: '有蓝色的吗？我想看看图片',
        time: '10:33'
      },
      {
        id: 4,
        type: 'service',
        content: '有的，这是蓝色的图片链接：https://example.com/blue.jpg',
        time: '10:35'
      },
      {
        id: 5,
        type: 'image',
        content: 'https://example.com/product-blue.jpg',
        time: '10:35'
      }
    ];
  },

  loadQuickReplies() {
    try {
      const settings = wx.getStorageSync('serviceSettings');
      if (settings && settings.quickReplies) {
        this.setData({ quickReplies: settings.quickReplies });
      } else {
        this.setData({
          quickReplies: [
            { id: 1, content: '您好，请问有什么可以帮助您的？' },
            { id: 2, content: '您的订单已收到，我们正在处理中。' },
            { id: 3, content: '非常抱歉给您带来不便。' },
            { id: 4, content: '感谢您的理解，祝您生活愉快！' }
          ]
        });
      }
    } catch (e) {}
  },

  onInputChange(e) {
    this.setData({ inputMessage: e.detail.value });
  },

  sendMessage() {
    const { inputMessage, conversationId } = this.data;
    if (!inputMessage.trim()) {
      wx.showToast({ title: '请输入消息', icon: 'none' });
      return;
    }

    const newMessage = {
      id: Date.now(),
      type: 'service',
      content: inputMessage.trim(),
      time: this.formatTime(new Date())
    };

    try {
      const allMessages = wx.getStorageSync('chatMessages') || {};
      const messages = allMessages[conversationId] || [];
      messages.push(newMessage);
      allMessages[conversationId] = messages;
      wx.setStorageSync('chatMessages', allMessages);

      this.setData({
        messageList: messages,
        inputMessage: ''
      });
    } catch (e) {}
  },

  selectQuickReply(e) {
    const content = e.currentTarget.dataset.content;
    this.setData({ inputMessage: content });
  },

  chooseImage() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFilePaths[0];
        this.sendImageMessage(tempFilePath);
      }
    });
  },

  sendImageMessage(imagePath) {
    const newMessage = {
      id: Date.now(),
      type: 'image',
      content: imagePath,
      time: this.formatTime(new Date())
    };

    try {
      const allMessages = wx.getStorageSync('chatMessages') || {};
      const messages = allMessages[this.data.conversationId] || [];
      messages.push(newMessage);
      allMessages[this.data.conversationId] = messages;
      wx.setStorageSync('chatMessages', allMessages);

      this.setData({ messageList: messages });
    } catch (e) {}
  },

  viewOrder() {
    const { orderInfo } = this.data;
    if (orderInfo) {
      wx.navigateTo({ url: `/pages/merchant/order/detail?id=${orderInfo.id}` });
    }
  },

  goToProduct(e) {
    const productId = e.currentTarget.dataset.id;
    if (productId) {
      wx.navigateTo({ url: `/pages/merchant/product/add?id=${productId}` });
    }
  },

  formatTime(date) {
    const h = String(date.getHours()).padStart(2, '0');
    const m = String(date.getMinutes()).padStart(2, '0');
    return `${h}:${m}`;
  },

  scrollToBottom() {
    setTimeout(() => {
      wx.pageScrollTo({ scrollTop: 99999 });
    }, 100);
  },

  onShareAppMessage() {
    return {
      title: '客服聊天',
      path: '/pages/merchant/service/chat'
    };
  }
});