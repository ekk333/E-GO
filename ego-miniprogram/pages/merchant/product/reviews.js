Page({
  data: {
    productId: null,
    productName: '',

    reviews: [],
    filteredReviews: [],

    filterTabs: [
      { id: 'all', name: '全部' },
      { id: 'hasimage', name: '有图' },
      { id: 'lowscore', name: '差评' },
      { id: 'hidden', name: '已隐藏' }
    ],
    activeFilter: 'all',

    replyText: '',
    showReplyModal: false,
    currentReview: null,

    showActions: false,
    currentReviewId: null,

    statData: {
      total: 0,
      goodRate: '0%',
      withImages: 0,
      newCount: 0
    },

    reviewList: []
  },

  onLoad(options) {
    if (options.productId) {
      this.setData({ productId: parseInt(options.productId) });
      this.loadProductInfo();
      this.loadReviews();
    } else {
      this.loadAllReviews();
    }
    this.calculateStats();
  },

  onShow() {
    if (this.data.productId) {
      this.loadReviews();
    } else {
      this.loadAllReviews();
    }
    this.calculateStats();
  },

  onPullDownRefresh() {
    if (this.data.productId) {
      this.loadReviews();
    } else {
      this.loadAllReviews();
    }
    this.calculateStats();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 500);
  },

  loadProductInfo() {
    try {
      const products = wx.getStorageSync('merchantProducts') || [];
      const product = products.find(p => p.id === this.data.productId);
      if (product) {
        this.setData({ productName: product.name });
        wx.setNavigationBarTitle({ title: product.name + '-评价' });
      }
    } catch (e) {}
  },

  loadAllReviews() {
    try {
      const allReviews = wx.getStorageSync('merchantReviews') || this.getMockReviews();
      this.setData({ reviews: allReviews });
      this.applyFilters();
    } catch (e) {}
  },

  getMockReviews() {
    return [
      {
        id: 1,
        productId: 1,
        productName: '2024新款轻奢风家居服套装女式睡衣',
        orderId: 10001,
        userName: '爱吃的猫',
        userAvatar: '',
        rating: 5,
        content: '质量非常好，面料柔软舒适，颜色也很正，尺码标准，很满意！',
        images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fabric%20texture%20close%20up&image_size=square'],
        isHidden: false,
        reply: '',
        createTime: '2026-04-03 14:30:00'
      },
      {
        id: 2,
        productId: 1,
        productName: '2024新款轻奢风家居服套装女式睡衣',
        orderId: 10002,
        userName: '阳光小美',
        userAvatar: '',
        rating: 4,
        content: '整体不错，就是快递稍微慢了点，衣服质量很好。',
        images: [],
        isHidden: false,
        reply: '',
        createTime: '2026-04-02 10:20:00'
      },
      {
        id: 3,
        productId: 2,
        productName: '简约现代抽绳束脚裤',
        orderId: 10003,
        userName: '购物达人',
        userAvatar: '',
        rating: 5,
        content: '裤子版型很好，穿起来很显瘦，面料透气，推荐购买！',
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fashion%20pants%20model&image_size=square',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=casual%20pants%20outfit&image_size=square'
        ],
        isHidden: false,
        reply: '感谢您的支持，欢迎再次光临！',
        createTime: '2026-04-01 16:45:00'
      },
      {
        id: 4,
        productId: 3,
        productName: '新疆阿克苏冰糖心苹果',
        orderId: 10004,
        userName: '水果控',
        userAvatar: '',
        rating: 2,
        content: '苹果收到时有几个坏的，口感一般，不是很甜。',
        images: [],
        isHidden: false,
        reply: '',
        createTime: '2026-03-31 09:15:00'
      },
      {
        id: 5,
        productId: 5,
        productName: '五常大米稻花香2号',
        orderId: 10005,
        userName: '美食家',
        userAvatar: '',
        rating: 5,
        content: '正宗五常大米，香甜软糯，口感非常好，已经回购好几次了！',
        images: [],
        isHidden: true,
        reply: '感谢您的认可与支持！',
        createTime: '2026-03-30 11:30:00'
      }
    ];
  },

  loadReviews() {
    try {
      let reviews = wx.getStorageSync('merchantReviews') || this.getMockReviews();
      if (this.data.productId) {
        reviews = reviews.filter(r => r.productId === this.data.productId);
      }
      this.setData({ reviews });
      this.applyFilters();
    } catch (e) {}
  },

  applyFilters() {
    let filtered = [...this.data.reviews];

    if (this.data.activeFilter === 'hasimage') {
      filtered = filtered.filter(r => r.images && r.images.length > 0);
    } else if (this.data.activeFilter === 'lowscore') {
      filtered = filtered.filter(r => r.rating <= 2);
    } else if (this.data.activeFilter === 'hidden') {
      filtered = filtered.filter(r => r.isHidden);
    }

    const reviewList = filtered.map(r => {
      const stars = [];
      for (let i = 1; i <= 5; i++) {
        stars.push({ active: i <= r.rating });
      }
      return { ...r, stars, userName0: r.userName ? r.userName.charAt(0) : '?' };
    });

    this.setData({ filteredReviews: filtered, reviewList });
  },

  switchFilter(e) {
    const filterId = e.currentTarget.dataset.id;
    this.setData({ activeFilter: filterId });
    this.applyFilters();
  },

  calculateStats() {
    const reviews = this.data.reviews;
    const total = reviews.length;
    let goodCount = 0;
    let withImages = 0;
    let newCount = 0;

    reviews.forEach(r => {
      if (r.rating >= 4) goodCount++;
      if (r.images && r.images.length > 0) withImages++;
      const createTime = new Date(r.createTime);
      const now = new Date();
      const diffHours = (now - createTime) / (1000 * 60 * 60);
      if (diffHours < 24) newCount++;
    });

    const goodRate = total > 0 ? Math.round((goodCount / total) * 100) : 0;

    this.setData({
      statData: {
        total,
        goodRate: goodRate + '%',
        withImages,
        newCount
      }
    });
  },

  previewImage(e) {
    const urls = e.currentTarget.dataset.urls;
    const current = e.currentTarget.dataset.src;
    wx.previewImage({
      urls: urls,
      current: current
    });
  },

  showReplyModal(e) {
    const reviewId = e.currentTarget.dataset.id;
    const review = this.data.reviews.find(r => r.id === reviewId);
    this.setData({
      showReplyModal: true,
      currentReview: review,
      replyText: review.reply || ''
    });
  },

  onReplyInput(e) {
    this.setData({ replyText: e.detail.value });
  },

  submitReply() {
    if (!this.data.replyText.trim()) {
      wx.showToast({ title: '请输入回复内容', icon: 'none' });
      return;
    }

    const reviews = [...this.data.reviews];
    const index = reviews.findIndex(r => r.id === this.data.currentReview.id);
    if (index > -1) {
      reviews[index].reply = this.data.replyText.trim();
      reviews[index].replyTime = this.formatTime();
      wx.setStorageSync('merchantReviews', reviews);
      this.setData({ reviews });
      this.applyFilters();
      wx.showToast({ title: '回复成功', icon: 'success' });
    }
    this.closeReplyModal();
  },

  closeReplyModal() {
    this.setData({
      showReplyModal: false,
      currentReview: null,
      replyText: ''
    });
  },

  toggleHideReview(e) {
    const reviewId = e.currentTarget.dataset.id;
    const reviews = [...this.data.reviews];
    const index = reviews.findIndex(r => r.id === reviewId);
    if (index > -1) {
      reviews[index].isHidden = !reviews[index].isHidden;
      wx.setStorageSync('merchantReviews', reviews);
      this.setData({ reviews });
      this.applyFilters();
      wx.showToast({
        title: reviews[index].isHidden ? '已隐藏' : '已显示',
        icon: 'success'
      });
    }
  },

  showMoreActions(e) {
    const reviewId = e.currentTarget.dataset.id;
    const review = this.data.reviews.find(r => r.id === reviewId);
    wx.showActionSheet({
      itemList: [
        review.isHidden ? '显示评价' : '隐藏评价',
        '回复评价',
        '查看订单'
      ],
      success: (res) => {
        if (res.tapIndex === 0) {
          this.toggleHideReview(e);
        } else if (res.tapIndex === 1) {
          this.showReplyModal(e);
        } else if (res.tapIndex === 2) {
          wx.navigateTo({
            url: '/pages/order/detail?id=' + review.orderId
          });
        }
      }
    });
  },

  goToProduct(e) {
    const productId = e.currentTarget.dataset.productid;
    wx.navigateTo({
      url: '/pages/product/detail?id=' + productId
    });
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
      title: '商品评价管理',
      path: '/pages/merchant/product/reviews'
    };
  }
});