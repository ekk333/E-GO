Page({
  data: {
    dateRange: '7days',
    dateRangeOptions: [
      { value: 'today', label: '今日' },
      { value: '7days', label: '近7天' },
      { value: '30days', label: '近30天' }
    ],

    summary: {
      todayOrders: 0,
      todaySales: '0.00',
      todayVisitors: 0,
      todayVerifications: 0,
      todayPromotionOrders: 0,
      ordersChangeType: '',
      ordersChangePercent: 0,
      ordersChangeArrow: '',
      ordersShowChange: false,
      salesChangeType: '',
      salesChangePercent: 0,
      salesChangeArrow: '',
      salesShowChange: false
    },

    chartData: {
      labels: [],
      orderData: [],
      salesData: [],
      salesHeights: [],
      orderHeights: []
    },

    storeStats: {
      entryCount: 0,
      navigationCount: 0,
      favoriteCount: 0
    },

    topProducts: [],

    trendList: []
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  loadData() {
    this.generateMockData();
    this.calculateSummary();
    this.generateChartData();
    this.loadStoreStats();
    this.loadTopProducts();
    this.generateTrendList();
  },

  generateMockData() {
    const today = new Date();
    const labels = [];
    const orderData = [];
    const salesData = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      labels.push(`${month}/${day}`);

      const baseOrders = 15 + Math.floor(Math.random() * 20);
      orderData.push(baseOrders);

      const baseSales = 1500 + Math.floor(Math.random() * 2000);
      salesData.push(baseSales);
    }

    this.setData({
      'chartData.labels': labels,
      'chartData.orderData': orderData,
      'chartData.salesData': salesData
    });
  },

  calculateSummary() {
    const orderData = this.data.chartData.orderData;
    const salesData = this.data.chartData.salesData;

    const todayOrders = orderData[orderData.length - 1] || 0;
    const yesterdayOrders = orderData[orderData.length - 2] || 0;
    const todaySales = salesData[salesData.length - 1] || 0;
    const yesterdaySales = salesData[salesData.length - 2] || 0;

    let ordersChangeType = '';
    let ordersChangePercent = 0;
    let ordersChangeArrow = '';
    let ordersShowChange = false;

    if (yesterdayOrders > 0 && todayOrders !== yesterdayOrders) {
      ordersShowChange = true;
      ordersChangePercent = Math.abs(Math.round((todayOrders - yesterdayOrders) / yesterdayOrders * 100));
      ordersChangeArrow = todayOrders > yesterdayOrders ? '↑' : '↓';
      ordersChangeType = todayOrders > yesterdayOrders ? 'up' : 'down';
    }

    let salesChangeType = '';
    let salesChangePercent = 0;
    let salesChangeArrow = '';
    let salesShowChange = false;

    if (yesterdaySales > 0 && todaySales !== yesterdaySales) {
      salesShowChange = true;
      salesChangePercent = Math.abs(Math.round((todaySales - yesterdaySales) / yesterdaySales * 100));
      salesChangeArrow = todaySales > yesterdaySales ? '↑' : '↓';
      salesChangeType = todaySales > yesterdaySales ? 'up' : 'down';
    }

    this.setData({
      summary: {
        todayOrders,
        todaySales: todaySales.toFixed(2),
        todayVisitors: Math.floor(todayOrders * 3.5),
        todayVerifications: Math.floor(todayOrders * 0.8),
        todayPromotionOrders: Math.floor(todayOrders * 0.3),
        ordersChangeType,
        ordersChangePercent,
        ordersChangeArrow,
        ordersShowChange,
        salesChangeType,
        salesChangePercent,
        salesChangeArrow,
        salesShowChange
      }
    });
  },

  generateChartData() {
    const salesData = this.data.chartData.salesData;
    const orderData = this.data.chartData.orderData;

    if (!salesData || salesData.length === 0) return;

    const maxSales = Math.max(...salesData);
    const maxOrders = Math.max(...orderData);

    const salesHeights = salesData.map(v => Math.max(10, Math.round(v / maxSales * 120)));
    const orderHeights = orderData.map(v => Math.max(10, Math.round(v / maxOrders * 80)));

    this.setData({
      'chartData.salesHeights': salesHeights,
      'chartData.orderHeights': orderHeights
    });
  },

  loadStoreStats() {
    const stats = {
      entryCount: 128,
      navigationCount: 45,
      favoriteCount: 23
    };
    this.setData({ storeStats: stats });
  },

  loadTopProducts() {
    const products = [
      { id: 1, name: '2024新款轻奢风家居服套装女式睡衣', sales: 156, stock: 23 },
      { id: 2, name: '简约现代抽绳束脚裤', sales: 89, stock: 15 },
      { id: 3, name: '新疆阿克苏冰糖心苹果5斤装', sales: 76, stock: 50 },
      { id: 4, name: '五常大米稻花香2号5kg装', sales: 54, stock: 30 },
      { id: 5, name: '进口车厘子2斤装', sales: 45, stock: 20 }
    ];
    this.setData({ topProducts: products });
  },

  generateTrendList() {
    const labels = this.data.chartData.labels;
    const orderData = this.data.chartData.orderData;
    const salesData = this.data.chartData.salesData;

    const trendList = labels.map((label, index) => {
      let ordersChangeType = '';
      let ordersChangeText = '';
      let salesChangeType = '';
      let salesChangeText = '';

      if (index > 0) {
        const ordersDiff = orderData[index] - orderData[index - 1];
        const ordersPercent = ordersDiff !== 0 && orderData[index - 1] > 0
          ? Math.round(ordersDiff / orderData[index - 1] * 100)
          : 0;
        ordersChangeType = ordersDiff >= 0 ? 'up' : 'down';
        ordersChangeText = ordersDiff >= 0 ? `+${ordersPercent}%` : `${ordersPercent}%`;

        const salesDiff = salesData[index] - salesData[index - 1];
        const salesPercent = salesDiff !== 0 && salesData[index - 1] > 0
          ? Math.round(salesDiff / salesData[index - 1] * 100)
          : 0;
        salesChangeType = salesDiff >= 0 ? 'up' : 'down';
        salesChangeText = salesDiff >= 0 ? `+${salesPercent}%` : `${salesPercent}%`;
      }

      return {
        date: label,
        orders: orderData[index],
        sales: salesData[index],
        ordersChangeType,
        ordersChangeText,
        salesChangeType,
        salesChangeText
      };
    });

    this.setData({ trendList: trendList.reverse() });
  },

  changeDateRange(e) {
    const range = e.currentTarget.dataset.value;
    this.setData({ dateRange: range });
    this.generateMockData();
    this.calculateSummary();
    this.generateChartData();
    this.generateTrendList();
  },

  goToOrderList() {
    wx.navigateTo({ url: '/pages/merchant/order/list' });
  },

  goToProductList() {
    wx.navigateTo({ url: '/pages/merchant/product/list' });
  },

  goToFullData() {
    wx.navigateTo({ url: '/pages/merchant/store/data-full' });
  },

  onShareAppMessage() {
    return {
      title: '门店数据',
      path: '/pages/merchant/store/data'
    };
  }
});