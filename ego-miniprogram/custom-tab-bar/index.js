Component({
  data: {
    selected: 0,
    tappedIndex: -1,
    color: "#666",
    selectedColor: "#FF6600",
    searchKey: '',
    list: [
      {
        pagePath: "/pages/index/index",
        text: "首页",
        iconPath: "",
        selectedIconPath: ""
      },
      {
        pagePath: "/pages/category/index",
        text: "菜单",
        iconPath: "",
        selectedIconPath: ""
      },
      {
        pagePath: "/pages/good-things-center/index",
        text: "团好物",
        iconPath: "",
        selectedIconPath: ""
      },
      {
        pagePath: "/pages/group-buying/index",
        text: "一秒抄底",
        iconPath: "",
        selectedIconPath: ""
      },
      {
        pagePath: "/pages/service-main/index",
        text: "服务",
        iconPath: "",
        selectedIconPath: ""
      },
      {
        pagePath: "/pages/cart/index",
        text: "购物车",
        iconPath: "",
        selectedIconPath: ""
      },
      {
        pagePath: "/pages/order/list",
        text: "订单",
        iconPath: "",
        selectedIconPath: ""
      },
      {
        pagePath: "/pages/profile/index",
        text: "我的",
        iconPath: "",
        selectedIconPath: ""
      }
    ]
  },
  attached() {
  },
  methods: {
    switchTab(e) {
      const data = e.currentTarget.dataset
      const index = data.index
      const url = this.data.list[index].pagePath
      wx.switchTab({
        url
      })
      this.setData({
        selected: index,
        tappedIndex: -1
      })
    },

    onTouchStart(e) {
      const index = e.currentTarget.dataset.index
      this.setData({
        tappedIndex: index
      })
    },

    onTouchEnd(e) {
      this.setData({
        tappedIndex: -1
      })
    },

    onSearchInput(e) {
      this.setData({
        searchKey: e.detail.value
      })
    },

    onSearchConfirm(e) {
      const searchKey = e.detail.value.trim()

      if (!searchKey) {
        wx.showToast({
          title: '请输入搜索关键词',
          icon: 'none'
        })
        return
      }

      this.triggerSearch(searchKey)
    },

    triggerSearch(keyword) {
      const app = getApp()
      if (app.globalData) {
        app.globalData.searchKey = keyword
      }

      wx.navigateTo({
        url: `/pages/product/list?search=${encodeURIComponent(keyword)}`
      })

      this.setData({
        searchKey: ''
      })
    }
  }
})
