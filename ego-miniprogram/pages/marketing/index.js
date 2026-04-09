Page({
  data: {
    recommendedActivities: [
      {
        id: 1,
        title: '新年特惠活动',
        desc: '全场商品满100减20，满200减50',
        startTime: '2026-01-01',
        endTime: '2026-01-31',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=new%20year%20sale%20banner&image_size=landscape_4_3'
      },
      {
        id: 2,
        title: '春季新品上市',
        desc: '新品首单享8折优惠',
        startTime: '2026-03-01',
        endTime: '2026-03-31',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=spring%20new%20arrivals&image_size=landscape_4_3'
      }
    ],
    coupons: [
      {
        id: 1,
        name: '新人专享券',
        amount: 20,
        minAmount: 100,
        endTime: '2026-12-31',
        status: 'unused'
      },
      {
        id: 2,
        name: '满减券',
        amount: 50,
        minAmount: 200,
        endTime: '2026-12-31',
        status: 'unused'
      },
      {
        id: 3,
        name: '限时折扣券',
        amount: 10,
        minAmount: 50,
        endTime: '2026-03-31',
        status: 'expired'
      }
    ]
  },
  
  onLoad() {
    // 加载营销活动数据
    this.loadMarketingData();
  },
  
  loadMarketingData() {
    // 模拟从服务器获取营销活动数据
    // 实际项目中应该调用API获取数据
    console.log('加载营销活动数据');
  },
  
  // 跳转到优惠券页面
  goToCoupon() {
    wx.navigateTo({
      url: '/pages/marketing/coupon'
    });
  },
  
  // 跳转到限时秒杀页面
  goToFlashSale() {
    wx.navigateTo({
      url: '/pages/marketing/flash-sale'
    });
  },
  
  // 跳转到团购优惠页面
  goToGroupBuying() {
    wx.navigateTo({
      url: '/pages/marketing/group-buying'
    });
  },
  
  // 点击活动项
  onActivityClick(e) {
    const activityId = e.currentTarget.dataset.id;
    // 跳转到活动详情页面
    wx.navigateTo({
      url: `/pages/marketing/activity-detail?id=${activityId}`
    });
  },
  
  // 点击优惠券
  onCouponClick(e) {
    const couponId = e.currentTarget.dataset.id;
    const coupon = this.data.coupons.find(item => item.id == couponId);
    
    if (coupon.status === 'unused') {
      // 领取优惠券
      wx.showToast({
        title: '优惠券已领取',
        icon: 'success'
      });
    } else if (coupon.status === 'used') {
      wx.showToast({
        title: '优惠券已使用',
        icon: 'none'
      });
    } else if (coupon.status === 'expired') {
      wx.showToast({
        title: '优惠券已过期',
        icon: 'none'
      });
    }
  }
})