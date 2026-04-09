Page({
  data: {
    statistics: {
      todayConversations: 0,
      todayMessages: 0,
      avgResponseTime: 0,
      satisfaction: 0,
      totalConversations: 0,
      totalMessages: 0
    },

    agentStats: [],

    dateRange: 'today',

    chartData: {
      conversationTrend: [],
      hourDistribution: []
    }
  },

  onLoad() {
    this.loadStatistics();
    this.loadAgentStats();
    this.loadChartData();
  },

  onShow() {
    this.loadStatistics();
    this.loadAgentStats();
  },

  onPullDownRefresh() {
    this.loadStatistics();
    this.loadAgentStats();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  loadStatistics() {
    try {
      const conversations = wx.getStorageSync('conversationList') || this.getMockConversations();
      const messages = wx.getStorageSync('chatMessages') || {};

      let totalMessages = 0;
      for (let key in messages) {
        totalMessages += messages[key].length;
      }

      const todayConversations = conversations.filter(c => {
        const today = new Date().toDateString();
        return new Date(c.lastMessageTime).toDateString() === today;
      }).length;

      const totalConversations = conversations.length;

      const avgResponseTime = this.calculateAvgResponseTime();

      const satisfaction = this.calculateSatisfaction();

      this.setData({
        statistics: {
          todayConversations,
          todayMessages: totalMessages,
          avgResponseTime,
          satisfaction,
          totalConversations,
          totalMessages: totalMessages
        }
      });
    } catch (e) {}
  },

  getMockConversations() {
    const today = new Date();
    return [
      { id: 1, lastMessageTime: new Date(), status: 'completed' },
      { id: 2, lastMessageTime: new Date(), status: 'completed' },
      { id: 3, lastMessageTime: new Date(), status: 'pending' },
      { id: 4, lastMessageTime: new Date(today.getTime() - 86400000), status: 'completed' },
      { id: 5, lastMessageTime: new Date(today.getTime() - 86400000), status: 'completed' }
    ];
  },

  calculateAvgResponseTime() {
    const agents = wx.getStorageSync('serviceAccountList') || [];
    if (agents.length === 0) return 35;
    const sum = agents.reduce((acc, agent) => acc + (agent.avgResponseTime || 0), 0);
    return Math.round(sum / agents.length);
  },

  calculateSatisfaction() {
    const agents = wx.getStorageSync('serviceAccountList') || [];
    if (agents.length === 0) return 95;
    const sum = agents.reduce((acc, agent) => acc + (agent.satisfaction || 0), 0);
    return Math.round(sum / agents.length);
  },

  loadAgentStats() {
    try {
      const agents = wx.getStorageSync('serviceAccountList') || this.getMockAgents();
      const stats = agents.map(agent => ({
        name: agent.name,
        type: agent.typeName,
        conversations: agent.todayConversations || 0,
        messages: agent.todayMessages || 0,
        responseTime: agent.avgResponseTime || 0,
        satisfaction: agent.satisfaction || 0,
        status: agent.statusName
      }));
      this.setData({ agentStats: stats });
    } catch (e) {}
  },

  getMockAgents() {
    return [
      { name: '小红', typeName: '在线客服', todayConversations: 45, todayMessages: 128, avgResponseTime: 30, satisfaction: 96, statusName: '在线' },
      { name: '小华', typeName: '售后客服', todayConversations: 28, todayMessages: 86, avgResponseTime: 45, satisfaction: 94, statusName: '在线' },
      { name: '小丽', typeName: '投诉客服', todayConversations: 12, todayMessages: 35, avgResponseTime: 60, satisfaction: 98, statusName: '离线' }
    ];
  },

  loadChartData() {
    const now = new Date();
    const trend = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 86400000);
      const dateStr = `${date.getMonth() + 1}/${date.getDate()}`;
      trend.push({
        date: dateStr,
        value: Math.floor(Math.random() * 50) + 20
      });
    }

    const hourDist = [];
    for (let i = 9; i <= 18; i++) {
      hourDist.push({
        hour: `${i}:00`,
        value: Math.floor(Math.random() * 20) + 5
      });
    }

    this.setData({
      chartData: {
        conversationTrend: trend,
        hourDistribution: hourDist
      }
    });
  },

  switchDateRange(e) {
    const range = e.currentTarget.dataset.range;
    this.setData({ dateRange: range });
    this.loadStatistics();
  },

  goToAccount() {
    wx.navigateTo({ url: '/pages/merchant/service/account' });
  },

  goToConversation() {
    wx.navigateTo({ url: '/pages/merchant/service/conversation' });
  },

  onShareAppMessage() {
    return {
      title: '客服绩效统计',
      path: '/pages/merchant/service/stats'
    };
  }
});