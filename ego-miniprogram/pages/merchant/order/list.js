Page({
  data: {
    orderList: [],
    filteredOrders: [],

    statusTabs: [
      { id: 'all', name: '全部' },
      { id: 'pending', name: '待支付' },
      { id: 'preparing', name: '待备货' },
      { id: 'pending_pickup', name: '待自提' },
      { id: 'completed', name: '已完成' },
      { id: 'after_sale', name: '售后中' }
    ],
    activeStatus: 'all',

    searchKeyword: '',
    showSearch: false,

    selectedOrders: [],
    selectAll: false,
    showBatchActions: false,

    verifyOrder: null,
    showVerifyModal: false,
    verifyCode: '',

    currentOrder: null,
    showDetailModal: false,

    remarkText: '',
    showRemarkModal: false
  },

  onLoad(options) {
    this.loadOrders();
  },

  onShow() {
    this.loadOrders();
  },

  onPullDownRefresh() {
    this.loadOrders();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  loadOrders() {
    try {
      let orders = wx.getStorageSync('merchantOrders') || this.getMockOrders();
      orders = orders.map(order => {
        const products = wx.getStorageSync('merchantProducts') || [];
        const orderProducts = order.products || [];
        const productDetails = orderProducts.map(op => {
          const product = products.find(p => p.id === op.productId) || {};
          return {
            ...op,
            name: product.name || op.name || '商品',
            image: product.image || ''
          };
        });
        return { ...order, productDetails };
      });
      this.setData({ orderList: orders });
      this.applyFilters();
    } catch (e) {}
  },

  getMockOrders() {
    return [
      {
        id: 1,
        orderNo: 'MG202604050001',
        status: 'pending_pickup',
        statusText: '待自提',
        amount: 199.00,
        createTime: '2026-04-05 10:30:00',
        pickupCode: '876543',
        customerName: '张三',
        customerPhone: '13800138001',
        products: [{ productId: 1, name: '轻奢风家居服套装', price: 199, quantity: 1 }],
        productDetails: [],
        isGroupOrder: true,
        groupLeaderName: '李团长',
        remark: '',
        logs: []
      },
      {
        id: 2,
        orderNo: 'MG202604050002',
        status: 'preparing',
        statusText: '待备货',
        amount: 68.00,
        createTime: '2026-04-05 09:15:00',
        pickupCode: '112233',
        customerName: '李四',
        customerPhone: '13800138002',
        products: [{ productId: 3, name: '新疆阿克苏冰糖心苹果', price: 68, quantity: 1 }],
        productDetails: [],
        isGroupOrder: false,
        groupLeaderName: '',
        remark: '',
        logs: []
      },
      {
        id: 3,
        orderNo: 'MG202604050003',
        status: 'pending',
        statusText: '待支付',
        amount: 328.00,
        createTime: '2026-04-05 08:00:00',
        pickupCode: '556677',
        customerName: '王五',
        customerPhone: '13800138003',
        products: [
          { productId: 1, name: '轻奢风家居服套装', price: 199, quantity: 1 },
          { productId: 2, name: '简约现代抽绳束脚裤', price: 129, quantity: 1 }
        ],
        productDetails: [],
        isGroupOrder: true,
        groupLeaderName: '赵团长',
        remark: '',
        logs: []
      },
      {
        id: 4,
        orderNo: 'MG202604040001',
        status: 'completed',
        statusText: '已完成',
        amount: 89.00,
        createTime: '2026-04-04 15:30:00',
        pickupCode: '445566',
        customerName: '赵六',
        customerPhone: '13800138004',
        products: [{ productId: 2, name: '简约现代抽绳束脚裤', price: 89, quantity: 1 }],
        productDetails: [],
        isGroupOrder: false,
        groupLeaderName: '',
        verifyTime: '2026-04-04 16:45:00',
        remark: '',
        logs: []
      },
      {
        id: 5,
        orderNo: 'MG202604030001',
        status: 'after_sale',
        statusText: '售后中',
        amount: 199.00,
        createTime: '2026-04-03 11:00:00',
        pickupCode: '778899',
        customerName: '孙七',
        customerPhone: '13800138005',
        products: [{ productId: 1, name: '轻奢风家居服套装', price: 199, quantity: 1 }],
        productDetails: [],
        isGroupOrder: false,
        groupLeaderName: '',
        remark: '用户申请退款',
        logs: []
      }
    ];
  },

  applyFilters() {
    let filtered = [...this.data.orderList];

    if (this.data.activeStatus !== 'all') {
      filtered = filtered.filter(o => o.status === this.data.activeStatus);
    }

    if (this.data.searchKeyword) {
      const keyword = this.data.searchKeyword.toLowerCase();
      filtered = filtered.filter(o =>
        o.orderNo.toLowerCase().includes(keyword) ||
        o.customerName.toLowerCase().includes(keyword) ||
        o.customerPhone.includes(keyword) ||
        (o.products && o.products.some(p => (p.name || '').toLowerCase().includes(keyword)))
      );
    }

    this.setData({ filteredOrders: filtered });
  },

  switchStatus(e) {
    const statusId = e.currentTarget.dataset.id;
    this.setData({ activeStatus: statusId });
    this.applyFilters();
  },

  toggleSearch() {
    this.setData({ showSearch: !this.data.showSearch });
    if (!this.data.showSearch) {
      this.setData({ searchKeyword: '' });
      this.applyFilters();
    }
  },

  onSearchInput(e) {
    this.setData({ searchKeyword: e.detail.value });
  },

  onSearchConfirm() {
    this.applyFilters();
  },

  clearSearch() {
    this.setData({ searchKeyword: '' });
    this.applyFilters();
  },

  goToOrderDetail(e) {
    const orderId = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/merchant/order/detail?id=' + orderId });
  },

  goToVerify() {
    wx.navigateTo({ url: '/pages/merchant/order/verify' });
  },

  goToLogs() {
    wx.navigateTo({ url: '/pages/merchant/order/log' });
  },

  goToExport() {
    wx.showModal({
      title: '订单导出',
      content: '确定要导出筛选后的订单数据吗？',
      success: (res) => {
        if (res.confirm) {
          this.exportOrders();
        }
      }
    });
  },

  exportOrders() {
    const orders = this.data.filteredOrders;
    if (orders.length === 0) {
      wx.showToast({ title: '暂无订单可导出', icon: 'none' });
      return;
    }

    let csvContent = '订单号,客户姓名,手机号,商品名称,数量,金额,状态,下单时间,自提码\n';
    orders.forEach(order => {
      const productNames = (order.products || []).map(p => p.name).join('; ');
      const quantities = (order.products || []).map(p => p.quantity).join('; ');
      csvContent += `${order.orderNo},${order.customerName},${order.customerPhone},${productNames},${quantities},${order.amount},${order.statusText},${order.createTime},${order.pickupCode}\n`;
    });

    const fileName = `orders_${new Date().getTime()}.csv`;
    try {
      wx.setStorageSync('exportOrders', csvContent);
      wx.showToast({ title: '导出成功', icon: 'success' });
      wx.showModal({
        title: '导出成功',
        content: '订单数据已准备好，是否查看？',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({ url: '/pages/merchant/order/list?export=1' });
          }
        }
      });
    } catch (e) {
      wx.showToast({ title: '导出失败', icon: 'none' });
    }
  },

  showQuickActions(e) {
    const orderId = e.currentTarget.dataset.id;
    const order = this.data.orderList.find(o => o.id === orderId);
    if (!order) return;

    const actionList = [];

    if (order.status === 'pending') {
      actionList.push('关闭订单', '添加备注', '查看详情');
    } else if (order.status === 'preparing') {
      actionList.push('标记备货完成', '添加备注', '查看详情');
    } else if (order.status === 'pending_pickup') {
      actionList.push('核销订单', '添加备注', '查看详情');
    } else if (order.status === 'completed') {
      actionList.push('查看核销记录', '添加备注', '查看详情');
    } else if (order.status === 'after_sale') {
      actionList.push('处理售后', '添加备注', '查看详情');
    }

    wx.showActionSheet({
      itemList: actionList,
      success: (res) => {
        const action = actionList[res.tapIndex];
        if (action === '关闭订单') {
          this.closeOrder(orderId);
        } else if (action === '标记备货完成') {
          this.markPreparing(orderId);
        } else if (action === '核销订单') {
          this.showVerifyModalfn(orderId);
        } else if (action === '添加备注') {
          this.showRemarkModalfn(orderId);
        } else if (action === '查看详情') {
          this.goToOrderDetail({ currentTarget: { dataset: { id: orderId } } });
        } else if (action === '查看核销记录') {
          this.goToLogs();
        } else if (action === '处理售后') {
          wx.navigateTo({ url: '/pages/after-sale/apply?orderId=' + orderId });
        }
      }
    });
  },

  closeOrder(orderId) {
    wx.showModal({
      title: '确认关闭订单',
      content: '确定要关闭该订单吗？',
      success: (res) => {
        if (res.confirm) {
          const orders = [...this.data.orderList];
          const index = orders.findIndex(o => o.id === orderId);
          if (index > -1) {
            orders[index].status = 'closed';
            orders[index].statusText = '已关闭';
            wx.setStorageSync('merchantOrders', orders);
            this.setData({ orderList: orders });
            this.applyFilters();
            wx.showToast({ title: '订单已关闭', icon: 'success' });
          }
        }
      }
    });
  },

  markPreparing(orderId) {
    const orders = [...this.data.orderList];
    const index = orders.findIndex(o => o.id === orderId);
    if (index > -1) {
      orders[index].status = 'pending_pickup';
      orders[index].statusText = '待自提';
      wx.setStorageSync('merchantOrders', orders);
      this.setData({ orderList: orders });
      this.applyFilters();
      wx.showToast({ title: '已标记备货完成', icon: 'success' });
    }
  },

  showVerifyModalfn(orderId) {
    const order = this.data.orderList.find(o => o.id === orderId);
    this.setData({
      verifyOrder: order,
      showVerifyModal: true,
      verifyCode: ''
    });
  },

  onVerifyCodeInput(e) {
    this.setData({ verifyCode: e.detail.value });
  },

  confirmVerify() {
    const { verifyOrder, verifyCode } = this.data;
    if (!verifyCode) {
      wx.showToast({ title: '请输入核销码', icon: 'none' });
      return;
    }

    if (verifyCode !== verifyOrder.pickupCode) {
      wx.showToast({ title: '核销码错误', icon: 'none' });
      return;
    }

    const orders = [...this.data.orderList];
    const index = orders.findIndex(o => o.id === verifyOrder.id);
    if (index > -1) {
      const now = new Date();
      const verifyTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

      orders[index].status = 'completed';
      orders[index].statusText = '已完成';
      orders[index].verifyTime = verifyTime;

      const log = {
        type: 'verify',
        time: verifyTime,
        operator: '商家操作员',
        content: '核销订单'
      };
      orders[index].logs = orders[index].logs || [];
      orders[index].logs.push(log);

      const verifyLog = {
        id: Date.now(),
        orderId: orders[index].id,
        orderNo: orders[index].orderNo,
        customerName: orders[index].customerName,
        verifyTime: verifyTime,
        operator: '商家操作员'
      };
      const allLogs = wx.getStorageSync('verifyLogs') || [];
      allLogs.unshift(verifyLog);
      wx.setStorageSync('verifyLogs', allLogs);

      wx.setStorageSync('merchantOrders', orders);
      this.setData({ orderList: orders, showVerifyModal: false });
      this.applyFilters();
      wx.showToast({ title: '核销成功', icon: 'success' });
    }
  },

  closeVerifyModal() {
    this.setData({
      showVerifyModal: false,
      verifyOrder: null,
      verifyCode: ''
    });
  },

  showRemarkModalfn(orderId) {
    const order = this.data.orderList.find(o => o.id === orderId);
    this.setData({
      currentOrder: order,
      remarkText: order.remark || '',
      showRemarkModal: true
    });
  },

  onRemarkInput(e) {
    this.setData({ remarkText: e.detail.value });
  },

  saveRemark() {
    const { currentOrder, remarkText } = this.data;
    if (!currentOrder) return;

    const orders = [...this.data.orderList];
    const index = orders.findIndex(o => o.id === currentOrder.id);
    if (index > -1) {
      orders[index].remark = remarkText;

      const now = new Date();
      const logTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      const log = {
        type: 'remark',
        time: logTime,
        operator: '商家操作员',
        content: '添加备注：' + remarkText
      };
      orders[index].logs = orders[index].logs || [];
      orders[index].logs.push(log);

      wx.setStorageSync('merchantOrders', orders);
      this.setData({ orderList: orders, showRemarkModal: false });
      wx.showToast({ title: '备注已保存', icon: 'success' });
    }
  },

  closeRemarkModal() {
    this.setData({
      showRemarkModal: false,
      currentOrder: null,
      remarkText: ''
    });
  },

  selectOrder(e) {
    const orderId = e.currentTarget.dataset.id;
    const selected = [...this.data.selectedOrders];
    const index = selected.indexOf(orderId);
    if (index > -1) {
      selected.splice(index, 1);
    } else {
      selected.push(orderId);
    }
    this.setData({
      selectedOrders: selected,
      selectAll: selected.length === this.data.filteredOrders.length,
      showBatchActions: selected.length > 0
    });
  },

  toggleSelectAll() {
    const selectAll = !this.data.selectAll;
    const selected = selectAll
      ? this.data.filteredOrders.map(o => o.id)
      : [];
    this.setData({
      selectAll,
      selectedOrders: selected,
      showBatchActions: selected.length > 0
    });
  },

  batchVerify() {
    if (this.data.selectedOrders.length === 0) {
      wx.showToast({ title: '请先选择订单', icon: 'none' });
      return;
    }

    wx.showModal({
      title: '批量核销',
      content: `确定要核销选中的 ${this.data.selectedOrders.length} 个订单吗？`,
      success: (res) => {
        if (res.confirm) {
          this.performBatchVerify();
        }
      }
    });
  },

  performBatchVerify() {
    const { selectedOrders, orderList } = this.data;
    const orders = [...orderList];
    const now = new Date();
    const verifyTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

    const allLogs = wx.getStorageSync('verifyLogs') || [];

    selectedOrders.forEach(orderId => {
      const index = orders.findIndex(o => o.id === orderId);
      if (index > -1 && orders[index].status === 'pending_pickup') {
        orders[index].status = 'completed';
        orders[index].statusText = '已完成';
        orders[index].verifyTime = verifyTime;

        const log = {
          type: 'verify',
          time: verifyTime,
          operator: '商家操作员',
          content: '批量核销'
        };
        orders[index].logs = orders[index].logs || [];
        orders[index].logs.push(log);

        const verifyLog = {
          id: Date.now() + index,
          orderId: orders[index].id,
          orderNo: orders[index].orderNo,
          customerName: orders[index].customerName,
          verifyTime: verifyTime,
          operator: '商家操作员'
        };
        allLogs.unshift(verifyLog);
      }
    });

    wx.setStorageSync('verifyLogs', allLogs);
    wx.setStorageSync('merchantOrders', orders);
    this.setData({
      orderList: orders,
      selectedOrders: [],
      selectAll: false,
      showBatchActions: false
    });
    this.applyFilters();
    wx.showToast({ title: '批量核销成功', icon: 'success' });
  },

  onShareAppMessage() {
    return {
      title: '订单管理',
      path: '/pages/merchant/order/list'
    };
  }
});