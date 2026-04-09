Page({
  data: {
    storeConfig: {
      id: 1,
      name: '易购社区小店自提点(南山店)',
      shortName: '南山店',
      logo: 'https://via.placeholder.com/200x200?text=Store+Logo',
      phone: '0755-12345678',
      address: '南山区科技园南区A栋105',
      latitude: 22.5431,
      longitude: 113.9388,
      showOnUserEntry: true,
      showBusinessHours: true,
      showNavigation: true,
      showOnProductDetail: true,
      showOnStorePage: true
    },

    showEditShortName: false,
    showEditPhone: false,
    newShortName: '',
    newPhone: ''
  },

  onLoad() {
    this.loadConfig();
  },

  onShow() {
    this.loadConfig();
  },

  loadConfig() {
    try {
      const storeInfo = wx.getStorageSync('merchantStoreInfo');
      if (storeInfo) {
        this.setData({
          storeConfig: {
            ...this.data.storeConfig,
            ...storeInfo
          }
        });
      }
    } catch (e) {}
  },

  saveConfig() {
    try {
      wx.setStorageSync('merchantStoreInfo', this.data.storeConfig);
      wx.showToast({ title: '配置已保存', icon: 'success' });
    } catch (e) {}
  },

  uploadLogo() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({ 'storeConfig.logo': res.tempFilePaths[0] });
        this.saveConfig();
        wx.showToast({ title: '头像已更新', icon: 'success' });
      }
    });
  },

  showEditShortNameModal() {
    this.setData({
      showEditShortName: true,
      newShortName: this.data.storeConfig.shortName
    });
  },

  hideEditShortName() {
    this.setData({ showEditShortName: false });
  },

  bindShortNameInput(e) {
    this.setData({ newShortName: e.detail.value });
  },

  saveShortName() {
    this.setData({ 'storeConfig.shortName': this.data.newShortName });
    this.saveConfig();
    this.hideEditShortName();
    wx.showToast({ title: '简称已更新', icon: 'success' });
  },

  showEditPhoneModal() {
    this.setData({
      showEditPhone: true,
      newPhone: this.data.storeConfig.phone
    });
  },

  hideEditPhone() {
    this.setData({ showEditPhone: false });
  },

  bindPhoneInput(e) {
    this.setData({ newPhone: e.detail.value });
  },

  savePhone() {
    this.setData({ 'storeConfig.phone': this.data.newPhone });
    this.saveConfig();
    this.hideEditPhone();
    wx.showToast({ title: '电话已更新', icon: 'success' });
  },

  chooseLocation() {
    wx.chooseLocation({
      success: (res) => {
        this.setData({
          'storeConfig.address': res.address,
          'storeConfig.latitude': res.latitude,
          'storeConfig.longitude': res.longitude
        });
        this.saveConfig();
        wx.showToast({ title: '定位已更新', icon: 'success' });
      }
    });
  },

  toggleUserEntry(e) {
    const value = e.detail.value;
    this.setData({ 'storeConfig.showOnUserEntry': value });
    this.saveConfig();
    wx.showToast({
      title: value ? '已开启用户入口' : '已关闭用户入口',
      icon: 'success'
    });
  },

  toggleBusinessHours(e) {
    const value = e.detail.value;
    this.setData({ 'storeConfig.showBusinessHours': value });
    this.saveConfig();
  },

  toggleNavigation(e) {
    const value = e.detail.value;
    this.setData({ 'storeConfig.showNavigation': value });
    this.saveConfig();
  },

  toggleProductDetail(e) {
    const value = e.detail.value;
    this.setData({ 'storeConfig.showOnProductDetail': value });
    this.saveConfig();
  },

  toggleStorePage(e) {
    const value = e.detail.value;
    this.setData({ 'storeConfig.showOnStorePage': value });
    this.saveConfig();
  },

  previewStore() {
    wx.navigateTo({
      url: '/pages/store/detail?id=' + this.data.storeConfig.id
    });
  },

  onShareAppMessage() {
    return {
      title: '门店配置',
      path: '/pages/merchant/store/config'
    };
  }
});