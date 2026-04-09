const app = getApp();

Page({
  data: {
    serviceId: null,
    service: {},
    merchant: {},
    catalog: 'fresh',
    catalogMap: {
      'fresh': '体能教培',
      'home': '家政维护',
      'car': '爱车养护',
      'decor': '家居装饰'
    },
    reviews: [],
    dateList: [],
    timeList: [],
    selectedDate: null,
    selectedDateDisplay: '',
    selectedTime: null,
    selectedSlot: null,
    formData: {
      userName: '',
      userPhone: '',
      address: '',
      remark: ''
    },
    showBookingModal: false,
    showResultModal: false,
    resultType: 'success',
    resultTitle: '',
    resultMessage: '',
    bookingId: '',
    isBooking: false
  },

  onLoad(options) {
    const serviceId = parseInt(options.id) || 2001;
    this.setData({ serviceId });
    this.loadServiceDetail(serviceId);
    this.initDateSelector();
  },

  loadServiceDetail(serviceId) {
    const service = app.getProductById(serviceId);
    const merchantData = this.getMerchantByServiceId(serviceId);

    if (service) {
      this.setData({
        service: {
          id: service.id,
          name: service.name,
          description: service.description,
          price: service.groupPrice || service.originalPrice,
          sales: service.sales,
          rating: 4.8,
          catalog: service.catalog || 'fresh',
          color: service.color || '#4169E1'
        },
        merchant: merchantData,
        reviews: this.getReviewsData(serviceId),
        catalog: service.catalog || 'fresh'
      });
    } else {
      const defaultService = app.getProductById(2001);
      if (defaultService) {
        this.setData({
          service: {
            id: defaultService.id,
            name: defaultService.name,
            description: defaultService.description,
            price: defaultService.groupPrice,
            sales: defaultService.sales,
            rating: 4.8,
            catalog: defaultService.catalog || 'fresh',
            color: defaultService.color || '#4169E1'
          },
          merchant: merchantData,
          reviews: this.getReviewsData(2001)
        });
      }
    }
  },

  getMerchantByServiceId(serviceId) {
    const merchants = {
      2001: { id: 1, name: '鲜达海鲜专营店', phone: '138-0000-0001', rating: 4.9, avatarColor: '#4169E1' },
      2002: { id: 2, name: '绿野有机农场', phone: '138-0000-0002', rating: 4.8, avatarColor: '#228B22' },
      2003: { id: 3, name: '进口水果专营店', phone: '138-0000-0003', rating: 4.7, avatarColor: '#9932CC' },
      2004: { id: 4, name: '牛羊肉专营店', phone: '138-0000-0004', rating: 4.9, avatarColor: '#DC143C' },
      2005: { id: 5, name: '鲜活水产配送', phone: '138-0000-0005', rating: 4.8, avatarColor: '#20B2AA' },
      2006: { id: 6, name: '有机蛋类专营', phone: '138-0000-0006', rating: 4.7, avatarColor: '#FFD700' },
      2007: { id: 7, name: '时令鲜果配送', phone: '138-0000-0007', rating: 4.9, avatarColor: '#FF6347' },
      2008: { id: 8, name: '洁净家政服务公司', phone: '138-0000-0008', rating: 4.7, avatarColor: '#87CEEB' },
      2009: { id: 9, name: '速修家电维修中心', phone: '138-0000-0009', rating: 4.9, avatarColor: '#F0E68C' },
      2010: { id: 10, name: '管道疏通服务', phone: '138-0000-0010', rating: 4.8, avatarColor: '#DDA0DD' },
      2011: { id: 11, name: '空调清洗专家', phone: '138-0000-0011', rating: 4.7, avatarColor: '#98FB98' },
      2012: { id: 12, name: '水电维修服务', phone: '138-0000-0012', rating: 4.9, avatarColor: '#FFA500' },
      2013: { id: 13, name: '家具安装服务', phone: '138-0000-0013', rating: 4.8, avatarColor: '#8B4513' },
      2014: { id: 14, name: '除虫灭鼠服务', phone: '138-0000-0014', rating: 4.7, avatarColor: '#556B2F' },
      2015: { id: 15, name: '车之翼汽车养护', phone: '138-0000-0015', rating: 4.8, avatarColor: '#696969' },
      2016: { id: 16, name: '汽车美容服务', phone: '138-0000-0016', rating: 4.7, avatarColor: '#4682B4' },
      2017: { id: 17, name: '轮胎更换服务', phone: '138-0000-0017', rating: 4.9, avatarColor: '#2F4F4F' },
      2018: { id: 18, name: '汽车喷漆服务', phone: '138-0000-0018', rating: 4.8, avatarColor: '#FF69B4' },
      2019: { id: 19, name: '汽车贴膜服务', phone: '138-0000-0019', rating: 4.7, avatarColor: '#87CEFA' },
      2020: { id: 20, name: '道路救援服务', phone: '138-0000-0020', rating: 4.9, avatarColor: '#FFD700' },
      2021: { id: 21, name: '汽车改装服务', phone: '138-0000-0021', rating: 4.8, avatarColor: '#DC143C' },
      2022: { id: 22, name: '尚品软装设计工作室', phone: '138-0000-0022', rating: 4.9, avatarColor: '#FFB6C1' },
      2023: { id: 23, name: '家具定制服务', phone: '138-0000-0023', rating: 4.8, avatarColor: '#DEB887' },
      2024: { id: 24, name: '窗帘定制安装', phone: '138-0000-0024', rating: 4.7, avatarColor: '#D8BFD8' },
      2025: { id: 25, name: '墙面翻新服务', phone: '138-0000-0025', rating: 4.8, avatarColor: '#E6E6FA' },
      2026: { id: 26, name: '地板安装服务', phone: '138-0000-0026', rating: 4.9, avatarColor: '#D2691E' },
      2027: { id: 27, name: '灯具安装服务', phone: '138-0000-0027', rating: 4.7, avatarColor: '#FFFACD' },
      2028: { id: 28, name: '智能家居安装', phone: '138-0000-0028', rating: 4.8, avatarColor: '#00CED1' }
    };
    return merchants[serviceId] || merchants[2001];
  },

  getReviewsData(serviceId) {
    return [
      { id: 1, userName: '张先生', avatarColor: '#FFB6C1', rating: 5, content: '服务非常专业，师傅准时上门，效果很好！', createTime: '2024-01-15' },
      { id: 2, userName: '李女士', avatarColor: '#87CEEB', rating: 5, content: '态度很好，价格合理，下次还来！', createTime: '2024-01-14' },
      { id: 3, userName: '王先生', avatarColor: '#98FB98', rating: 4, content: '整体不错，效率很高，推荐！', createTime: '2024-01-13' }
    ];
  },

  initDateSelector() {
    const today = new Date();
    const dateList = [];
    const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const currentHour = today.getHours();

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      const isToday = i === 0;
      const disabled = isToday && currentHour >= 18;

      dateList.push({
        dateStr: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
        dayName: dayNames[date.getDay()],
        day: date.getDate(),
        month: date.getMonth() + 1,
        isToday,
        disabled,
        isWeekend: date.getDay() === 0 || date.getDay() === 6
      });
    }

    this.setData({ dateList });

    if (dateList[0] && !dateList[0].disabled) {
      this.selectDate({ currentTarget: { dataset: { index: 0 } } });
    } else if (dateList[1]) {
      this.selectDate({ currentTarget: { dataset: { index: 1 } } });
    }
  },

  selectDate(e) {
    const index = e.currentTarget.dataset.index;
    const dateItem = this.data.dateList[index];

    if (dateItem.disabled) return;

    const timeSlots = this.generateTimeSlotsForDate(dateItem);
    const selectedDateDisplay = `${dateItem.month}月${dateItem.day}日 ${dateItem.dayName}`;

    this.setData({
      selectedDate: dateItem.dateStr,
      selectedDateDisplay,
      timeList: timeSlots,
      selectedTime: null,
      selectedSlot: null
    });
  },

  generateTimeSlotsForDate(dateItem) {
    const today = new Date();
    const isToday = dateItem.isToday;
    const currentHour = today.getHours();

    const timeRanges = [
      { label: '上午', slots: ['09:00', '10:00', '11:00'] },
      { label: '下午', slots: ['14:00', '15:00', '16:00', '17:00'] },
      { label: '晚上', slots: ['18:00', '19:00', '20:00'] }
    ];

    const result = [];
    timeRanges.forEach(range => {
      range.slots.forEach(time => {
        let disabled = false;
        if (isToday) {
          const hour = parseInt(time.split(':')[0]);
          disabled = hour <= currentHour;
        }
        result.push({
          time,
          disabled,
          period: range.label
        });
      });
    });

    return result;
  },

  selectTime(e) {
    const index = e.currentTarget.dataset.index;
    const timeItem = this.data.timeList[index];

    if (timeItem.disabled) return;

    const selectedDateItem = this.data.dateList.find(d => d.dateStr === this.data.selectedDate);
    const selectedSlot = {
      id: `${this.data.selectedDate}-${timeItem.time}`,
      date: `${selectedDateItem.month}月${selectedDateItem.day}日 ${selectedDateItem.dayName}`,
      time: timeItem.time,
      selected: true
    };

    this.setData({
      selectedTime: timeItem.time,
      selectedSlot
    });
  },

  onInputChange(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({
      [`formData.${field}`]: e.detail.value
    });
  },

  onConsult() {
    wx.makePhoneCall({
      phoneNumber: this.data.merchant.phone.replace(/-/g, ''),
      fail: () => {
        wx.showToast({ title: '拨打失败', icon: 'none' });
      }
    });
  },

  callMerchant() {
    this.onConsult();
  },

  onBookAppointment() {
    const { formData, selectedSlot } = this.data;

    if (!formData.userName) {
      wx.showToast({ title: '请输入联系人', icon: 'none' });
      return;
    }
    if (!formData.userPhone) {
      wx.showToast({ title: '请输入联系电话', icon: 'none' });
      return;
    }
    if (!/^1[3-9]\d{9}$/.test(formData.userPhone)) {
      wx.showToast({ title: '请输入正确手机号', icon: 'none' });
      return;
    }
    if (!formData.address) {
      wx.showToast({ title: '请输入服务地址', icon: 'none' });
      return;
    }
    if (!selectedSlot) {
      wx.showToast({ title: '请选择预约时间', icon: 'none' });
      return;
    }

    this.setData({ showBookingModal: true });
  },

  closeBookingModal() {
    this.setData({ showBookingModal: false });
  },

  confirmBooking() {
    if (this.data.isBooking) return;

    this.setData({ isBooking: true });

    setTimeout(() => {
      const bookingId = `BK${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

      const bookingInfo = {
        bookingId,
        serviceId: this.data.serviceId,
        serviceName: this.data.service.name,
        merchantId: this.data.merchant.id,
        merchantName: this.data.merchant.name,
        merchantPhone: this.data.merchant.phone,
        appointmentTime: `${this.data.selectedSlot.date} ${this.data.selectedSlot.time}`,
        userName: this.data.formData.userName,
        userPhone: this.data.formData.userPhone,
        address: this.data.formData.address,
        remark: this.data.formData.remark,
        price: this.data.service.price,
        status: 'pending',
        createTime: new Date().toISOString()
      };

      const bookings = wx.getStorageSync('bookings') || [];
      bookings.unshift(bookingInfo);
      wx.setStorageSync('bookings', bookings);

      this.setData({
        isBooking: false,
        showBookingModal: false,
        showResultModal: true,
        resultType: 'success',
        resultTitle: '预约成功',
        resultMessage: '您的预约已提交，商家将尽快与您联系确认',
        bookingId
      });

      wx.showToast({ title: '预约成功', icon: 'success' });
    }, 1500);
  },

  closeResultModal() {
    this.setData({ showResultModal: false });
  },

  viewBookingDetail() {
    const bookingId = this.data.bookingId;
    this.closeResultModal();
    wx.navigateTo({
      url: `/pages/booking/detail?bookingId=${bookingId}`
    });
  },

  viewAllReviews() {
    wx.showToast({ title: '查看全部评价', icon: 'none' });
  }
});