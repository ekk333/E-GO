const app = getApp();

const PROVINCES = [
  '北京市', '天津市', '河北省', '山西省', '内蒙古自治区',
  '辽宁省', '吉林省', '黑龙江省', '上海市', '江苏省',
  '浙江省', '安徽省', '福建省', '江西省', '山东省',
  '河南省', '湖北省', '湖南省', '广东省', '广西壮族自治区',
  '海南省', '重庆市', '四川省', '贵州省', '云南省',
  '西藏自治区', '陕西省', '甘肃省', '青海省', '宁夏回族自治区',
  '新疆维吾尔自治区', '台湾省', '香港特别行政区', '澳门特别行政区'
];

const CITY_DATA = {
  '北京市': ['北京市'],
  '天津市': ['天津市'],
  '河北省': ['石家庄市', '唐山市', '秦皇岛市', '邯郸市', '邢台市', '保定市', '张家口市', '承德市', '沧州市', '廊坊市', '衡水市'],
  '山西省': ['太原市', '大同市', '阳泉市', '长治市', '晋城市', '朔州市', '晋中市', '运城市', '忻州市', '临汾市', '吕梁市'],
  '内蒙古自治区': ['呼和浩特市', '包头市', '乌海市', '赤峰市', '通辽市', '鄂尔多斯市', '呼伦贝尔市', '巴彦淖尔市', '乌兰察布市'],
  '辽宁省': ['沈阳市', '大连市', '鞍山市', '抚顺市', '本溪市', '丹东市', '锦州市', '营口市', '阜新市', '辽阳市', '盘锦市', '铁岭市', '朝阳市', '葫芦岛市'],
  '吉林省': ['长春市', '吉林市', '四平市', '辽源市', '通化市', '白山市', '松原市', '白城市'],
  '黑龙江省': ['哈尔滨市', '齐齐哈尔市', '鸡西市', '鹤岗市', '双鸭山市', '大庆市', '伊春市', '佳木斯市', '七台河市', '牡丹江市', '黑河市', '绥化市'],
  '上海市': ['上海市'],
  '江苏省': ['南京市', '无锡市', '徐州市', '常州市', '苏州市', '南通市', '连云港市', '淮安市', '盐城市', '扬州市', '镇江市', '泰州市', '宿迁市'],
  '浙江省': ['杭州市', '宁波市', '温州市', '嘉兴市', '湖州市', '绍兴市', '金华市', '衢州市', '舟山市', '台州市', '丽水市'],
  '安徽省': ['合肥市', '芜湖市', '蚌埠市', '淮南市', '马鞍山市', '淮北市', '铜陵市', '安庆市', '黄山市', '滁州市', '阜阳市', '宿州市', '六安市', '亳州市', '池州市', '宣城市'],
  '福建省': ['福州市', '厦门市', '莆田市', '三明市', '泉州市', '漳州市', '南平市', '龙岩市', '宁德市'],
  '江西省': ['南昌市', '景德镇市', '萍乡市', '九江市', '新余市', '鹰潭市', '赣州市', '吉安市', '宜春市', '抚州市', '上饶市'],
  '山东省': ['济南市', '青岛市', '淄博市', '枣庄市', '东营市', '烟台市', '潍坊市', '济宁市', '泰安市', '威海市', '日照市', '临沂市', '德州市', '聊城市', '滨州市', '菏泽市'],
  '河南省': ['郑州市', '开封市', '洛阳市', '平顶山市', '安阳市', '鹤壁市', '新乡市', '焦作市', '濮阳市', '许昌市', '漯河市', '三门峡市', '南阳市', '商丘市', '信阳市', '周口市', '驻马店市'],
  '湖北省': ['武汉市', '黄石市', '十堰市', '宜昌市', '襄阳市', '鄂州市', '荆门市', '孝感市', '荆州市', '黄冈市', '咸宁市', '随州市'],
  '湖南省': ['长沙市', '株洲市', '湘潭市', '衡阳市', '邵阳市', '岳阳市', '常德市', '张家界市', '益阳市', '郴州市', '永州市', '怀化市', '娄底市'],
  '广东省': ['广州市', '深圳市', '珠海市', '汕头市', '佛山市', '韶关市', '湛江市', '肇庆市', '江门市', '茂名市', '惠州市', '梅州市', '汕尾市', '河源市', '阳江市', '清远市', '东莞市', '中山市', '潮州市', '揭阳市', '云浮市'],
  '广西壮族自治区': ['南宁市', '柳州市', '桂林市', '梧州市', '北海市', '防城港市', '钦州市', '贵港市', '玉林市', '百色市', '贺州市', '河池市', '来宾市', '崇左市'],
  '海南省': ['海口市', '三亚市', '三沙市', '儋州市'],
  '重庆市': ['重庆市'],
  '四川省': ['成都市', '自贡市', '攀枝花市', '泸州市', '德阳市', '绵阳市', '广元市', '遂宁市', '内江市', '乐山市', '南充市', '眉山市', '宜宾市', '广安市', '达州市', '雅安市', '巴中市', '资阳市'],
  '贵州省': ['贵阳市', '六盘水市', '遵义市', '安顺市', '毕节市', '铜仁市', '黔西南布依族苗族自治州', '黔东南苗族侗族自治州', '黔南布依族苗族自治州'],
  '云南省': ['昆明市', '曲靖市', '玉溪市', '保山市', '昭通市', '丽江市', '普洱市', '临沧市', '楚雄彝族自治州', '红河哈尼族彝族自治州', '文山壮族苗族自治州', '西双版纳傣族自治州', '大理白族自治州', '德宏傣族景颇族自治州', '怒江傈僳族自治州', '迪庆藏族自治州'],
  '西藏自治区': ['拉萨市', '日喀则市', '昌都市', '林芝市', '山南市', '那曲市', '阿里地区'],
  '陕西省': ['西安市', '铜川市', '宝鸡市', '咸阳市', '渭南市', '延安市', '汉中市', '榆林市', '安康市', '商洛市'],
  '甘肃省': ['兰州市', '嘉峪关市', '金昌市', '白银市', '天水市', '武威市', '张掖市', '平凉市', '酒泉市', '庆阳市', '定西市', '陇南市'],
  '青海省': ['西宁市', '海东市', '海北藏族自治州', '黄南藏族自治州', '海南藏族自治州', '果洛藏族自治州', '玉树藏族自治州', '海西蒙古族藏族自治州'],
  '宁夏回族自治区': ['银川市', '石嘴山市', '吴忠市', '固原市', '中卫市'],
  '新疆维吾尔自治区': ['乌鲁木齐市', '克拉玛依市', '吐鲁番市', '哈密市', '昌吉回族自治州', '博尔塔拉蒙古自治州', '巴音郭楞蒙古自治州', '阿克苏地区', '克孜勒苏柯尔克孜自治州', '喀什地区', '和田地区', '伊犁哈萨克自治州', '塔城地区', '阿勒泰地区'],
  '台湾省': ['台北市', '新北市', '桃园市', '台中市', '台南市', '高雄市'],
  '香港特别行政区': ['香港特别行政区'],
  '澳门特别行政区': ['澳门特别行政区']
};

