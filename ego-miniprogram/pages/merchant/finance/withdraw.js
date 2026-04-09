Page({
  data: {
    availableBalance: '0.00',
    withdrawAmount: '',
    fee: '0.00',
    actualAmount: '0.00',

    accounts: [],
    selectedAccountIndex: 0,

    withdrawRecords: [],

    showAccountPicker: false,
    showRecordModal: false
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  loadData() {
    try {
      const financeData = wx.getStorageSync('merchantFinance') || {};
      const orders = wx.getStorageSync('merchantOrders') || [];
      const completedOrders = orders.filter(o => o.status === 'completed');
      const totalIncome = completedOrders.reduce((sum, o) => sum + o.amount, 0);
      const platformFee = totalIncome * 0.05;
      const commissionExpense = totalIncome * 0.02;
      const withdrawn = financeData.withdrawn || 0;
      const availableBalance = totalIncome - platformFee - commissionExpense - withdrawn;

      const accounts = financeData.accounts || [
        { id: 1, type: 'bank', name: '中国工商银行', cardNo: '6222021234567890123', bankName: '工商银行北京分行' },
        { id: 2, type: 'wechat', name: '微信钱包', account: 'merchant_wallet_001' }
      ];

      const records = financeData.withdrawRecords || this.getMockRecords();

      this.setData({
        availableBalance: availableBalance.toFixed(2),
        accounts: accounts,
        withdrawRecords: records
      });
    } catch (e) {}
  },

  getMockRecords() {
    return [
      {
        id: 1,
        amount: 500.00,
        fee: 2.50,
        actualAmount: 497.50,
        status: 'completed',
        statusText: '已到账',
        createTime: '2026-04-04 15:00:00',
        arriveTime: '2026-04-05 10:00:00',
        accountName: '中国工商银行',
        cardNo: '6222021234567890123'
      },
      {
        id: 2,
        amount: 1000.00,
        fee: 5.00,
        actualAmount: 995.00,
        status: 'processing',
        statusText: '处理中',
        createTime: '2026-04-03 09:00:00',
        arriveTime: '',
        accountName: '中国工商银行',
        cardNo: '6222021234567890123'
      },
      {
        id: 3,
        amount: 300.00,
        fee: 1.50,
        actualAmount: 298.50,
        status: 'completed',
        statusText: '已到账',
        createTime: '2026-04-01 14:00:00',
        arriveTime: '2026-04-02 10:00:00',
        accountName: '微信钱包',
        account: 'merchant_wallet_001'
      }
    ];
  },

  onWithdrawAmountInput(e) {
    const amount = parseFloat(e.detail.value) || 0;
    const fee = amount * 0.005;
    const actualAmount = amount - fee;

    this.setData({
      withdrawAmount: e.detail.value,
      fee: fee.toFixed(2),
      actualAmount: actualAmount.toFixed(2)
    });
  },

  selectAllAmount() {
    const availableBalance = parseFloat(this.data.availableBalance);
    const fee = availableBalance * 0.005;
    const actualAmount = availableBalance - fee;

    this.setData({
      withdrawAmount: availableBalance.toFixed(2),
      fee: fee.toFixed(2),
      actualAmount: actualAmount.toFixed(2)
    });
  },

  showAccountSelector() {
    this.setData({ showAccountPicker: true });
  },

  closeAccountPicker() {
    this.setData({ showAccountPicker: false });
  },

  selectAccount(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({
      selectedAccountIndex: index,
      showAccountPicker: false
    });
  },

  confirmWithdraw() {
    const { withdrawAmount, availableBalance, selectedAccountIndex, accounts } = this.data;
    const amount = parseFloat(withdrawAmount) || 0;

    if (amount <= 0) {
      wx.showToast({ title: '请输入有效金额', icon: 'none' });
      return;
    }

    if (amount > parseFloat(availableBalance)) {
      wx.showToast({ title: '余额不足', icon: 'none' });
      return;
    }

    const account = accounts[selectedAccountIndex];

    wx.showModal({
      title: '确认提现',
      content: `提现金额：¥${amount}\n手续费：¥${this.data.fee}\n到账金额：¥${this.data.actualAmount}\n\n收款账户：${account.name} (${account.cardNo || account.account})`,
      success: (res) => {
        if (res.confirm) {
          this.submitWithdraw();
        }
      }
    });
  },

  submitWithdraw() {
    const { withdrawAmount, selectedAccountIndex, accounts, withdrawRecords } = this.data;
    const amount = parseFloat(withdrawAmount) || 0;
    const fee = amount * 0.005;
    const account = accounts[selectedAccountIndex];

    const record = {
      id: Date.now(),
      amount: amount,
      fee: fee,
      actualAmount: amount - fee,
      status: 'processing',
      statusText: '处理中',
      createTime: this.formatTime(),
      arriveTime: '',
      accountName: account.name,
      cardNo: account.cardNo || account.account
    };

    withdrawRecords.unshift(record);

    try {
      const financeData = wx.getStorageSync('merchantFinance') || {};
      financeData.withdrawRecords = withdrawRecords;
      wx.setStorageSync('merchantFinance', financeData);

      const message = {
        id: Date.now(),
        type: 'withdraw',
        title: '提现申请已提交',
        content: `提现金额：¥${amount}，预计1-3个工作日到账`,
        time: this.formatTime(),
        isRead: false
      };
      const messages = wx.getStorageSync('merchantMessages') || [];
      messages.unshift(message);
      wx.setStorageSync('merchantMessages', messages);

      this.setData({
        withdrawRecords: withdrawRecords,
        withdrawAmount: '',
        fee: '0.00',
        actualAmount: '0.00'
      });

      wx.showToast({ title: '提现申请已提交', icon: 'success' });
    } catch (e) {
      wx.showToast({ title: '提交失败', icon: 'none' });
    }
  },

  showWithdrawRecords() {
    this.setData({ showRecordModal: true });
  },

  closeRecordModal() {
    this.setData({ showRecordModal: false });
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
      title: '提现申请',
      path: '/pages/merchant/finance/withdraw'
    };
  }
});