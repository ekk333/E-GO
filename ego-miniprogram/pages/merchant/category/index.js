Page({
  data: {
    categories: [],
    showAddModal: false,
    showEditModal: false,
    showSortModal: false,
    currentCategory: null,
    categoryName: '',
    categorySort: 0,
    tempSortValue: '',
    currentSortOrder: ''
  },

  onLoad() {
    this.loadCategories();
    // 启动数据同步监听
    this.startSyncListener();
  },

  onShow() {
    // 页面显示时检查是否有新的数据
    this.loadCategories();
  },

  startSyncListener() {
    // 模拟数据同步监听
    // 实际项目中，这里应该使用 WebSocket 或其他实时通信方式
    console.log('启动类目数据同步监听');
    
    // 模拟定时检查同步
    this.syncInterval = setInterval(() => {
      this.checkSyncData();
    }, 30000); // 每30秒检查一次
  },

  checkSyncData() {
    // 模拟检查同步数据
    // 实际项目中，这里应该调用 API 获取最新的类目数据
    console.log('检查类目数据同步');
    // 模拟从服务器获取数据
    // const res = await wx.request({ url: '/api/category/sync' });
    // if (res.data.success) {
    //   wx.setStorageSync('merchantCategories', res.data.data);
    //   this.loadCategories();
    // }
  },

  onUnload() {
    // 清理定时器
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }
  },

  loadCategories() {
    try {
      let categories = wx.getStorageSync('merchantCategories') || [
        { id: 1, name: '服饰', sort: 1, productCount: 2 },
        { id: 2, name: '生鲜', sort: 2, productCount: 1 },
        { id: 3, name: '箱包', sort: 3, productCount: 1 },
        { id: 4, name: '食品', sort: 4, productCount: 1 }
      ];

      const products = wx.getStorageSync('merchantProducts') || [];
      categories = categories.map(cat => {
        const count = products.filter(p => p.categoryId === cat.id).length;
        return { ...cat, productCount: count };
      });

      categories.sort((a, b) => a.sort - b.sort);

      const sortOrder = categories.map(c => c.sort).join(',');
      this.setData({ categories, currentSortOrder: sortOrder });
    } catch (e) {}
  },

  showAddCategoryModal() {
    this.setData({
      showAddModal: true,
      categoryName: '',
      categorySort: this.data.categories.length + 1
    });
  },

  onCategoryNameInput(e) {
    this.setData({ categoryName: e.detail.value });
  },

  onCategorySortInput(e) {
    this.setData({ categorySort: parseInt(e.detail.value) || 0 });
  },

  saveNewCategory() {
    if (!this.data.categoryName.trim()) {
      wx.showToast({ title: '请输入分类名称', icon: 'none' });
      return;
    }

    const categories = [...this.data.categories];
    const newId = categories.length > 0 ? Math.max(...categories.map(c => c.id)) + 1 : 1;

    categories.push({
      id: newId,
      name: this.data.categoryName.trim(),
      sort: this.data.categorySort,
      productCount: 0
    });

    wx.setStorageSync('merchantCategories', categories);
    this.setData({ categories, showAddModal: false });
    wx.showToast({ title: '添加成功', icon: 'success' });
  },

  closeAddModal() {
    this.setData({ showAddModal: false });
  },

  showEditCategoryModal(e) {
    const categoryId = e.currentTarget.dataset.id;
    const category = this.data.categories.find(c => c.id === categoryId);
    if (category) {
      this.setData({
        showEditModal: true,
        currentCategory: category,
        categoryName: category.name,
        categorySort: category.sort
      });
    }
  },

  saveEditCategory() {
    if (!this.data.categoryName.trim()) {
      wx.showToast({ title: '请输入分类名称', icon: 'none' });
      return;
    }

    const categories = [...this.data.categories];
    const index = categories.findIndex(c => c.id === this.data.currentCategory.id);
    if (index > -1) {
      categories[index].name = this.data.categoryName.trim();
      categories[index].sort = this.data.categorySort;
      wx.setStorageSync('merchantCategories', categories);
      this.setData({ categories, showEditModal: false });
      wx.showToast({ title: '修改成功', icon: 'success' });
    }
  },

  closeEditModal() {
    this.setData({ showEditModal: false });
  },

  deleteCategory(e) {
    const categoryId = e.currentTarget.dataset.id;
    const category = this.data.categories.find(c => c.id === categoryId);

    wx.showModal({
      title: '确认删除',
      content: `确定要删除分类"${category.name}"吗？该分类下的商品将变为未分类状态。`,
      success: (res) => {
        if (res.confirm) {
          const categories = this.data.categories.filter(c => c.id !== categoryId);
          wx.setStorageSync('merchantCategories', categories);

          const products = wx.getStorageSync('merchantProducts') || [];
          const updatedProducts = products.map(p => {
            if (p.categoryId === categoryId) {
              return { ...p, category: '未分类', categoryId: 0 };
            }
            return p;
          });
          wx.setStorageSync('merchantProducts', updatedProducts);

          this.setData({ categories });
          wx.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  },

  showSortModal() {
    const sortOrder = this.data.categories.map(c => c.sort).join(',');
    this.setData({ showSortModal: true, currentSortOrder: sortOrder });
  },

  onSortInput(e) {
    const value = e.detail.value;
    this.setData({ tempSortValue: value });
  },

  updateSort() {
    const sortStr = this.data.tempSortValue;
    if (!sortStr.trim()) {
      wx.showToast({ title: '请输入排序', icon: 'none' });
      return;
    }

    const sortInput = sortStr.split(',').map(s => parseInt(s.trim())).filter(s => !isNaN(s));

    if (sortInput.length !== this.data.categories.length) {
      wx.showToast({ title: '数量不匹配', icon: 'none' });
      return;
    }

    const categories = [...this.data.categories];
    categories.forEach((cat, index) => {
      const newSort = sortInput[index];
      if (newSort) {
        cat.sort = newSort;
      }
    });

    categories.sort((a, b) => a.sort - b.sort);
    wx.setStorageSync('merchantCategories', categories);
    const sortOrder = categories.map(c => c.sort).join(',');
    this.setData({ categories, showSortModal: false, currentSortOrder: sortOrder });
    wx.showToast({ title: '排序已更新', icon: 'success' });
  },

  closeSortModal() {
    this.setData({ showSortModal: false });
  },

  moveCategoryUp(e) {
    const index = e.currentTarget.dataset.index;
    if (index > 0) {
      const categories = [...this.data.categories];
      const temp = categories[index].sort;
      categories[index].sort = categories[index - 1].sort;
      categories[index - 1].sort = temp;

      const tempCat = categories[index];
      categories[index] = categories[index - 1];
      categories[index - 1] = tempCat;

      wx.setStorageSync('merchantCategories', categories);
      this.setData({ categories });
    }
  },

  moveCategoryDown(e) {
    const index = e.currentTarget.dataset.index;
    if (index < this.data.categories.length - 1) {
      const categories = [...this.data.categories];
      const temp = categories[index].sort;
      categories[index].sort = categories[index + 1].sort;
      categories[index + 1].sort = temp;

      const tempCat = categories[index];
      categories[index] = categories[index + 1];
      categories[index + 1] = tempCat;

      wx.setStorageSync('merchantCategories', categories);
      this.setData({ categories });
    }
  },

  goToProducts(e) {
    const categoryId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/pages/merchant/product/list?categoryId=' + categoryId
    });
  },

  onShareAppMessage() {
    return {
      title: '商品分类管理',
      path: '/pages/merchant/category/index'
    };
  }
});