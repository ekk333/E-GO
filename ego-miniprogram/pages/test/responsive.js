Page({
  data: {
    windowWidth: 0,
    windowHeight: 0,
    pixelRatio: 0
  },
  
  onLoad() {
    // 获取设备信息
    this.getDeviceInfo();
  },
  
  getDeviceInfo() {
    const res = wx.getSystemInfoSync();
    this.setData({
      windowWidth: res.windowWidth,
      windowHeight: res.windowHeight,
      pixelRatio: res.pixelRatio
    });
    
    console.log('设备信息:', res);
  },
  
  onResize() {
    // 窗口大小改变时重新获取设备信息
    this.getDeviceInfo();
  }
})