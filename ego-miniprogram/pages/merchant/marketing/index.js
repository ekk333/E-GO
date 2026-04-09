Page({
  data: {
    marketingStats: {
      groupBuyCount: 0,
      seckillCount: 0,
      couponCount: 0,
      promotionCount: 0
    }
  },

  onLoad() {
    this.loadStats();
  },

  onShow() {
    this.loadStats();
  },

  loadStats() {
    try {
      const groupBuy = wx.getStorageSync('groupBuyActivities') || [];
      const seckill = wx.getStorageSync('seckillActivities') || [];
      const coupon = wx.getStorageSync('merchantCoupons') || [];
      const promotion = wx.getStorageSync('fullReduceList') || [];

      this.setData({
        marketingStats: {
          groupBuyCount: groupBuy.length,
          seckillCount: seckill.length,
          couponCount: coupon.length,
          promotionCount: promotion.length
        }
      });
    } catch (e) {}
  },

  goToGroupBuy() {
    wx.navigateTo({ url: '/pages/merchant/marketing/group' });
  },

  goToSeckill() {
    wx.navigateTo({ url: '/pages/merchant/marketing/seckill' });
  },

  goToCoupon() {
    wx.navigateTo({ url: '/pages/merchant/marketing/coupon' });
  },

  goToPromotion() {
    wx.navigateTo({ url: '/pages/merchant/marketing/promotion' });
  },

  onShareAppMessage() {
    return {
      title: '营销中心',
      path: '/pages/merchant/marketing/index'
    };
  }
});