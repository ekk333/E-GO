Page({
  data: {
    coupons: [],
    filteredCoupons: [],
    currentFilter: 'all',
    searchKeyword: '',
    filters: [
      { id: 'all', name: '全部', count: 0 },
      { id: 'unused', name: '未使用', count: 0 },
      { id: 'used', name: '已使用', count: 0 },
      { id: 'expired', name: '已过期', count: 0 }
    ],
    isLoading: false,
    showDetailModal: false,
    selectedCoupon: null,
    animationData: {}
  },

  onLoad() {
    this.loadCoupons();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 5
      });
    }
  },

  loadCoupons() {
    this.setData({ isLoading: true });
    const cached = wx.getStorageSync('coupons');
    if (cached) {
      this.setData({ coupons: cached });
      this.processCoupons();
    } else {
      this.setMockData();
    }
    setTimeout(() => {
      this.setData({ isLoading: false });
    }, 300);
  },

  setMockData() {
    const mockCoupons = [
      { id: 1, name: '新人专享券', type: 'discount', value: '20', minAmount: '100', status: 'unused', startTime: '2026-04-01', endTime: '2026-04-30', shopName: '易购社区小店旗舰店', code: 'NEWBIE20', isNew: true },
      { id: 2, name: '限时满减券', type: 'cash', value: '50', minAmount: '200', status: 'unused', startTime: '2026-04-01', endTime: '2026-04-15', shopName: '时尚服饰馆', code: 'SALE50', isHot: true },
      { id: 3, name: '折扣券', type: 'percent', value: '15', minAmount: '0', status: 'unused', startTime: '2026-04-01', endTime: '2026-04-20', shopName: '数码专营店', code: 'DISCOUNT15', isNew: false },
      { id: 4, name: '平台通用券', type: 'cash', value: '10', minAmount: '50', status: 'unused', startTime: '2026-03-01', endTime: '2026-04-10', shopName: '全平台通用', code: 'PLATFORM10', isNew: false },
      { id: 5, name: '首单立减', type: 'cash', value: '30', minAmount: '80', status: 'used', startTime: '2026-03-15', endTime: '2026-04-15', shopName: '美食专区', code: 'FIRST30', usedTime: '2026-04-02 14:30', isNew: false },
      { id: 6, name: '会员专享', type: 'discount', value: '50', minAmount: '200', status: 'unused', startTime: '2026-04-01', endTime: '2026-05-01', shopName: '会员中心', code: 'VIP50', isNew: false },
      { id: 7, name: '节日特惠券', type: 'cash', value: '100', minAmount: '500', status: 'expired', startTime: '2026-03-01', endTime: '2026-03-31', shopName: '家电城', code: 'HOLIDAY100', isNew: false },
      { id: 8, name: '闪购券', type: 'percent', value: '20', minAmount: '100', status: 'unused', startTime: '2026-04-05', endTime: '2026-04-06', shopName: '限时抢购', code: 'FLASH20', isHot: true }
    ];
    this.setData({ coupons: mockCoupons });
    wx.setStorageSync('coupons', mockCoupons);
    this.processCoupons();
  },

  processCoupons() {
    const coupons = this.data.coupons;
    const filters = this.data.filters;
    filters[0].count = coupons.length;
    filters[1].count = coupons.filter(c => c.status === 'unused').length;
    filters[2].count = coupons.filter(c => c.status === 'used').length;
    filters[3].count = coupons.filter(c => c.status === 'expired').length;
    this.setData({ filters });
    this.applyFilter();
  },

  applyFilter() {
    let filtered = [...this.data.coupons];
    const { currentFilter, searchKeyword } = this.data;
    if (currentFilter !== 'all') {
      filtered = filtered.filter(c => c.status === currentFilter);
    }
    if (searchKeyword) {
      filtered = filtered.filter(c =>
        c.name.includes(searchKeyword) ||
        c.shopName.includes(searchKeyword) ||
        c.code.includes(searchKeyword)
      );
    }
    this.setData({ filteredCoupons: filtered });
  },

  onSearch(e) {
    const keyword = e.detail.value || '';
    this.setData({ searchKeyword: keyword });
    this.applyFilter();
  },

  clearSearch() {
    this.setData({ searchKeyword: '' });
    this.applyFilter();
  },

  switchFilter(e) {
    const filterId = e.currentTarget.dataset.filterid;
    if (filterId === this.data.currentFilter) return;
    this.setData({ currentFilter: filterId });
    this.animateFilterSwitch();
    this.applyFilter();
  },

  animateFilterSwitch() {
    const animation = wx.createAnimation({
      duration: 150,
      timingFunction: 'ease-out'
    });
    animation.opacity(0.3).scale(0.95).step();
    this.setData({ animationData: animation.export() });
    setTimeout(() => {
      const animation2 = wx.createAnimation({
        duration: 150,
        timingFunction: 'ease-out'
      });
      animation2.opacity(1).scale(1).step();
      this.setData({ animationData: animation2.export() });
    }, 100);
  },

  showCouponDetail(e) {
    const couponId = e.currentTarget.dataset.id;
    const coupon = this.data.coupons.find(c => c.id === couponId);
    if (coupon) {
      this.setData({ selectedCoupon: coupon, showDetailModal: true });
    }
  },

  hideCouponDetail() {
    this.setData({ showDetailModal: false, selectedCoupon: null });
  },

  useCoupon(e) {
    const couponId = e.currentTarget.dataset.id;
    wx.showToast({ title: '优惠券已复制', icon: 'success' });
    wx.setClipboardData({
      data: this.data.selectedCoupon?.code || ''
    });
  },

  copyCode(e) {
    const code = e.currentTarget.dataset.code;
    wx.setClipboardData({
      data: code,
      success: () => {
        wx.showToast({ title: '券码已复制', icon: 'success' });
      }
    });
  }
});