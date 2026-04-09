Page({
  data: {
    coupons: [],
    filteredCoupons: [],

    filterTabs: [
      { id: 'all', name: '全部' },
      { id: 'active', name: '进行中' },
      { id: 'upcoming', name: '未开始' },
      { id: 'expired', name: '已过期' }
    ],
    activeFilter: 'all',

    showCreateModal: false,
    createForm: {
      name: '',
      type: 'reduce',
      denomination: '',
      minAmount: '',
      totalCount: '',
      startTime: '',
      endTime: '',
      autoGrant: 'none',
      autoGrantDesc: ''
    },

    currentCoupon: null,
    showDetailModal: false,

    grantModalVisible: false,
    grantForm: {
      userId: '',
      userName: ''
    },

    users: []
  },

  onLoad() {
    this.loadCoupons();
    this.loadUsers();
  },

  onShow() {
    this.loadCoupons();
  },

  onPullDownRefresh() {
    this.loadCoupons();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  loadCoupons() {
    try {
      let coupons = wx.getStorageSync('merchantCoupons') || this.getMockCoupons();
      coupons = coupons.map(c => {
        const useRate = c.totalCount > 0 ? Math.round(c.usedCount / c.totalCount * 100) : 0;
        const remainCount = c.totalCount - c.usedCount - c.receivedCount;
        const isExpired = new Date(c.endTime) < new Date();
        const isActive = !isExpired && new Date(c.startTime) <= new Date();
        const status = isExpired ? 'expired' : (isActive ? 'active' : 'upcoming');
        return { ...c, useRate, remainCount, isExpired, isActive, status };
      });
      this.setData({ coupons });
      this.applyFilters();
    } catch (e) {}
  },

  getMockCoupons() {
    return [
      {
        id: 1,
        name: '新人专享券',
        type: 'reduce',
        denomination: 20,
        minAmount: 100,
        totalCount: 500,
        receivedCount: 320,
        usedCount: 156,
        startTime: '2026-04-01 00:00:00',
        endTime: '2026-04-30 23:59:59',
        autoGrant: 'newUser',
        autoGrantDesc: '新人券',
        status: 'active'
      },
      {
        id: 2,
        name: '满200减30',
        type: 'reduce',
        denomination: 30,
        minAmount: 200,
        totalCount: 1000,
        receivedCount: 580,
        usedCount: 210,
        startTime: '2026-04-05 00:00:00',
        endTime: '2026-04-15 23:59:59',
        autoGrant: 'none',
        autoGrantDesc: '手动发放',
        status: 'active'
      },
      {
        id: 3,
        name: '无门槛5元券',
        type: 'fixed',
        denomination: 5,
        minAmount: 0,
        totalCount: 2000,
        receivedCount: 1200,
        usedCount: 890,
        startTime: '2026-03-01 00:00:00',
        endTime: '2026-03-31 23:59:59',
        autoGrant: 'none',
        autoGrantDesc: '手动发放',
        status: 'expired'
      }
    ];
  },

  loadUsers() {
    try {
      const users = wx.getStorageSync('merchantUsers') || [
        { id: 1, name: '张三', phone: '138****1234' },
        { id: 2, name: '李四', phone: '139****5678' },
        { id: 3, name: '王五', phone: '137****9012' }
      ];
      this.setData({ users });
    } catch (e) {}
  },

  applyFilters() {
    let filtered = [...this.data.coupons];
    if (this.data.activeFilter === 'active') {
      filtered = filtered.filter(c => c.status === 'active');
    } else if (this.data.activeFilter === 'upcoming') {
      filtered = filtered.filter(c => c.status === 'upcoming');
    } else if (this.data.activeFilter === 'expired') {
      filtered = filtered.filter(c => c.status === 'expired');
    }
    this.setData({ filteredCoupons: filtered });
  },

  switchFilter(e) {
    const filterId = e.currentTarget.dataset.id;
    this.setData({ activeFilter: filterId });
    this.applyFilters();
  },

  showCreateModal() {
    this.setData({
      showCreateModal: true,
      createForm: {
        name: '',
        type: 'reduce',
        denomination: '',
        minAmount: '',
        totalCount: '',
        startTime: '',
        endTime: '',
        autoGrant: 'none',
        autoGrantDesc: ''
      }
    });
  },

  closeCreateModal() {
    this.setData({ showCreateModal: false });
  },

  onFormInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`createForm.${field}`]: e.detail.value });
  },

  onFormSelect(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.currentTarget.dataset.value;
    this.setData({ [`createForm.${field}`]: value });
    if (field === 'autoGrant') {
      const descMap = { newUser: '新人券', consume: '消费满赠券', none: '手动发放' };
      this.setData({ ['createForm.autoGrantDesc']: descMap[value] || '' });
    }
  },

  createCoupon() {
    const { createForm } = this.data;

    if (!createForm.name) {
      wx.showToast({ title: '请输入优惠券名称', icon: 'none' });
      return;
    }

    if (!createForm.denomination || parseFloat(createForm.denomination) <= 0) {
      wx.showToast({ title: '请设置优惠券面额', icon: 'none' });
      return;
    }

    if (!createForm.totalCount || parseInt(createForm.totalCount) <= 0) {
      wx.showToast({ title: '请设置发放数量', icon: 'none' });
      return;
    }

    const coupon = {
      id: Date.now(),
      name: createForm.name,
      type: createForm.type,
      denomination: parseFloat(createForm.denomination),
      minAmount: parseFloat(createForm.minAmount) || 0,
      totalCount: parseInt(createForm.totalCount),
      receivedCount: 0,
      usedCount: 0,
      startTime: createForm.startTime || this.formatDate(new Date()),
      endTime: createForm.endTime || this.getDefaultEndDate(30),
      autoGrant: createForm.autoGrant,
      autoGrantDesc: createForm.autoGrantDesc
    };

    try {
      const coupons = [...this.data.coupons, coupon];
      wx.setStorageSync('merchantCoupons', coupons);
      this.setData({ coupons, showCreateModal: false });
      this.applyFilters();
      wx.showToast({ title: '创建成功', icon: 'success' });
    } catch (e) {
      wx.showToast({ title: '创建失败', icon: 'none' });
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

  showCouponDetail(e) {
    const couponId = e.currentTarget.dataset.id;
    const coupon = this.data.coupons.find(c => c.id === couponId);
    if (coupon) {
      this.setData({ currentCoupon: coupon, showDetailModal: true });
    }
  },

  closeDetailModal() {
    this.setData({ showDetailModal: false });
  },

  showGrantModal() {
    this.setData({ grantModalVisible: true, grantForm: { userId: '', userName: '' } });
  },

  closeGrantModal() {
    this.setData({ grantModalVisible: false });
  },

  selectUser(e) {
    const userId = e.currentTarget.dataset.id;
    const user = this.data.users.find(u => u.id === userId);
    if (user) {
      this.setData({
        'grantForm.userId': user.id,
        'grantForm.userName': user.name
      });
    }
  },

  grantCoupon() {
    const { currentCoupon, grantForm } = this.data;
    if (!currentCoupon || !grantForm.userId) {
      wx.showToast({ title: '请选择用户', icon: 'none' });
      return;
    }

    try {
      const coupons = [...this.data.coupons];
      const index = coupons.findIndex(c => c.id === currentCoupon.id);
      if (index > -1) {
        coupons[index].receivedCount += 1;
        wx.setStorageSync('merchantCoupons', coupons);
        this.setData({ coupons, grantModalVisible: false });
        this.applyFilters();
        wx.showToast({ title: '发放成功', icon: 'success' });
      }
    } catch (e) {
      wx.showToast({ title: '发放失败', icon: 'none' });
    }
  },

  cancelUnusedCoupon(e) {
    const couponId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认作废',
      content: '确定要作废该未使用的优惠券吗？',
      success: (res) => {
        if (res.confirm) {
          const coupons = this.data.coupons.filter(c => c.id !== couponId);
          wx.setStorageSync('merchantCoupons', coupons);
          this.setData({ coupons, showDetailModal: false });
          this.applyFilters();
          wx.showToast({ title: '已作废', icon: 'success' });
        }
      }
    });
  },

  deleteCoupon(e) {
    const couponId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除该优惠券吗？',
      success: (res) => {
        if (res.confirm) {
          const coupons = this.data.coupons.filter(c => c.id !== couponId);
          wx.setStorageSync('merchantCoupons', coupons);
          this.setData({ coupons });
          this.applyFilters();
          wx.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  },

  onShareAppMessage() {
    return {
      title: '优惠券管理',
      path: '/pages/merchant/marketing/coupon'
    };
  }
});