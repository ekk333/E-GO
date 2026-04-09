Page({
  data: {
    loginType: 'account',
    phone: '',
    code: '',
    password: '',
    verifyCode: '',
    rememberAccount: false,

    isLoading: false,
    countdown: 0,
    canSendCode: true,

    agreementChecked: false,

    merchantInfo: {
      merchantId: '',
      merchantName: '',
      role: 'admin'
    },

    errorMessage: ''
  },

  onLoad(options) {
    this.checkMerchantLogin();
  },

  checkMerchantLogin() {
    try {
      const merchantSession = wx.getStorageSync('merchantSession');
      if (merchantSession && merchantSession.isLoggedIn) {
        const lastActivity = merchantSession.lastActivityTime || 0;
        const now = Date.now();
        const thirtyMinutes = 30 * 60 * 1000;

        if (now - lastActivity < thirtyMinutes) {
          wx.redirectTo({ url: '/pages/merchant/index' });
          return;
        } else {
          wx.removeStorageSync('merchantSession');
        }
      }

      const remembered = wx.getStorageSync('merchantRemember');
      if (remembered) {
        this.setData({
          phone: remembered.phone || '',
          rememberAccount: remembered.rememberAccount || false
        });
      }
    } catch (e) {}
  },

  onUnload() {
    if (this.data.countdown > 0) {
      clearInterval(this.interval);
    }
  },

  switchLoginType() {
    this.setData({
      loginType: this.data.loginType === 'account' ? 'phone' : 'account',
      errorMessage: ''
    });
  },

  bindPhoneInput(e) {
    this.setData({ phone: e.detail.value });
  },

  bindCodeInput(e) {
    this.setData({ code: e.detail.value });
  },

  bindPasswordInput(e) {
    this.setData({ password: e.detail.value });
  },

  bindVerifyCodeInput(e) {
    this.setData({ verifyCode: e.detail.value });
  },

  toggleRemember() {
    this.setData({ rememberAccount: !this.data.rememberAccount });
  },

  toggleAgreement() {
    this.setData({ agreementChecked: !this.data.agreementChecked });
  },

  sendVerifyCode() {
    const phone = this.data.phone;
    if (!phone || phone.length !== 11) {
      this.setData({ errorMessage: '请输入正确的手机号' });
      return;
    }

    this.setData({ canSendCode: false, countdown: 60 });
    wx.showToast({ title: '验证码已发送', icon: 'success' });

    this.interval = setInterval(() => {
      const countdown = this.data.countdown - 1;
      if (countdown <= 0) {
        clearInterval(this.interval);
        this.setData({ countdown: 0, canSendCode: true });
      } else {
        this.setData({ countdown });
      }
    }, 1000);
  },

  handleLogin() {
    const { loginType, phone, code, password, verifyCode, agreementChecked } = this.data;

    if (!agreementChecked) {
      this.setData({ errorMessage: '请阅读并同意商家协议' });
      return;
    }

    if (loginType === 'phone') {
      if (!phone || phone.length !== 11) {
        this.setData({ errorMessage: '请输入正确的手机号' });
        return;
      }
      if (!code || code.length !== 6) {
        this.setData({ errorMessage: '请输入6位验证码' });
        return;
      }
    } else {
      if (!phone || phone.length !== 11) {
        this.setData({ errorMessage: '请输入正确的手机号' });
        return;
      }
      if (!password) {
        this.setData({ errorMessage: '请输入密码' });
        return;
      }
    }

    const mockAccounts = [
      { phone: '13800138001', password: 'admin123', name: '测试商家旗舰店', role: 'admin' },
      { phone: '13800138002', password: 'admin123', name: '测试商家分店A', role: 'operator' },
      { phone: '13800138003', password: 'admin123', name: '测试商家分店B', role: 'operator' }
    ];

    const account = mockAccounts.find(a => a.phone === phone);

    if (!account) {
      this.setData({ errorMessage: '手机号或密码错误' });
      this.setData({ isLoading: false });
      return;
    }

    if (loginType === 'account') {
      if (password !== account.password) {
        this.setData({ errorMessage: '手机号或密码错误' });
        this.setData({ isLoading: false });
        return;
      }
    } else {
      if (code !== '123456') {
        this.setData({ errorMessage: '验证码错误，测试验证码为：123456' });
        this.setData({ isLoading: false });
        return;
      }
    }

    this.setData({ isLoading: true, errorMessage: '' });

    setTimeout(() => {
      const merchantSession = {
        isLoggedIn: true,
        merchantId: 'M' + phone.slice(-6),
        merchantName: account.name,
        role: account.role,
        permissions: account.role === 'admin'
          ? ['all']
          : ['order_view', 'order_handle', 'product_list', 'product_status', 'verify'],
        phone: phone,
        lastActivityTime: Date.now(),
        loginTime: new Date().toLocaleString()
      };

      wx.setStorageSync('merchantSession', merchantSession);

      if (this.data.rememberAccount) {
        wx.setStorageSync('merchantRemember', { phone, rememberAccount: true });
      } else {
        wx.removeStorageSync('merchantRemember');
      }

      this.setData({ isLoading: false });
      wx.showToast({ title: '登录成功', icon: 'success' });

      setTimeout(() => {
        wx.redirectTo({ url: '/pages/merchant/index' });
      }, 1000);
    }, 1500);
  },

  viewAgreement() {
    wx.showModal({
      title: '商家协议',
      content: '易购社区小店商家入驻协议\n\n1. 商家需提供真实有效的营业执照和身份信息\n2. 商家需遵守平台规则，诚信经营\n3. 商家需配合平台进行订单处理和售后服务\n4. 商家佣金结算按平台统一规则执行\n5. 商家违规将被追究相应责任',
      showCancel: true,
      confirmText: '我已知晓',
      cancelText: '取消'
    });
  },

  onShareAppMessage() {
    return {
      title: '商家登录',
      path: '/pages/merchant/login'
    };
  }
});