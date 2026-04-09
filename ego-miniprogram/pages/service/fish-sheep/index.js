Page({
  data: {
    products: [
      {
        id: 1,
        name: '新鲜三文鱼',
        price: 88.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20salmon%20fish&image_size=square'
      },
      {
        id: 2,
        name: '澳洲牛排',
        price: 128.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=australian%20beef%20steak&image_size=square'
      },
      {
        id: 3,
        name: '帝王蟹',
        price: 298.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=king%20crab&image_size=square'
      },
      {
        id: 4,
        name: '龙虾',
        price: 198.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=lobster&image_size=square'
      }
    ]
  },
  
  onLoad() {
    // 加载商品数据
    this.loadProducts();
  },
  
  loadProducts() {
    // 模拟从服务器获取商品数据
    // 实际项目中应该调用API获取数据
    console.log('加载鱼羊速派商品数据');
  },
  
  // 商品点击
  onProductClick(e) {
    const productId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/pages/product/detail?id=' + productId
    });
  },
  
  // 返回首页
  goHome() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  }
})