Page({
  data: {
    teamStats: {
      totalMembers: 89,
      activeMembers: 45,
      subLeaders: 5,
      teamOrders: 320,
      teamAmount: '56800.00',
      teamReward: '1256.00',
      monthlyGrowth: 23
    },
    currentTab: 'members',
    members: [
      {
        id: 1,
        nickname: '小红帽',
        avatarColor: '#FFB6C1',
        level: '团长',
        joinDate: '2026-01-15',
        orders: 45,
        amount: '8900.00',
        reward: '356.00',
        isActive: true
      },
      {
        id: 2,
        nickname: '阳光小熊',
        avatarColor: '#FFD700',
        level: '普通',
        joinDate: '2026-02-20',
        orders: 23,
        amount: '4560.00',
        reward: '182.40',
        isActive: true
      },
      {
        id: 3,
        nickname: '购物达人',
        avatarColor: '#87CEEB',
        level: '普通',
        joinDate: '2026-03-01',
        orders: 12,
        amount: '2340.00',
        reward: '93.60',
        isActive: false
      },
      {
        id: 4,
        nickname: '省钱专家',
        avatarColor: '#98FB98',
        level: '团长',
        joinDate: '2026-02-10',
        orders: 67,
        amount: '12300.00',
        reward: '492.00',
        isActive: true
      },
      {
        id: 5,
        nickname: '分享达人',
        avatarColor: '#DDA0DD',
        level: '普通',
        joinDate: '2026-03-15',
        orders: 8,
        amount: '1560.00',
        reward: '62.40',
        isActive: true
      }
    ],
    rewardHistory: [
      { id: 1, memberName: '小红帽', orderAmount: '890.00', reward: '35.60', status: '已到账', time: '2026-04-05' },
      { id: 2, memberName: '阳光小熊', orderAmount: '456.00', reward: '18.24', status: '已到账', time: '2026-04-04' },
      { id: 3, memberName: '省钱专家', orderAmount: '1230.00', reward: '49.20', status: '待到账', time: '2026-04-03' },
      { id: 4, memberName: '购物达人', orderAmount: '234.00', reward: '9.36', status: '已到账', time: '2026-04-02' }
    ],
    selectedMember: null,
    showMemberDetail: false
  },

  onLoad() {
    this.loadTeamData();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 5
      });
    }
  },

  loadTeamData() {
    const teamStats = wx.getStorageSync('teamStats');
    if (teamStats) {
      this.setData({ teamStats });
    }
    const members = wx.getStorageSync('teamMembers');
    if (members) {
      this.setData({ members });
    }
  },

  switchTab(e) {
    const { tab } = e.currentTarget.dataset;
    this.setData({ currentTab: tab });
  },

  viewMemberDetail(e) {
    const { memberid } = e.currentTarget.dataset;
    const member = this.data.members.find(m => m.id === memberid);
    if (member) {
      this.setData({
        selectedMember: member,
        showMemberDetail: true
      });
    }
  },

  closeMemberDetail() {
    this.setData({
      showMemberDetail: false,
      selectedMember: null
    });
  },

  callMember() {
    wx.showToast({ title: '联系功能开发中', icon: 'none' });
  },

  viewMemberOrders(e) {
    const { memberid } = e.currentTarget.dataset;
    wx.navigateTo({ url: '/pages/leader/team/orders?memberId=' + memberid });
  }
});