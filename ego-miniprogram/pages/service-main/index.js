Page({
  data: {
    activeCatalog: 'all',
    currentPage: 1,
    pageSize: 14,
    isLoading: false,
    isRefreshing: false,
    hasMore: true,
    allProducts: [
      { id: 2001, name: '新鲜海鲜配送', description: '精选当日捕捞海鲜，保证新鲜直达', price: 298, sales: 1256, rating: 4.9, catalog: 'fresh', color: '#4169E1' },
      { id: 2002, name: '有机蔬菜配送', description: '农场直供有机蔬菜，健康安全', price: 128, sales: 2341, rating: 4.8, catalog: 'fresh', color: '#228B22' },
      { id: 2003, name: '进口水果礼盒', description: '精选进口水果，品质保证', price: 188, sales: 892, rating: 4.7, catalog: 'fresh', color: '#9932CC' },
      { id: 2004, name: '精品肉类配送', description: '优质牛羊肉，新鲜配送上门', price: 268, sales: 1567, rating: 4.9, catalog: 'fresh', color: '#DC143C' },
      { id: 2005, name: '鲜活水产配送', description: '鱼虾蟹贝，鲜活到家', price: 198, sales: 756, rating: 4.8, catalog: 'fresh', color: '#20B2AA' },
      { id: 2006, name: '有机蛋类配送', description: '农家散养鸡蛋，营养丰富', price: 68, sales: 1023, rating: 4.7, catalog: 'fresh', color: '#FFD700' },
      { id: 2007, name: '时令鲜果配送', description: '当季新鲜水果，产地直发', price: 158, sales: 456, rating: 4.9, catalog: 'fresh', color: '#FF6347' },
      { id: 2008, name: '家庭保洁服务', description: '专业保洁团队，全方位清洁', price: 168, sales: 892, rating: 4.7, catalog: 'home', color: '#87CEEB' },
      { id: 2009, name: '家电维修服务', description: '专业技师上门，快速维修', price: 99, sales: 1567, rating: 4.9, catalog: 'home', color: '#F0E68C' },
      { id: 2010, name: '管道疏通服务', description: '专业疏通，快速解决堵塞', price: 128, sales: 756, rating: 4.8, catalog: 'home', color: '#DDA0DD' },
      { id: 2011, name: '空调清洗服务', description: '深度清洗，杀菌消毒', price: 158, sales: 1023, rating: 4.7, catalog: 'home', color: '#98FB98' },
      { id: 2012, name: '水电维修服务', description: '专业水电工，安全可靠', price: 88, sales: 456, rating: 4.9, catalog: 'home', color: '#FFA500' },
      { id: 2013, name: '家具安装服务', description: '专业安装，省心省力', price: 198, sales: 678, rating: 4.8, catalog: 'home', color: '#8B4513' },
      { id: 2014, name: '除虫灭鼠服务', description: '专业除虫，安全环保', price: 288, sales: 345, rating: 4.7, catalog: 'home', color: '#556B2F' },
      { id: 2015, name: '汽车保养套餐', description: '全车检测，机油更换', price: 388, sales: 756, rating: 4.8, catalog: 'car', color: '#696969' },
      { id: 2016, name: '汽车美容服务', description: '精洗打蜡，焕发光彩', price: 268, sales: 1023, rating: 4.7, catalog: 'car', color: '#4682B4' },
      { id: 2017, name: '轮胎更换服务', description: '品牌轮胎，专业安装', price: 599, sales: 456, rating: 4.9, catalog: 'car', color: '#2F4F4F' },
      { id: 2018, name: '汽车喷漆服务', description: '专业喷漆，色泽持久', price: 888, sales: 234, rating: 4.8, catalog: 'car', color: '#FF69B4' },
      { id: 2019, name: '汽车贴膜服务', description: '优质膜材，隔热防晒', price: 1288, sales: 567, rating: 4.7, catalog: 'car', color: '#87CEFA' },
      { id: 2020, name: '道路救援服务', description: '24小时救援，快速响应', price: 198, sales: 890, rating: 4.9, catalog: 'car', color: '#FFD700' },
      { id: 2021, name: '汽车改装服务', description: '个性改装，提升性能', price: 2999, sales: 123, rating: 4.8, catalog: 'car', color: '#DC143C' },
      { id: 2022, name: '家居软装设计', description: '专业设计，整体搭配', price: 599, sales: 456, rating: 4.9, catalog: 'decor', color: '#FFB6C1' },
      { id: 2023, name: '家具定制服务', description: '量身定制，空间利用', price: 1299, sales: 328, rating: 4.8, catalog: 'decor', color: '#DEB887' },
      { id: 2024, name: '窗帘定制安装', description: '精选布料，专业安装', price: 388, sales: 678, rating: 4.7, catalog: 'decor', color: '#D8BFD8' },
      { id: 2025, name: '墙面翻新服务', description: '专业刷漆，焕然一新', price: 288, sales: 567, rating: 4.8, catalog: 'decor', color: '#E6E6FA' },
      { id: 2026, name: '地板安装服务', description: '优质地板，专业铺设', price: 688, sales: 234, rating: 4.9, catalog: 'decor', color: '#D2691E' },
      { id: 2027, name: '灯具安装服务', description: '各类灯具，安全安装', price: 168, sales: 890, rating: 4.7, catalog: 'decor', color: '#FFFACD' },
      { id: 2028, name: '智能家居安装', description: '智能设备，便捷生活', price: 999, sales: 456, rating: 4.8, catalog: 'decor', color: '#00CED1' }
    ],
    filteredProducts: []
  },

  onLoad() {
    this.loadProducts();
  },

  onShow() {
    if (this.data.filteredProducts.length === 0) {
      this.loadProducts();
    }
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 3 });
    }
  },

  loadProducts() {
    let products = this.data.allProducts.slice();

    if (this.data.activeCatalog !== 'all') {
      products = products.filter(p => p.catalog === this.data.activeCatalog);
    }

    products.sort((a, b) => {
      const scoreA = a.sales * 0.6 + a.rating * 100 * 0.4;
      const scoreB = b.sales * 0.6 + b.rating * 100 * 0.4;
      return scoreB - scoreA;
    });

    const startIndex = 0;
    const endIndex = this.data.currentPage * this.data.pageSize;
    const displayProducts = products.slice(startIndex, endIndex);

    this.setData({
      filteredProducts: displayProducts,
      hasMore: endIndex < products.length
    });
  },

  onRefresh() {
    this.setData({ isRefreshing: true, currentPage: 1 });

    setTimeout(() => {
      this.loadProducts();
      this.setData({ isRefreshing: false });
      wx.showToast({ title: '刷新成功', icon: 'success' });
    }, 1000);
  },

  onScrollToLower() {
    if (this.data.isLoading || !this.data.hasMore) return;

    this.setData({ isLoading: true });

    setTimeout(() => {
      this.setData({ currentPage: this.data.currentPage + 1 }, () => {
        this.loadProducts();
        this.setData({ isLoading: false });
      });
    }, 500);
  },

  filterByCatalog(e) {
    const catalog = e.currentTarget.dataset.catalog;
    this.setData({ activeCatalog: catalog, currentPage: 1 }, () => {
      this.loadProducts();
    });
  },

  handleOrder(e) {
    const productId = e.currentTarget.dataset.id;
    const product = this.data.allProducts.find(p => p.id === productId);
    wx.showModal({
      title: '确认订购',
      content: `您确定要订购"${product.name}"吗？`,
      success: (res) => {
        if (res.confirm) {
          wx.showToast({ title: '订购成功', icon: 'success' });
        }
      }
    });
  },

  handleReserve(e) {
    const productId = e.currentTarget.dataset.id;
    const product = this.data.allProducts.find(p => p.id === productId);
    wx.showModal({
      title: '预约服务',
      content: `您确定要预约"${product.name}"吗？`,
      success: (res) => {
        if (res.confirm) {
          wx.showToast({ title: '预约成功', icon: 'success' });
        }
      }
    });
  },

  goToHome() {
    wx.switchTab({ url: '/pages/index/index' });
  },

  goToGroupBuying() {
    wx.switchTab({ url: '/pages/group-buying/index' });
  },

  goToServiceDetail(e) {
    const serviceId = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/service-detail/index?id=${serviceId}` });
  },

  goToProfile() {
    wx.switchTab({ url: '/pages/profile/index' });
  }
});