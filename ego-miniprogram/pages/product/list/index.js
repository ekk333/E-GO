Page({
  data: {
    searchKey: '',
    products: [],
    suggestions: [],
    selectedProduct: null,
    loading: false,
    hasSearched: false,
    showSuggestion: false,
    page: 1,
    pageSize: 20,
    hasMore: true,
    totalCount: 0,
    sortType: 'default',
    priceOrder: 'desc'
  },

  onLoad(options) {
    if (options.search) {
      const searchKey = decodeURIComponent(options.search);
      this.setData({ searchKey });
      this.loadSuggestions(searchKey);
    }
  },

  onSearchInput(e) {
    const value = e.detail.value;
    this.setData({ 
      searchKey: value,
      selectedProduct: null
    });

    if (value.trim()) {
      this.loadSuggestions(value);
    } else {
      this.setData({
        showSuggestion: false,
        suggestions: [],
        products: []
      });
    }
  },

  onSearchFocus() {
    if (this.data.searchKey && this.data.suggestions.length > 0) {
      this.setData({ showSuggestion: true });
    }
  },

  onClearInput() {
    this.setData({
      searchKey: '',
      suggestions: [],
      showSuggestion: false,
      products: [],
      selectedProduct: null,
      hasSearched: false
    });
  },

  onSuggestionTap(e) {
    const { id, name } = e.currentTarget.dataset;
    const product = this.data.suggestions.find(p => p.id === id) || 
                    this.data.products.find(p => p.id === id);
    
    if (product) {
      this.setData({
        searchKey: product.name,
        showSuggestion: false,
        selectedProduct: product,
        hasSearched: true
      });
    }
  },

  onSearchConfirm(e) {
    const keyword = e.detail.value.trim();
    if (keyword) {
      this.setData({ showSuggestion: false });
      this.doSearch(keyword);
    }
  },

  doSearch(keyword) {
    if (!keyword) return;

    this.setData({
      hasSearched: true,
      loading: true,
      page: 1,
      products: []
    });

    this.searchProducts(keyword);
  },

  searchProducts(keyword) {
    this.setData({ loading: true });

    const api = require('../../api/index');

    api.product.getList({
      search: keyword,
      page: this.data.page,
      pageSize: this.data.pageSize
    }).then(res => {
      this.setData({ loading: false, hasSearched: true });

      if (res.data && res.data.list && res.data.list.length > 0) {
        const formattedProducts = res.data.list.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          color: this.generateColor(item.name)
        }));

        this.setData({
          products: this.data.page === 1 ? formattedProducts : [...this.data.products, ...formattedProducts],
          totalCount: res.data.total || formattedProducts.length,
          hasMore: res.data.list.length >= this.data.pageSize
        });
      } else {
        this.loadMockProducts(keyword);
      }
    }).catch(() => {
      this.setData({ loading: false, hasSearched: true });
      this.loadMockProducts(keyword);
    });
  },

  loadSuggestions(keyword) {
    const app = getApp();
    const allProducts = app.globalData.homepageProducts || [];

    const searchKey = keyword.toLowerCase();
    const filtered = allProducts
      .filter(p => p.name.toLowerCase().includes(searchKey))
      .slice(0, 6)
      .map(item => ({
        id: item.id || Math.random(),
        name: item.name,
        price: item.price || '99.00',
        color: item.color || this.generateColor(item.name)
      }));

    this.setData({
      suggestions: filtered,
      showSuggestion: filtered.length > 0
    });
  },

  loadMockProducts(keyword) {
    const app = getApp();
    const allProducts = app.globalData.homepageProducts || [];

    const searchKey = keyword.toLowerCase();
    let filtered = allProducts.filter(p =>
      p.name.toLowerCase().includes(searchKey)
    );

    if (this.data.sortType === 'sales') {
      filtered.sort((a, b) => (b.sales || 0) - (a.sales || 0));
    } else if (this.data.sortType === 'price') {
      filtered.sort((a, b) => {
        const priceA = parseFloat(a.price) || 0;
        const priceB = parseFloat(b.price) || 0;
        return this.data.priceOrder === 'asc' ? priceA - priceB : priceB - priceA;
      });
    }

    const start = (this.data.page - 1) * this.data.pageSize;
    const end = start + this.data.pageSize;
    const pagedProducts = filtered.slice(start, end);

    const formatted = pagedProducts.map(item => ({
      id: item.id || Math.random(),
      name: item.name,
      price: item.price || '99.00',
      color: item.color || this.generateColor(item.name)
    }));

    this.setData({
      products: this.data.page === 1 ? formatted : [...this.data.products, ...formatted],
      totalCount: filtered.length,
      hasMore: end < filtered.length,
      loading: false
    });
  },

  onSortChange(e) {
    const type = e.currentTarget.dataset.type;

    let sortType = type;
    let priceOrder = this.data.priceOrder;

    if (type === 'price') {
      priceOrder = this.data.sortType === 'price' ? (this.data.priceOrder === 'asc' ? 'desc' : 'asc') : 'desc';
    }

    this.setData({
      sortType,
      priceOrder,
      page: 1,
      products: []
    });

    if (this.data.searchKey) {
      this.searchProducts(this.data.searchKey);
    }
  },

  onAddToCart() {
    wx.showToast({
      title: '已加入购物车',
      icon: 'success'
    });
  },

  generateColor(name) {
    const colors = ['#FFB6C1', '#87CEEB', '#98FB98', '#DDA0DD', '#F0E68C', '#ADD8E6'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = ((hash << 5) - hash) + name.charCodeAt(i);
      hash = hash & hash;
    }
    return colors[Math.abs(hash) % colors.length];
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading && this.data.searchKey && !this.data.showSuggestion) {
      this.setData({ page: this.data.page + 1 });
      this.searchProducts(this.data.searchKey);
    }
  }
});