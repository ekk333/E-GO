Page({
  data: {
    isEdit: false,
    productId: null,

    categories: [],
    categoryIndex: 0,

    productName: '',
    productSubtitle: '',

    price: '',
    originalPrice: '',

    stock: '',

    mainImage: '',
    detailImages: [],

    specs: [],
    showSpecEditor: false,
    currentSpecIndex: -1,
    currentSpecName: '',
    currentSpecOptions: '',

    isHighCommission: false,
    isGroup: false,
    isSeckill: false,

    status: 'draft',

    tempSpecCount: 1
  },

  onLoad(options) {
    this.loadCategories();
    if (options.id) {
      this.setData({ isEdit: true, productId: parseInt(options.id) });
      wx.setNavigationBarTitle({ title: '编辑商品' });
      this.loadProduct(options.id);
    } else {
      wx.setNavigationBarTitle({ title: '发布商品' });
    }
  },

  loadCategories() {
    try {
      const categories = wx.getStorageSync('merchantCategories') || [
        { id: 1, name: '服饰' },
        { id: 2, name: '生鲜' },
        { id: 3, name: '箱包' },
        { id: 4, name: '食品' }
      ];
      this.setData({ categories });
    } catch (e) {}
  },

  loadProduct(id) {
    try {
      const products = wx.getStorageSync('merchantProducts') || [];
      const product = products.find(p => p.id === parseInt(id));
      if (product) {
        const categoryIndex = this.data.categories.findIndex(c => c.id === product.categoryId);
        this.setData({
          productName: product.name,
          productSubtitle: product.subtitle || '',
          price: product.price.toString(),
          originalPrice: product.originalPrice.toString(),
          stock: product.stock.toString(),
          mainImage: product.image || '',
          detailImages: product.images || [],
          specs: product.specs || [],
          isHighCommission: product.isHighCommission || false,
          isGroup: product.isGroup || false,
          isSeckill: product.isSeckill || false,
          categoryIndex: categoryIndex > -1 ? categoryIndex : 0
        });
      }
    } catch (e) {}
  },

  onCategoryChange(e) {
    this.setData({ categoryIndex: parseInt(e.detail.value) });
  },

  onProductNameInput(e) {
    this.setData({ productName: e.detail.value });
  },

  onProductSubtitleInput(e) {
    this.setData({ productSubtitle: e.detail.value });
  },

  onPriceInput(e) {
    this.setData({ price: e.detail.value });
  },

  onOriginalPriceInput(e) {
    this.setData({ originalPrice: e.detail.value });
  },

  onStockInput(e) {
    this.setData({ stock: e.detail.value });
  },

  chooseMainImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFiles[0].tempFilePath;
        this.setData({ mainImage: tempFilePath });
      }
    });
  },

  takeMainPhoto() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['camera'],
      success: (res) => {
        const tempFilePath = res.tempFiles[0].tempFilePath;
        this.setData({ mainImage: tempFilePath });
      }
    });
  },

  removeMainImage() {
    this.setData({ mainImage: '' });
  },

  chooseDetailImages() {
    wx.chooseMedia({
      count: 9,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const images = res.tempFiles.map(f => f.tempFilePath);
        const currentImages = this.data.detailImages;
        const remaining = 9 - currentImages.length;
        if (remaining > 0) {
          this.setData({ detailImages: [...currentImages, ...images].slice(0, 9) });
        } else {
          wx.showToast({ title: '最多9张', icon: 'none' });
        }
      }
    });
  },

  removeDetailImage(e) {
    const index = e.currentTarget.dataset.index;
    const images = [...this.data.detailImages];
    images.splice(index, 1);
    this.setData({ detailImages: images });
  },

  addSpec() {
    const specs = [...this.data.specs];
    specs.push({ name: '', options: [] });
    this.setData({ specs, showSpecEditor: true, currentSpecIndex: specs.length - 1 });
  },

  editSpec(e) {
    const index = e.currentTarget.dataset.index;
    const spec = this.data.specs[index];
    this.setData({
      showSpecEditor: true,
      currentSpecIndex: index,
      currentSpecName: spec.name,
      currentSpecOptions: spec.options.join(',')
    });
  },

  onSpecNameInput(e) {
    this.setData({ currentSpecName: e.detail.value });
  },

  onSpecOptionsInput(e) {
    this.setData({ currentSpecOptions: e.detail.value });
  },

  saveSpec() {
    const { specs, currentSpecIndex, currentSpecName, currentSpecOptions } = this.data;
    if (!currentSpecName.trim()) {
      wx.showToast({ title: '请输入规格名称', icon: 'none' });
      return;
    }
    const options = currentSpecOptions.split(',').map(o => o.trim()).filter(o => o);
    if (options.length === 0) {
      wx.showToast({ title: '请输入规格选项', icon: 'none' });
      return;
    }
    specs[currentSpecIndex] = { name: currentSpecName, options };
    this.setData({ specs, showSpecEditor: false });
  },

  cancelSpec() {
    this.setData({ showSpecEditor: false });
  },

  deleteSpec(e) {
    const index = e.currentTarget.dataset.index;
    const specs = [...this.data.specs];
    specs.splice(index, 1);
    this.setData({ specs });
  },

  onHighCommissionChange(e) {
    this.setData({ isHighCommission: e.detail.value });
  },

  onGroupChange(e) {
    this.setData({ isGroup: e.detail.value });
  },

  onSeckillChange(e) {
    this.setData({ isSeckill: e.detail.value });
  },

  saveDraft() {
    this.setData({ status: 'draft' });
    this.saveProduct();
  },

  publishProduct() {
    if (!this.validateProduct()) return;
    this.setData({ status: 'onsale' });
    this.saveProduct();
  },

  validateProduct() {
    if (!this.data.productName.trim()) {
      wx.showToast({ title: '请输入商品名称', icon: 'none' });
      return false;
    }
    if (!this.data.price || parseFloat(this.data.price) <= 0) {
      wx.showToast({ title: '请输入有效的价格', icon: 'none' });
      return false;
    }
    if (!this.data.stock || parseInt(this.data.stock) < 0) {
      wx.showToast({ title: '请输入有效的库存', icon: 'none' });
      return false;
    }
    if (!this.data.mainImage) {
      wx.showToast({ title: '请上传商品主图', icon: 'none' });
      return false;
    }
    return true;
  },

  saveProduct() {
    const { isEdit, productId, categories, categoryIndex, productName, productSubtitle, price, originalPrice, stock, mainImage, detailImages, specs, isHighCommission, isGroup, isSeckill, status } = this.data;

    const category = categories[categoryIndex];

    const productData = {
      id: isEdit ? productId : Date.now(),
      name: productName,
      subtitle: productSubtitle,
      price: parseFloat(price) || 0,
      originalPrice: parseFloat(originalPrice) || 0,
      stock: parseInt(stock) || 0,
      image: mainImage,
      images: detailImages,
      specs: specs,
      category: category.name,
      categoryId: category.id,
      isHighCommission,
      isGroup,
      isSeckill,
      status: status,
      sales: isEdit ? (wx.getStorageSync('merchantProducts').find(p => p.id === productId)?.sales || 0) : 0,
      createTime: isEdit ? (wx.getStorageSync('merchantProducts').find(p => p.id === productId)?.createTime || this.formatTime()) : this.formatTime()
    };

    try {
      let products = wx.getStorageSync('merchantProducts') || [];
      if (isEdit) {
        const index = products.findIndex(p => p.id === productId);
        if (index > -1) {
          products[index] = productData;
        }
      } else {
        products.unshift(productData);
      }
      wx.setStorageSync('merchantProducts', products);

      if (status === 'onsale') {
        wx.showToast({ title: '发布成功', icon: 'success' });
      } else {
        wx.showToast({ title: '已保存草稿', icon: 'success' });
      }

      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    } catch (e) {
      wx.showToast({ title: '保存失败', icon: 'none' });
    }
  },

  formatTime() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const h = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    return `${y}-${m}-${d} ${h}:${min}:${s}`;
  },

  onShareAppMessage() {
    return {
      title: this.data.productName || '发布商品',
      path: '/pages/merchant/product/add'
    };
  }
});