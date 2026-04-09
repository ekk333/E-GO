Page({
  data: {
    subAccountList: [],
    showCreateModal: false,
    showEditModal: false,
    currentAccount: null,

    createForm: {
      username: '',
      password: '',
      name: '',
      phone: '',
      role: 'operator'
    },

    permissionOptions: [
      { id: 'order_view', name: '订单查看', desc: '查看所有订单' },
      { id: 'order_process', name: '订单处理', desc: '处理订单状态' },
      { id: 'order_verify', name: '核销权限', desc: '扫码核销订单' },
      { id: 'product_view', name: '商品查看', desc: '查看商品列表' },
      { id: 'product_edit', name: '商品编辑', desc: '添加/编辑/删除商品' },
      { id: 'category_edit', name: '分类管理', desc: '管理商品分类' },
      { id: 'review_edit', name: '评价管理', desc: '回复用户评价' },
      { id: 'after_sale', name: '售后处理', desc: '处理售后申请' }
    ],

    selectedPermissions: []
  },

  onLoad() {
    this.loadSubAccounts();
  },

  onShow() {
    this.loadSubAccounts();
  },

  onPullDownRefresh() {
    this.loadSubAccounts();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  loadSubAccounts() {
    try {
      let list = wx.getStorageSync('subAccountList') || this.getMockData();
      list = list.map(item => {
        const permissionNames = item.permissions.map(p => {
          const perm = this.data.permissionOptions.find(opt => opt.id === p);
          return perm ? perm.name : p;
        }).join('、');
        return { ...item, permissionNames };
      });
      this.setData({ subAccountList: list });
    } catch (e) {}
  },

  getMockData() {
    return [
      {
        id: 1,
        username: 'operator01',
        password: '******',
        name: '张操作员',
        phone: '138****1234',
        role: 'operator',
        permissions: ['order_view', 'order_process', 'product_view'],
        status: 'active',
        createTime: '2026-03-15 10:30:00',
        lastLoginTime: '2026-04-05 09:15:00'
      },
      {
        id: 2,
        username: 'operator02',
        password: '******',
        name: '李操作员',
        phone: '139****5678',
        role: 'operator',
        permissions: ['order_view', 'order_verify', 'product_view', 'product_edit'],
        status: 'active',
        createTime: '2026-03-20 14:20:00',
        lastLoginTime: '2026-04-04 16:45:00'
      },
      {
        id: 3,
        username: 'operator03',
        password: '******',
        name: '王操作员',
        phone: '137****9012',
        role: 'operator',
        permissions: ['order_view', 'product_view', 'category_edit', 'review_edit'],
        status: 'inactive',
        createTime: '2026-02-10 09:00:00',
        lastLoginTime: '2026-03-28 11:30:00'
      }
    ];
  },

  showCreateModal() {
    this.setData({
      showCreateModal: true,
      createForm: {
        username: '',
        password: '',
        name: '',
        phone: '',
        role: 'operator'
      },
      selectedPermissions: []
    });
  },

  closeCreateModal() {
    this.setData({ showCreateModal: false });
  },

  showEditModal(e) {
    const id = e.currentTarget.dataset.id;
    const account = this.data.subAccountList.find(a => a.id === id);
    if (account) {
      this.setData({
        showEditModal: true,
        currentAccount: account,
        selectedPermissions: [...account.permissions]
      });
    }
  },

  closeEditModal() {
    this.setData({ showEditModal: false });
  },

  onFormInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`createForm.${field}`]: e.detail.value });
  },

  onPermissionChange(e) {
    const value = e.detail.value;
    this.setData({ selectedPermissions: value });
  },

  createAccount() {
    const { createForm, selectedPermissions } = this.data;

    if (!createForm.username) {
      wx.showToast({ title: '请输入账号', icon: 'none' });
      return;
    }

    if (!createForm.password || createForm.password.length < 6) {
      wx.showToast({ title: '密码至少6位', icon: 'none' });
      return;
    }

    if (!createForm.name) {
      wx.showToast({ title: '请输入姓名', icon: 'none' });
      return;
    }

    if (selectedPermissions.length === 0) {
      wx.showToast({ title: '请选择权限', icon: 'none' });
      return;
    }

    try {
      const list = [...this.data.subAccountList];
      const newAccount = {
        id: Date.now(),
        username: createForm.username,
        password: createForm.password,
        name: createForm.name,
        phone: createForm.phone || '',
        role: 'operator',
        permissions: selectedPermissions,
        status: 'active',
        createTime: this.formatTime(new Date()),
        lastLoginTime: '-'
      };
      list.push(newAccount);
      wx.setStorageSync('subAccountList', list);
      this.setData({ subAccountList: list, showCreateModal: false });
      wx.showToast({ title: '创建成功', icon: 'success' });
    } catch (e) {
      wx.showToast({ title: '创建失败', icon: 'none' });
    }
  },

  updateAccount() {
    const { currentAccount, selectedPermissions } = this.data;

    if (!currentAccount) return;

    if (selectedPermissions.length === 0) {
      wx.showToast({ title: '请选择权限', icon: 'none' });
      return;
    }

    try {
      const list = [...this.data.subAccountList];
      const index = list.findIndex(a => a.id === currentAccount.id);
      if (index > -1) {
        list[index].permissions = selectedPermissions;
        list[index].permissionNames = selectedPermissions.map(p => {
          const perm = this.data.permissionOptions.find(opt => opt.id === p);
          return perm ? perm.name : p;
        }).join('、');
        wx.setStorageSync('subAccountList', list);
        this.setData({ subAccountList: list, showEditModal: false });
        wx.showToast({ title: '更新成功', icon: 'success' });
      }
    } catch (e) {
      wx.showToast({ title: '更新失败', icon: 'none' });
    }
  },

  deleteAccount(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除该子账号吗？',
      success: (res) => {
        if (res.confirm) {
          try {
            const list = this.data.subAccountList.filter(a => a.id !== id);
            wx.setStorageSync('subAccountList', list);
            this.setData({ subAccountList: list, showEditModal: false });
            wx.showToast({ title: '已删除', icon: 'success' });
          } catch (e) {
            wx.showToast({ title: '删除失败', icon: 'none' });
          }
        }
      }
    });
  },

  toggleAccountStatus(e) {
    const id = e.currentTarget.dataset.id;
    try {
      const list = [...this.data.subAccountList];
      const index = list.findIndex(a => a.id === id);
      if (index > -1) {
        list[index].status = list[index].status === 'active' ? 'inactive' : 'active';
        wx.setStorageSync('subAccountList', list);
        this.setData({ subAccountList: list });
        wx.showToast({ title: list[index].status === 'active' ? '已启用' : '已禁用', icon: 'success' });
      }
    } catch (e) {}
  },

  formatTime(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const h = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    const s = String(date.getSeconds()).padStart(2, '0');
    return `${y}-${m}-${d} ${h}:${min}:${s}`;
  },

  goToLog() {
    wx.navigateTo({ url: '/pages/merchant/store/log' });
  },

  onShareAppMessage() {
    return {
      title: '子账号管理',
      path: '/pages/merchant/store/subaccount'
    };
  }
});