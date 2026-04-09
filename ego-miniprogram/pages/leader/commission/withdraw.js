Page({
  data: {
    commission: {
      available: '888.00'
    },
    withdrawAmount: '',
    selectedMethod: 'wechat',
    methods: [
      { id: 'wechat', name: '微信零钱', icon: '💬', desc: '实时到账' },
      { id: 'bank', name: '银行卡', icon: '🏦', desc: '1-3个工作日到账' }
    ],
    withdrawFee: '0',
    actualAmount: '0'
  },

  onLoad() {
    const commission = wx.getStorageSync('commission');
    if (commission) {
      this.setData({ commission });
    }
  },

  onAmountInput(e) {
    const amount = e.detail.value;
    this.setData({
      withdrawAmount: amount,
      actualAmount: amount
    });
  },

  selectMethod(e) {
    const { methodid } = e.currentTarget.dataset;
    this.setData({ selectedMethod: methodid });
  },

  withdrawAll() {
    this.setData({
      withdrawAmount: this.data.commission.available,
      actualAmount: this.data.commission.available
    });
  },

  confirmWithdraw() {
    if (!this.data.withdrawAmount || parseFloat(this.data.withdrawAmount) <= 0) {
      wx.showToast({ title: '请输入提现金额', icon: 'none' });
      return;
    }
    if (parseFloat(this.data.withdrawAmount) > parseFloat(this.data.commission.available)) {
      wx.showToast({ title: '超过可提现余额', icon: 'none' });
      return;
    }
    wx.showModal({
      title: '确认提现',
      content: '提现金额：¥' + this.data.withdrawAmount + '，实际到账：¥' + this.data.actualAmount,
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '处理中...' });
          setTimeout(() => {
            wx.hideLoading();
            wx.showToast({ title: '提现申请已提交', icon: 'success' });
            setTimeout(() => {
              wx.navigateBack();
            }, 1500);
          }, 1500);
        }
      }
    });
  }
});