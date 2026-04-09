Page({
  data: {
    isLeader: false,
    currentTab: 'record',
    selectedTimeRange: '近7天',
    timeRanges: ['近7天', '近30天', '全部'],
    stats: {
      shareCount: 128,
      clickCount: 456,
      orderCount: 45,
      commission: '328.50',
      points: 1560
    },
    shareRecords: [
      {
        id: 1,
        productName: '2024新款轻奢风家居服套装',
        productImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=loungewear%20home%20clothes%20main&image_size=square',
        shareTime: '2026-04-05 14:30',
        type: 'link',
        typeText: '链接',
        clickCount: 23,
        orderCount: 3,
        commission: '28.50',
        points: 120
      },
      {
        id: 2,
        productName: '简约现代抽绳束脚裤',
        productImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20pants&image_size=square',
        shareTime: '2026-04-04 10:20',
        type: 'poster',
        typeText: '海报',
        clickCount: 45,
        orderCount: 8,
        commission: '56.00',
        points: 240
      },
      {
        id: 3,
        productName: '轻便折叠双肩背包',
        productImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=backpack%20foldable&image_size=square',
        shareTime: '2026-04-03 16:45',
        type: 'code',
        typeText: '口令',
        clickCount: 12,
        orderCount: 1,
        commission: '12.00',
        points: 60
      }
    ],
    productMaterials: [
      {
        id: 1,
        name: '家居服套装',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=loungewear%20home%20clothes%20main&image_size=square'
      },
      {
        id: 2,
        name: '抽绳束脚裤',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20pants&image_size=square'
      },
      {
        id: 3,
        name: '双肩背包',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=backpack%20foldable&image_size=square'
      }
    ],
    posterMaterials: [
      {
        id: 1,
        name: '简约海报',
        image: 'https://via.placeholder.com/200x280?text=简约海报'
      },
      {
        id: 2,
        name: '促销海报',
        image: 'https://via.placeholder.com/200x280?text=促销海报'
      }
    ],
    pendingOrderCount: 3
  },

  onLoad() {
    this.checkUserRole();
    this.loadShareRecords();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 5
      });
    }
  },

  checkUserRole() {
    try {
      const userInfo = wx.getStorageSync('userInfo');
      if (userInfo && userInfo.isLeader) {
        this.setData({ isLeader: true });
      }
    } catch (e) {}
  },

  loadShareRecords() {
    try {
      const records = wx.getStorageSync('shareRecords');
      if (records) {
        this.setData({ shareRecords: records });
      }
    } catch (e) {}
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ currentTab: tab });
  },

  onTimeRangeChange(e) {
    const index = parseInt(e.detail.value);
    const timeRanges = this.data.timeRanges;
    this.setData({ selectedTimeRange: timeRanges[index] });
    this.loadStats();
  },

  loadStats() {
    console.log('加载统计数据:', this.data.selectedTimeRange);
  },

  goShare() {
    wx.navigateBack();
  },

  previewMaterial(e) {
    const { id } = e.currentTarget.dataset;
    wx.showToast({
      title: '预览素材',
      icon: 'none'
    });
  },

  exportReport() {
    wx.showModal({
      title: '导出报表',
      content: '确定要导出分享报表吗？',
      success: (res) => {
        if (res.confirm) {
          wx.showToast({
            title: '报表导出中...',
            icon: 'loading'
          });
          setTimeout(() => {
            wx.showToast({
              title: '报表已发送至邮箱',
              icon: 'success'
            });
          }, 2000);
        }
      }
    });
  }
});