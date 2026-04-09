Page({
  data: {
    products: [
      {
        id: 1,
        name: '北欧风格沙发',
        price: 3999.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=nordic%20style%20sofa&image_size=square'
      },
      {
        id: 2,
        name: '智能灯具',
        price: 599.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=smart%20lighting&image_size=square'
      },
      {
        id: 3,
        name: '创意花瓶',
        price: 199.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=creative%20vase&image_size=square'
      },
      {
        id: 4,
        name: '舒适地毯',
        price: 899.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=comfortable%20carpet&image_size=square'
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
    console.log('加载家个美好商品数据');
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