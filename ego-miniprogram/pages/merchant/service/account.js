Page({
  data: {
    serviceAccountList: [],
    onlineCount: 0,
    totalConversations: 0,
    showCreateModal: false,
    showEditModal: false,
    currentAccount: null,

    createForm: {
      username: '',
      password: '',
      name: '',
      avatar: '',
      type: 'online',
      status: 'online'
    },

    serviceTypes: [
      { id: 'online', name: '在线客服', desc: '处理用户在线咨询' },
      { id: 'aftersale', name: '售后客服', desc: '处理售后问题' },
      { id: 'complaint', name: '投诉客服', desc: '处理用户投诉' }
    ],

    quickReplyTemplates: [
      { id: 1, content: '您好，请问有什么可以帮助您的？', usageCount: 0 },
      { id: 2, content: '您的订单已收到，我们正在处理中。', usageCount: 0 },
      { id: 3, content: '非常抱歉给您带来不便，我们会尽快为您处理。', usageCount: 0 },
      { id: 4, content: '感谢您的理解与支持，祝您生活愉快！', usageCount: 0 }
    ]
  },

  onLoad() {
    this.loadServiceAccounts();
  },

  onShow() {
    this.loadServiceAccounts();
  },

  onPullDownRefresh() {
    this.loadServiceAccounts();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  loadServiceAccounts() {
    try {
      let list = wx.getStorageSync('serviceAccountList') || this.getMockData();
      const onlineCount = list.filter(a => a.status === 'online').length;
      const totalConversations = list.reduce((sum, a) => sum + (a.todayConversations || 0), 0);
      this.setData({ serviceAccountList: list, onlineCount, totalConversations });
    } catch (e) {}
  },

  getMockData() {
    return [
      {
        id: 1,
        username: 'service01',
        password: '******',
        name: '小红',
        avatar: '',
        type: 'online',
        typeName: '在线客服',
        status: 'online',
        statusName: '在线',
        todayConversations: 45,
        todayMessages: 128,
        avgResponseTime: 30,
        satisfaction: 96,
        createTime: '2026-03-01 10:00:00'
      },
      {
        id: 2,
        username: 'service02',
        password: '******',
        name: '小华',
        avatar: '',
        type: 'aftersale',
        typeName: '售后客服',
        status: 'online',
        statusName: '在线',
        todayConversations: 28,
        todayMessages: 86,
        avgResponseTime: 45,
        satisfaction: 94,
        createTime: '2026-03-05 14:30:00'
      },
      {
        id: 3,
        username: 'service03',
        password: '******',
        name: '小丽',
        avatar: '',
        type: 'complaint',
        typeName: '投诉客服',
        status: 'offline',
        statusName: '离线',
        todayConversations: 12,
        todayMessages: 35,
        avgResponseTime: 0,
        satisfaction: 98,
        createTime: '2026-02-20 09:00:00'
      }
    ];
  },

  showCreateModal() {
    this.setData({
      showCreateModal: true,
      createForm: {
        username: '',
        password: '',
        name: '',
        avatar: '',
        type: 'online',
        status: 'online'
      }
    });
  },

  closeCreateModal() {
    this.setData({ showCreateModal: false });
  },

  showEditModal(e) {
    const id = e.currentTarget.dataset.id;
    const account = this.data.serviceAccountList.find(a => a.id === id);
    if (account) {
      this.setData({ showEditModal: true, currentAccount: account });
    }
  },

  closeEditModal() {
    this.setData({ showEditModal: false });
  },

  onFormInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`createForm.${field}`]: e.detail.value });
  },

  onTypeSelect(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({ ['createForm.type']: type });
  },

  createAccount() {
    const { createForm } = this.data;

    if (!createForm.username) {
      wx.showToast({ title: '请输入账号', icon: 'none' });
      return;
    }

    if (!createForm.password || createForm.password.length < 6) {
      wx.showToast({ title: '密码至少6位', icon: 'none' });
      return;
    }

    if (!createForm.name) {
      wx.showToast({ title: '请输入姓名', icon: 'none' });
      return;
    }

    try {
      const list = [...this.data.serviceAccountList];
      const typeInfo = this.data.serviceTypes.find(t => t.id === createForm.type);
      const newAccount = {
        id: Date.now(),
        username: createForm.username,
        password: createForm.password,
        name: createForm.name,
        avatar: '',
        type: createForm.type,
        typeName: typeInfo ? typeInfo.name : '在线客服',
        status: 'online',
        statusName: '在线',
        todayConversations: 0,
        todayMessages: 0,
        avgResponseTime: 0,
        satisfaction: 0,
        createTime: this.formatTime(new Date())
      };
      list.push(newAccount);
      wx.setStorageSync('serviceAccountList', list);
      this.setData({ serviceAccountList: list, showCreateModal: false });
      this.updateStats();
      wx.showToast({ title: '创建成功', icon: 'success' });
    } catch (e) {
      wx.showToast({ title: '创建失败', icon: 'none' });
    }
  },

  updateAccount() {
    const { currentAccount } = this.data;
    if (!currentAccount) return;

    try {
      const list = [...this.data.serviceAccountList];
      const index = list.findIndex(a => a.id === currentAccount.id);
      if (index > -1) {
        list[index].status = currentAccount.status === 'online' ? 'offline' : 'online';
        list[index].statusName = list[index].status === 'online' ? '在线' : '离线';
        wx.setStorageSync('serviceAccountList', list);
        this.setData({ serviceAccountList: list, showEditModal: false });
        this.updateStats();
        wx.showToast({ title: '更新成功', icon: 'success' });
      }
    } catch (e) {
      wx.showToast({ title: '更新失败', icon: 'none' });
    }
  },

  deleteAccount(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除该客服账号吗？',
      success: (res) => {
        if (res.confirm) {
          try {
            const list = this.data.serviceAccountList.filter(a => a.id !== id);
            wx.setStorageSync('serviceAccountList', list);
            this.setData({ serviceAccountList: list, showEditModal: false });
            this.updateStats();
            wx.showToast({ title: '已删除', icon: 'success' });
          } catch (e) {
            wx.showToast({ title: '删除失败', icon: 'none' });
          }
        }
      }
    });
  },

  toggleAccountStatus(e) {
    const id = e.currentTarget.dataset.id;
    try {
      const list = [...this.data.serviceAccountList];
      const index = list.findIndex(a => a.id === id);
      if (index > -1) {
        list[index].status = list[index].status === 'online' ? 'offline' : 'online';
        list[index].statusName = list[index].status === 'online' ? '在线' : '离线';
        wx.setStorageSync('serviceAccountList', list);
        this.setData({ serviceAccountList: list });
        this.updateStats();
        wx.showToast({ title: list[index].status === 'online' ? '已启用' : '已禁用', icon: 'success' });
      }
    } catch (e) {}
  },

  updateStats() {
    const list = this.data.serviceAccountList;
    const onlineCount = list.filter(a => a.status === 'online').length;
    const totalConversations = list.reduce((sum, a) => sum + (a.todayConversations || 0), 0);
    this.setData({ onlineCount, totalConversations });
  },

  goToConversation() {
    wx.navigateTo({ url: '/pages/merchant/service/conversation' });
  },

  goToSettings() {
    wx.navigateTo({ url: '/pages/merchant/service/settings' });
  },

  goToStats() {
    wx.navigateTo({ url: '/pages/merchant/service/stats' });
  },

  formatTime(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const h = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    const s = String(date.getSeconds()).padStart(2, '0');
    return `${y}-${m}-${d} ${h}:${min}:${s}`;
  },

  onShareAppMessage() {
    return {
      title: '客服账号管理',
      path: '/pages/merchant/service/account'
    };
  }
});