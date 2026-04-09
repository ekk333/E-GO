Page({
  data: {
    storeInfo: {
      id: 1,
      name: '易购社区小店自提点(南山店)',
      shortName: '南山店',
      logo: 'https://via.placeholder.com/200x200?text=Store+Logo',
      announcement: '欢迎光临易购社区小店自提点，新鲜商品等你来购！',
      phone: '0755-12345678',
      address: '南山区科技园南区A栋105',
      latitude: 22.5431,
      longitude: 113.9388,
      businessHours: {
        start: '09:00',
        end: '21:00'
      },
      status: 'open',
      statusText: '营业中',
      qualificationStatus: 'approved',
      qualificationExpire: '2027-12-31',
      images: [
        'https://via.placeholder.com/400x300?text=Store+Front',
        'https://via.placeholder.com/400x300?text=Inside+View+1',
        'https://via.placeholder.com/400x300?text=Inside+View+2',
        'https://via.placeholder.com/400x300?text=Inside+View+3'
      ]
    },

    showEditAnnouncement: false,
    showEditPhone: false,
    newAnnouncement: '',
    newPhone: '',
    showImagePicker: false,
    imageUrls: []
  },

  onLoad() {
    this.loadStoreInfo();
  },

  onShow() {
    this.loadStoreInfo();
  },

  loadStoreInfo() {
    try {
      const storeInfo = wx.getStorageSync('merchantStoreInfo');
      if (storeInfo) {
        this.setData({ storeInfo });
      }
    } catch (e) {}
  },

  saveStoreInfo() {
    try {
      wx.setStorageSync('merchantStoreInfo', this.data.storeInfo);
    } catch (e) {}
  },

  goToStoreConfig() {
    wx.navigateTo({ url: '/pages/merchant/store/config' });
  },

  goToStoreData() {
    wx.navigateTo({ url: '/pages/merchant/store/data' });
  },

  toggleStoreStatus() {
    const storeInfo = this.data.storeInfo;
    const newStatus = storeInfo.status === 'open' ? 'closed' : 'open';
    const newStatusText = newStatus === 'open' ? '营业中' : '已关闭';

    wx.showModal({
      title: '确认提示',
      content: newStatus === 'closed'
        ? '关闭店铺后，用户端将无法下单，确定要关闭吗？'
        : '确定要开启店铺吗？',
      success: (res) => {
        if (res.confirm) {
          this.setData({
            'storeInfo.status': newStatus,
            'storeInfo.statusText': newStatusText
          });
          this.saveStoreInfo();
          wx.showToast({
            title: newStatus === 'open' ? '店铺已开启' : '店铺已关闭',
            icon: 'success'
          });
        }
      }
    });
  },

  showEditAnnouncementModal() {
    this.setData({
      showEditAnnouncement: true,
      newAnnouncement: this.data.storeInfo.announcement
    });
  },

  hideEditAnnouncement() {
    this.setData({ showEditAnnouncement: false });
  },

  bindAnnouncementInput(e) {
    this.setData({ newAnnouncement: e.detail.value });
  },

  saveAnnouncement() {
    this.setData({ 'storeInfo.announcement': this.data.newAnnouncement });
    this.saveStoreInfo();
    this.hideEditAnnouncement();
    wx.showToast({ title: '公告已更新', icon: 'success' });
  },

  showEditPhoneModal() {
    this.setData({
      showEditPhone: true,
      newPhone: this.data.storeInfo.phone
    });
  },

  hideEditPhone() {
    this.setData({ showEditPhone: false });
  },

  bindPhoneInput(e) {
    this.setData({ newPhone: e.detail.value });
  },

  savePhone() {
    this.setData({ 'storeInfo.phone': this.data.newPhone });
    this.saveStoreInfo();
    this.hideEditPhone();
    wx.showToast({ title: '电话已更新', icon: 'success' });
  },

  showBusinessHoursEdit() {
    wx.showModal({
      title: '修改营业时间',
      editable: true,
      placeholderText: '请输入营业时间，如 09:00-21:00',
      success: (res) => {
        if (res.confirm && res.content) {
          const times = res.content.split('-');
          if (times.length === 2) {
            this.setData({
              'storeInfo.businessHours.start': times[0].trim(),
              'storeInfo.businessHours.end': times[1].trim()
            });
            this.saveStoreInfo();
            wx.showToast({ title: '营业时间已更新', icon: 'success' });
          }
        }
      }
    });
  },

  uploadLogo() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({
          'storeInfo.logo': res.tempFilePaths[0]
        });
        this.saveStoreInfo();
        wx.showToast({ title: 'Logo已更新', icon: 'success' });
      }
    });
  },

  previewImages() {
    const urls = this.data.storeInfo.images;
    wx.previewImage({
      urls: urls,
      current: urls[0]
    });
  },

  uploadStoreImage() {
    if (this.data.storeInfo.images.length >= 6) {
      wx.showToast({ title: '最多上传6张图片', icon: 'none' });
      return;
    }
    wx.chooseImage({
      count: 6 - this.data.storeInfo.images.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({
          'storeInfo.images': [...this.data.storeInfo.images, ...res.tempFilePaths]
        });
        this.saveStoreInfo();
        wx.showToast({ title: '图片已上传', icon: 'success' });
      }
    });
  },

  deleteStoreImage(e) {
    const index = e.currentTarget.dataset.index;
    wx.showModal({
      title: '提示',
      content: '确定删除这张图片吗？',
      success: (res) => {
        if (res.confirm) {
          const images = this.data.storeInfo.images.filter((_, i) => i !== index);
          this.setData({ 'storeInfo.images': images });
          this.saveStoreInfo();
          wx.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  },

  chooseLocation() {
    wx.chooseLocation({
      success: (res) => {
        this.setData({
          'storeInfo.address': res.address,
          'storeInfo.latitude': res.latitude,
          'storeInfo.longitude': res.longitude
        });
        this.saveStoreInfo();
        wx.showToast({ title: '定位已更新', icon: 'success' });
      }
    });
  },

  openMap() {
    const { latitude, longitude, name, address } = this.data.storeInfo;
    wx.openLocation({
      latitude,
      longitude,
      name,
      address,
      scale: 18
    });
  },

  callStore() {
    wx.makePhoneCall({
      phoneNumber: this.data.storeInfo.phone.replace(/-/g, ''),
      fail: () => {
        wx.showToast({ title: '拨打失败', icon: 'none' });
      }
    });
  },

  uploadQualification() {
    wx.chooseImage({
      count: 3,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        wx.showToast({ title: '资质上传成功', icon: 'success' });
      }
    });
  },

  onShareAppMessage() {
    return {
      title: '店铺信息',
      path: '/pages/store/detail?id=' + this.data.storeInfo.id
    };
  }
});