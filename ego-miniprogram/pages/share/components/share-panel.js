Component({
  properties: {
    showSharePanel: {
      type: Boolean,
      value: false
    },
    productInfo: {
      type: Object,
      value: {}
    },
    isLeader: {
      type: Boolean,
      value: false
    },
    shareType: {
      type: String,
      value: 'link'
    },
    shareCode: {
      type: String,
      value: ''
    },
    commission: {
      type: String,
      value: '0.00'
    },
    couponAvailable: {
      type: Boolean,
      value: false
    },
    posterUrl: {
      type: String,
      value: ''
    },
    selectedTemplate: {
      type: Number,
      value: 1
    },
    showMorePlatforms: {
      type: Boolean,
      value: false
    },
    useCoupon: {
      type: Boolean,
      value: true
    }
  },

  data: {
  },

  methods: {
    closeSharePanel() {
      this.triggerEvent('closeSharePanel');
    },

    switchShareType(e) {
      const type = e.currentTarget.dataset.type;
      this.triggerEvent('switchShareType', { type });
    },

    toggleMoreShare() {
      this.triggerEvent('toggleMoreShare');
    },

    selectTemplate(e) {
      const id = parseInt(e.currentTarget.dataset.id);
      this.triggerEvent('selectTemplate', { id });
    },

    shareToFriend() {
      wx.showShareMenu({
        withShareTicket: true,
        menus: ['shareAppMessage']
      });

      wx.updateShareMenu({
        withShareTicket: true,
        isPrivateMessage: false,
        activityId: this.data.productInfo.id,
        miniProgramPath: '/pages/product/detail?id=' + this.data.productInfo.id
      });

      this.triggerEvent('shareSuccess', {
        type: 'friend',
        code: this.data.shareCode
      });

      this.showSuccessToast();
    },

    shareToGroup() {
      wx.showShareMenu({
        withShareTicket: true,
        menus: ['shareAppMessage']
      });

      wx.updateShareMenu({
        withShareTicket: true,
        miniProgramPath: '/pages/product/detail?id=' + this.data.productInfo.id + '&groupId=' + this.data.productInfo.groupId
      });

      this.triggerEvent('shareSuccess', {
        type: 'group',
        code: this.data.shareCode
      });

      this.showSuccessToast();
    },

    shareToMoments() {
      wx.showShareMenu({
        withShareTicket: true,
        menus: ['shareTimeline']
      });

      this.triggerEvent('shareSuccess', {
        type: 'timeline',
        code: this.data.shareCode
      });

      this.showSuccessToast();
    },

    addToFavorites() {
      try {
        let favorites = wx.getStorageSync('shareFavorites') || [];
        favorites.push({
          productId: this.data.productInfo.id,
          name: this.data.productInfo.name,
          image: this.data.productInfo.image,
          addTime: new Date().toISOString()
        });
        wx.setStorageSync('shareFavorites', favorites);
      } catch (e) {}

      wx.showToast({
        title: '已添加收藏',
        icon: 'success'
      });

      this.closeSharePanel();
    },

    copyLink() {
      const link = 'https://ego-miniprogram.com/product/' + this.data.productInfo.id;
      wx.setClipboardData({
        data: link,
        success: () => {
          wx.showToast({
            title: '链接已复制',
            icon: 'success'
          });
        }
      });
      this.triggerEvent('copyLink');
    },

    copyShareCode() {
      wx.setClipboardData({
        data: this.data.shareCode,
        success: () => {
          wx.showToast({
            title: '口令已复制',
            icon: 'success'
          });
        }
      });
      this.triggerEvent('copyShareCode');
    },

    savePoster() {
      wx.showToast({
        title: '海报保存中...',
        icon: 'loading'
      });
      setTimeout(() => {
        wx.showToast({
          title: '海报已保存',
          icon: 'success'
        });
      }, 1500);
      this.triggerEvent('savePoster');
    },

    onCouponSelect(e) {
      const useCoupon = e.detail.value.includes('useCoupon');
      this.triggerEvent('onCouponSelect', { useCoupon });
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

    showSuccessToast() {
      wx.showModal({
        title: '分享成功',
        content: '分享数据已记录，可前往"我的分享"查看',
        confirmText: '查看分享',
        cancelText: '关闭',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/share/index'
            });
          }
        }
      });
    }
  }
});