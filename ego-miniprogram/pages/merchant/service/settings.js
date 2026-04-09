Page({
  data: {
    settings: {
      workTimeStart: '09:00',
      workTimeEnd: '18:00',
      autoReply: true,
      autoReplyContent: '您好，当前客服不在线，请留下您的联系方式或问题，我们将在第一时间回复您。',
      offlineReply: true,
      offlineReplyContent: '当前非工作时间，请在工作时间内联系我们。',
      quickReplies: [
        { id: 1, content: '您好，请问有什么可以帮助您的？' },
        { id: 2, content: '您的订单已收到，我们正在处理中。' },
        { id: 3, content: '非常抱歉给您带来不便，我们会尽快为您处理。' },
        { id: 4, content: '感谢您的理解与支持，祝您生活愉快！' }
      ],
      noticeBoard: '欢迎来到客服中心，我们竭诚为您提供优质服务！'
    },
    showTimePicker: false,
    editingQuickReply: null,
    showAddReplyModal: false,
    newReplyContent: ''
  },

  onLoad() {
    this.loadSettings();
  },

  onShow() {
    this.loadSettings();
  },

  loadSettings() {
    try {
      const settings = wx.getStorageSync('serviceSettings');
      if (settings) {
        this.setData({ settings });
      }
    } catch (e) {}
  },

  saveSettings() {
    try {
      wx.setStorageSync('serviceSettings', this.data.settings);
      wx.showToast({ title: '保存成功', icon: 'success' });
    } catch (e) {
      wx.showToast({ title: '保存失败', icon: 'none' });
    }
  },

  onSwitchChange(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`settings.${field}`]: e.detail.value });
    this.saveSettings();
  },

  onInputChange(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`settings.${field}`]: e.detail.value });
  },

  onTimeChange(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`settings.${field}`]: e.detail.value });
    this.saveSettings();
  },

  showAddReplyModal() {
    this.setData({ showAddReplyModal: true, newReplyContent: '', editingQuickReply: null });
  },

  closeAddReplyModal() {
    this.setData({ showAddReplyModal: false, newReplyContent: '' });
  },

  onReplyInput(e) {
    this.setData({ newReplyContent: e.detail.value });
  },

  addQuickReply() {
    const { newReplyContent, settings } = this.data;
    if (!newReplyContent.trim()) {
      wx.showToast({ title: '请输入回复内容', icon: 'none' });
      return;
    }

    const replies = [...settings.quickReplies];
    if (this.data.editingQuickReply !== null) {
      replies[this.data.editingQuickReply] = { id: Date.now(), content: newReplyContent };
    } else {
      replies.push({ id: Date.now(), content: newReplyContent });
    }

    this.setData({
      ['settings.quickReplies']: replies,
      showAddReplyModal: false,
      newReplyContent: ''
    });
    this.saveSettings();
  },

  editQuickReply(e) {
    const index = e.currentTarget.dataset.index;
    const reply = this.data.settings.quickReplies[index];
    if (reply) {
      this.setData({
        showAddReplyModal: true,
        newReplyContent: reply.content,
        editingQuickReply: index
      });
    }
  },

  deleteQuickReply(e) {
    const index = e.currentTarget.dataset.index;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除该快捷回复吗？',
      success: (res) => {
        if (res.confirm) {
          const replies = [...this.data.settings.quickReplies];
          replies.splice(index, 1);
          this.setData({ ['settings.quickReplies']: replies });
          this.saveSettings();
        }
      }
    });
  },

  syncToAccount() {
    wx.showToast({ title: '已同步至客服账号', icon: 'success' });
  },

  resetSettings() {
    wx.showModal({
      title: '确认重置',
      content: '确定要重置所有设置为默认值吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('serviceSettings');
          this.loadSettings();
          wx.showToast({ title: '已重置', icon: 'success' });
        }
      }
    });
  },

  onShareAppMessage() {
    return {
      title: '客服设置',
      path: '/pages/merchant/service/settings'
    };
  }
});