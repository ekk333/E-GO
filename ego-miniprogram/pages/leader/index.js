Page({
  data: {
    userInfo: {
      id: 'user_001',
      nickname: '阳光小熊',
      avatar: '',
      avatarColor: '#FFD700',
      isLeader: true,
      level: '金牌团长',
      leaderBadge: '🏆'
    },
    commission: {
      available: '888.00',
      pending: '200.00',
      total: '2088.00',
      withdrawn: '1000.00'
    },
    promotionStats: {
      totalShares: 1280,
      clickCount: 456,
      orderCount: 156,
      orderRate: '34.2%',
      totalAmount: '25800.00'
    },
    teamStats: {
      totalMembers: 89,
      activeMembers: 45,
      teamOrders: 320,
      teamAmount: '56800.00',
      teamReward: '1256.00'
    },
    highCommissionProducts: [
      {
        id: 1,
        name: '2024新款轻奢风家居服套装',
        color: '#FFB6C1',
        price: '199.00',
        commission: '39.80',
        commissionRate: '20%',
        sales: 1234
      },
      {
        id: 2,
        name: '简约现代抽绳束脚裤',
        color: '#87CEEB',
        price: '89.00',
        commission: '17.80',
        commissionRate: '20%',
        sales: 856
      },
      {
        id: 3,
        name: '轻便折叠双肩背包',
        color: '#98FB98',
        price: '129.00',
        commission: '32.25',
        commissionRate: '25%',
        sales: 567
      },
      {
        id: 4,
        name: '精品居家拖鞋',
        color: '#DDA0DD',
        price: '49.00',
        commission: '14.70',
        commissionRate: '30%',
        sales: 2345
      },
      {
        id: 5,
        name: '精品女士手提包',
        color: '#F0E68C',
        price: '199.00',
        commission: '49.75',
        commissionRate: '25%',
        sales: 789
      }
    ],
    quickActions: [
      { id: 1, icon: '💰', title: '佣金中心', subtitle: '查看收益明细', path: '/pages/leader/commission' },
      { id: 2, icon: '📊', title: '推广数据', subtitle: '效果分析', path: '/pages/leader/promotion-data' },
      { id: 3, icon: '🎯', title: '高佣商品', subtitle: '精选推广', path: '/pages/leader/high-commission' },
      { id: 4, icon: '👥', title: '团队管理', subtitle: '裂变奖励', path: '/pages/leader/team' },
      { id: 5, icon: '📤', title: '分享素材', subtitle: '推广素材库', path: '/pages/share/materials' },
      { id: 6, icon: '🏆', title: '团长等级', subtitle: '当前金牌', path: '/pages/leader/level' }
    ]
  },

  onLoad() {
    this.loadLeaderData();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 5
      });
    }
  },

  loadLeaderData() {
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.setData({
        userInfo: { ...this.data.userInfo, ...userInfo }
      });
    }
    const commission = wx.getStorageSync('commission');
    if (commission) {
      this.setData({ commission });
    }
    const promotionStats = wx.getStorageSync('promotionStats');
    if (promotionStats) {
      this.setData({ promotionStats });
    }
    const teamStats = wx.getStorageSync('teamStats');
    if (teamStats) {
      this.setData({ teamStats });
    }
  },

  goToPage(e) {
    const { path } = e.currentTarget.dataset;
    if (path) {
      wx.navigateTo({ url: path });
    }
  },

  goToCommission() {
    wx.navigateTo({ url: '/pages/leader/commission' });
  },

  goToPromotionData() {
    wx.navigateTo({ url: '/pages/leader/promotion-data' });
  },

  goToHighCommission() {
    wx.navigateTo({ url: '/pages/leader/high-commission' });
  },

  goToTeam() {
    wx.navigateTo({ url: '/pages/leader/team' });
  },

  withdraw() {
    wx.navigateTo({ url: '/pages/leader/commission/withdraw' });
  },

  viewProduct(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({ url: '/pages/product/detail?id=' + id });
  },

  copyLink(e) {
    const { id } = e.currentTarget.dataset;
    wx.setClipboardData({
      data: 'https://ego-miniprogram.com/product/' + id + '?from=leader',
      success: () => {
        wx.showToast({ title: '链接已复制', icon: 'success' });
      }
    });
  }
});