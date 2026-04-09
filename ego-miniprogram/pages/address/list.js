Page({
  data: {
    currentTab: 'delivery',
    addressList: [],
    deliveryAddresses: [
      {
        id: 1,
        name: '张小明',
        phone: '138****8888',
        province: '广东省',
        city: '深圳市',
        district: '南山区',
        address: '科技园路100号A栋1001室',
        tag: '家',
        isDefault: true,
        type: 'delivery'
      },
      {
        id: 2,
        name: '张小明',
        phone: '138****8888',
        province: '广东省',
        city: '深圳市',
        district: '福田区',
        address: '华强北路1000号商业广场B栋2002室',
        tag: '公司',
        isDefault: false,
        type: 'delivery'
      }
    ],
    pickupPoints: [
      {
        id: 3,
        name: '科技园自提点',
        phone: '0755-12345678',
        province: '广东省',
        city: '深圳市',
        district: '南山区',
        address: '科技园南路100号创业大厦1楼',
        tag: '自提点',
        isDefault: false,
        type: 'pickup',
        openTime: '09:00-21:00',
        distance: '500m'
      },
      {
        id: 4,
        name: '社区便利自提点',
        phone: '0755-87654321',
        province: '广东省',
        city: '深圳市',
        district: '南山区',
        address: '科技园社区服务中心',
        tag: '自提点',
        isDefault: false,
        type: 'pickup',
        openTime: '08:00-22:00',
        distance: '1.2km'
      }
    ]
  },

  onLoad(options) {
    this.setData({
      addressList: this.data.deliveryAddresses
    });
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({
      currentTab: tab,
      addressList: tab === 'delivery' ? this.data.deliveryAddresses : this.data.pickupPoints
    });
  },

  importWechatAddress() {
    wx.chooseAddress({
      success: (res) => {
        const newAddress = {
          id: Date.now(),
          name: res.userName,
          phone: res.telNumber,
          province: res.provinceName,
          city: res.cityName,
          district: res.countyName,
          address: res.detailInfo,
          tag: '',
          isDefault: false,
          type: 'delivery'
        };

        const list = this.data.deliveryAddresses;
        list.push(newAddress);
        this.setData({
          deliveryAddresses: list,
          addressList: list
        });

        wx.showToast({
          title: '导入成功',
          icon: 'success'
        });
      },
      fail: (err) => {
        if (err.errMsg.includes('cancel')) {
          return;
        }
        wx.showToast({
          title: '导入失败',
          icon: 'none'
        });
      }
    });
  },

  addAddress() {
    wx.navigateTo({
      url: '/pages/address/edit?type=' + this.data.currentTab
    });
  },

  editAddress(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: '/pages/address/edit?id=' + id + '&type=' + this.data.currentTab
    });
  },

  deleteAddress(e) {
    const { id } = e.currentTarget.dataset;
    wx.showModal({
      title: '删除地址',
      content: '确定要删除这个地址吗？',
      success: (res) => {
        if (res.confirm) {
          let list = this.data.currentTab === 'delivery' ? this.data.deliveryAddresses : this.data.pickupPoints;
          list = list.filter(item => item.id !== id);
          
          if (this.data.currentTab === 'delivery') {
            this.setData({ deliveryAddresses: list });
          } else {
            this.setData({ pickupPoints: list });
          }
          this.setData({ addressList: list });

          wx.showToast({
            title: '已删除',
            icon: 'success'
          });
        }
      }
    });
  },

  selectAddress(e) {
    const { id } = e.currentTarget.dataset;
    const address = this.data.addressList.find(item => item.id === id);
    
    try {
      wx.setStorageSync('selectedAddress', address);
    } catch (e) {}

    wx.navigateBack();
  }
});