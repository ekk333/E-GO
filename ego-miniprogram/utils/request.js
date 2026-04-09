const config = require('../config');

const request = (options) => {
  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync('token');
    const merchantId = wx.getStorageSync('merchantId');

    wx.request({
      url: config.baseUrl + options.url,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
        'X-Tenant-Id': merchantId || ''
      },
      success: (res) => {
        const { statusCode, data } = res;

        if (statusCode === 200) {
          if (data.code === 200) {
            resolve(data);
          } else if (data.code === 401) {
            wx.removeStorageSync('token');
            wx.removeStorageSync('userInfo');
            wx.showToast({
              title: '登录已过期',
              icon: 'none'
            });
            setTimeout(() => {
              wx.reLaunch({
                url: '/pages/login/index'
              });
            }, 1500);
            reject(data);
          } else {
            wx.showToast({
              title: data.message || '请求失败',
              icon: 'none'
            });
            reject(data);
          }
        } else if (statusCode === 401) {
          wx.removeStorageSync('token');
          wx.removeStorageSync('userInfo');
          wx.showToast({
            title: '登录已过期，请重新登录',
            icon: 'none'
          });
          setTimeout(() => {
            wx.reLaunch({
              url: '/pages/login/index'
            });
          }, 1500);
          reject({ message: 'Unauthorized' });
        } else {
          wx.showToast({
            title: `服务器错误 (${statusCode})`,
            icon: 'none'
          });
          reject({ message: `HTTP Error: ${statusCode}` });
        }
      },
      fail: (err) => {
        console.error('Request failed:', err);
        wx.showToast({
          title: '网络错误，请检查网络连接',
          icon: 'none'
        });
        reject(err);
      }
    });
  });
};

const get = (url, data) => {
  return request({ url, method: 'GET', data });
};

const post = (url, data) => {
  return request({ url, method: 'POST', data });
};

const put = (url, data) => {
  return request({ url, method: 'PUT', data });
};

const del = (url) => {
  return request({ url, method: 'DELETE' });
};

module.exports = { request, get, post, put, del };