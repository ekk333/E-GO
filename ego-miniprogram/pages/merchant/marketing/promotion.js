Page({
  data: {
    fullReduceList: [],
    filteredFullReduce: [],

    newUserDiscount: null,

    showFullReduceModal: false,
    fullReduceForm: {
      id: null,
      name: '',
      threshold: '',
      discount: '',
      startTime: '',
      endTime: '',
      status: 'active'
    },

    showNewUserModal: false,
    newUserForm: {
      discount: '',
      threshold: '',
      status: 'off'
    },

    filterTabs: [
      { id: 'all', name: '全部' },
      { id: 'active', name: '进行中' },
      { id: 'upcoming', name: '未开始' },
      { id: 'ended', name: '已结束' }
    ],
    activeFilter: 'all'
  },

  onLoad() {
    this.loadFullReduceList();
    this.loadNewUserDiscount();
  },

  onShow() {
    this.loadFullReduceList();
    this.loadNewUserDiscount();
  },

  onPullDownRefresh() {
    this.loadFullReduceList();
    this.loadNewUserDiscount();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  loadFullReduceList() {
    try {
      let list = wx.getStorageSync('fullReduceList') || this.getMockFullReduceList();
      list = list.map(item => {
        const isExpired = new Date(item.endTime) < new Date();
        const isActive = !isExpired && new Date(item.startTime) <= new Date() && item.status === 'active';
        const status = isExpired ? 'ended' : (isActive ? 'active' : (item.status === 'inactive' ? 'inactive' : 'upcoming'));
        return { ...item, isExpired, isActive, status };
      });
      this.setData({ fullReduceList: list });
      this.applyFilters();
    } catch (e) {}
  },

  getMockFullReduceList() {
    return [
      {
        id: 1,
        name: '满100减10',
        threshold: 100,
        discount: 10,
        startTime: '2026-04-01 00:00:00',
        endTime: '2026-04-30 23:59:59',
        status: 'active',
        participantCount: 1250,
        orderCount: 890,
        amount: 45600
      },
      {
        id: 2,
        name: '满200减30',
        threshold: 200,
        discount: 30,
        startTime: '2026-04-05 00:00:00',
        endTime: '2026-04-15 23:59:59',
        status: 'active',
        participantCount: 680,
        orderCount: 420,
        amount: 28900
      },
      {
        id: 3,
        name: '满300减50',
        threshold: 300,
        discount: 50,
        startTime: '2026-03-01 00:00:00',
        endTime: '2026-03-31 23:59:59',
        status: 'ended',
        participantCount: 950,
        orderCount: 720,
        amount: 52300
      }
    ];
  },

  loadNewUserDiscount() {
    try {
      let discount = wx.getStorageSync('newUserDiscount');
      if (!discount) {
        discount = {
          discount: 15,
          threshold: 100,
          status: 'off'
        };
      }
      this.setData({ newUserDiscount: discount });
    } catch (e) {}
  },

  applyFilters() {
    let filtered = [...this.data.fullReduceList];
    if (this.data.activeFilter === 'active') {
      filtered = filtered.filter(item => item.status === 'active');
    } else if (this.data.activeFilter === 'upcoming') {
      filtered = filtered.filter(item => item.status === 'upcoming');
    } else if (this.data.activeFilter === 'ended') {
      filtered = filtered.filter(item => item.status === 'ended');
    } else if (this.data.activeFilter === 'all') {
      filtered = filtered.filter(item => item.status !== 'inactive');
    }
    this.setData({ filteredFullReduce: filtered });
  },

  switchFilter(e) {
    const filterId = e.currentTarget.dataset.id;
    this.setData({ activeFilter: filterId });
    this.applyFilters();
  },

  showFullReduceModal() {
    this.setData({
      showFullReduceModal: true,
      fullReduceForm: {
        id: null,
        name: '',
        threshold: '',
        discount: '',
        startTime: '',
        endTime: '',
        status: 'active'
      }
    });
  },

  closeFullReduceModal() {
    this.setData({ showFullReduceModal: false });
  },

  editFullReduce(e) {
    const item = e.currentTarget.dataset.item;
    if (item) {
      this.setData({
        showFullReduceModal: true,
        fullReduceForm: {
          id: item.id,
          name: item.name,
          threshold: item.threshold.toString(),
          discount: item.discount.toString(),
          startTime: item.startTime,
          endTime: item.endTime,
          status: item.status === 'ended' ? 'inactive' : item.status
        }
      });
    }
  },

  onFormInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`fullReduceForm.${field}`]: e.detail.value });
  },

  saveFullReduce() {
    const { fullReduceForm } = this.data;

    if (!fullReduceForm.name) {
      wx.showToast({ title: '请输入活动名称', icon: 'none' });
      return;
    }

    if (!fullReduceForm.threshold || parseFloat(fullReduceForm.threshold) <= 0) {
      wx.showToast({ title: '请设置满减门槛', icon: 'none' });
      return;
    }

    if (!fullReduceForm.discount || parseFloat(fullReduceForm.discount) <= 0) {
      wx.showToast({ title: '请设置优惠金额', icon: 'none' });
      return;
    }

    try {
      let list = [...this.data.fullReduceList];

      if (fullReduceForm.id) {
        const index = list.findIndex(item => item.id === fullReduceForm.id);
        if (index > -1) {
          list[index] = {
            ...list[index],
            name: fullReduceForm.name,
            threshold: parseFloat(fullReduceForm.threshold),
            discount: parseFloat(fullReduceForm.discount),
            startTime: fullReduceForm.startTime || this.formatDate(new Date()),
            endTime: fullReduceForm.endTime || this.getDefaultEndDate(30),
            status: fullReduceForm.status
          };
        }
      } else {
        const newItem = {
          id: Date.now(),
          name: fullReduceForm.name,
          threshold: parseFloat(fullReduceForm.threshold),
          discount: parseFloat(fullReduceForm.discount),
          startTime: fullReduceForm.startTime || this.formatDate(new Date()),
          endTime: fullReduceForm.endTime || this.getDefaultEndDate(30),
          status: 'active',
          participantCount: 0,
          orderCount: 0,
          amount: 0
        };
        list.unshift(newItem);
      }

      wx.setStorageSync('fullReduceList', list);
      this.setData({ fullReduceList: list, showFullReduceModal: false });
      this.applyFilters();
      wx.showToast({ title: '保存成功', icon: 'success' });
    } catch (e) {
      wx.showToast({ title: '保存失败', icon: 'none' });
    }
  },

  deleteFullReduce(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除该满减活动吗？',
      success: (res) => {
        if (res.confirm) {
          const list = this.data.fullReduceList.filter(item => item.id !== id);
          wx.setStorageSync('fullReduceList', list);
          this.setData({ fullReduceList: list });
          this.applyFilters();
          wx.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  },

  toggleFullReduceStatus(e) {
    const id = e.currentTarget.dataset.id;
    const list = [...this.data.fullReduceList];
    const index = list.findIndex(item => item.id === id);
    if (index > -1) {
      list[index].status = list[index].status === 'active' ? 'inactive' : 'active';
      wx.setStorageSync('fullReduceList', list);
      this.setData({ fullReduceList: list });
      this.applyFilters();
      wx.showToast({ title: list[index].status === 'active' ? '已启用' : '已停用', icon: 'success' });
    }
  },

  showNewUserModal() {
    this.setData({
      showNewUserModal: true,
      newUserForm: {
        discount: this.data.newUserDiscount.discount.toString(),
        threshold: this.data.newUserDiscount.threshold.toString(),
        status: this.data.newUserDiscount.status
      }
    });
  },

  closeNewUserModal() {
    this.setData({ showNewUserModal: false });
  },

  onNewUserInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`newUserForm.${field}`]: e.detail.value });
  },

  onNewUserSelect(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.currentTarget.dataset.value;
    this.setData({ [`newUserForm.${field}`]: value });
  },

  saveNewUserDiscount() {
    const { newUserForm } = this.data;

    if (newUserForm.status === 'on') {
      if (!newUserForm.discount || parseFloat(newUserForm.discount) <= 0) {
        wx.showToast({ title: '请设置优惠金额', icon: 'none' });
        return;
      }
    }

    try {
      const discount = {
        discount: parseFloat(newUserForm.discount) || 0,
        threshold: parseFloat(newUserForm.threshold) || 0,
        status: newUserForm.status
      };
      wx.setStorageSync('newUserDiscount', discount);
      this.setData({ newUserDiscount: discount, showNewUserModal: false });
      wx.showToast({ title: '保存成功', icon: 'success' });
    } catch (e) {
      wx.showToast({ title: '保存失败', icon: 'none' });
    }
  },

  formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  },

  getDefaultEndDate(days) {
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + days);
    return this.formatDate(endDate);
  },

  getTotalStats() {
    const list = this.data.fullReduceList;
    const activeList = list.filter(item => item.status === 'active');
    const totalParticipants = activeList.reduce((sum, item) => sum + (item.participantCount || 0), 0);
    const totalOrders = activeList.reduce((sum, item) => sum + (item.orderCount || 0), 0);
    const totalAmount = activeList.reduce((sum, item) => sum + (item.amount || 0), 0);
    return { totalParticipants, totalOrders, totalAmount };
  },

  onShareAppMessage() {
    return {
      title: '基础营销',
      path: '/pages/merchant/marketing/promotion'
    };
  }
});