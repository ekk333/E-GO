const config = require('./config');

const request = require('./utils/request');

App({
  onLaunch() {
    console.log('小程序启动');
    this.initConfig();
    this.checkLoginStatus();
    this.initProductSync();
  },

  initConfig() {
    this.globalData.baseUrl = config.baseUrl;
    this.globalData.env = config.env;
    console.log('环境配置:', {
      env: config.env,
      baseUrl: config.baseUrl
    });
  },

  checkLoginStatus() {
    const token = wx.getStorageSync('token');
    const userInfo = wx.getStorageSync('userInfo');

    if (token && userInfo) {
      this.globalData.userInfo = userInfo;
      console.log('用户已登录:', userInfo.username);
    }
  },

  initProductSync() {
    this.globalData.lastSyncTime = null;
    this.globalData.syncTimer = null;
    this.globalData.syncRetryCount = 0;
    this.globalData.maxSyncRetries = 3;
    this.globalData.syncEnabled = false;
    this.startProductSync();
  },

  startProductSync() {
    if (this.globalData.syncTimer) {
      clearInterval(this.globalData.syncTimer);
    }

    if (!this.globalData.useBackend || this.globalData.env !== 'production') {
      console.log('[商品同步] 开发环境下禁用自动同步，使用本地Mock数据');
      return;
    }

    this.globalData.syncEnabled = true;
    this.doProductSync();

    this.globalData.syncTimer = setInterval(() => {
      if (this.globalData.syncEnabled) {
        this.doProductSync();
      }
    }, 5000);
  },

  stopProductSync() {
    if (this.globalData.syncTimer) {
      clearInterval(this.globalData.syncTimer);
      this.globalData.syncTimer = null;
    }
  },

  async doProductSync() {
    try {
      const lastSyncTime = this.globalData.lastSyncTime;
      const params = lastSyncTime ? { lastSyncTime: lastSyncTime } : {};

      const res = await request.get('/product/published/list', params);

      if (res.data && res.data.list) {
        this.updateProductsFromSync(res.data.list);
        this.globalData.lastSyncTime = res.data.syncTime;
        this.globalData.syncRetryCount = 0;
        console.log('[商品同步] 同步成功, 商品数量:', res.data.list.length);
      }
    } catch (error) {
      console.warn('[商品同步] 同步失败:', error);
      this.globalData.syncRetryCount++;

      if (this.globalData.syncRetryCount < this.globalData.maxSyncRetries) {
        console.log(`[商品同步] 第${this.globalData.syncRetryCount}次重试`);
        setTimeout(() => {
          this.doProductSync();
        }, 2000 * this.globalData.syncRetryCount);
      } else {
        console.error('[商品同步] 达到最大重试次数，等待下次周期同步');
        this.globalData.syncRetryCount = 0;
      }
    }
  },

  updateProductsFromSync(serverProducts) {
    if (!serverProducts || serverProducts.length === 0) return;

    const homepageProducts = this.globalData.homepageProducts || [];

    serverProducts.forEach(serverProduct => {
      const index = homepageProducts.findIndex(p => p.id === serverProduct.id);
      if (index >= 0) {
        homepageProducts[index] = {
          ...homepageProducts[index],
          name: serverProduct.name,
          price: serverProduct.price,
          originalPrice: serverProduct.originalPrice,
          stock: serverProduct.stock,
          images: serverProduct.images,
          supportDineIn: serverProduct.supportDineIn,
          supportPickup: serverProduct.supportPickup,
          supportDelivery: serverProduct.supportDelivery,
          updatedAt: serverProduct.updatedAt
        };
      } else {
        homepageProducts.unshift({
          id: serverProduct.id,
          name: serverProduct.name,
          groupPrice: serverProduct.price,
          originalPrice: serverProduct.originalPrice || serverProduct.price,
          stock: serverProduct.stock,
          color: '#E36C09',
          images: serverProduct.images || [],
          supportDineIn: serverProduct.supportDineIn,
          supportPickup: serverProduct.supportPickup !== false,
          supportDelivery: serverProduct.supportDelivery,
          discount: 10,
          sales: 0,
          tags: ['新品'],
          mainTags: ['新品'],
          features: [{ icon: '✅', text: '品质保障' }],
          groupPeople: 5,
          joinedCount: 0,
          groupProgress: 0,
          updatedAt: serverProduct.updatedAt
        });
      }
    });

    this.globalData.homepageProducts = homepageProducts;
  },

  getProductById(productId) {
    const pid = parseInt(productId);
    let allProducts = [];

    if (this.globalData.homepageProducts && Array.isArray(this.globalData.homepageProducts)) {
      allProducts = [...this.globalData.homepageProducts];
    }
    if (this.globalData.serviceProducts && Array.isArray(this.globalData.serviceProducts)) {
      allProducts = allProducts.concat(this.globalData.serviceProducts);
    }
    if (this.globalData.goodThingsProducts && Array.isArray(this.globalData.goodThingsProducts)) {
      allProducts = allProducts.concat(this.globalData.goodThingsProducts);
    }
    for (let catId = 1; catId <= 8; catId++) {
      const catProducts = this.globalData.categoryProducts[catId];
      if (catProducts && Array.isArray(catProducts)) {
        allProducts = allProducts.concat(catProducts);
      }
    }
    return allProducts.find(p => p && p.id === pid) || null;
  },

  getCategoryProducts(categoryId) {
    return this.globalData.categoryProducts[categoryId] || [];
  },

  globalData: {
    userInfo: null,
    baseUrl: 'https://api.ego.com',
    env: 'development',
    useBackend: true,
    homepageProducts: [
      { id: 1001, name: '新鲜有机草莓', spec: '500g/盒', description: '有机种植，新鲜采摘，冷链配送', groupPrice: 28.80, originalPrice: 38.00, color: '#FF6B6B', sales: 2341, discount: 7.6, goodReviews: 1892, stock: 50, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: true, features: [{ icon: '🚚', text: '冷链配送' }, { icon: '✅', text: '有机认证' }, { icon: '🍓', text: '新鲜采摘' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 1002, name: '进口车厘子', spec: '1kg/盒', description: '智利进口，个大饱满，甜蜜多汁', groupPrice: 68.00, originalPrice: 88.00, color: '#8B0000', sales: 1892, discount: 7.7, goodReviews: 1567, stock: 30, tags: ['进口'], mainTags: ['进口'], supportMixGroup: true, features: [{ icon: '✈️', text: '空运直达' }, { icon: '✅', text: '正品保障' }, { icon: '🍒', text: '个大饱满' }], groupPeople: 5, joinedCount: 4, groupProgress: 80 },
      { id: 1003, name: '农家土鸡蛋', spec: '30枚/盒', description: '散养土鸡，自然觅食，营养丰富', groupPrice: 38.00, originalPrice: 45.00, color: '#FFD700', sales: 3567, discount: 8.4, goodReviews: 2890, stock: 60, tags: ['次日达'], mainTags: ['次日达'], supportMixGroup: true, features: [{ icon: '🐔', text: '散养土鸡' }, { icon: '🥚', text: '自然觅食' }, { icon: '✅', text: '营养丰富' }], groupPeople: 3, joinedCount: 2, groupProgress: 67 },
      { id: 1004, name: '深海大闸蟹', spec: '4只装', description: '阳澄湖产区，活蟹直发，膏满肉肥', groupPrice: 128.00, originalPrice: 168.00, color: '#D2691E', sales: 987, discount: 7.6, goodReviews: 756, stock: 20, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: false, features: [{ icon: '🦀', text: '阳澄湖' }, { icon: '✅', text: '鲜活直达' }, { icon: '🎁', text: '礼盒包装' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 1005, name: '有机西兰花', spec: '约400g', description: '有机蔬菜，无农药残留，新鲜健康', groupPrice: 9.90, originalPrice: 12.80, color: '#228B22', sales: 4123, discount: 7.7, goodReviews: 3201, stock: 100, tags: ['有机'], mainTags: ['有机'], supportMixGroup: false, features: [{ icon: '🌿', text: '有机种植' }, { icon: '✅', text: '无农药' }, { icon: '🥦', text: '营养健康' }], groupPeople: 5, joinedCount: 1, groupProgress: 20 },
      { id: 1006, name: '澳洲进口牛排', spec: '200g×2', description: '澳洲牧场直供，原切牛排，嫩滑多汁', groupPrice: 98.00, originalPrice: 128.00, color: '#CD853F', sales: 1567, discount: 7.7, goodReviews: 1289, stock: 40, tags: ['进口', '热卖'], mainTags: ['进口', '热卖'], supportMixGroup: true, features: [{ icon: '🥩', text: '澳洲进口' }, { icon: '✅', text: '原切牛排' }, { icon: '🚚', text: '冷链配送' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 1007, name: '新鲜三文鱼', spec: '200g/份', description: '挪威进口，冷链保鲜，刺身级品质', groupPrice: 45.00, originalPrice: 58.00, color: '#FA8072', sales: 2134, discount: 7.8, goodReviews: 1756, stock: 25, tags: ['进口'], mainTags: ['进口'], supportMixGroup: true, features: [{ icon: '🇳🇴', text: '挪威进口' }, { icon: '✅', text: '刺身级' }, { icon: '🐟', text: '新鲜空运' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 1008, name: '东北五常大米', spec: '5kg/袋', description: '正宗五常稻花香，香糯可口，营养全面', groupPrice: 55.00, originalPrice: 68.00, color: '#FFFACD', sales: 5432, discount: 8.1, goodReviews: 4567, stock: 150, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: true, features: [{ icon: '🍚', text: '五常稻花香' }, { icon: '✅', text: '正宗产地' }, { icon: '🏠', text: '家庭必备' }], groupPeople: 5, joinedCount: 4, groupProgress: 80 },
      { id: 1009, name: '纯手工酸奶', spec: '200ml×4', description: '纯手工发酵，零添加，浓稠丝滑', groupPrice: 26.00, originalPrice: 32.00, color: '#FFF8DC', sales: 2789, discount: 8.1, goodReviews: 2100, stock: 80, tags: [], mainTags: [], supportMixGroup: true, features: [{ icon: '🥛', text: '纯手工' }, { icon: '✅', text: '零添加' }, { icon: '🏠', text: '浓稠丝滑' }], groupPeople: 3, joinedCount: 2, groupProgress: 67 },
      { id: 1010, name: '精选坚果礼盒', spec: '500g/盒', description: '多种坚果搭配，健康零食，送礼佳品', groupPrice: 68.00, originalPrice: 88.00, color: '#8B4513', sales: 1654, discount: 7.7, goodReviews: 1356, stock: 55, tags: ['送礼'], mainTags: ['送礼'], supportMixGroup: false, features: [{ icon: '🥜', text: '多种坚果' }, { icon: '🎁', text: '精美礼盒' }, { icon: '✅', text: '健康零食' }], groupPeople: 5, joinedCount: 4, groupProgress: 80 },
      { id: 1011, name: '新鲜牛奶', spec: '1L/盒', description: '自有牧场，新鲜直达，富含蛋白质', groupPrice: 15.00, originalPrice: 18.90, color: '#FFFFF0', sales: 8765, discount: 7.9, goodReviews: 7560, stock: 200, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: true, features: [{ icon: '🐄', text: '自有牧场' }, { icon: '🚚', text: '新鲜直达' }, { icon: '✅', text: '品质保障' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 1012, name: '智利车厘子', spec: '2kg/箱', description: '智利产区直发，个大核小，脆甜多汁', groupPrice: 118.00, originalPrice: 158.00, color: '#DC143C', sales: 3245, discount: 7.5, goodReviews: 2678, stock: 35, tags: ['进口'], mainTags: ['进口'], supportMixGroup: true, features: [{ icon: '✈️', text: '空运直达' }, { icon: '✅', text: '个大核小' }, { icon: '🍒', text: '脆甜多汁' }], groupPeople: 5, joinedCount: 4, groupProgress: 80 },
      { id: 1013, name: '有机胡萝卜', spec: '约500g', description: '有机种植，无化肥农药，胡萝卜素丰富', groupPrice: 7.80, originalPrice: 9.90, color: '#FF8C00', sales: 4567, discount: 7.9, goodReviews: 3650, stock: 120, tags: ['有机'], mainTags: ['有机'], supportMixGroup: true, features: [{ icon: '🥕', text: '有机种植' }, { icon: '✅', text: '无农药' }, { icon: '🍊', text: '脆甜可口' }], groupPeople: 3, joinedCount: 2, groupProgress: 67 },
      { id: 1014, name: '正宗阳澄湖大闸蟹', spec: '6只装', description: '原产地直发，蟹黄饱满，蟹肉鲜甜', groupPrice: 268.00, originalPrice: 328.00, color: '#D2691E', sales: 876, discount: 8.2, goodReviews: 720, stock: 22, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: false, features: [{ icon: '🦀', text: '阳澄湖' }, { icon: '✅', text: '鲜活直达' }, { icon: '🎁', text: '礼盒包装' }], groupPeople: 5, joinedCount: 4, groupProgress: 80 },
      { id: 1015, name: '新鲜苹果', spec: '约500g', description: '红富士苹果，脆甜多汁，产地直发', groupPrice: 12.80, originalPrice: 15.80, color: '#FF6347', sales: 6234, discount: 8.1, goodReviews: 5120, stock: 80, tags: ['次日达'], mainTags: ['次日达'], supportMixGroup: true, features: [{ icon: '🍎', text: '脆甜多汁' }, { icon: '✅', text: '产地直发' }, { icon: '📦', text: '新鲜包装' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 1016, name: '有机菠菜', spec: '约300g', description: '有机蔬菜，嫩叶菠菜，富含铁元素', groupPrice: 6.80, originalPrice: 8.80, color: '#32CD32', sales: 3456, discount: 7.7, goodReviews: 2780, stock: 90, tags: ['有机'], mainTags: ['有机'], supportMixGroup: false, features: [{ icon: '🌿', text: '有机蔬菜' }, { icon: '✅', text: '嫩叶菠菜' }, { icon: '🥬', text: '富含铁元素' }], groupPeople: 5, joinedCount: 1, groupProgress: 20 },
      { id: 1017, name: '进口蓝莓', spec: '125g/盒', description: '秘鲁进口，花青素丰富，护眼佳品', groupPrice: 28.00, originalPrice: 35.00, color: '#4169E1', sales: 2345, discount: 8.0, goodReviews: 1980, stock: 45, tags: ['进口'], mainTags: ['进口'], supportMixGroup: true, features: [{ icon: '🫐', text: '花青素丰富' }, { icon: '✅', text: '护眼佳品' }, { icon: '🏔️', text: '秘鲁进口' }], groupPeople: 3, joinedCount: 2, groupProgress: 67 },
      { id: 1018, name: '新鲜猪肉', spec: '约500g', description: '当天屠宰，冷鲜配送，肉质鲜嫩', groupPrice: 22.00, originalPrice: 28.00, color: '#FFC0CB', sales: 7890, discount: 7.9, goodReviews: 6230, stock: 50, tags: ['新鲜'], mainTags: ['新鲜'], supportMixGroup: false, features: [{ icon: '🐷', text: '当天屠宰' }, { icon: '🚚', text: '冷鲜配送' }, { icon: '✅', text: '肉质鲜嫩' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 }
    ],
    serviceProducts: [
      { id: 2001, name: '新鲜海鲜配送', description: '精选当日捕捞海鲜，保证新鲜直达', groupPrice: 298.00, originalPrice: 298.00, color: '#4169E1', sales: 1256, discount: 10, goodReviews: 1100, stock: 50, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: false, features: [{ icon: '🦐', text: '当日捕捞' }, { icon: '🚚', text: '新鲜直达' }, { icon: '✅', text: '品质保证' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 2002, name: '有机蔬菜配送', description: '农场直供有机蔬菜，健康安全', groupPrice: 128.00, originalPrice: 128.00, color: '#228B22', sales: 2341, discount: 10, goodReviews: 2100, stock: 50, tags: ['有机'], mainTags: ['有机'], supportMixGroup: false, features: [{ icon: '🥬', text: '农场直供' }, { icon: '✅', text: '健康安全' }, { icon: '🚚', text: '新鲜配送' }], groupPeople: 5, joinedCount: 4, groupProgress: 80 },
      { id: 2003, name: '进口水果礼盒', description: '精选进口水果，品质保证', groupPrice: 188.00, originalPrice: 188.00, color: '#9932CC', sales: 892, discount: 10, goodReviews: 780, stock: 50, tags: ['送礼'], mainTags: ['送礼'], supportMixGroup: false, features: [{ icon: '🍇', text: '精选进口' }, { icon: '🎁', text: '精致礼盒' }, { icon: '✅', text: '品质保证' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 2004, name: '精品肉类配送', description: '优质牛羊肉，新鲜配送上门', groupPrice: 268.00, originalPrice: 268.00, color: '#DC143C', sales: 1567, discount: 10, goodReviews: 1350, stock: 50, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: false, features: [{ icon: '🥩', text: '优质牛羊' }, { icon: '🚚', text: '新鲜配送' }, { icon: '✅', text: '品质保障' }], groupPeople: 5, joinedCount: 4, groupProgress: 80 },
      { id: 2005, name: '鲜活水产配送', description: '鱼虾蟹贝，鲜活到家', groupPrice: 198.00, originalPrice: 198.00, color: '#20B2AA', sales: 756, discount: 10, goodReviews: 650, stock: 50, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '🦀', text: '鱼虾蟹贝' }, { icon: '🚚', text: '鲜活到家' }, { icon: '✅', text: '新鲜保障' }], groupPeople: 5, joinedCount: 2, groupProgress: 40 },
      { id: 2006, name: '有机蛋类配送', description: '农家散养鸡蛋，营养丰富', groupPrice: 68.00, originalPrice: 68.00, color: '#FFD700', sales: 1023, discount: 10, goodReviews: 890, stock: 50, tags: ['有机'], mainTags: ['有机'], supportMixGroup: false, features: [{ icon: '🥚', text: '农家散养' }, { icon: '✅', text: '营养丰富' }, { icon: '🏠', text: '家庭必备' }], groupPeople: 3, joinedCount: 2, groupProgress: 67 },
      { id: 2007, name: '时令鲜果配送', description: '当季新鲜水果，产地直发', groupPrice: 158.00, originalPrice: 158.00, color: '#FF6347', sales: 456, discount: 10, goodReviews: 390, stock: 50, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '🍓', text: '当季新鲜' }, { icon: '🏔️', text: '产地直发' }, { icon: '✅', text: '品质保障' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 2008, name: '家庭保洁服务', description: '专业保洁团队，全方位清洁', groupPrice: 168.00, originalPrice: 168.00, color: '#87CEEB', sales: 892, discount: 10, goodReviews: 780, stock: 50, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: false, features: [{ icon: '🧹', text: '专业保洁' }, { icon: '✅', text: '全方位' }, { icon: '🏠', text: '家庭清洁' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 2009, name: '家电维修服务', description: '专业技师上门，快速维修', groupPrice: 99.00, originalPrice: 99.00, color: '#F0E68C', sales: 1567, discount: 10, goodReviews: 1380, stock: 50, tags: ['爆款'], mainTags: ['爆款'], supportMixGroup: false, features: [{ icon: '🔧', text: '专业技师' }, { icon: '🚪', text: '上门服务' }, { icon: '⚡', text: '快速维修' }], groupPeople: 5, joinedCount: 4, groupProgress: 80 },
      { id: 2010, name: '管道疏通服务', description: '专业疏通，快速解决堵塞', groupPrice: 128.00, originalPrice: 128.00, color: '#DDA0DD', sales: 756, discount: 10, goodReviews: 650, stock: 50, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '🔧', text: '专业设备' }, { icon: '⚡', text: '快速解决' }, { icon: '✅', text: '质量保证' }], groupPeople: 5, joinedCount: 2, groupProgress: 40 },
      { id: 2011, name: '空调清洗服务', description: '深度清洗，杀菌消毒', groupPrice: 158.00, originalPrice: 158.00, color: '#98FB98', sales: 1023, discount: 10, goodReviews: 890, stock: 50, tags: ['新品'], mainTags: ['新品'], supportMixGroup: false, features: [{ icon: '❄️', text: '深度清洗' }, { icon: '🦠', text: '杀菌消毒' }, { icon: '✅', text: '健康呼吸' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 2012, name: '水电维修服务', description: '专业水电工，安全可靠', groupPrice: 88.00, originalPrice: 88.00, color: '#FFA500', sales: 456, discount: 10, goodReviews: 390, stock: 50, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '⚡', text: '专业水电' }, { icon: '✅', text: '安全可靠' }, { icon: '🏠', text: '家庭必备' }], groupPeople: 3, joinedCount: 2, groupProgress: 67 },
      { id: 2013, name: '家具安装服务', description: '专业安装，省心省力', groupPrice: 198.00, originalPrice: 198.00, color: '#8B4513', sales: 678, discount: 10, goodReviews: 580, stock: 50, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '🛠️', text: '专业安装' }, { icon: '✅', text: '省心省力' }, { icon: '🏠', text: '品质保障' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 2014, name: '除虫灭鼠服务', description: '专业除虫，安全环保', groupPrice: 288.00, originalPrice: 288.00, color: '#556B2F', sales: 345, discount: 10, goodReviews: 290, stock: 50, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '🐛', text: '专业除虫' }, { icon: '🌿', text: '安全环保' }, { icon: '✅', text: '持久有效' }], groupPeople: 5, joinedCount: 2, groupProgress: 40 },
      { id: 2015, name: '汽车保养套餐', description: '全车检测，机油更换', groupPrice: 388.00, originalPrice: 388.00, color: '#696969', sales: 756, discount: 10, goodReviews: 650, stock: 50, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: false, features: [{ icon: '🔧', text: '全车检测' }, { icon: '🛢️', text: '机油更换' }, { icon: '✅', text: '品质保障' }], groupPeople: 5, joinedCount: 4, groupProgress: 80 },
      { id: 2016, name: '汽车美容服务', description: '精洗打蜡，焕发光彩', groupPrice: 268.00, originalPrice: 268.00, color: '#4682B4', sales: 1023, discount: 10, goodReviews: 890, stock: 50, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '✨', text: '精洗打蜡' }, { icon: '🚗', text: '焕发光彩' }, { icon: '✅', text: '专业服务' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 2017, name: '轮胎更换服务', description: '品牌轮胎，专业安装', groupPrice: 599.00, originalPrice: 599.00, color: '#2F4F4F', sales: 456, discount: 10, goodReviews: 390, stock: 50, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '🛞', text: '品牌轮胎' }, { icon: '🔧', text: '专业安装' }, { icon: '✅', text: '安全保障' }], groupPeople: 5, joinedCount: 2, groupProgress: 40 },
      { id: 2018, name: '汽车喷漆服务', description: '专业喷漆，色泽持久', groupPrice: 888.00, originalPrice: 888.00, color: '#FF69B4', sales: 234, discount: 10, goodReviews: 195, stock: 50, tags: ['新品'], mainTags: ['新品'], supportMixGroup: false, features: [{ icon: '🎨', text: '专业喷漆' }, { icon: '✨', text: '色泽持久' }, { icon: '✅', text: '品质保证' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 2019, name: '汽车贴膜服务', description: '优质膜材，隔热防晒', groupPrice: 1288.00, originalPrice: 1288.00, color: '#87CEFA', sales: 567, discount: 10, goodReviews: 480, stock: 50, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '🌡️', text: '隔热防晒' }, { icon: '✅', text: '优质膜材' }, { icon: '🚗', text: '专业施工' }], groupPeople: 5, joinedCount: 4, groupProgress: 80 },
      { id: 2020, name: '道路救援服务', description: '24小时救援，快速响应', groupPrice: 198.00, originalPrice: 198.00, color: '#FFD700', sales: 890, discount: 10, goodReviews: 760, stock: 50, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: false, features: [{ icon: '⏰', text: '24小时' }, { icon: '⚡', text: '快速响应' }, { icon: '🚗', text: '道路救援' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 2021, name: '汽车改装服务', description: '个性改装，提升性能', groupPrice: 2999.00, originalPrice: 2999.00, color: '#DC143C', sales: 123, discount: 10, goodReviews: 100, stock: 50, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '⚙️', text: '个性改装' }, { icon: '🏎️', text: '提升性能' }, { icon: '✅', text: '专业服务' }], groupPeople: 5, joinedCount: 2, groupProgress: 40 },
      { id: 2022, name: '家居软装设计', description: '专业设计，整体搭配', groupPrice: 599.00, originalPrice: 599.00, color: '#FFB6C1', sales: 456, discount: 10, goodReviews: 390, stock: 50, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '🎨', text: '专业设计' }, { icon: '🏠', text: '整体搭配' }, { icon: '✅', text: '品质保障' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 2023, name: '家具定制服务', description: '量身定制，空间利用', groupPrice: 1299.00, originalPrice: 1299.00, color: '#DEB887', sales: 328, discount: 10, goodReviews: 275, stock: 50, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '📐', text: '量身定制' }, { icon: '🏠', text: '空间利用' }, { icon: '✅', text: '专业工艺' }], groupPeople: 5, joinedCount: 2, groupProgress: 40 },
      { id: 2024, name: '窗帘定制安装', description: '精选布料，专业安装', groupPrice: 388.00, originalPrice: 388.00, color: '#D8BFD8', sales: 678, discount: 10, goodReviews: 580, stock: 50, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '🪟', text: '精选布料' }, { icon: '🔧', text: '专业安装' }, { icon: '✅', text: '品质保障' }], groupPeople: 5, joinedCount: 4, groupProgress: 80 },
      { id: 2025, name: '墙面翻新服务', description: '专业刷漆，焕然一新', groupPrice: 288.00, originalPrice: 288.00, color: '#E6E6FA', sales: 567, discount: 10, goodReviews: 480, stock: 50, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '🎨', text: '专业刷漆' }, { icon: '✨', text: '焕然一新' }, { icon: '✅', text: '环保材料' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 2026, name: '地板安装服务', description: '优质地板，专业铺设', groupPrice: 688.00, originalPrice: 688.00, color: '#D2691E', sales: 234, discount: 10, goodReviews: 195, stock: 50, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '🏠', text: '优质地板' }, { icon: '🔧', text: '专业铺设' }, { icon: '✅', text: '品质保障' }], groupPeople: 5, joinedCount: 2, groupProgress: 40 },
      { id: 2027, name: '灯具安装服务', description: '各类灯具，安全安装', groupPrice: 168.00, originalPrice: 168.00, color: '#FFFACD', sales: 890, discount: 10, goodReviews: 760, stock: 50, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '💡', text: '各类灯具' }, { icon: '🔧', text: '安全安装' }, { icon: '✅', text: '专业服务' }], groupPeople: 3, joinedCount: 2, groupProgress: 67 },
      { id: 2028, name: '智能家居安装', description: '智能设备，便捷生活', groupPrice: 999.00, originalPrice: 999.00, color: '#00CED1', sales: 456, discount: 10, goodReviews: 390, stock: 50, tags: ['新品'], mainTags: ['新品'], supportMixGroup: false, features: [{ icon: '📱', text: '智能设备' }, { icon: '🏠', text: '便捷生活' }, { icon: '✅', text: '专业安装' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 }
    ],
    goodThingsProducts: [
      { id: 1, name: '智能手环', spec: '标准版', description: '多功能智能手环，支持心率监测、睡眠监测等', groupPrice: 199.00, originalPrice: 299.00, color: '#FF6B6B', sales: 1256, discount: 6.7, goodReviews: 1080, stock: 50, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: true, features: [{ icon: '💓', text: '心率监测' }, { icon: '😴', text: '睡眠监测' }, { icon: '✅', text: '正品保障' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 2, name: '无线蓝牙耳机', spec: '降噪版', description: '降噪无线蓝牙耳机，持久续航，舒适佩戴', groupPrice: 299.00, originalPrice: 399.00, color: '#4ECDC4', sales: 2341, discount: 7.5, goodReviews: 1980, stock: 30, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: true, features: [{ icon: '🔇', text: '主动降噪' }, { icon: '🔋', text: '持久续航' }, { icon: '✅', text: '舒适佩戴' }], groupPeople: 5, joinedCount: 4, groupProgress: 80 },
      { id: 3, name: '便携充电宝', spec: '20000mAh', description: '大容量便携充电宝，支持快充，轻薄设计', groupPrice: 89.00, originalPrice: 129.00, color: '#45B7D1', sales: 3456, discount: 6.9, goodReviews: 2890, stock: 100, tags: ['爆款'], mainTags: ['爆款'], supportMixGroup: true, features: [{ icon: '⚡', text: '快充支持' }, { icon: '🔋', text: '大容量' }, { icon: '✅', text: '轻薄便携' }], groupPeople: 3, joinedCount: 2, groupProgress: 67 },
      { id: 4, name: '智能台灯', spec: '护眼款', description: '护眼智能台灯，支持无级调光，定时功能', groupPrice: 159.00, originalPrice: 219.00, color: '#96CEB4', sales: 892, discount: 7.3, goodReviews: 750, stock: 25, tags: ['新品'], mainTags: ['新品'], supportMixGroup: false, features: [{ icon: '💡', text: '无级调光' }, { icon: '⏰', text: '定时功能' }, { icon: '✅', text: '护眼设计' }], groupPeople: 5, joinedCount: 2, groupProgress: 40 },
      { id: 5, name: '运动水壶', spec: '750ml', description: '大容量运动水壶，保温保冷，防漏水设计', groupPrice: 49.00, originalPrice: 79.00, color: '#DDA0DD', sales: 1876, discount: 6.2, goodReviews: 1560, stock: 80, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: true, features: [{ icon: '❄️', text: '保温保冷' }, { icon: '💧', text: '防漏设计' }, { icon: '🏃', text: '运动必备' }], groupPeople: 3, joinedCount: 2, groupProgress: 67 },
      { id: 6, name: '蓝牙音箱', spec: '便携版', description: '便携蓝牙音箱，360度环绕音效，防水设计', groupPrice: 199.00, originalPrice: 269.00, color: '#98D8C8', sales: 1123, discount: 7.4, goodReviews: 950, stock: 40, tags: [], mainTags: [], supportMixGroup: true, features: [{ icon: '🔊', text: '360度音效' }, { icon: '💦', text: '防水设计' }, { icon: '✅', text: '便携轻巧' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 7, name: '智能体重秤', spec: '精准版', description: '精准智能体重秤，支持APP数据同步，多用户管理', groupPrice: 99.00, originalPrice: 159.00, color: '#F7DC6F', sales: 2034, discount: 6.2, goodReviews: 1720, stock: 35, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: false, features: [{ icon: '📱', text: 'APP同步' }, { icon: '👥', text: '多用户' }, { icon: '✅', text: '精准测量' }], groupPeople: 5, joinedCount: 4, groupProgress: 80 },
      { id: 8, name: '颈椎按摩器', spec: '便携款', description: '便携颈椎按摩器，多种按摩模式，缓解疲劳', groupPrice: 169.00, originalPrice: 239.00, color: '#BB8FCE', sales: 987, discount: 7.1, goodReviews: 820, stock: 20, tags: ['新品'], mainTags: ['新品'], supportMixGroup: true, features: [{ icon: '💆', text: '多种模式' }, { icon: '🌀', text: '缓解疲劳' }, { icon: '✅', text: '便携设计' }], groupPeople: 5, joinedCount: 2, groupProgress: 40 },
      { id: 9, name: '无线充电器', spec: '快充版', description: '快充无线充电器，支持多设备同时充电', groupPrice: 79.00, originalPrice: 119.00, color: '#85C1E9', sales: 1567, discount: 6.6, goodReviews: 1320, stock: 60, tags: [], mainTags: [], supportMixGroup: true, features: [{ icon: '⚡', text: '快充支持' }, { icon: '📱', text: '多设备' }, { icon: '✅', text: '安全保护' }], groupPeople: 3, joinedCount: 2, groupProgress: 67 },
      { id: 10, name: '防蓝光眼镜', spec: '时尚款', description: '时尚防蓝光眼镜，有效过滤蓝光，保护眼睛', groupPrice: 59.00, originalPrice: 99.00, color: '#F8B500', sales: 2789, discount: 6.0, goodReviews: 2350, stock: 45, tags: ['爆款'], mainTags: ['爆款'], supportMixGroup: false, features: [{ icon: '🔵', text: '过滤蓝光' }, { icon: '👁️', text: '保护眼睛' }, { icon: '✅', text: '时尚款式' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 11, name: '智能门锁', spec: '指纹版', description: '指纹密码智能门锁，多种解锁方式，安全便捷', groupPrice: 399.00, originalPrice: 599.00, color: '#6C5CE7', sales: 654, discount: 6.7, goodReviews: 540, stock: 15, tags: ['新品'], mainTags: ['新品'], supportMixGroup: true, features: [{ icon: '👆', text: '指纹解锁' }, { icon: '🔐', text: '多种方式' }, { icon: '✅', text: '安全便捷' }], groupPeople: 5, joinedCount: 2, groupProgress: 40 },
      { id: 12, name: '空气净化器', spec: '家用版', description: '家用空气净化器，高效除霾，静音设计', groupPrice: 299.00, originalPrice: 499.00, color: '#00B894', sales: 432, discount: 6.0, goodReviews: 360, stock: 10, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '💨', text: '高效除霾' }, { icon: '🔇', text: '静音设计' }, { icon: '✅', text: '健康生活' }], groupPeople: 5, joinedCount: 3, groupProgress: 60 },
      { id: 13, name: '电动牙刷', spec: '声波款', description: '声波电动牙刷，多种刷牙模式，智能计时', groupPrice: 89.00, originalPrice: 149.00, color: '#E17055', sales: 3123, discount: 6.0, goodReviews: 2680, stock: 55, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: true, features: [{ icon: '🦷', text: '声波清洁' }, { icon: '⏱️', text: '智能计时' }, { icon: '✅', text: '多种模式' }], groupPeople: 5, joinedCount: 4, groupProgress: 80 },
      { id: 14, name: '智能摄像头', spec: '1080P版', description: '家用智能摄像头，远程监控，夜视功能', groupPrice: 129.00, originalPrice: 199.00, color: '#74B9FF', sales: 789, discount: 6.5, goodReviews: 650, stock: 22, tags: [], mainTags: [], supportMixGroup: true, features: [{ icon: '📹', text: '远程监控' }, { icon: '🌙', text: '夜视功能' }, { icon: '✅', text: '高清画质' }], groupPeople: 3, joinedCount: 2, groupProgress: 67 }
    ],
    categoryProducts: {
      1: [
        { id: 101, name: '新鲜草莓1斤装', spec: '1斤/盒', description: '产地直发，新鲜直达', groupPrice: 19.90, originalPrice: 29.90, color: '#FF6B6B', sales: 150, discount: 6.7, goodReviews: 120, tags: ['次日达', '新鲜'], mainTags: ['次日达', '新鲜'], supportMixGroup: true, features: [{ icon: '🚚', text: '冷链配送' }, { icon: '✅', text: '正品保障' }, { icon: '🍓', text: '新鲜直达' }], groupPeople: 5, joinedCount: 3, groupProgress: 60, stock: 50 },
        { id: 102, name: '进口车厘子2斤装', spec: '2斤/盒', description: '智利进口，个大饱满', groupPrice: 88.00, originalPrice: 128.00, color: '#8B0000', sales: 110, discount: 6.9, goodReviews: 95, tags: ['进口', '热卖'], mainTags: ['进口', '热卖'], supportMixGroup: true, features: [{ icon: '✈️', text: '空运直达' }, { icon: '✅', text: '正品保障' }, { icon: '🍒', text: '个大饱满' }], groupPeople: 5, joinedCount: 4, groupProgress: 80, stock: 30 },
        { id: 103, name: '新疆阿克苏苹果', spec: '约500g', description: '脆甜多汁，产地直发', groupPrice: 38.00, originalPrice: 58.00, color: '#90EE90', sales: 140, discount: 6.6, goodReviews: 115, tags: ['爆款'], mainTags: ['爆款'], supportMixGroup: false, features: [{ icon: '🍎', text: '脆甜多汁' }, { icon: '✅', text: '产地直发' }, { icon: '📦', text: '新鲜包装' }], groupPeople: 5, joinedCount: 2, groupProgress: 40, stock: 80 },
        { id: 104, name: '新鲜蔬菜组合', spec: '组合装', description: '新鲜采摘，冷链配送', groupPrice: 29.90, originalPrice: 39.90, color: '#228B22', sales: 170, discount: 7.5, goodReviews: 145, tags: ['次日达'], mainTags: ['次日达'], supportMixGroup: true, features: [{ icon: '🥬', text: '新鲜采摘' }, { icon: '🚚', text: '冷链配送' }, { icon: '✅', text: '健康有机' }], groupPeople: 3, joinedCount: 2, groupProgress: 67, stock: 40 },
        { id: 105, name: '有机西兰花2颗', spec: '约400g', description: '有机种植，无农药', groupPrice: 12.80, originalPrice: 18.00, color: '#006400', sales: 220, discount: 7.1, goodReviews: 180, tags: ['有机'], mainTags: ['有机'], supportMixGroup: false, features: [{ icon: '🌿', text: '有机种植' }, { icon: '✅', text: '无农药' }, { icon: '🥦', text: '营养健康' }], groupPeople: 5, joinedCount: 1, groupProgress: 20, stock: 100 },
        { id: 106, name: '新鲜三文鱼500g', spec: '500g/份', description: '挪威进口，刺身级', groupPrice: 68.00, originalPrice: 98.00, color: '#FA8072', sales: 95, discount: 6.9, goodReviews: 80, tags: ['进口'], mainTags: ['进口'], supportMixGroup: true, features: [{ icon: '🇳🇴', text: '挪威进口' }, { icon: '✅', text: '刺身级' }, { icon: '🐟', text: '新鲜空运' }], groupPeople: 5, joinedCount: 3, groupProgress: 60, stock: 25 },
        { id: 107, name: '精品五花肉2斤', spec: '2斤/份', description: '当天屠宰，冷鲜配送', groupPrice: 35.80, originalPrice: 69.80, color: '#FFC0CB', sales: 80, discount: 5.1, goodReviews: 65, tags: ['新鲜'], mainTags: ['新鲜'], supportMixGroup: false, features: [{ icon: '🐷', text: '当天屠宰' }, { icon: '🚚', text: '冷鲜配送' }, { icon: '✅', text: '品质保障' }], groupPeople: 5, joinedCount: 2, groupProgress: 40, stock: 45 },
        { id: 108, name: '土鸡蛋30枚', spec: '30枚/盒', description: '散养土鸡，自然觅食', groupPrice: 19.90, originalPrice: 45.00, color: '#FFD700', sales: 160, discount: 4.4, goodReviews: 130, tags: ['次日达'], mainTags: ['次日达'], supportMixGroup: true, features: [{ icon: '🐔', text: '散养土鸡' }, { icon: '🥚', text: '自然觅食' }, { icon: '✅', text: '营养丰富' }], groupPeople: 3, joinedCount: 2, groupProgress: 67, stock: 60 },
        { id: 109, name: '新鲜大闸蟹6只', spec: '约1.2斤', description: '阳澄湖大闸蟹', groupPrice: 158.00, originalPrice: 238.00, color: '#D2691E', sales: 60, discount: 6.6, goodReviews: 52, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: false, features: [{ icon: '🦀', text: '阳澄湖' }, { icon: '✅', text: '鲜活直达' }, { icon: '🎁', text: '礼盒包装' }], groupPeople: 5, joinedCount: 4, groupProgress: 80, stock: 20 },
        { id: 110, name: '有机胡萝卜2斤', spec: '约500g', description: '有机种植，脆甜可口', groupPrice: 9.90, originalPrice: 15.00, color: '#FF8C00', sales: 280, discount: 6.6, goodReviews: 220, tags: ['有机'], mainTags: ['有机'], supportMixGroup: true, features: [{ icon: '🥕', text: '有机种植' }, { icon: '✅', text: '无农药' }, { icon: '🍊', text: '脆甜可口' }], groupPeople: 3, joinedCount: 2, groupProgress: 67, stock: 120 }
      ],
      2: [
        { id: 201, name: '金龙鱼调和油5L', spec: '5L/桶', description: '物理压榨，营养健康', groupPrice: 59.90, originalPrice: 79.90, color: '#FFD700', sales: 90, discount: 7.5, goodReviews: 75, tags: ['爆款'], mainTags: ['爆款'], supportMixGroup: true, features: [{ icon: '🫒', text: '物理压榨' }, { icon: '✅', text: '营养健康' }, { icon: '🏠', text: '家庭必备' }], groupPeople: 5, joinedCount: 4, groupProgress: 80, stock: 200 },
        { id: 202, name: '东北大米10斤', spec: '10斤/袋', description: '正宗五常稻花香', groupPrice: 29.90, originalPrice: 59.90, color: '#FFFACD', sales: 200, discount: 5.0, goodReviews: 170, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: true, features: [{ icon: '🍚', text: '五常稻花香' }, { icon: '✅', text: '正宗产地' }, { icon: '🏠', text: '家庭必备' }], groupPeople: 5, joinedCount: 3, groupProgress: 60, stock: 150 },
        { id: 203, name: '五常大米5kg', spec: '5kg/袋', description: '香糯可口，营养全面', groupPrice: 45.00, originalPrice: 68.00, color: '#FFF8DC', sales: 190, discount: 6.6, goodReviews: 160, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '🍚', text: '香糯可口' }, { icon: '✅', text: '优质产区' }, { icon: '📦', text: '真空包装' }], groupPeople: 5, joinedCount: 2, groupProgress: 40, stock: 100 },
        { id: 204, name: '农夫山泉24瓶', spec: '550ml×24', description: '天然弱碱性水', groupPrice: 28.00, originalPrice: 35.00, color: '#E0FFFF', sales: 300, discount: 8.0, goodReviews: 260, tags: ['次日达'], mainTags: ['次日达'], supportMixGroup: true, features: [{ icon: '💧', text: '天然弱碱' }, { icon: '🏔️', text: '源头好水' }, { icon: '✅', text: '品质保障' }], groupPeople: 3, joinedCount: 2, groupProgress: 67, stock: 300 },
        { id: 205, name: '蒙牛纯牛奶24盒', spec: '250ml×24', description: '自有牧场，新鲜直达', groupPrice: 48.00, originalPrice: 68.00, color: '#FFFFF0', sales: 180, discount: 7.1, goodReviews: 150, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: true, features: [{ icon: '🐄', text: '自有牧场' }, { icon: '🚚', text: '新鲜直达' }, { icon: '✅', text: '品质保障' }], groupPeople: 5, joinedCount: 3, groupProgress: 60, stock: 80 },
        { id: 206, name: '三只松鼠坚果礼盒', spec: '500g/盒', description: '多种坚果搭配，健康零食', groupPrice: 79.00, originalPrice: 99.00, color: '#8B4513', sales: 85, discount: 8.0, goodReviews: 70, tags: ['送礼'], mainTags: ['送礼'], supportMixGroup: false, features: [{ icon: '🥜', text: '多种坚果' }, { icon: '🎁', text: '精美礼盒' }, { icon: '✅', text: '健康零食' }], groupPeople: 5, joinedCount: 4, groupProgress: 80, stock: 55 },
        { id: 207, name: '李锦记酱油2瓶', spec: '500ml×2', description: '精选黄豆，酿造酱油', groupPrice: 19.90, originalPrice: 28.00, color: '#4B0082', sales: 150, discount: 7.1, goodReviews: 125, tags: [], mainTags: [], supportMixGroup: true, features: [{ icon: '🫘', text: '精选黄豆' }, { icon: '✅', text: '传统酿造' }, { icon: '🏠', text: '厨房必备' }], groupPeople: 3, joinedCount: 2, groupProgress: 67, stock: 120 }
      ],
      3: [
        { id: 301, name: '进口牛排套餐', spec: '200g×2', description: '澳洲进口，原切牛排', groupPrice: 129.90, originalPrice: 199.90, color: '#CD853F', sales: 120, discount: 6.5, goodReviews: 100, tags: ['进口', '热卖'], mainTags: ['进口', '热卖'], supportMixGroup: true, features: [{ icon: '🥩', text: '澳洲进口' }, { icon: '✅', text: '原切牛排' }, { icon: '🚚', text: '冷链配送' }], groupPeople: 5, joinedCount: 3, groupProgress: 60, stock: 40 },
        { id: 302, name: '进口水果礼盒', spec: '组合装', description: '多种进口水果，精致礼盒', groupPrice: 89.90, originalPrice: 129.90, color: '#9932CC', sales: 130, discount: 6.9, goodReviews: 110, tags: ['送礼'], mainTags: ['送礼'], supportMixGroup: false, features: [{ icon: '🍇', text: '多种进口' }, { icon: '🎁', text: '精致礼盒' }, { icon: '✅', text: '新鲜直达' }], groupPeople: 5, joinedCount: 4, groupProgress: 80, stock: 35 },
        { id: 303, name: '新鲜草莓1斤装', spec: '1斤/盒', description: '有机种植，新鲜采摘', groupPrice: 19.90, originalPrice: 29.90, color: '#FF6347', sales: 150, discount: 6.7, goodReviews: 125, tags: ['次日达'], mainTags: ['次日达'], supportMixGroup: true, features: [{ icon: '🍓', text: '有机种植' }, { icon: '✅', text: '新鲜采摘' }, { icon: '🚚', text: '冷链配送' }], groupPeople: 3, joinedCount: 2, groupProgress: 67, stock: 70 },
        { id: 304, name: '有机西兰花2颗', spec: '约400g', description: '有机种植，无农药', groupPrice: 12.80, originalPrice: 18.00, color: '#32CD32', sales: 220, discount: 7.1, goodReviews: 180, tags: ['有机'], mainTags: ['有机'], supportMixGroup: false, features: [{ icon: '🌿', text: '有机种植' }, { icon: '✅', text: '无农药' }, { icon: '🥦', text: '营养健康' }], groupPeople: 5, joinedCount: 1, groupProgress: 20, stock: 90 },
        { id: 305, name: '新鲜三文鱼500g', spec: '500g/份', description: '挪威进口，刺身级', groupPrice: 68.00, originalPrice: 98.00, color: '#FFA07A', sales: 95, discount: 6.9, goodReviews: 80, tags: ['进口'], mainTags: ['进口'], supportMixGroup: true, features: [{ icon: '🇳🇴', text: '挪威进口' }, { icon: '✅', text: '刺身级' }, { icon: '🐟', text: '新鲜空运' }], groupPeople: 5, joinedCount: 3, groupProgress: 60, stock: 28 },
        { id: 306, name: '精品五花肉2斤', spec: '2斤/份', description: '当天屠宰，冷鲜配送', groupPrice: 35.80, originalPrice: 69.80, color: '#FFB6C1', sales: 80, discount: 5.1, goodReviews: 65, tags: ['新鲜'], mainTags: ['新鲜'], supportMixGroup: false, features: [{ icon: '🐷', text: '当天屠宰' }, { icon: '🚚', text: '冷鲜配送' }, { icon: '✅', text: '品质保障' }], groupPeople: 5, joinedCount: 2, groupProgress: 40, stock: 50 },
        { id: 307, name: '土鸡蛋30枚', spec: '30枚/盒', description: '散养土鸡，自然觅食', groupPrice: 19.90, originalPrice: 45.00, color: '#FFE4B5', sales: 160, discount: 4.4, goodReviews: 130, tags: ['次日达'], mainTags: ['次日达'], supportMixGroup: true, features: [{ icon: '🐔', text: '散养土鸡' }, { icon: '🥚', text: '自然觅食' }, { icon: '✅', text: '营养丰富' }], groupPeople: 3, joinedCount: 2, groupProgress: 67, stock: 65 },
        { id: 308, name: '新鲜大闸蟹6只', spec: '约1.2斤', description: '阳澄湖大闸蟹', groupPrice: 158.00, originalPrice: 238.00, color: '#D2691E', sales: 60, discount: 6.6, goodReviews: 52, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: false, features: [{ icon: '🦀', text: '阳澄湖' }, { icon: '✅', text: '鲜活直达' }, { icon: '🎁', text: '礼盒包装' }], groupPeople: 5, joinedCount: 4, groupProgress: 80, stock: 22 }
      ],
      4: [
        { id: 401, name: '运动休闲鞋', spec: '标准尺码', description: '轻便透气，舒适缓震', groupPrice: 199.00, originalPrice: 399.00, color: '#0000FF', sales: 80, discount: 5.0, goodReviews: 65, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: true, features: [{ icon: '👟', text: '轻便透气' }, { icon: '✅', text: '舒适缓震' }, { icon: '🏃', text: '运动必备' }], groupPeople: 5, joinedCount: 3, groupProgress: 60, stock: 45 },
        { id: 402, name: '真皮手提包', spec: '标准款', description: '头层牛皮，时尚简约', groupPrice: 289.00, originalPrice: 499.00, color: '#8B4513', sales: 45, discount: 5.8, goodReviews: 38, tags: ['新品'], mainTags: ['新品'], supportMixGroup: false, features: [{ icon: '👜', text: '头层牛皮' }, { icon: '✅', text: '时尚简约' }, { icon: '🎁', text: '精美礼盒' }], groupPeople: 5, joinedCount: 2, groupProgress: 40, stock: 30 },
        { id: 403, name: '潮流双肩背包', spec: '标准款', description: '防盗设计，多层收纳', groupPrice: 159.00, originalPrice: 259.00, color: '#2F4F4F', sales: 65, discount: 6.1, goodReviews: 52, tags: [], mainTags: [], supportMixGroup: true, features: [{ icon: '🎒', text: '防盗设计' }, { icon: '✅', text: '多层收纳' }, { icon: '🏫', text: '通勤必备' }], groupPeople: 5, joinedCount: 4, groupProgress: 80, stock: 55 },
        { id: 404, name: '男士商务皮带', spec: '标准款', description: '真牛皮扣，自动扣', groupPrice: 89.00, originalPrice: 159.00, color: '#4B3621', sales: 120, discount: 5.6, goodReviews: 98, tags: ['爆款'], mainTags: ['爆款'], supportMixGroup: false, features: [{ icon: '🤵', text: '真牛皮扣' }, { icon: '✅', text: '自动扣设计' }, { icon: '👔', text: '商务必备' }], groupPeople: 5, joinedCount: 3, groupProgress: 60, stock: 80 }
      ],
      5: [
        { id: 501, name: '美的电饭煲', spec: '4L容量', description: '智能预约，一键操作', groupPrice: 259.00, originalPrice: 399.00, color: '#C0C0C0', sales: 120, discount: 6.5, goodReviews: 100, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: true, features: [{ icon: '🍚', text: '智能预约' }, { icon: '✅', text: '一键操作' }, { icon: '🏠', text: '家庭必备' }], groupPeople: 5, joinedCount: 4, groupProgress: 80, stock: 40 },
        { id: 502, name: '小米空气净化器', spec: '标准版', description: '高效除霾，静音设计', groupPrice: 599.00, originalPrice: 899.00, color: '#FFFFFF', sales: 60, discount: 6.7, goodReviews: 50, tags: ['新品'], mainTags: ['新品'], supportMixGroup: false, features: [{ icon: '💨', text: '高效除霾' }, { icon: '✅', text: '静音设计' }, { icon: '🏠', text: '健康生活' }], groupPeople: 5, joinedCount: 2, groupProgress: 40, stock: 25 },
        { id: 503, name: '九阳破壁机', spec: '1.75L容量', description: '多功能料理，一机多用', groupPrice: 399.00, originalPrice: 599.00, color: '#FF4500', sales: 85, discount: 6.7, goodReviews: 72, tags: [], mainTags: [], supportMixGroup: true, features: [{ icon: '🧃', text: '多功能料理' }, { icon: '✅', text: '一机多用' }, { icon: '🏠', text: '厨房神器' }], groupPeople: 5, joinedCount: 3, groupProgress: 60, stock: 35 },
        { id: 504, name: '戴森吹风机', spec: '标准版', description: '智能温控，快速干发', groupPrice: 2299.00, originalPrice: 2990.00, color: '#FF69B4', sales: 35, discount: 7.7, goodReviews: 32, tags: ['进口'], mainTags: ['进口'], supportMixGroup: false, features: [{ icon: '💇', text: '智能温控' }, { icon: '✅', text: '快速干发' }, { icon: '✨', text: '护发养发' }], groupPeople: 5, joinedCount: 2, groupProgress: 40, stock: 15 }
      ],
      6: [
        { id: 601, name: '北欧风格台灯', spec: '标准款', description: '简约设计，护眼灯光', groupPrice: 129.00, originalPrice: 199.00, color: '#F5DEB3', sales: 35, discount: 6.5, goodReviews: 28, tags: ['新品'], mainTags: ['新品'], supportMixGroup: true, features: [{ icon: '💡', text: '护眼灯光' }, { icon: '✅', text: '简约设计' }, { icon: '🏠', text: '北欧风格' }], groupPeople: 5, joinedCount: 3, groupProgress: 60, stock: 40 },
        { id: 602, name: '简约窗帘套装', spec: '2米款', description: '遮光隔热，易清洗', groupPrice: 199.00, originalPrice: 299.00, color: '#87CEEB', sales: 28, discount: 6.7, goodReviews: 22, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '🪟', text: '遮光隔热' }, { icon: '✅', text: '易清洗' }, { icon: '🏠', text: '简约风格' }], groupPeople: 5, joinedCount: 2, groupProgress: 40, stock: 30 },
        { id: 603, name: '创意收纳盒', spec: '套装', description: '桌面收纳，整洁有序', groupPrice: 49.00, originalPrice: 79.00, color: '#98FB98', sales: 85, discount: 6.2, goodReviews: 68, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: true, features: [{ icon: '📦', text: '桌面收纳' }, { icon: '✅', text: '整洁有序' }, { icon: '🏠', text: '家居必备' }], groupPeople: 3, joinedCount: 2, groupProgress: 67, stock: 100 },
        { id: 604, name: '装饰画套装', spec: '3幅组合', description: '现代简约，客厅卧室', groupPrice: 89.00, originalPrice: 159.00, color: '#DDA0DD', sales: 42, discount: 5.6, goodReviews: 35, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '🖼️', text: '现代简约' }, { icon: '✅', text: '客厅卧室' }, { icon: '🎨', text: '艺术氛围' }], groupPeople: 5, joinedCount: 3, groupProgress: 60, stock: 50 }
      ],
      7: [
        { id: 701, name: '不锈钢水龙头', spec: '标准款', description: '304不锈钢，防锈耐用', groupPrice: 89.00, originalPrice: 149.00, color: '#C0C0C0', sales: 55, discount: 6.0, goodReviews: 45, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: true, features: [{ icon: '🔧', text: '304不锈钢' }, { icon: '✅', text: '防锈耐用' }, { icon: '🚿', text: '防溅设计' }], groupPeople: 5, joinedCount: 4, groupProgress: 80, stock: 60 },
        { id: 702, name: '电动工具套装', spec: '全套配件', description: '多功能电钻，家用便捷', groupPrice: 359.00, originalPrice: 599.00, color: '#FFD700', sales: 22, discount: 6.0, goodReviews: 18, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '🔩', text: '多功能电钻' }, { icon: '✅', text: '全套配件' }, { icon: '🏠', text: '家用便捷' }], groupPeople: 5, joinedCount: 2, groupProgress: 40, stock: 25 },
        { id: 703, name: 'LED吸顶灯', spec: '48W', description: '现代简约，客厅卧室', groupPrice: 129.00, originalPrice: 199.00, color: '#FFFFE0', sales: 65, discount: 6.5, goodReviews: 52, tags: ['新品'], mainTags: ['新品'], supportMixGroup: true, features: [{ icon: '💡', text: 'LED光源' }, { icon: '✅', text: '现代简约' }, { icon: '🏠', text: '客厅卧室' }], groupPeople: 5, joinedCount: 3, groupProgress: 60, stock: 45 },
        { id: 704, name: '感应开关插座', spec: '套装', description: '智能家居，便捷生活', groupPrice: 59.00, originalPrice: 99.00, color: '#E6E6FA', sales: 38, discount: 6.0, goodReviews: 30, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '⚡', text: '感应开关' }, { icon: '✅', text: '智能家居' }, { icon: '🏠', text: '便捷生活' }], groupPeople: 3, joinedCount: 2, groupProgress: 67, stock: 70 }
      ],
      8: [
        { id: 801, name: '老板油烟机', spec: '顶吸式', description: '大吸力，低噪音', groupPrice: 1299.00, originalPrice: 1999.00, color: '#696969', sales: 40, discount: 6.5, goodReviews: 32, tags: ['热卖'], mainTags: ['热卖'], supportMixGroup: true, features: [{ icon: '💨', text: '大吸力' }, { icon: '✅', text: '低噪音' }, { icon: '🏠', text: '厨房必备' }], groupPeople: 5, joinedCount: 3, groupProgress: 60, stock: 20 },
        { id: 802, name: '九阳豆浆机', spec: '1.2L容量', description: '一键清洗，智能预约', groupPrice: 299.00, originalPrice: 459.00, color: '#FFA500', sales: 75, discount: 6.5, goodReviews: 62, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '🥛', text: '一键清洗' }, { icon: '✅', text: '智能预约' }, { icon: '🏠', text: '健康早餐' }], groupPeople: 5, joinedCount: 4, groupProgress: 80, stock: 35 },
        { id: 803, name: '美的燃气灶', spec: '双眼款', description: '大火力，一级能效', groupPrice: 899.00, originalPrice: 1399.00, color: '#2F4F4F', sales: 50, discount: 6.4, goodReviews: 42, tags: ['新品'], mainTags: ['新品'], supportMixGroup: true, features: [{ icon: '🔥', text: '大火力' }, { icon: '✅', text: '一级能效' }, { icon: '🏠', text: '厨房必备' }], groupPeople: 5, joinedCount: 2, groupProgress: 40, stock: 25 },
        { id: 804, name: '厨房置物架', spec: '多层款', description: '太空铝材质，防水防锈', groupPrice: 139.00, originalPrice: 219.00, color: '#C9C9C9', sales: 68, discount: 6.3, goodReviews: 55, tags: [], mainTags: [], supportMixGroup: false, features: [{ icon: '🔧', text: '太空铝材质' }, { icon: '✅', text: '防水防锈' }, { icon: '🏠', text: '厨房收纳' }], groupPeople: 5, joinedCount: 3, groupProgress: 60, stock: 50 }
      ]
    }
  }
})