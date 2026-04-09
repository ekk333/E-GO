const SESSIONS = {
  morning: { start: '06:59:59', end: '07:00:00', label: '早间场开始' },
  noon: { start: '14:59:59', end: '15:00:00', label: '午间场开始' },
  evening: { start: '20:59:59', end: '21:00:00', label: '晚间场开始' }
};

const SESSION_TIMES = {
  morning: { startH: 6, startM: 59, startS: 59, endH: 7, endM: 0, endS: 0 },
  noon: { startH: 14, startM: 59, startS: 59, endH: 15, endM: 0, endS: 0 },
  evening: { startH: 20, startM: 59, startS: 59, endH: 21, endM: 0, endS: 0 }
};

const ALL_PRODUCTS = [
  {
    id: 1, name: '新鲜草莓1斤装', seckillPrice: 9.90, originalPrice: 29.90,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20strawberries%20in%20box&image_size=square',
    stock: 50, totalStock: 100, buyLimit: 2, discountPercent: 33
  },
  {
    id: 2, name: '金龙鱼调和油5L', seckillPrice: 39.90, originalPrice: 79.90,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cooking%20oil%20bottle&image_size=square',
    stock: 30, totalStock: 80, buyLimit: 1, discountPercent: 50
  },
  {
    id: 3, name: '进口牛排套餐', seckillPrice: 89.90, originalPrice: 199.90,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=steak%20set%20meal&image_size=square',
    stock: 20, totalStock: 50, buyLimit: 2, discountPercent: 45
  },
  {
    id: 4, name: '新鲜蔬菜组合', seckillPrice: 15.90, originalPrice: 39.90,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20vegetables%20assortment&image_size=square',
    stock: 80, totalStock: 120, buyLimit: 3, discountPercent: 40
  },
  {
    id: 5, name: '进口水果礼盒', seckillPrice: 59.90, originalPrice: 129.90,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=imported%20fruit%20gift%20box&image_size=square',
    stock: 25, totalStock: 60, buyLimit: 2, discountPercent: 46
  },
  {
    id: 6, name: '东北大米10斤', seckillPrice: 29.90, originalPrice: 59.90,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=rice%20bag%2010kg&image_size=square',
    stock: 100, totalStock: 200, buyLimit: 2, discountPercent: 50
  },
  {
    id: 7, name: '土鸡蛋30枚', seckillPrice: 19.90, originalPrice: 45.00,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20eggs%2030pcs&image_size=square',
    stock: 60, totalStock: 150, buyLimit: 2, discountPercent: 44
  },
  {
    id: 8, name: '精品五花肉2斤', seckillPrice: 35.80, originalPrice: 69.80,
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=pork%20belly%202kg&image_size=square',
    stock: 40, totalStock: 80, buyLimit: 1, discountPercent: 51
  }
];

