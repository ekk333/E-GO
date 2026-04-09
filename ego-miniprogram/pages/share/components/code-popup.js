Component({
  properties: {
    show: {
      type: Boolean,
      value: false
    },
    code: {
      type: String,
      value: ''
    }
  },

  data: {
    inputCode: ''
  },

  methods: {
    onInput(e) {
      this.setData({ inputCode: e.detail.value });
    },

    confirm() {
      if (this.data.inputCode === this.data.code) {
        this.triggerEvent('success');
        this.close();
      } else {
        wx.showToast({
          title: '口令错误',
          icon: 'none'
        });
      }
    },

    close() {
      this.setData({ inputCode: '' });
      this.triggerEvent('close');
    }
  }
});