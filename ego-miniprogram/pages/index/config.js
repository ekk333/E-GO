module.exports = {
  modules: ['products', 'activities'],
  api: {
    hotProducts: '/api/home/hot-products',
    freshProducts: '/api/home/fresh-products',
    activities: '/api/home/activities',
    userInfo: '/api/user/info'
  },
  products: {
    hot: { title: '今日爆款', pageSize: 6 },
    fresh: { title: '新鲜直达', pageSize: 6 }
  },
  activities: {
    maxCount: 3,
    types: ['relay', 'boost', 'neighbor-group']
  },
  countdown: {
    interval: 1000
  }
}