const DISTRICT_DATA = {
  '石家庄市': ['长安区', '桥西区', '新华区', '井陉矿区', '裕华区', '藁城区', '鹿泉区', '栾城区', '井陉县', '正定县', '行唐县', '灵寿县', '高邑县', '深泽县', '赞皇县', '无极县', '平山县', '元氏县', '赵县', '晋州市', '新乐市'],
  '唐山市': ['路南区', '路北区', '古冶区', '开平区', '丰南区', '丰润区', '曹妃甸区', '滦州市', '滦南县', '乐亭县', '迁西县', '玉田县', '遵化市', '迁安市'],
  '北京市': ['东城区', '西城区', '朝阳区', '丰台区', '石景山区', '海淀区', '门头沟区', '房山区', '通州区', '顺义区', '昌平区', '大兴区', '怀柔区', '平谷区', '密云区', '延庆区'],
  '上海市': ['黄浦区', '徐汇区', '长宁区', '静安区', '普陀区', '虹口区', '杨浦区', '闵行区', '宝山区', '嘉定区', '浦东新区', '金山区', '松江区', '青浦区', '奉贤区', '崇明区'],
  '广州市': ['荔湾区', '越秀区', '海珠区', '天河区', '白云区', '黄埔区', '番禺区', '花都区', '南沙区', '从化区', '增城区'],
  '深圳市': ['罗湖区', '福田区', '南山区', '宝安区', '龙岗区', '盐田区', '龙华区', '坪山区', '光明区', '大鹏新区'],
  '杭州市': ['上城区', '下城区', '江干区', '拱墅区', '西湖区', '滨江区', '萧山区', '余杭区', '富阳区', '临安区', '桐庐县', '淳安县', '建德市'],
  '南京市': ['玄武区', '秦淮区', '建邺区', '鼓楼区', '浦口区', '栖霞区', '雨花台区', '江宁区', '六合区', '溧水区', '高淳区'],
  '武汉市': ['江岸区', '江汉区', '硚口区', '汉阳区', '武昌区', '青山区', '洪山区', '东西湖区', '汉南区', '蔡甸区', '江夏区', '黄陂区', '新洲区'],
  '成都市': ['锦江区', '青羊区', '金牛区', '武侯区', '成华区', '龙泉驿区', '青白江区', '新都区', '温江区', '双流区', '郫都区', '金堂县', '大邑县', '蒲江县', '新津区', '都江堰市', '彭州市', '邛崃市', '崇州市', '简阳市'],
  '重庆市': ['万州区', '渝中区', '江北区', '沙坪坝区', '九龙坡区', '南岸区', '北碚区', '渝北区', '巴南区', '长寿区', '綦江区', '大足区', '璧山区', '铜梁区', '潼南区', '荣昌区', '开州区', '梁平区', '武隆区']
};

