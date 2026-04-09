Page({
  data: {
    products: [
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
      },
      {
        id: 6,
        name: '无线蓝牙耳机',
        color: '#4ECDC4',
        price: '299.00',
        commission: '74.75',
        commissionRate: '25%',
        sales: 1567
      }
    ],
    sortType: 'commission',
    selectedProduct: null
  },

  onLoad() {
    this.loadProducts();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 5
      });
    }
  },

  loadProducts() {
    const products = wx.getStorageSync('highCommissionProducts');
    if (products) {
      this.setData({ products });
    }
  },

  switchSort(e) {
    const { type } = e.currentTarget.dataset;
    this.setData({ sortType: type });
    let products = [...this.data.products];
    switch (type) {
      case 'commission':
        products.sort((a, b) => parseFloat(b.commission) - parseFloat(a.commission));
        break;
      case 'rate':
        products.sort((a, b) => parseFloat(b.commissionRate) - parseFloat(a.commissionRate));
        break;
      case 'sales':
        products.sort((a, b) => b.sales - a.sales);
        break;
    }
    this.setData({ products });
  },

  viewProduct(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({ url: '/pages/product/detail?id=' + id });
  },

  shareProduct(e) {
    const { id } = e.currentTarget.dataset;
    wx.setClipboardData({
      data: 'https://ego-miniprogram.com/product/' + id + '?from=leader',
      success: () => {
        wx.showToast({ title: '链接已复制', icon: 'success' });
      }
    });
  }
});