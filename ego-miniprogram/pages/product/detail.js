const app = getApp();

Page({
  data: {
    statusBarHeight: 20,
    showNav: false,
    currentImageIndex: 0,
    isFavorite: false,
    showToast: false,
    toastText: '',
    showSpec: false,
    showServiceChat: false,

    slideOffset: 0,
    slideOpacity: 1,
    isSliding: false,
    touchStartX: 0,
    touchStartY: 0,

    productId: null,
    productName: '',
    payPrice: '',
    originalPrice: '',
    discount: '',
    mainTags: [],
    supportMixGroup: false,
    serviceType: 'pickup',

    groupPeople: 5,
    groupPrice: '',
    groupProgress: 0,
    joinedCount: 0,
    remainTime: '23:59:59',

    features: [],

    merchantInfo: {
      id: 1,
      name: '易购社区小店官方门店',
      image: '',
      color: '#E36C09',
      isOpen: true,
      openTime: '09:00',
      closeTime: '21:00',
      address: '深圳市南山区科技园路100号'
    },

    specs: [
      {
        name: '颜色',
        options: [
          { value: '浅粉色', selected: false, disabled: false },
          { value: '淡蓝色', selected: true, disabled: false },
          { value: '米白色', selected: false, disabled: false }
        ]
      },
      {
        name: '尺码',
        options: [
          { value: 'S', selected: false, disabled: false },
          { value: 'M', selected: true, disabled: false },
          { value: 'L', selected: false, disabled: false },
          { value: 'XL', selected: false, disabled: true }
        ]
      }
    ],
    selectedSpecsText: '淡蓝色, M',
    quantity: 1,
    stock: 0,
    popupPrice: '',
    buyType: 'retail',

    collapsed: true,
    infoTab: 'detail',

    detailImages: [],

    timer: null,

    showSharePanel: false,
    shareType: 'link',
    isLeader: false,
    commission: '15.00',
    couponAvailable: true,
    productInfo: {},
    shareCode: '',
    posterUrl: '',
    selectedTemplate: 1,
    showMorePlatforms: false,
    useCoupon: true,

    chatMessages: [],
    chatInput: '',

    showGroupConfirm: false,
    currentGroupInfo: null
  },

  onLoad(options) {
    const systemInfo = wx.getSystemInfoSync();
    const productId = parseInt(options.id) || 1;

    this.setData({
      statusBarHeight: systemInfo.statusBarHeight || 20
    });

    const product = app.getProductById(productId);

    if (product) {
      let serviceType = 'pickup';
      if (product.supportDineIn) {
        serviceType = 'dinein';
      } else if (product.supportDelivery) {
        serviceType = 'delivery';
      } else if (product.supportPickup !== false) {
        serviceType = 'pickup';
      }

      this.setData({
        productId: product.id,
        productName: product.name,
        payPrice: product.groupPrice.toFixed(2),
        originalPrice: product.originalPrice.toFixed(2),
        discount: product.discount.toFixed(1),
        mainTags: product.mainTags || [],
        supportMixGroup: product.supportMixGroup || false,
        serviceType: serviceType,
        groupPeople: product.groupPeople || 5,
        groupPrice: product.groupPrice.toFixed(2),
        groupProgress: product.groupProgress || 0,
        joinedCount: product.joinedCount || 0,
        stock: product.stock || 99,
        features: product.features || [],
        detailImages: [product.color || '#E36C09']
      });
    } else {
      this.setData({
        productId: productId,
        productName: '商品未找到',
        payPrice: '0.00',
        originalPrice: '0.00',
        discount: '0',
        mainTags: [],
        supportMixGroup: false,
        serviceType: 'pickup',
        groupPeople: 5,
        groupPrice: '0.00',
        groupProgress: 0,
        joinedCount: 0,
        stock: 0,
        features: [],
        detailImages: []
      });
    }

    this.setData({
      productInfo: {
        id: this.data.productId,
        name: this.data.productName,
        price: this.data.payPrice,
        originalPrice: this.data.originalPrice,
        image: this.data.detailImages[0] || ''
      },
      popupPrice: this.data.payPrice,
      shareCode: this.generateShareCode()
    });

    this.loadMerchantInfo();
    this.checkFavorite();
    this.checkUserRole();
    this.startCountdown();
    this.initChat();
  },

  generateShareCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  },

  onUnload() {
    if (this.data.timer) {
      clearInterval(this.data.timer);
    }
  },

  startCountdown() {
    let totalSeconds = 86399;
    this.data.timer = setInterval(() => {
      totalSeconds--;
      if (totalSeconds <= 0) {
        totalSeconds = 86399;
      }
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      this.setData({ remainTime: timeStr });
    }, 1000);
  },

  onPageScroll(e) {
    this.setData({
      showNav: e.scrollTop > 100
    });
  },

  onSwiperChange(e) {
    this.setData({
      currentImageIndex: e.detail.current
    });
  },

  switchImage(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({
      currentImageIndex: index,
      showNav: false
    });
    wx.previewImage({
      current: this.data.detailImages[index],
      urls: this.data.detailImages
    });
  },

  loadMerchantInfo() {
    try {
      const merchantInfo = wx.getStorageSync('merchantStoreInfo');
      if (merchantInfo) {
        this.setData({
          merchantInfo: {
            ...this.data.merchantInfo,
            ...merchantInfo,
            openTime: merchantInfo.businessHours?.start || merchantInfo.openTime || '09:00',
            closeTime: merchantInfo.businessHours?.end || merchantInfo.closeTime || '21:00'
          }
        });
      }
    } catch (e) {}
  },

  checkFavorite() {
    try {
      const favorites = wx.getStorageSync('favorites') || [];
      const isFav = favorites.some(f => f.id === this.data.productId);
      this.setData({ isFavorite: isFav });
    } catch (e) {}
  },

  toggleFavorite() {
    const isFavorite = !this.data.isFavorite;
    this.setData({ isFavorite });

    try {
      let favorites = wx.getStorageSync('favorites') || [];
      if (isFavorite) {
        favorites.push({ id: this.data.productId, name: this.data.productName });
      } else {
        favorites = favorites.filter(f => f.id !== this.data.productId);
      }
      wx.setStorageSync('favorites', favorites);
    } catch (e) {}

    this.showToastMsg(isFavorite ? '已收藏' : '取消收藏');
  },

  goHome() {
    wx.switchTab({ url: '/pages/index/index' });
  },

  shareProduct() {
    this.checkUserRole();
    this.setData({ showSharePanel: true });
  },

  closeSharePanel() {
    this.setData({ showSharePanel: false });
  },

  switchShareType(e) {
    const type = e.detail.type;
    this.setData({ shareType: type });
  },

  checkUserRole() {
    try {
      const userInfo = wx.getStorageSync('userInfo');
      if (userInfo && userInfo.isLeader) {
        this.setData({ isLeader: true });
      }
    } catch (e) {}
  },

  shareToFriend() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage']
    });
    wx.updateShareMenu({
      withShareTicket: true,
      miniProgramPath: `/pages/product/detail?id=${this.data.productId}`
    });
    this.closeSharePanel();
  },

  shareToGroup() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage']
    });
    wx.showToast({ title: '分享到群聊', icon: 'success' });
    this.closeSharePanel();
  },

  shareToMoments() {
    wx.showToast({ title: '请使用手机截图分享朋友圈', icon: 'none' });
  },

  addToFavorites() {
    wx.showToast({ title: '已收藏', icon: 'success' });
  },

  copyLink() {
    wx.setClipboardData({
      data: `/pages/product/detail?id=${this.data.productId}`,
      success: () => {
        wx.showToast({ title: '链接已复制', icon: 'success' });
        this.closeSharePanel();
      }
    });
  },

  toggleMoreShare() {
    this.setData({ showMorePlatforms: !this.data.showMorePlatforms });
  },

  selectTemplate(e) {
    const templateId = e.detail.id;
    this.setData({ selectedTemplate: templateId });
    wx.showToast({ title: `已选择模板${templateId}`, icon: 'success' });
  },

  savePoster() {
    wx.showToast({ title: '海报保存中...', icon: 'loading' });
    setTimeout(() => {
      wx.showToast({ title: '海报已保存到相册', icon: 'success' });
      this.closeSharePanel();
    }, 1500);
  },

  copyShareCode() {
    const code = `${this.data.shareCode}`;
    wx.setClipboardData({
      data: code,
      success: () => {
        wx.showToast({ title: '口令已复制', icon: 'success' });
      }
    });
  },

  onCouponSelect(e) {
    const useCoupon = e.detail.value && e.detail.value.includes('useCoupon');
    this.setData({ useCoupon });
  },

  confirmShare() {
    if (this.data.shareType === 'link') {
      this.shareToFriend();
    } else if (this.data.shareType === 'poster') {
      this.savePoster();
    } else if (this.data.shareType === 'code') {
      this.copyShareCode();
    }
  },

  initChat() {
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    this.setData({
      chatMessages: [
        {
          id: 1,
          type: 'merchant',
          content: '您好，欢迎光临！请问有什么可以帮到您的？',
          time: timeStr,
          showTime: true
        }
      ]
    });
  },

  openServiceChat() {
    this.setData({ showServiceChat: true });
  },

  closeServiceChat() {
    this.setData({ showServiceChat: false });
  },

  onChatInput(e) {
    this.setData({ chatInput: e.detail.value });
  },

  sendChatMessage() {
    const input = this.data.chatInput.trim();
    if (!input) return;

    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const newMessage = {
      id: Date.now(),
      type: 'user',
      content: input,
      time: timeStr,
      showTime: true
    };

    this.setData({
      chatMessages: [...this.data.chatMessages, newMessage],
      chatInput: ''
    });

    setTimeout(() => {
      this.receiveMerchantReply();
    }, 1000);
  },

  receiveMerchantReply() {
    const replies = [
      '感谢您的咨询，请问还有其他问题吗？',
      '好的，您的需求我已经了解了。',
      '抱歉让您久等了，请问还有什么需要帮助的？',
      '这边马上为您查询，请稍等。',
      '已收到您的消息，我们会尽快处理。'
    ];
    const randomReply = replies[Math.floor(Math.random() * replies.length)];

    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const merchantMessage = {
      id: Date.now(),
      type: 'merchant',
      content: randomReply,
      time: timeStr,
      showTime: true
    };

    this.setData({
      chatMessages: [...this.data.chatMessages, merchantMessage]
    });
  },

  loadMoreMessages() {},

  goToService() {
    this.openServiceChat();
  },

  onGroupCardTap() {
    wx.navigateTo({ url: '/pages/group/detail?id=1' });
  },

  onJoinGroupTap(e) {
    const groupInfo = {
      productId: this.data.productId,
      productName: this.data.productName,
      groupPrice: this.data.groupPrice,
      groupPeople: this.data.groupPeople,
      joinedCount: this.data.joinedCount,
      remainTime: this.data.remainTime,
      groupId: this.generateGroupId()
    };
    this.setData({
      currentGroupInfo: groupInfo,
      showGroupConfirm: true
    });
  },

  closeGroupConfirm() {
    this.setData({
      showGroupConfirm: false,
      currentGroupInfo: null
    });
  },

  confirmJoinGroup() {
    const groupInfo = this.data.currentGroupInfo;
    if (!groupInfo) {
      wx.showToast({ title: '参团信息异常', icon: 'none' });
      return;
    }
    const product = app.getProductById(groupInfo.productId);
    const orderData = {
      products: [{
        productId: groupInfo.productId,
        name: groupInfo.productName,
        price: groupInfo.groupPrice,
        specs: [this.data.selectedSpecsText || '默认规格'],
        quantity: 1,
        image: this.data.detailImages[0] || ''
      }],
      orderType: 'group_join',
      groupInfo: {
        isGroupOrder: true,
        isGroupLeader: false,
        groupId: groupInfo.groupId,
        groupPeople: groupInfo.groupPeople,
        joinedCount: groupInfo.joinedCount
      },
      deliveryType: this.data.serviceType
    };
    wx.navigateTo({
      url: '/pages/order/confirm?data=' + encodeURIComponent(JSON.stringify(orderData))
    });
    this.closeGroupConfirm();
  },

  generateGroupId() {
    return 'GP' + Date.now();
  },

  showSpecPopup() {
    this.setData({ showSpec: true });
  },

  closeSpecPopup() {
    this.setData({ showSpec: false });
  },

  switchBuyType(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({
      buyType: type,
      popupPrice: type === 'group' ? this.data.groupPrice : this.data.payPrice
    });
  },

  selectSpec(e) {
    const { group, value } = e.currentTarget.dataset;
    const specs = this.data.specs;
    const groupOptions = specs[group].options;
    for (let i = 0; i < groupOptions.length; i++) {
      groupOptions[i].selected = groupOptions[i].value === value && !groupOptions[i].disabled;
    }
    const selectedSpecsText = specs.map(g => {
      const selected = g.options.find(o => o.selected);
      return selected ? selected.value : '';
    }).filter(Boolean).join(', ');
    this.setData({ specs, selectedSpecsText });
  },

  decreaseQty() {
    if (this.data.quantity > 1) {
      this.setData({ quantity: this.data.quantity - 1 });
    }
  },

  increaseQty() {
    if (this.data.quantity < this.data.stock) {
      this.setData({ quantity: this.data.quantity + 1 });
    }
  },

  inputQty(e) {
    const qty = parseInt(e.detail.value) || 1;
    if (qty >= 1 && qty <= this.data.stock) {
      this.setData({ quantity: qty });
    }
  },

  confirmOrder() {
    this.closeSpecPopup();
    if (this.data.buyType === 'group') {
      wx.navigateTo({ url: '/pages/order/confirm?type=createGroup' });
    } else {
      wx.navigateTo({ url: '/pages/order/confirm' });
    }
  },

  toggleCollapse() {
    this.setData({ collapsed: !this.data.collapsed });
  },

  switchInfoTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ infoTab: tab });
  },

  toggleNameExpand() {
    if (this.data.productName.length > 25) {
      this.setData({ nameExpanded: !this.data.nameExpanded });
    }
  },

  onBuyNow() {
    this.setData({
      buyType: 'retail',
      popupPrice: this.data.payPrice,
      showSpec: true
    });
  },

  onCreateGroup() {
    this.setData({
      buyType: 'group',
      popupPrice: this.data.groupPrice,
      showSpec: true
    });
  },

  addToCart() {
    try {
      let cart = wx.getStorageSync('cart') || [];
      cart.push({
        id: this.data.productId,
        name: this.data.productName,
        price: this.data.payPrice,
        quantity: this.data.quantity
      });
      wx.setStorageSync('cart', cart);
      this.showToastMsg('已加入购物车');
    } catch (e) {}
  },

  goToStore() {
    wx.navigateTo({ url: '/pages/store/detail?id=' + this.data.merchantInfo.id });
  },

  callMerchant() {
    wx.makePhoneCall({
      phoneNumber: '4008888888',
      fail: () => {
        wx.showToast({ title: '拨打失败', icon: 'none' });
      }
    });
  },

  showToastMsg(text) {
    this.setData({ showToast: true, toastText: text });
    setTimeout(() => {
      this.setData({ showToast: false });
    }, 1500);
  },

  onTouchStart(e) {
    this.setData({
      touchStartX: e.touches[0].clientX,
      touchStartY: e.touches[0].clientY,
      isSliding: false
    });
  },

  onTouchMove(e) {
    const deltaX = e.touches[0].clientX - this.data.touchStartX;
    const deltaY = e.touches[0].clientY - this.data.touchStartY;

    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 20) {
      this.setData({ isSliding: true });

      const maxOffset = 200;
      const offset = deltaX > 0 ? Math.min(deltaX, maxOffset) : Math.max(deltaX, -maxOffset);
      const opacity = 1 - (Math.abs(offset) / maxOffset) * 0.3;

      this.setData({
        slideOffset: offset,
        slideOpacity: opacity
      });
    }
  },

  onTouchEnd(e) {
    const deltaX = this.data.slideOffset;

    if (Math.abs(deltaX) > 80) {
      wx.navigateBack({
        delta: 1,
        fail: () => {
          wx.switchTab({ url: '/pages/index/index' });
        }
      });
    } else {
      this.setData({
        slideOffset: 0,
        slideOpacity: 1,
        isSliding: false
      });
    }
  },

  onShareAppMessage() {
    return {
      title: this.data.productName,
      path: '/pages/product/detail?id=' + this.data.productId,
      imageUrl: this.data.detailImages[0]
    };
  }
});
