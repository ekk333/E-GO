Page({
  data: {
    logo: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=logo%20E%20Go&image_size=square',
    isLoggingIn: false,
    userInfo: null
  },

  onLoad(options) {
    this.checkLoginStatus();
  },

  checkLoginStatus() {
    try {
      const token = wx.getStorageSync('token');
      const storedUserInfo = wx.getStorageSync('userInfo');
      if (token && storedUserInfo) {
        const app = getApp();
        if (app.globalData) {
          app.globalData.userInfo = storedUserInfo;
        }
        wx.switchTab({
          url: '/pages/index/index'
        });
      }
    } catch (e) {
      console.error('检查登录状态失败:', e);
    }
  },

  onWechatLogin() {
    if (this.data.isLoggingIn) {
      return;
    }

    this.setData({ isLoggingIn: true });
    wx.showLoading({ title: '正在登录...' });

    wx.getUserProfile({
      desc: '用于完善会员资料',
      success: (res) => {
        const userInfo = res.userInfo;
        this.processWechatLogin(userInfo);
      },
      fail: (err) => {
        this.setData({ isLoggingIn: false });
        wx.hideLoading();

        if (err.errMsg && err.errMsg.includes('cancel')) {
          wx.showToast({
            title: '您取消了授权',
            icon: 'none'
          });
        } else {
          wx.showToast({
            title: '授权失败，请重试',
            icon: 'none'
          });
        }
      }
    });
  },

  processWechatLogin(userInfo) {
    const loginData = {
      username: userInfo.nickName,
      email: `wx_${userInfo.nickName}_${Date.now()}@placeholder.com`,
      password: `wx_${Date.now()}`,
      phone: '',
      role: 'PROMOTER'
    };

    const AuthService = require('../../utils/auth');

    AuthService.register(loginData)
      .then(res => {
        wx.hideLoading();
        this.setData({ isLoggingIn: false });

        if (res.data && res.data.user) {
          const app = getApp();
          if (app.globalData) {
            app.globalData.userInfo = res.data.user;
          }

          wx.showToast({
            title: '登录成功',
            icon: 'success'
          });

          setTimeout(() => {
            wx.switchTab({
              url: '/pages/index/index'
            });
          }, 1500);
        }
      })
      .catch(err => {
        wx.hideLoading();
        this.setData({ isLoggingIn: false });

        this.fallbackToLocalLogin(userInfo);
      });
  },

  fallbackToLocalLogin(userInfo) {
    const localUserInfo = {
      id: 'user_' + Date.now(),
      nickname: userInfo.nickName || '微信用户',
      avatar: userInfo.avatarUrl || '',
      phone: '',
      avatarColor: this.generateAvatarColor(userInfo.nickName),
      isLeader: false,
      level: '普通用户',
      createTime: new Date().toISOString()
    };

    try {
      wx.setStorageSync('userInfo', localUserInfo);
      wx.setStorageSync('lastLoginMethod', 'wechat');
      wx.setStorageSync('token', 'local_token_' + Date.now());

      const app = getApp();
      if (app.globalData) {
        app.globalData.userInfo = localUserInfo;
      }

      wx.showToast({
        title: '登录成功',
        icon: 'success'
      });

      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        });
      }, 1500);

    } catch (e) {
      console.error('本地存储失败:', e);
      wx.showToast({
        title: '登录失败，请重试',
        icon: 'none'
      });
    }
  },

  generateAvatarColor(nickname) {
    if (!nickname) return '#FFB6C1';

    const colors = [
      '#FFB6C1', '#87CEEB', '#98FB98', '#DDA0DD',
      '#F0E68C', '#ADD8E6', '#FFDAB9', '#E6E6FA',
      '#B0E0E6', '#FA8072', '#7B68EE', '#00CED1'
    ];

    let hash = 0;
    for (let i = 0; i < nickname.length; i++) {
      hash = ((hash << 5) - hash) + nickname.charCodeAt(i);
      hash = hash & hash;
    }

    const index = Math.abs(hash) % colors.length;
    return colors[index];
  },

  showUserAgreement() {
    wx.showModal({
      title: '用户协议',
      content: '这里是用户协议内容...',
      confirmText: '已阅读'
    });
  },

  showPrivacyPolicy() {
    wx.showModal({
      title: '隐私政策',
      content: '这里是隐私政策内容...',
      confirmText: '已阅读'
    });
  }
});