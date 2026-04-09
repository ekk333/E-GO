Page({
  data: {
    settings: {
      system: true,
      order: true,
      after_sale: true,
      promotion: true,
      commission: true,
      activity: true,
      store: true,
      group: true
    },

    messageSettings: {
      enabled: true,
      sound: true,
      vibration: true,
      disturbMode: false,
      disturbStart: '22:00',
      disturbEnd: '08:00'
    },

    retentionDays: 7
  },

  onLoad() {
    this.loadSettings();
  },

  onShow() {
    this.loadSettings();
  },

  loadSettings() {
    try {
      const settings = wx.getStorageSync('messageSettings') || {};
      const messageSettings = wx.getStorageSync('messageNotificationSettings') || {};

      this.setData({
        settings: { ...this.data.settings, ...settings },
        messageSettings: { ...this.data.messageSettings, ...messageSettings }
      });
    } catch (e) {
      console.error('加载设置失败', e);
    }
  },

  saveSettings() {
    try {
      wx.setStorageSync('messageSettings', this.data.settings);
      wx.setStorageSync('messageNotificationSettings', this.data.messageSettings);
    } catch (e) {
      console.error('保存设置失败', e);
    }
  },

  toggleSetting(e) {
    const type = e.currentTarget.dataset.type;
    const settings = { ...this.data.settings, [type]: !this.data.settings[type] };
    this.setData({ settings });
    this.saveSettings();
    wx.showToast({
      title: this.data.settings[type] ? '已开启' : '已关闭',
      icon: 'success'
    });
  },

  toggleNotification(e) {
    const key = e.currentTarget.dataset.key;
    const messageSettings = {
      ...this.data.messageSettings,
      [key]: !this.data.messageSettings[key]
    };
    this.setData({ messageSettings });
    this.saveSettings();
    wx.showToast({
      title: messageSettings[key] ? '已开启' : '已关闭',
      icon: 'success'
    });
  },

  toggleDisturbMode() {
    const messageSettings = {
      ...this.data.messageSettings,
      disturbMode: !this.data.messageSettings.disturbMode
    };
    this.setData({ messageSettings });
    this.saveSettings();
    wx.showToast({
      title: messageSettings.disturbMode ? '已开启免打扰' : '已关闭免打扰',
      icon: 'success'
    });
  },

  setDisturbStart() {
    wx.showPicker({
      title: '开始时间',
      value: this.data.messageSettings.disturbStart,
      success: (res) => {
        if (res.confirm) {
          const messageSettings = {
            ...this.data.messageSettings,
            disturbStart: res.value
          };
          this.setData({ messageSettings });
          this.saveSettings();
        }
      }
    });
  },

  setDisturbEnd() {
    wx.showPicker({
      title: '结束时间',
      value: this.data.messageSettings.disturbEnd,
      success: (res) => {
        if (res.confirm) {
          const messageSettings = {
            ...this.data.messageSettings,
            disturbEnd: res.value
          };
          this.setData({ messageSettings });
          this.saveSettings();
        }
      }
    });
  },

  clearAllMessages() {
    wx.showModal({
      title: '清空消息',
      content: '确定清空所有消息吗？清空后无法恢复',
      success: (res) => {
        if (res.confirm) {
          try {
            wx.setStorageSync('messages', []);
            wx.showToast({ title: '已清空', icon: 'success' });
          } catch (e) {}
        }
      }
    });
  },

  clearReadMessages() {
    wx.showModal({
      title: '清空已读消息',
      content: '确定清空所有已读消息吗？',
      success: (res) => {
        if (res.confirm) {
          try {
            let messages = wx.getStorageSync('messages') || [];
            messages = messages.filter(m => !m.read);
            wx.setStorageSync('messages', messages);
            wx.showToast({ title: '已清空', icon: 'success' });
          } catch (e) {}
        }
      }
    });
  },

  resetSettings() {
    wx.showModal({
      title: '恢复默认设置',
      content: '确定恢复所有消息设置为默认？',
      success: (res) => {
        if (res.confirm) {
          const defaultSettings = {
            system: true,
            order: true,
            after_sale: true,
            promotion: true,
            commission: true,
            activity: true,
            store: true,
            group: true
          };
          const defaultNotificationSettings = {
            enabled: true,
            sound: true,
            vibration: true,
            disturbMode: false,
            disturbStart: '22:00',
            disturbEnd: '08:00'
          };
          this.setData({
            settings: defaultSettings,
            messageSettings: defaultNotificationSettings
          });
          this.saveSettings();
          wx.showToast({ title: '已恢复默认', icon: 'success' });
        }
      }
    });
  },

  onShareAppMessage() {
    return {
      title: '消息设置',
      path: '/pages/message/settings'
    };
  }
});