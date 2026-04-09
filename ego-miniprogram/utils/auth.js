const { post } = require('../utils/request');
const config = require('../config');

const AuthService = {

  login(username, password) {
    return post(config.api.auth.login, { username, password }).then(res => {
      if (res.data && res.data.tokens) {
        wx.setStorageSync('token', res.data.tokens.accessToken);
        wx.setStorageSync('refreshToken', res.data.tokens.refreshToken);
        wx.setStorageSync('userInfo', res.data.user);

        if (res.data.user.tenantId) {
          wx.setStorageSync('merchantId', res.data.user.tenantId);
        }

        const app = getApp();
        app.globalData.userInfo = res.data.user;
      }
      return res;
    });
  },

  register(userData) {
    return post(config.api.auth.register, userData).then(res => {
      if (res.data && res.data.tokens) {
        wx.setStorageSync('token', res.data.tokens.accessToken);
        wx.setStorageSync('refreshToken', res.data.tokens.refreshToken);
        wx.setStorageSync('userInfo', res.data.user);

        const app = getApp();
        app.globalData.userInfo = res.data.user;
      }
      return res;
    });
  },

  getProfile() {
    const { get } = require('../utils/request');
    return get(config.api.auth.profile).then(res => {
      if (res.data) {
        wx.setStorageSync('userInfo', res.data);
        const app = getApp();
        app.globalData.userInfo = res.data;
      }
      return res;
    });
  },

  updateProfile(profileData) {
    const { put } = require('../utils/request');
    return put(config.api.auth.updateProfile, profileData);
  },

  logout() {
    const { post } = require('../utils/request');
    return post(config.api.auth.logout).finally(() => {
      wx.removeStorageSync('token');
      wx.removeStorageSync('refreshToken');
      wx.removeStorageSync('userInfo');
      wx.removeStorageSync('merchantId');

      const app = getApp();
      app.globalData.userInfo = null;

      wx.reLaunch({
        url: '/pages/login/index'
      });
    });
  },

  isLoggedIn() {
    const token = wx.getStorageSync('token');
    return !!token;
  },

  getToken() {
    return wx.getStorageSync('token') || null;
  },

  getUserInfo() {
    return wx.getStorageSync('userInfo') || null;
  },

  isMerchant() {
    const userInfo = this.getUserInfo();
    return userInfo && (userInfo.role === 'MERCHANT_ADMIN' || userInfo.role === 'MERCHANT_STAFF');
  },

  isPromoter() {
    const userInfo = this.getUserInfo();
    return userInfo && userInfo.role === 'PROMOTER';
  },

  isAdmin() {
    const userInfo = this.getUserInfo();
    return userInfo && userInfo.role === 'SUPER_ADMIN';
  }

};

module.exports = AuthService;