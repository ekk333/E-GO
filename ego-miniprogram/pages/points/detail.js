Page({
  data: {
    points: {
      balance: 1500,
      totalEarned: 3500,
      totalUsed: 2000
    },
    currentTab: 'all',
    records: [
      { id: 1, type: 'earn', title: '每日签到奖励', amount: '+10', time: '2026-04-05 09:30', balance: 1500 },
      { id: 2, type: 'earn', title: '订单完成奖励', amount: '+50', time: '2026-04-04 15:20', balance: 1490, orderNo: 'EG20260404001' },
      { id: 3, type: 'use', title: '积分兑换优惠券', amount: '-100', time: '2026-04-03 12:00', balance: 1440 },
      { id: 4, type: 'earn', title: '分享商品奖励', amount: '+20', time: '2026-04-02 18:45', balance: 1540 },
      { id: 5, type: 'earn', title: '邀请好友注册', amount: '+100', time: '2026-04-01 10:00', balance: 1520 },
      { id: 6, type: 'use', title: '积分商城兑换', amount: '-500', time: '2026-03-28 14:30', balance: 1420 },
      { id: 7, type: 'earn', title: '评价奖励', amount: '+5', time: '2026-03-25 20:15', balance: 1920 },
      { id: 8, type: 'earn', title: '首单奖励', amount: '+200', time: '2026-03-20 11:00', balance: 1915 }
    ],
    filteredRecords: [],
    earningRecords: [],
    usingRecords: [],
    isLoading: false,
    animationData: {}
  },

  onLoad() {
    this.loadPointsData();
    this.processRecords();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 5
      });
    }
  },

  onReady() {
    this.animateEntrance();
  },

  animateEntrance() {
    const animation = wx.createAnimation({
      duration: 600,
      timingFunction: 'ease-out'
    });
    animation.opacity(1).translateY(0).step();
    this.setData({
      animationData: animation.export()
    });
  },

  loadPointsData() {
    this.setData({ isLoading: true });
    const points = wx.getStorageSync('points');
    if (points) {
      this.setData({ points });
    }
    setTimeout(() => {
      this.setData({ isLoading: false });
    }, 300);
  },

  processRecords() {
    const records = this.data.records;
    const earningRecords = records.filter(r => r.type === 'earn');
    const usingRecords = records.filter(r => r.type === 'use');
    const filteredRecords = this.getFilteredRecords();
    this.setData({ earningRecords, usingRecords, filteredRecords });
  },

  getFilteredRecords() {
    const { records, currentTab } = this.data;
    if (currentTab === 'all') return records;
    return records.filter(r => r.type === currentTab);
  },

  switchTab(e) {
    const { tab } = e.currentTarget.dataset;
    this.setData({ currentTab: tab });
    const filteredRecords = this.getFilteredRecords();
    this.setData({ filteredRecords });
    this.animateTabSwitch();
  },

  animateTabSwitch() {
    const animation = wx.createAnimation({
      duration: 200,
      timingFunction: 'ease-out'
    });
    animation.opacity(0.5).translateX(10).step();
    this.setData({ animationData: animation.export() });
    setTimeout(() => {
      const animation2 = wx.createAnimation({
        duration: 200,
        timingFunction: 'ease-out'
      });
      animation2.opacity(1).translateX(0).step();
      this.setData({ animationData: animation2.export() });
    }, 100);
  },

  goToEarnRules() {
    wx.showModal({
      title: '积分获取规则',
      content: '1. 每日签到：+10积分\n2. 订单完成：每笔订单+积分（根据金额）\n3. 分享商品：+20积分/次\n4. 邀请好友：+100积分/人\n5. 商品评价：+5积分/条',
      showCancel: false
    });
  },

  goToUseRules() {
    wx.showModal({
      title: '积分使用规则',
      content: '1. 积分兑换优惠券：100积分=1元\n2. 积分商城兑换：按商品规则抵扣\n3. 积分不可提现，不可转让',
      showCancel: false
    });
  }
});