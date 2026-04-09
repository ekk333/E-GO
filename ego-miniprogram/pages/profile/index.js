Page({
  data: {
    isLoggedIn: true,
    showMoreEntries: false,

    userInfo: {
      id: 'user_001',
      nickname: '阳光小熊',
      phone: '138****8888',
      avatar: '',
      avatarColor: '#FFB6C1',
      isLeader: false,
      level: '普通用户'
    },

    promotion: {
      currentGroups: 1,
      requiredGroups: 3,
      remainingGroups: 2,
      progress: 33
    },

    commission: {
      available: '888.00',
      pending: '200.00',
      total: '2088.00',
      withdrawn: '1000.00'
    },

    teamStats: {
      totalMembers: 89,
      activeMembers: 45,
      teamOrders: 320,
      teamAmount: '56800.00',
      teamReward: '1256.00'
    },

    points: {
      balance: 1500,
      totalEarned: 3500,
      totalUsed: 2000
    },

    coupons: {
      count: 4,
      unusedCount: 4,
      usedCount: 1,
      expiredCount: 1
    },

    shareData: {
      shareCount: 128,
      orderCount: 45,
      pendingReward: '328.50'
    },

    recommendations: [
      {
        id: 1,
        name: '2024新款轻奢风家居服套装',
        color: '#FFB6C1',
        price: '199.00',
        isHighCommission: true
      },
      {
        id: 2,
        name: '简约现代抽绳束脚裤',
        color: '#87CEEB',
        price: '89.00',
        isHighCommission: false
      },
      {
        id: 3,
        name: '轻便折叠双肩背包',
        color: '#98FB98',
        price: '129.00',
        isHighCommission: true
      },
      {
        id: 4,
        name: '精品居家拖鞋',
        color: '#DDA0DD',
        price: '49.00',
        isHighCommission: false
      },
      {
        id: 5,
        name: '精品女士手提包',
        color: '#F0E68C',
        price: '199.00',
        isHighCommission: true
      }
    ]
  },

  onLoad() {
    this.checkLoginStatus();
    this.loadUserData();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 7
      });
    }

    this.checkLoginStatus();
  },

  checkLoginStatus() {
    const token = wx.getStorageSync('token');
    const userInfo = wx.getStorageSync('userInfo');

    if (token && userInfo) {
      this.setData({
        isLoggedIn: true,
        userInfo: { ...this.data.userInfo, ...userInfo }
      });
    } else {
      this.setData({ isLoggedIn: false });
    }
  },

  loadUserData() {
    const promotion = wx.getStorageSync('promotion');
    if (promotion) {
      this.setData({ promotion });
    }
  },

  toggleMoreEntries() {
    this.setData({
      showMoreEntries: !this.data.showMoreEntries
    });
  },

  goToOrderList() {
    wx.navigateTo({ url: '/pages/order/list' });
  },

  goToSelfPickup() {
    wx.navigateTo({ url: '/pages/order/list?type=selfpickup' });
  },

  goToPoints() {
    wx.navigateTo({ url: '/pages/points/detail' });
  },

  goToCoupons() {
    wx.navigateTo({ url: '/pages/coupons/list' });
  },

  goToAftersale() {
    wx.navigateTo({ url: '/pages/after-sale/list' });
  },

  goToMyShare() {
    wx.navigateTo({ url: '/pages/share/index' });
  },

  goToStoreEntry() {
    const merchantSession = wx.getStorageSync('merchantSession');
    if (merchantSession && merchantSession.isLoggedIn) {
      wx.navigateTo({ url: '/pages/merchant/index' });
    } else {
      wx.navigateTo({ url: '/pages/merchant/login' });
    }
  },

  goToPromotion() {
    wx.navigateTo({
      url: '/pages/promotion/detail?currentGroups=' + this.data.promotion.currentGroups
    });
  },

  goToCommission() {
    wx.navigateTo({ url: '/pages/commission/index' });
  },

  goToLeaderCenter() {
    wx.navigateTo({ url: '/pages/leader/index' });
  },

  withdraw() {
    wx.navigateTo({ url: '/pages/commission/withdraw' });
  },

  goToAddress() {
    wx.navigateTo({ url: '/pages/address/list' });
  },

  goToCustomerService() {
    wx.navigateTo({ url: '/pages/service/chat' });
  },

  goToSettings() {
    wx.navigateTo({ url: '/pages/settings/index' });
  },

  goToHelp() {
    wx.navigateTo({ url: '/pages/help/index' });
  },

  goToShareDetail() {
    wx.navigateTo({ url: '/pages/share/detail' });
  },

  viewProduct(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({ url: '/pages/product/detail?id=' + id });
  },

  logout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          const AuthService = require('../../utils/auth');
          AuthService.logout();
        }
      }
    });
  }
});