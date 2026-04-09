Page({
  data: {
    products: [],
    filteredProducts: [],

    searchKeyword: '',
    showSearch: false,

    filterTabs: [
      { id: 'all', name: '全部' },
      { id: 'onsale', name: '上架' },
      { id: 'offline', name: '下架' },
      { id: 'lowstock', name: '库存不足' }
    ],
    activeFilter: 'all',

    selectedProducts: [],
    selectAll: false,

    showProductActions: false,
    currentProduct: null,
    showBatchActions: false,

    categories: [],
    showCategoryPicker: false
  },

  onLoad() {
    this.loadProducts();
    this.loadCategories();
  },

  onShow() {
    this.loadProducts();
  },

  loadProducts() {
    try {
      let products = wx.getStorageSync('merchantProducts') || this.getMockProducts();
      wx.setStorageSync('merchantProducts', products);
      this.setData({ products });
      this.applyFilters();
    } catch (e) {}
  },

  getMockProducts() {
    return [
      {
        id: 1,
        name: '2024新款轻奢风家居服套装女式睡衣',
        subtitle: '舒适面料，优雅设计',
        price: 199.00,
        originalPrice: 399.00,
        stock: 23,
        sales: 156,
        status: 'onsale',
        category: '服饰',
        categoryId: 1,
        isHighCommission: true,
        isGroup: true,
        isSeckill: false,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=loungewear%20home%20clothes%20main&image_size=square',
        images: [],
        specs: [{ name: '颜色', options: ['浅粉色', '淡蓝色', '米白色'] }],
        createTime: '2026-04-01 10:00:00'
      },
      {
        id: 2,
        name: '简约现代抽绳束脚裤',
        subtitle: '百搭时尚，舒适面料',
        price: 89.00,
        originalPrice: 169.00,
        stock: 5,
        sales: 89,
        status: 'onsale',
        category: '服饰',
        categoryId: 1,
        isHighCommission: false,
        isGroup: true,
        isSeckill: false,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20pants&image_size=square',
        images: [],
        specs: [{ name: '颜色', options: ['黑色', '灰色'] }],
        createTime: '2026-04-02 11:00:00'
      },
      {
        id: 3,
        name: '新疆阿克苏冰糖心苹果',
        subtitle: '新鲜水果，甜蜜多汁',
        price: 68.00,
        originalPrice: 88.00,
        stock: 50,
        sales: 234,
        status: 'onsale',
        category: '生鲜',
        categoryId: 2,
        isHighCommission: false,
        isGroup: false,
        isSeckill: true,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20red%20apple%20with%20water%20droplets&image_size=square',
        images: [],
        specs: [],
        createTime: '2026-04-01 09:00:00'
      },
      {
        id: 4,
        name: '轻便折叠双肩背包',
        subtitle: '户外旅行，防水耐磨',
        price: 129.00,
        originalPrice: 199.00,
        stock: 0,
        sales: 45,
        status: 'offline',
        category: '箱包',
        categoryId: 3,
        isHighCommission: false,
        isGroup: false,
        isSeckill: false,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=backpack%20foldable&image_size=square',
        images: [],
        specs: [],
        createTime: '2026-03-28 14:00:00'
      },
      {
        id: 5,
        name: '五常大米稻花香2号',
        subtitle: '优质大米，香甜软糯',
        price: 68.00,
        originalPrice: 88.00,
        stock: 30,
        sales: 567,
        status: 'onsale',
        category: '食品',
        categoryId: 4,
        isHighCommission: true,
        isGroup: true,
        isSeckill: false,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=rice%20grains%20in%20bowl&image_size=square',
        images: [],
        specs: [],
        createTime: '2026-03-30 10:00:00'
      }
    ];
  },

  loadCategories() {
    try {
      const categories = wx.getStorageSync('merchantCategories') || [
        { id: 1, name: '服饰', sort: 1 },
        { id: 2, name: '生鲜', sort: 2 },
        { id: 3, name: '箱包', sort: 3 },
        { id: 4, name: '食品', sort: 4 }
      ];
      this.setData({ categories });
    } catch (e) {}
  },

  applyFilters() {
    let filtered = [...this.data.products];

    if (this.data.activeFilter === 'onsale') {
      filtered = filtered.filter(p => p.status === 'onsale');
    } else if (this.data.activeFilter === 'offline') {
      filtered = filtered.filter(p => p.status === 'offline');
    } else if (this.data.activeFilter === 'lowstock') {
      filtered = filtered.filter(p => p.stock < 10 && p.stock > 0);
    }

    if (this.data.searchKeyword) {
      const keyword = this.data.searchKeyword.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(keyword) ||
        p.subtitle.toLowerCase().includes(keyword)
      );
    }

    this.setData({ filteredProducts: filtered });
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

  switchFilter(e) {
    const filterId = e.currentTarget.dataset.id;
    this.setData({ activeFilter: filterId });
    this.applyFilters();
  },

  goToAddProduct() {
    wx.navigateTo({ url: '/pages/merchant/product/add' });
  },

  goToEditProduct(e) {
    const productId = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/merchant/product/add?id=' + productId });
  },

  goToReviews(e) {
    const productId = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/merchant/product/reviews?productId=' + productId });
  },

  goToCategories() {
    wx.navigateTo({ url: '/pages/merchant/category/index' });
  },

  selectProduct(e) {
    const productId = e.currentTarget.dataset.id;
    const selected = this.data.selectedProducts;
    const index = selected.indexOf(productId);
    if (index > -1) {
      selected.splice(index, 1);
    } else {
      selected.push(productId);
    }
    this.setData({
      selectedProducts: selected,
      selectAll: selected.length === this.data.filteredProducts.length
    });
  },

  selectAllProducts() {
    const selectAll = !this.data.selectAll;
    const selected = selectAll
      ? this.data.filteredProducts.map(p => p.id)
      : [];
    this.setData({
      selectAll,
      selectedProducts: selected
    });
  },

  toggleSelectAll() {
    this.selectAllProducts();
  },

  batchStatusChange(newStatus) {
    const { selectedProducts, products } = this.data;
    if (selectedProducts.length === 0) {
      wx.showToast({ title: '请先选择商品', icon: 'none' });
      return;
    }

    wx.showModal({
      title: '确认批量操作',
      content: `确定要将 ${selectedProducts.length} 个商品${newStatus === 'onsale' ? '上架' : '下架'}吗？`,
      success: (res) => {
        if (res.confirm) {
          const updatedProducts = products.map(p => {
            if (selectedProducts.includes(p.id)) {
              return { ...p, status: newStatus };
            }
            return p;
          });
          wx.setStorageSync('merchantProducts', updatedProducts);
          this.setData({ products: updatedProducts, selectedProducts: [], selectAll: false });
          this.applyFilters();
          wx.showToast({ title: '操作成功', icon: 'success' });
        }
      }
    });
  },

  batchOffline() {
    this.batchStatusChange('offline');
  },

  batchOnline() {
    this.batchStatusChange('onsale');
  },

  toggleProductStatus(e) {
    const productId = e.currentTarget.dataset.id;
    const products = [...this.data.products];
    const index = products.findIndex(p => p.id === productId);
    if (index > -1) {
      const newStatus = products[index].status === 'onsale' ? 'offline' : 'onsale';
      products[index].status = newStatus;
      wx.setStorageSync('merchantProducts', products);
      this.setData({ products });
      this.applyFilters();
      wx.showToast({ title: newStatus === 'onsale' ? '已上架' : '已下架', icon: 'success' });
    }
  },

  showQuickEdit(e) {
    const productId = e.currentTarget.dataset.id;
    const product = this.data.products.find(p => p.id === productId);
    this.setData({ currentProduct: product });
    wx.showModal({
      title: '快速编辑',
      editable: true,
      placeholderText: '格式：价格,库存\n例如：199,50',
      success: (res) => {
        if (res.confirm && res.content) {
          const parts = res.content.split(',');
          if (parts.length >= 2) {
            const price = parseFloat(parts[0]);
            const stock = parseInt(parts[1]);
            if (!isNaN(price) && !isNaN(stock)) {
              this.updateProduct(productId, { price, stock });
            } else {
              wx.showToast({ title: '格式错误', icon: 'none' });
            }
          } else {
            wx.showToast({ title: '格式错误', icon: 'none' });
          }
        }
      }
    });
  },

  updateProduct(productId, updates) {
    const products = [...this.data.products];
    const index = products.findIndex(p => p.id === productId);
    if (index > -1) {
      products[index] = { ...products[index], ...updates };
      wx.setStorageSync('merchantProducts', products);
      this.setData({ products });
      this.applyFilters();
      wx.showToast({ title: '更新成功', icon: 'success' });
    }
  },

  deleteProduct(e) {
    const productId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除该商品吗？删除后不可恢复',
      success: (res) => {
        if (res.confirm) {
          const products = this.data.products.filter(p => p.id !== productId);
          wx.setStorageSync('merchantProducts', products);
          this.setData({ products });
          this.applyFilters();
          wx.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  },

  onShareAppMessage() {
    return {
      title: '商品管理',
      path: '/pages/merchant/product/list'
    };
  }
});