Page({
  data: {
    currentSession: 'morning',
    morningStatus: '预告',
    noonStatus: '预告',
    eveningStatus: '预告',
    currentSessionCountdown: null,
    currentPage: 1,
    totalPages: 1,
    pageSize: 4,
    products: [],
    isLoading: false,
    isRefreshing: false,
    hasMore: true,
    showBuyModal: false,
    selectedProduct: null,
    buyQuantity: 1,
    maxBuyQty: 1,
    buyError: '',
    isBuying: false,
    showResultModal: false,
    resultType: 'success',
    resultTitle: '',
    resultMsg: '',
    totalPrice: '0.00',
    emptyTitle: '即将开始',
    emptyDesc: '请留意秒杀时间，提前准备好抢购'
  },

  onLoad() {
    this.initSession();
    this.loadProducts();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 4 });
    }
  },

  onUnload() {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
    }
  },

  initSession() {
    const now = new Date();
    const currentH = now.getHours();
    const currentM = now.getMinutes();
    const currentS = now.getSeconds();

    let activeSession = 'morning';
    const sessions = [
      { key: 'morning', ...SESSION_TIMES.morning },
      { key: 'noon', ...SESSION_TIMES.noon },
      { key: 'evening', ...SESSION_TIMES.evening }
    ];

    for (const s of sessions) {
      const startSec = s.startH * 3600 + s.startM * 60 + s.startS;
      const endSec = s.endH * 3600 + s.endM * 60 + s.endS;
      const currentSec = currentH * 3600 + currentM * 60 + currentS;

      if (currentSec >= startSec && currentSec < endSec) {
        activeSession = s.key;
        break;
      } else if (currentSec < startSec) {
        activeSession = s.key;
        break;
      } else {
        activeSession = s.key;
      }
    }

    this.setData({ currentSession: activeSession });
    this.updateSessionStatus();
    this.startGlobalCountdown();
  },

  getSessionStatus(session, currentH, currentM, currentS) {
    const t = SESSION_TIMES[session];
    const startSec = t.startH * 3600 + t.startM * 60 + t.startS;
    const endSec = t.endH * 3600 + t.endM * 60 + t.endS;
    const currentSec = currentH * 3600 + currentM * 60 + currentS;

    if (currentSec >= startSec && currentSec < endSec) {
      return 'available';
    } else if (currentSec < startSec) {
      return 'waiting';
    } else {
      return 'ended';
    }
  },

  updateSessionStatus() {
    const now = new Date();
    const currentH = now.getHours();
    const currentM = now.getMinutes();
    const currentS = now.getSeconds();

    const morningStatus = this.getSessionStatus('morning', currentH, currentM, currentS);
    const noonStatus = this.getSessionStatus('noon', currentH, currentM, currentS);
    const eveningStatus = this.getSessionStatus('evening', currentH, currentM, currentS);

    const statusMap = {
      available: '抢购中',
      waiting: '预告',
      ended: '已结束'
    };

    this.setData({
      morningStatus: statusMap[morningStatus],
      noonStatus: statusMap[noonStatus],
      eveningStatus: statusMap[eveningStatus]
    });
  },

  startGlobalCountdown() {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
    }

    this.countdownTimer = setInterval(() => {
      const now = new Date();
      const currentH = now.getHours();
      const currentM = now.getMinutes();
      const currentS = now.getSeconds();
      const currentSec = currentH * 3600 + currentM * 60 + currentS;

      const t = SESSION_TIMES[this.data.currentSession];
      const startSec = t.startH * 3600 + t.startM * 60 + t.startS;
      const endSec = t.endH * 3600 + t.endM * 60 + t.endS;

      let countdown = null;
      let label = '';

      if (currentSec >= startSec && currentSec < endSec) {
        const remainSec = endSec - currentSec;
        countdown = this.formatCountdown(remainSec);
        label = '距离本场结束';
      } else if (currentSec < startSec) {
        const remainSec = startSec - currentSec;
        countdown = this.formatCountdown(remainSec);
        label = '距离本场开始';
      } else {
        const nextSession = this.getNextSession();
        if (nextSession) {
          const nextT = SESSION_TIMES[nextSession];
          let nextStartSec;
          if (nextT.startH * 3600 + nextT.startM * 60 + nextT.startS > currentSec) {
            nextStartSec = nextT.startH * 3600 + nextT.startM * 60 + nextT.startS;
          } else {
            const tomorrow = new Date(now);
            tomorrow.setDate(tomorrow.getDate() + 1);
            nextStartSec = 24 * 3600 + nextT.startH * 3600 + nextT.startM * 60 + nextT.startS;
          }
          const remainSec = nextStartSec - currentSec;
          countdown = this.formatCountdown(remainSec);
          label = '距离下一场开始';
        }
      }

      this.setData({
        currentSessionCountdown: countdown ? { ...countdown, label } : null
      });

      this.updateSessionStatus();
      this.updateProductsStatus();
    }, 1000);
  },

  getNextSession() {
    const order = ['morning', 'noon', 'evening'];
    const currentIdx = order.indexOf(this.data.currentSession);
    for (let i = currentIdx + 1; i < order.length; i++) {
      if (this.getSessionStatus(order[i], new Date().getHours(), new Date().getMinutes(), new Date().getSeconds()) !== 'ended') {
        return order[i];
      }
    }
    return 'morning';
  },

  formatCountdown(totalSec) {
    const hours = Math.floor(totalSec / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;
    return {
      hours: hours.toString().padStart(2, '0'),
      minutes: minutes.toString().padStart(2, '0'),
      seconds: seconds.toString().padStart(2, '0')
    };
  },

  switchSession(e) {
    const session = e.currentTarget.dataset.session;
    this.setData({ currentSession: session, currentPage: 1 });
    this.updateSessionStatus();
    this.loadProducts();
  },

  updateProductsStatus() {
    const now = new Date();
    const currentH = now.getHours();
    const currentM = now.getMinutes();
    const currentS = now.getSeconds();
    const status = this.getSessionStatus(this.data.currentSession, currentH, currentM, currentS);

    const products = this.data.products.map(p => {
      let s = p.status;
      let statusClass = p.statusClass;
      let btnText = p.btnText;

      if (status === 'available') {
        s = 'available';
        statusClass = 'available';
        btnText = p.stock > 0 ? '立即抢购' : '已售罄';
      } else if (status === 'waiting') {
        s = 'waiting';
        statusClass = 'waiting';
        btnText = '即将开始';
      } else {
        s = 'ended';
        statusClass = 'ended';
        btnText = '已结束';
      }

      return { ...p, status: s, statusClass, btnText };
    });

    this.setData({ products });
  },

  loadProducts() {
    this.setData({ isLoading: true });

    const sortedProducts = [...ALL_PRODUCTS].sort((a, b) => a.seckillPrice - b.seckillPrice);
    const pageSize = this.data.pageSize;
    const start = (this.data.currentPage - 1) * pageSize;
    const end = start + pageSize;
    const pageProducts = sortedProducts.slice(start, end);

    const now = new Date();
    const currentH = now.getHours();
    const currentM = now.getMinutes();
    const currentS = now.getSeconds();
    const status = this.getSessionStatus(this.data.currentSession, currentH, currentM, currentS);

    let statusText = '';
    let statusClass = '';
    let btnText = '';

    if (status === 'available') {
      statusText = '抢购中';
      statusClass = 'available';
      btnText = '立即抢购';
    } else if (status === 'waiting') {
      statusText = '即将开始';
      statusClass = 'waiting';
      btnText = '即将开始';
    } else {
      statusText = '已结束';
      statusClass = 'ended';
      btnText = '已结束';
    }

    const products = pageProducts.map(p => ({
      ...p,
      status: status === 'available' ? 'available' : status === 'waiting' ? 'waiting' : 'ended',
      statusClass: status === 'available' ? 'available' : status === 'waiting' ? 'waiting' : 'ended',
      statusText: statusText,
      btnText: p.stock === 0 ? '已售罄' : btnText,
      stockPercent: Math.round((p.stock / p.totalStock) * 100)
    }));

    setTimeout(() => {
      this.setData({
        products: this.data.currentPage === 1 ? products : [...this.data.products, ...products],
        totalPages: Math.ceil(sortedProducts.length / pageSize),
        isLoading: false,
        isRefreshing: false,
        hasMore: end < sortedProducts.length,
        emptyTitle: status === 'ended' ? '今日场次已结束' : '即将开始',
        emptyDesc: status === 'ended' ? '请期待下场秒杀活动' : '请留意秒杀时间，提前准备好抢购'
      });
    }, 500);
  },

  onRefresh() {
    this.setData({ isRefreshing: true, currentPage: 1, hasMore: true });
    this.loadProducts();
  },

  onScrollToLower() {
    if (!this.data.isLoading && this.data.hasMore) {
      this.setData({ currentPage: this.data.currentPage + 1 });
      this.loadProducts();
    }
  },

  goToPage(e) {
    const page = e.currentTarget.dataset.page;
    if (page !== this.data.currentPage) {
      this.setData({ currentPage: page });
      this.loadProducts();
    }
  },

  onFlashBuy(e) {
    const productId = e.currentTarget.dataset.id;
    const product = this.data.products.find(p => p.id === productId);
    if (!product) return;

    if (product.status !== 'available' || product.stock === 0) {
      return;
    }

    const maxQty = Math.min(product.buyLimit, product.stock);
    const totalPrice = (product.seckillPrice * 1).toFixed(2);
    this.setData({
      showBuyModal: true,
      selectedProduct: product,
      buyQuantity: 1,
      maxBuyQty: maxQty,
      buyError: '',
      totalPrice
    });
  },

  closeBuyModal() {
    this.setData({
      showBuyModal: false,
      selectedProduct: null,
      buyQuantity: 1,
      buyError: ''
    });
  },

  decreaseQty() {
    if (this.data.buyQuantity > 1) {
      const newQty = this.data.buyQuantity - 1;
      const totalPrice = (this.data.selectedProduct.seckillPrice * newQty).toFixed(2);
      this.setData({ buyQuantity: newQty, buyError: '', totalPrice });
    }
  },

  increaseQty() {
    if (this.data.buyQuantity < this.data.maxBuyQty) {
      const newQty = this.data.buyQuantity + 1;
      const totalPrice = (this.data.selectedProduct.seckillPrice * newQty).toFixed(2);
      this.setData({ buyQuantity: newQty, buyError: '', totalPrice });
    } else {
      this.setData({ buyError: `该商品限购${this.data.maxBuyQty}件` });
    }
  },

  confirmBuy() {
    const { selectedProduct, buyQuantity, maxBuyQty } = this.data;
    if (!selectedProduct) return;

    if (buyQuantity > selectedProduct.stock) {
      this.setData({ buyError: '库存不足' });
      return;
    }

    if (buyQuantity > maxBuyQty) {
      this.setData({ buyError: `超过限购数量，最多购买${maxBuyQty}件` });
      return;
    }

    this.setData({ isBuying: true, buyError: '' });

    setTimeout(() => {
      const success = Math.random() > 0.1;
      if (success) {
        const updatedProducts = this.data.products.map(p => {
          if (p.id === selectedProduct.id) {
            return { ...p, stock: p.stock - buyQuantity, stockPercent: Math.round(((p.stock - buyQuantity) / p.totalStock) * 100) };
          }
          return p;
        });

        const updatedSelected = { ...selectedProduct, stock: selectedProduct.stock - buyQuantity };

        this.setData({
          isBuying: false,
          showBuyModal: false,
          products: updatedProducts,
          selectedProduct: updatedSelected,
          showResultModal: true,
          resultType: 'success',
          resultTitle: '抢购成功',
          resultMsg: `您已成功抢购${buyQuantity}件 ${selectedProduct.name}`
        });
      } else {
        const isSoldOut = Math.random() > 0.5;
        this.setData({
          isBuying: false,
          showBuyModal: false,
          showResultModal: true,
          resultType: isSoldOut ? 'soldout' : 'fail',
          resultTitle: isSoldOut ? '商品售罄' : '抢购失败',
          resultMsg: isSoldOut ? '很遗憾，该商品已被抢光' : '网络繁忙，请稍后再试'
        });
      }
    }, 1500);
  },

  resultConfirm() {
    this.setData({ showResultModal: false });

    if (this.data.resultType === 'success') {
      wx.navigateTo({
        url: `/pages/order/confirm?productId=${this.data.selectedProduct?.id}&quantity=${this.data.buyQuantity}`
      });
    }
  },

  goHome() {
    wx.switchTab({ url: '/pages/index/index' });
  }
});