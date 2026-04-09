const { get, post, put, del } = require('../utils/request');
const config = require('../config');

const api = {

  home: {
    getHotProducts(params) {
      return get(config.api.home.hotProducts, params);
    },

    getFreshProducts(params) {
      return get(config.api.home.freshProducts, params);
    },

    getBanners() {
      return get(config.api.home.banners);
    },

    getCategories() {
      return get(config.api.home.categories);
    }
  },

  product: {
    getList(params) {
      return get(config.api.product.list, params);
    },

    getDetail(id) {
      const url = config.api.product.detail.replace(':id', id);
      return get(url);
    }
  },

  order: {
    getList(params) {
      return get(config.api.order.list, params);
    },

    getDetail(id) {
      const url = config.api.order.detail.replace(':id', id);
      return get(url);
    },

    create(orderData) {
      return post(config.api.order.create, orderData);
    },

    cancel(id) {
      const url = config.api.order.cancel.replace(':id', id);
      return post(url);
    },

    getStats(params) {
      return get(config.api.order.stats, params);
    }
  },

  cart: {
    getList() {
      return get(config.api.cart.list);
    },

    add(cartData) {
      return post(config.api.cart.add, cartData);
    },

    update(id, data) {
      const url = config.api.cart.update.replace(':id', id);
      return put(url, data);
    },

    remove(id) {
      const url = config.api.cart.remove.replace(':id', id);
      return del(url);
    }
  },

  address: {
    getList() {
      return get(config.api.address.list);
    },

    create(addressData) {
      return post(config.api.address.create, addressData);
    },

    update(id, data) {
      const url = config.api.address.update.replace(':id', id);
      return put(url, data);
    },

    delete(id) {
      const url = config.api.address.delete.replace(':id', id);
      return del(url);
    },

    setDefault(id) {
      const url = config.api.address.default.replace(':id', id);
      return put(url);
    }
  },

  coupon: {
    getList(params) {
      return get(config.api.coupon.list, params);
    },

    receive(id) {
      const url = config.api.coupon.receive.replace(':id', id);
      return post(url);
    }
  },

  groupBuy: {
    getList(params) {
      return get(config.api.groupBuy.list, params);
    },

    join(id, data) {
      const url = config.api.groupBuy.join.replace(':id', id);
      return post(url, data);
    },

    getDetail(id) {
      const url = config.api.groupBuy.detail.replace(':id', id);
      return get(url);
    }
  },

  seckill: {
    getList() {
      return get(config.api.seckill.list);
    },

    buy(id, data) {
      const url = config.api.seckill.buy.replace(':id', id);
      return post(url, data);
    }
  },

  promoter: {
    getInfo() {
      return get(config.api.promoter.info);
    },

    getCommission(params) {
      return get(config.api.promoter.commission, params);
    },

    getTeam(params) {
      return get(config.api.promoter.team, params);
    },

    getOrders(params) {
      return get(config.api.promoter.orders, params);
    },

    withdraw(data) {
      return post(config.api.promoter.withdraw, data);
    }
  },

  merchant: {
    getInfo() {
      return get(config.api.merchant.info);
    },

    getProducts(params) {
      return get(config.api.merchant.products, params);
    },

    getOrders(params) {
      return get(config.api.merchant.orders, params);
    },

    getStats(params) {
      return get(config.api.merchant.stats, params);
    },

    getFinance(params) {
      return get(config.api.merchant.finance, params);
    }
  }

};

module.exports = api;