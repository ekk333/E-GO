module.exports = {
  env: 'development',

  baseUrl: 'http://localhost:3000/api',

  api: {
    auth: {
      login: '/auth/login',
      register: '/auth/register',
      refreshToken: '/auth/refresh-token',
      profile: '/auth/profile',
      logout: '/auth/logout'
    },
    product: {
      list: '/admin/products',
      detail: '/admin/products/:id'
    },
    order: {
      list: '/admin/orders',
      detail: '/admin/orders/:id',
      create: '/admin/orders',
      cancel: '/admin/orders/:id/cancel',
      stats: '/admin/orders/stats'
    },
    user: {
      profile: '/auth/profile',
      updateProfile: '/auth/profile'
    },

    home: {
      hotProducts: '/home/hot-products',
      freshProducts: '/home/fresh-products',
      banners: '/home/banners',
      categories: '/home/categories'
    },

    cart: {
      list: '/cart',
      add: '/cart',
      update: '/cart/:id',
      remove: '/cart/:id'
    },

    address: {
      list: '/address',
      create: '/address',
      update: '/address/:id',
      delete: '/address/:id',
      default: '/address/default'
    },

    coupon: {
      list: '/coupons',
      receive: '/coupons/:id/receive'
    },

    groupBuy: {
      list: '/group-buying',
      join: '/group-buying/:id/join',
      detail: '/group-buying/:id'
    },

    seckill: {
      list: '/seckill',
      buy: '/seckill/:id/buy'
    },

    promoter: {
      info: '/promoter/info',
      commission: '/promoter/commission',
      team: '/promoter/team',
      orders: '/promoter/orders',
      withdraw: '/promoter/withdraw'
    },

    merchant: {
      info: '/merchant/info',
      products: '/merchant/products',
      orders: '/merchant/orders',
      stats: '/merchant/stats',
      finance: '/merchant/finance'
    }
  },

  uploadUrl: 'http://localhost:3000/api/upload',

  timeout: 30000
};