const ADDRESS_KEYWORDS_BLOCKED = [
  '测试', 'test', 'TEST', '虚假', '不存在的', '假的', '111', 'aaa',
  '啊啊啊', '随便写', 'QWERTY', 'ASDFGH'
];

const ADDRESS_KEYWORDS_SUSPICIOUS = [
  '钓鱼岛', '南沙群岛', '西沙群岛', '火星', '月球'
];

Page({
  data: {
    addressId: null,
    isEdit: false,
    addressData: {
      name: '',
      phone: '',
      province: '',
      city: '',
      district: '',
      address: '',
      tag: '',
      isDefault: false,
      type: 'delivery',
      openTime: '',
      verifyMethod: '',
      latitude: null,
      longitude: null,
      locationSource: ''
    },
    region: [],
    provinces: PROVINCES,
    cities: [],
    districts: [],
    selectedProvince: '',
    selectedCity: '',
    selectedDistrict: '',
    verifyMethods: ['出示核销码', '出示订单号', '身份证核销'],
    isLocating: false,
    locationError: null,
    showCityPicker: false,
    showDistrictPicker: false,
    validationErrors: []
  },

  onLoad(options) {
    const type = options.type || 'delivery';
    this.setData({
      addressData: { ...this.data.addressData, type }
    });

    if (options.id) {
      this.setData({
        addressId: parseInt(options.id),
        isEdit: true
      });
      this.loadAddress(options.id);
    }
  },

  loadAddress(id) {
    try {
      const deliveryAddresses = wx.getStorageSync('deliveryAddresses') || [];
      const pickupPoints = wx.getStorageSync('pickupPoints') || [];
      const allAddresses = [...deliveryAddresses, ...pickupPoints];
      const address = allAddresses.find(item => item.id === parseInt(id));

      if (address) {
        this.setData({
          addressData: address,
          region: [address.province, address.city, address.district],
          selectedProvince: address.province,
          selectedCity: address.city,
          selectedDistrict: address.district,
          cities: CITY_DATA[address.province] || [],
          districts: this.getDistricts(address.city) || []
        });
      }
    } catch (e) {}
  },

  onNameInput(e) {
    const value = e.detail.value.replace(/[0-9]/g, '');
    this.setData({
      addressData: { ...this.data.addressData, name: value }
    });
    this.validateField('name', value);
  },

  onPhoneInput(e) {
    const value = e.detail.value.replace(/[^0-9]/g, '').slice(0, 11);
    this.setData({
      addressData: { ...this.data.addressData, phone: value }
    });
    this.validateField('phone', value);
  },

  onProvinceChange(e) {
    const province = this.data.provinces[e.detail.value];
    const cities = CITY_DATA[province] || [];
    this.setData({
      selectedProvince: province,
      selectedCity: cities[0] || '',
      selectedDistrict: '',
      cities: cities,
      districts: this.getDistricts(cities[0]) || [],
      addressData: {
        ...this.data.addressData,
        province: province,
        city: cities[0] || '',
        district: '',
        locationSource: ''
      },
      region: [province, cities[0] || '', '']
    });
    this.validateField('region', province);
  },

  onCityChange(e) {
    const cities = this.data.cities;
    const city = cities[e.detail.value];
    const districts = this.getDistricts(city) || [];
    this.setData({
      selectedCity: city,
      selectedDistrict: districts[0] || '',
      districts: districts,
      addressData: {
        ...this.data.addressData,
        city: city,
        district: districts[0] || '',
        locationSource: ''
      },
      region: [this.data.selectedProvince, city, districts[0] || '']
    });
    this.validateField('region', city);
  },

  onDistrictChange(e) {
    const districts = this.data.districts;
    const district = districts[e.detail.value];
    this.setData({
      selectedDistrict: district,
      addressData: {
        ...this.data.addressData,
        district: district,
        locationSource: ''
      },
      region: [this.data.selectedProvince, this.data.selectedCity, district]
    });
    this.validateField('region', district);
  },

  getDistricts(city) {
    return DISTRICT_DATA[city] || ['市辖区', '县'];
  },

  onRegionChange(e) {
    const region = e.detail.value;
    const province = region[0];
    const city = region[1];
    const district = region[2];

    const cities = CITY_DATA[province] || [];
    const districts = this.getDistricts(city);

    this.setData({
      selectedProvince: province,
      selectedCity: city,
      selectedDistrict: district,
      cities: cities,
      districts: districts,
      region,
      addressData: {
        ...this.data.addressData,
        province,
        city,
        district,
        locationSource: ''
      }
    });
    this.validateField('region', region);
  },

  onAddressInput(e) {
    const value = e.detail.value;
    this.setData({
      addressData: { ...this.data.addressData, address: value }
    });
    this.validateField('address', value);
  },

  validateField(field, value) {
    let errors = [...this.data.validationErrors];
    const errorIndex = errors.findIndex(e => e.field === field);

    const newError = this.getFieldError(field, value);

    if (newError) {
      if (errorIndex > -1) {
        errors[errorIndex] = newError;
      } else {
        errors.push(newError);
      }
    } else {
      if (errorIndex > -1) {
        errors.splice(errorIndex, 1);
      }
    }

    this.setData({ validationErrors: errors });
  },

  getFieldError(field, value) {
    switch (field) {
      case 'name':
        if (!value) return null;
        if (value.length < 2) {
          return { field: 'name', message: '姓名至少2个字符' };
        }
        if (value.length > 20) {
          return { field: 'name', message: '姓名不能超过20个字符' };
        }
        if (/[0-9]/.test(value)) {
          return { field: 'name', message: '姓名不能包含数字' };
        }
        break;
      case 'phone':
        if (!value) return null;
        if (!/^1[3-9]\d{9}$/.test(value)) {
          return { field: 'phone', message: '请输入正确的手机号码' };
        }
        break;
      case 'region':
        if (!value) {
          return { field: 'region', message: '请选择完整的省市区' };
        }
        break;
      case 'address':
        if (!value) return null;
        for (const keyword of ADDRESS_KEYWORDS_BLOCKED) {
          if (value.includes(keyword)) {
            return { field: 'address', message: '详细地址包含无效内容，请重新输入' };
          }
        }
        for (const keyword of ADDRESS_KEYWORDS_SUSPICIOUS) {
          if (value.includes(keyword)) {
            return { field: 'address', message: '详细地址存在异常，请核实后输入' };
          }
        }
        if (value.length < 5) {
          return { field: 'address', message: '详细地址不能少于5个字符' };
        }
        if (value.length > 100) {
          return { field: 'address', message: '详细地址不能超过100个字符' };
        }
        break;
    }
    return null;
  },

  getLocation() {
    wx.getSetting({
      success: (res) => {
        if (res.authSetting['scope.userLocation']) {
          this.requestLocation();
        } else {
          this.requestLocationAuth();
        }
      },
      fail: () => {
        this.showLocationError('获取权限设置失败，请手动选择');
      }
    });
  },

  requestLocationAuth() {
    wx.showModal({
      title: '定位授权',
      content: '需要获取您的地理位置来自动填充地址信息',
      confirmText: '授权',
      cancelText: '手动选择',
      success: (res) => {
        if (res.confirm) {
          wx.openSetting({
            success: (settingRes) => {
              if (settingRes.authSetting['scope.userLocation']) {
                this.requestLocation();
              } else {
                this.showLocationError('未授权定位功能，请手动选择省市区');
              }
            }
          });
        } else {
          this.showLocationError('已取消定位，请手动选择省市区');
        }
      }
    });
  },

  requestLocation() {
    this.setData({ isLocating: true, locationError: null });

    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        this.reverseGeocode(res.latitude, res.longitude);
      },
      fail: (err) => {
        this.setData({ isLocating: false });
        if (err.errMsg && err.errMsg.includes('auth deny')) {
          this.showLocationError('定位权限被拒绝，请手动选择');
        } else {
          this.showLocationError('定位失败，请手动选择');
        }
      }
    });
  },

  reverseGeocode(latitude, longitude) {
    const qqMapApi = 'https://apis.map.qq.com/ws/geocoder/v1/';
    const appKey = 'YOUR_TENCENT_MAP_KEY';

    wx.request({
      url: qqMapApi,
      data: {
        location: `${latitude},${longitude}`,
        key: appKey,
        get_poi: 0
      },
      success: (res) => {
        this.setData({ isLocating: false });

        if (res.data && res.data.status === 0 && res.data.result) {
          const result = res.data.result;
          const addressComponent = result.ad_info;

          if (addressComponent) {
            this.fillAddressFromLocation(
              addressComponent.province,
              addressComponent.city,
              addressComponent.district
            );
          } else {
            this.showLocationError('无法解析位置信息，请手动选择');
          }
        } else {
          this.showLocationError('位置解析失败，请手动选择');
        }
      },
      fail: () => {
        this.setData({ isLocating: false });
        this.fallbackLocationToManual(latitude, longitude);
      }
    });
  },

  fillAddressFromLocation(province, city, district) {
    if (!province || !city) {
      this.showLocationError('无法获取省市区信息，请手动选择');
      return;
    }

    let validProvince = province;
    if (!this.data.provinces.includes(province)) {
      for (const p of this.data.provinces) {
        if (province.includes(p) || p.includes(province)) {
          validProvince = p;
          break;
        }
      }
    }

    let validCity = city;
    const provinceCities = CITY_DATA[validProvince] || [];
    if (!provinceCities.includes(city)) {
      for (const c of provinceCities) {
        if (city.includes(c) || c.includes(city)) {
          validCity = c;
          break;
        }
      }
    }

    const validDistricts = this.getDistricts(validCity);
    let validDistrict = district;
    if (!validDistricts.includes(district)) {
      if (validDistricts.length > 0) {
        validDistrict = validDistricts[0];
      } else {
        validDistrict = '';
      }
    }

    const cities = CITY_DATA[validProvince] || [];
    const districts = this.getDistricts(validCity);

    this.setData({
      selectedProvince: validProvince,
      selectedCity: validCity,
      selectedDistrict: validDistrict,
      cities: cities,
      districts: districts,
      region: [validProvince, validCity, validDistrict],
      addressData: {
        ...this.data.addressData,
        province: validProvince,
        city: validCity,
        district: validDistrict,
        latitude: latitude,
        longitude: longitude,
        locationSource: 'auto'
      }
    });

    wx.showToast({
      title: '定位成功',
      icon: 'success',
      duration: 1500
    });
  },

  fallbackLocationToManual(latitude, longitude) {
    this.showLocationError('位置解析服务不可用，请手动选择省市区');
  },

  showLocationError(message) {
    this.setData({ locationError: message });
    wx.showToast({
      title: message,
      icon: 'none',
      duration: 2500
    });
  },

  selectTag(e) {
    const tag = e.currentTarget.dataset.tag;
    this.setData({
      addressData: { ...this.data.addressData, tag }
    });
  },

  onOpenTimeInput(e) {
    this.setData({
      addressData: { ...this.data.addressData, openTime: e.detail.value }
    });
  },

  onVerifyMethodChange(e) {
    const method = this.data.verifyMethods[e.detail.value];
    this.setData({
      addressData: { ...this.data.addressData, verifyMethod: method }
    });
  },

  onDefaultChange(e) {
    this.setData({
      addressData: { ...this.data.addressData, isDefault: e.detail.value }
    });
  },

  validateAllFields() {
    const { name, phone, province, city, district, address } = this.data.addressData;
    const errors = [];

    if (!name) {
      errors.push({ field: 'name', message: '请输入收货人姓名' });
    } else {
      const nameError = this.getFieldError('name', name);
      if (nameError) errors.push(nameError);
    }

    if (!phone) {
      errors.push({ field: 'phone', message: '请输入手机号码' });
    } else {
      const phoneError = this.getFieldError('phone', phone);
      if (phoneError) errors.push(phoneError);
    }

    if (!province || !city || !district) {
      errors.push({ field: 'region', message: '请选择完整的省市区' });
    }

    if (!address) {
      errors.push({ field: 'address', message: '请输入详细地址' });
    } else {
      const addrError = this.getFieldError('address', address);
      if (addrError) errors.push(addrError);
    }

    this.setData({ validationErrors: errors });
    return errors.length === 0;
  },

  saveAddress() {
    if (!this.validateAllFields()) {
      const firstError = this.data.validationErrors[0];
      if (firstError) {
        wx.showToast({
          title: firstError.message,
          icon: 'none',
          duration: 2000
        });
      }
      return;
    }

    const { name, phone, province, city, district, address, tag, isDefault, type, openTime, verifyMethod, latitude, longitude, locationSource } = this.data.addressData;

    const newAddress = {
      id: this.data.addressId || Date.now(),
      name,
      phone,
      province,
      city,
      district,
      address,
      tag,
      isDefault,
      type,
      openTime,
      verifyMethod,
      latitude,
      longitude,
      locationSource,
      updateTime: new Date().toISOString()
    };

    try {
      const storageKey = type === 'delivery' ? 'deliveryAddresses' : 'pickupPoints';
      let list = wx.getStorageSync(storageKey) || [];

      if (this.data.isEdit) {
        const index = list.findIndex(item => item.id === this.data.addressId);
        if (index > -1) {
          newAddress.createTime = list[index].createTime;
          list[index] = newAddress;
        }
      } else {
        if (isDefault) {
          list = list.map(item => ({ ...item, isDefault: false }));
        }
        newAddress.createTime = new Date().toISOString();
        list.push(newAddress);
      }

      if (isDefault && type === 'delivery') {
        const otherKey = 'pickupPoints';
        let otherList = wx.getStorageSync(otherKey) || [];
        otherList = otherList.map(item => ({ ...item, isDefault: false }));
        wx.setStorageSync(otherKey, otherList);
      }

      wx.setStorageSync(storageKey, list);
    } catch (e) {
      wx.showToast({ title: '保存失败', icon: 'none' });
      return;
    }

    wx.showToast({
      title: '保存成功',
      icon: 'success'
    });

    setTimeout(() => {
      wx.navigateBack();
    }, 1500);
  },

  deleteAddress() {
    wx.showModal({
      title: '删除地址',
      content: '确定要删除这个地址吗？',
      success: (res) => {
        if (res.confirm) {
          const type = this.data.addressData.type;
          const storageKey = type === 'delivery' ? 'deliveryAddresses' : 'pickupPoints';
          let list = wx.getStorageSync(storageKey) || [];
          list = list.filter(item => item.id !== this.data.addressId);
          wx.setStorageSync(storageKey, list);

          wx.showToast({
            title: '已删除',
            icon: 'success'
          });

          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        }
      }
    });
  }
});