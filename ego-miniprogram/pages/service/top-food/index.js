Page({
  data: {
    products: [
      {
        id: 1,
        name: '米其林三星牛排',
        price: 398.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=michelin%20star%20steak&image_size=square'
      },
      {
        id: 2,
        name: '黑松露意面',
        price: 168.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=truffle%20pasta&image_size=square'
      },
      {
        id: 3,
        name: '鱼子酱',
        price: 598.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=caviar&image_size=square'
      },
      {
        id: 4,
        name: '鹅肝酱',
        price: 298.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=foie%20gras&image_size=square'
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
    console.log('加载霸榜美食商品数据');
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