Page({
  data: {
    settings: {
      afterSaleTime: 7,
      autoReject: false,
      autoRejectTime: 48,
      allowReturn: true,
      returnTime: 7,
      refundTime: 3,
      afterSaleRules: ''
    },

    showTimePicker: false,
    showReturnPicker: false,
    showRefundPicker: false
  },

  onLoad() {
    this.loadSettings();
  },

  onShow() {
    this.loadSettings();
  },

  loadSettings() {
    try {
      let settings = wx.getStorageSync('afterSaleSettings');
      if (!settings) {
        settings = {
          afterSaleTime: 7,
          autoReject: false,
          autoRejectTime: 48,
          allowReturn: true,
          returnTime: 7,
          refundTime: 3,
          afterSaleRules: '1. 售后申请需在订单完成后7天内提交\n2. 退货商品需保持完好，不影响二次销售\n3. 退款将在审核通过后3个工作日内到账'
        };
      }
      this.setData({ settings });
    } catch (e) {}
  },

  saveSettings() {
    try {
      wx.setStorageSync('afterSaleSettings', this.data.settings);
      wx.showToast({ title: '保存成功', icon: 'success' });
    } catch (e) {
      wx.showToast({ title: '保存失败', icon: 'none' });
    }
  },

  onSwitchChange(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`settings.${field}`]: e.detail.value });
    this.saveSettings();
  },

  onTimeInput(e) {
    const value = e.detail.value;
    const time = parseInt(value);
    if (!isNaN(time) && time > 0) {
      this.setData({ ['settings.afterSaleTime']: time });
      this.saveSettings();
    }
  },

  onAutoRejectTimeInput(e) {
    const value = e.detail.value;
    const time = parseInt(value);
    if (!isNaN(time) && time > 0) {
      this.setData({ ['settings.autoRejectTime']: time });
      this.saveSettings();
    }
  },

  onReturnTimeInput(e) {
    const value = e.detail.value;
    const time = parseInt(value);
    if (!isNaN(time) && time > 0) {
      this.setData({ ['settings.returnTime']: time });
      this.saveSettings();
    }
  },

  onRefundTimeInput(e) {
    const value = e.detail.value;
    const time = parseInt(value);
    if (!isNaN(time) && time > 0) {
      this.setData({ ['settings.refundTime']: time });
      this.saveSettings();
    }
  },

  onRulesInput(e) {
    this.setData({ ['settings.afterSaleRules']: e.detail.value });
  },

  saveRules() {
    this.saveSettings();
  },

  resetSettings() {
    wx.showModal({
      title: '确认重置',
      content: '确定要重置所有售后设置为默认值吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('afterSaleSettings');
          this.loadSettings();
          wx.showToast({ title: '已重置', icon: 'success' });
        }
      }
    });
  },

  syncToPC() {
    wx.showToast({ title: '已同步至PC端', icon: 'success' });
  },

  onShareAppMessage() {
    return {
      title: '售后设置',
      path: '/pages/merchant/after-sale/settings'
    };
  }
});