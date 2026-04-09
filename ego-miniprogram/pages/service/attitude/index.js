Page({
  data: {
    products: [
      {
        id: 1,
        name: '限量版潮鞋',
        price: 899.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=limited%20edition%20sneakers&image_size=square'
      },
      {
        id: 2,
        name: '潮流服饰',
        price: 699.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=trendy%20clothing&image_size=square'
      },
      {
        id: 3,
        name: '智能手表',
        price: 1299.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smart%20watch&image_size=square'
      },
      {
        id: 4,
        name: '无人机',
        price: 2999.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=drone&image_size=square'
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
    console.log('加载玩出态度商品数据');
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