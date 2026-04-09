Page({
  data: {
    logList: [],
    filteredList: [],

    filterTabs: [
      { id: 'all', name: '全部' },
      { id: 'order', name: '订单' },
      { id: 'product', name: '商品' },
      { id: 'finance', name: '财务' },
      { id: 'system', name: '系统' }
    ],
    activeFilter: 'all',

    dateRange: 'all',

    operatorFilter: 'all',
    operatorList: [],

    currentLog: null,
    showDetailModal: false
  },

  onLoad() {
    this.loadLogs();
    this.loadOperators();
  },

  onShow() {
    this.loadLogs();
  },

  onPullDownRefresh() {
    this.loadLogs();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  loadLogs() {
    try {
      let list = wx.getStorageSync('operationLogs') || this.getMockData();
      list = list.map(item => {
        const typeText = this.getTypeText(item.type);
        return { ...item, typeText };
      });
      this.setData({ logList: list });
      this.applyFilters();
    } catch (e) {}
  },

  getMockData() {
    const now = new Date();
    const logs = [];
    const types = ['order', 'product', 'finance', 'system'];
    const operators = ['管理员', '张操作员', '李操作员', '王操作员'];
    const actions = {
      order: ['创建订单', '修改订单状态', '核销订单', '退款订单', '取消订单'],
      product: ['添加商品', '编辑商品', '上架商品', '下架商品', '删除商品'],
      finance: ['查看财务报表', '申请提现', '确认收款'],
      system: ['登录系统', '修改密码', '设置操作', '权限变更']
    };

    for (let i = 0; i < 50; i++) {
      const type = types[i % 4];
      const operator = operators[Math.floor(Math.random() * operators.length)];
      const actionList = actions[type];
      const action = actionList[Math.floor(Math.random() * actionList.length)];
      const date = new Date(now.getTime() - i * 3600000);

      logs.push({
        id: i + 1,
        type: type,
        operator: operator,
        action: action,
        target: type === 'order' ? `订单号: MG2026040${String(5 - Math.floor(i / 10)).padStart(2, '0')}${(i % 10) + 1}`.padStart(17, '0') : '',
        detail: `${operator}${action}`,
        ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
        time: this.formatTime(date)
      });
    }
    return logs;
  },

  getTypeText(type) {
    const typeMap = {
      order: '订单',
      product: '商品',
      finance: '财务',
      system: '系统'
    };
    return typeMap[type] || type;
  },

  loadOperators() {
    try {
      const subAccounts = wx.getStorageSync('subAccountList') || [];
      const operators = ['管理员', ...subAccounts.map(a => a.name)];
      this.setData({ operatorList: operators });
    } catch (e) {
      this.setData({ operatorList: ['管理员'] });
    }
  },

  applyFilters() {
    let filtered = [...this.data.logList];

    if (this.data.activeFilter !== 'all') {
      filtered = filtered.filter(item => item.type === this.data.activeFilter);
    }

    if (this.data.operatorFilter !== 'all') {
      filtered = filtered.filter(item => item.operator === this.data.operatorFilter);
    }

    if (this.data.dateRange !== 'all') {
      const now = new Date();
      let startDate;
      if (this.data.dateRange === 'today') {
        startDate = new Date(now.toDateString());
      } else if (this.data.dateRange === 'week') {
        startDate = new Date(now.getTime() - 7 * 86400000);
      } else if (this.data.dateRange === 'month') {
        startDate = new Date(now.getTime() - 30 * 86400000);
      }
      if (startDate) {
        filtered = filtered.filter(item => new Date(item.time) >= startDate);
      }
    }

    this.setData({ filteredList: filtered });
  },

  switchFilter(e) {
    const filterId = e.currentTarget.dataset.id;
    this.setData({ activeFilter: filterId });
    this.applyFilters();
  },

  switchDateRange(e) {
    const rangeId = e.currentTarget.dataset.id;
    this.setData({ dateRange: rangeId });
    this.applyFilters();
  },

  switchOperator(e) {
    const operator = e.currentTarget.dataset.name;
    this.setData({ operatorFilter: operator });
    this.applyFilters();
  },

  showLogDetail(e) {
    const id = e.currentTarget.dataset.id;
    const log = this.data.logList.find(l => l.id === id);
    if (log) {
      this.setData({ currentLog: log, showDetailModal: true });
    }
  },

  closeDetailModal() {
    this.setData({ showDetailModal: false });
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

  goBack() {
    wx.navigateBack();
  },

  onShareAppMessage() {
    return {
      title: '操作日志',
      path: '/pages/merchant/store/log'
    };
  }
});