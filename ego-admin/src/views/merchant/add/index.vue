<template>
  <div class="merchant-add-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>添加商户</span>
          <el-button @click="handleBack" type="info" plain>返回列表</el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        class="merchant-form"
        size="default"
      >
        <!-- 基本信息 -->
        <div class="section-title">基本信息</div>

        <el-row :gutter="20">
          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="商户名称" prop="merchantName">
              <el-input v-model="formData.merchantName" placeholder="请输入商户名称" maxlength="50" show-word-limit />
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="联系人" prop="contactName">
              <el-input v-model="formData.contactName" placeholder="请输入联系人姓名" maxlength="20" />
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="formData.phone" placeholder="请输入手机号码" maxlength="11" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="所属行业" prop="industry">
              <el-select v-model="formData.industry" placeholder="请选择所属行业" style="width: 100%">
                <el-option label="餐饮美食" value="catering" />
                <el-option label="零售超市" value="retail" />
                <el-option label="生鲜果蔬" value="fresh" />
                <el-option label="服装鞋帽" value="clothing" />
                <el-option label="美容美发" value="beauty" />
                <el-option label="家居建材" value="home" />
                <el-option label="教育培训" value="education" />
                <el-option label="休闲娱乐" value="entertainment" />
                <el-option label="医疗健康" value="medical" />
                <el-option label="其他服务" value="other" />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="商户类型" prop="merchantType">
              <el-select v-model="formData.merchantType" placeholder="请选择商户类型" style="width: 100%">
                <el-option label="个体工商户" value="individual" />
                <el-option label="企业商户" value="enterprise" />
                <el-option label="连锁门店" value="chain" />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="商户状态" prop="status">
              <el-radio-group v-model="formData.status">
                <el-radio :value="1">正常营业</el-radio>
                <el-radio :value="0">暂停营业</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 地址信息 -->
        <div class="section-title">地址信息</div>

        <el-row :gutter="20">
          <el-col :xs="24" :sm="24" :md="16">
            <el-form-item label="所在地区" prop="region">
              <el-cascader
                v-model="formData.region"
                :options="regionOptions"
                placeholder="请选择省/市/区"
                style="width: 100%"
                filterable
                clearable
              />
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="24" :md="8">
            <el-form-item label="邮政编码" prop="zipCode">
              <el-input v-model="formData.zipCode" placeholder="请输入邮政编码" maxlength="6" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="详细地址" prop="address">
              <el-input
                v-model="formData.address"
                type="textarea"
                :rows="2"
                placeholder="请输入详细地址（街道、门牌号等）"
                maxlength="200"
                show-word-limit
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 资质信息 -->
        <div class="section-title">资质信息</div>

        <el-row :gutter="20">
          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="营业执照号" prop="businessLicense">
              <el-input v-model="formData.businessLicense" placeholder="请输入统一社会信用代码" maxlength="18" />
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="法人姓名" prop="legalPerson">
              <el-input v-model="formData.legalPerson" placeholder="请输入法人代表姓名" maxlength="20" />
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="法人身份证" prop="idCard">
              <el-input v-model="formData.idCard" placeholder="请输入法人身份证号" maxlength="18" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="开户银行" prop="bankName">
              <el-input v-model="formData.bankName" placeholder="请输入开户银行名称" maxlength="50" />
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="银行账号" prop="bankAccount">
              <el-input v-model="formData.bankAccount" placeholder="请输入银行账号" maxlength="30" />
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="开户名" prop="accountHolder">
              <el-input v-model="formData.accountHolder" placeholder="请输入开户名称" maxlength="30" />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 其他信息 -->
        <div class="section-title">其他信息</div>

        <el-row :gutter="20">
          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="电子邮箱" prop="email">
              <el-input v-model="formData.email" placeholder="请输入电子邮箱" maxlength="50" />
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="客服电话" prop="servicePhone">
              <el-input v-model="formData.servicePhone" placeholder="请输入客服电话" maxlength="15" />
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12" :md="8">
            <el-form-item label="经营面积(㎡)" prop="area">
              <el-input-number v-model="formData.area" :min="0" :max="99999" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="商户简介" prop="description">
              <el-input
                v-model="formData.description"
                type="textarea"
                :rows="4"
                placeholder="请输入商户简介、主营业务等信息"
                maxlength="500"
                show-word-limit
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input
                v-model="formData.remark"
                type="textarea"
                :rows="2"
                placeholder="请输入备注信息（选填）"
                maxlength="200"
                show-word-limit
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 操作按钮 -->
        <el-form-item class="form-actions">
          <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
            <el-icon><Check /></el-icon>
            提交保存
          </el-button>
          <el-button @click="handleReset">
            <el-icon><RefreshLeft /></el-icon>
            重置表单
          </el-button>
          <el-button @click="handleBack">
            <el-icon><Back /></el-icon>
            取消返回
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Check, RefreshLeft, Back } from '@element-plus/icons-vue'
import { post } from '@/utils/request'

const router = useRouter()
const formRef = ref<FormInstance>()
const submitLoading = ref(false)

const formData = reactive({
  merchantName: '',
  contactName: '',
  phone: '',
  industry: '',
  merchantType: '',
  status: 1,
  region: [] as string[],
  zipCode: '',
  address: '',
  businessLicense: '',
  legalPerson: '',
  idCard: '',
  bankName: '',
  bankAccount: '',
  accountHolder: '',
  email: '',
  servicePhone: '',
  area: undefined as number | undefined,
  description: '',
  remark: ''
})

const formRules: FormRules = {
  merchantName: [
    { required: true, message: '请输入商户名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  contactName: [
    { required: true, message: '请输入联系人姓名', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  industry: [
    { required: true, message: '请选择所属行业', trigger: 'change' }
  ],
  merchantType: [
    { required: true, message: '请选择商户类型', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择商户状态', trigger: 'change' }
  ],
  region: [
    { required: true, message: '请选择所在地区', trigger: 'change' },
    { type: 'array', min: 3, message: '请完整选择省/市/区', trigger: 'change' }
  ],
  address: [
    { required: true, message: '请输入详细地址', trigger: 'blur' },
    { min: 5, max: 200, message: '长度在 5 到 200 个字符', trigger: 'blur' }
  ],
  businessLicense: [
    { required: true, message: '请输入营业执照号', trigger: 'blur' },
    { pattern: /^[0-9A-HJ-NPQRTUWXY]{2}\d{6}[0-9A-HJ-NPQRTUWXY]{10}$/, message: '请输入正确的社会信用代码', trigger: 'blur' }
  ],
  legalPerson: [
    { required: true, message: '请输入法人姓名', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  idCard: [
    { required: true, message: '请输入法人身份证号', trigger: 'blur' },
    { pattern: /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/, message: '请输入正确的身份证号', trigger: 'blur' }
  ],
  bankName: [
    { required: true, message: '请输入开户银行', trigger: 'blur' }
  ],
  bankAccount: [
    { required: true, message: '请输入银行账号', trigger: 'blur' },
    { pattern: /^\d{10,30}$/, message: '请输入正确的银行账号', trigger: 'blur' }
  ],
  accountHolder: [
    { required: true, message: '请输入开户名', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的电子邮箱', trigger: 'blur' }
  ],
  servicePhone: [
    { pattern: /^(\d{3,4}-)?\d{7,8}$|^1[3-9]\d{9}$/, message: '请输入正确的电话号码', trigger: 'blur' }
  ]
}

const regionOptions = [
  {
    value: '北京市',
    label: '北京市',
    children: [
      {
        value: '北京市',
        label: '北京市',
        children: [
          { value: '东城区', label: '东城区' },
          { value: '西城区', label: '西城区' },
          { value: '朝阳区', label: '朝阳区' },
          { value: '丰台区', label: '丰台区' },
          { value: '石景山区', label: '石景山区' },
          { value: '海淀区', label: '海淀区' }
        ]
      }
    ]
  },
  {
    value: '上海市',
    label: '上海市',
    children: [
      {
        value: '上海市',
        label: '上海市',
        children: [
          { value: '黄浦区', label: '黄浦区' },
          { value: '徐汇区', label: '徐汇区' },
          { value: '长宁区', label: '长宁区' },
          { value: '静安区', label: '静安区' },
          { value: '普陀区', label: '普陀区' },
          { value: '浦东新区', label: '浦东新区' }
        ]
      }
    ]
  },
  {
    value: '广东省',
    label: '广东省',
    children: [
      {
        value: '广州市',
        label: '广州市',
        children: [
          { value: '天河区', label: '天河区' },
          { value: '越秀区', label: '越秀区' },
          { value: '海珠区', label: '海珠区' },
          { value: '荔湾区', label: '荔湾区' },
          { value: '白云区', label: '白云区' },
          { value: '番禺区', label: '番禺区' }
        ]
      },
      {
        value: '深圳市',
        label: '深圳市',
        children: [
          { value: '福田区', label: '福田区' },
          { value: '罗湖区', label: '罗湖区' },
          { value: '南山区', label: '南山区' },
          { value: '宝安区', label: '宝安区' },
          { value: '龙岗区', label: '龙岗区' },
          { value: '龙华区', label: '龙华区' }
        ]
      }
    ]
  },
  {
    value: '浙江省',
    label: '浙江省',
    children: [
      {
        value: '杭州市',
        label: '杭州市',
        children: [
          { value: '上城区', label: '上城区' },
          { value: '下城区', label: '下城区' },
          { value: '江干区', label: '江干区' },
          { value: '拱墅区', label: '拱墅区' },
          { value: '西湖区', label: '西湖区' },
          { value: '滨江区', label: '滨江区' }
        ]
      }
    ]
  }
]

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        submitLoading.value = true

        const submitData = {
          ...formData,
          province: formData.region[0],
          city: formData.region[1],
          district: formData.region[2]
        }

        const res = await post('/merchant/add', submitData)

        if (res.code === 200) {
          ElMessage.success('商户添加成功！')

          ElMessageBox.confirm('商户添加成功！是否继续添加新商户？', '提示', {
            confirmButtonText: '继续添加',
            cancelButtonText: '返回列表',
            type: 'success'
          }).then(() => {
            handleReset()
          }).catch(() => {
            handleBack()
          })
        }
      } catch (error) {
        console.error('提交失败:', error)
        ElMessage.error('提交失败，请稍后重试')
      } finally {
        submitLoading.value = false
      }
    } else {
      ElMessage.warning('请检查表单填写是否正确')
    }
  })
}

const handleReset = () => {
  if (!formRef.value) return

  ElMessageBox.confirm('确定要重置表单吗？所有已填写的内容将被清空。', '提示', {
    confirmButtonText: '确定重置',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    formRef.value.resetFields()
    Object.assign(formData, {
      merchantName: '',
      contactName: '',
      phone: '',
      industry: '',
      merchantType: '',
      status: 1,
      region: [],
      zipCode: '',
      address: '',
      businessLicense: '',
      legalPerson: '',
      idCard: '',
      bankName: '',
      bankAccount: '',
      accountHolder: '',
      email: '',
      servicePhone: '',
      area: undefined,
      description: '',
      remark: ''
    })
    ElMessage.success('表单已重置')
  }).catch(() => {})
}

const handleBack = () => {
  if (JSON.stringify(formData) !== JSON.stringify({
    merchantName: '',
    contactName: '',
    phone: '',
    industry: '',
    merchantType: '',
    status: 1,
    region: [],
    zipCode: '',
    address: '',
    businessLicense: '',
    legalPerson: '',
    idCard: '',
    bankName: '',
    bankAccount: '',
    accountHolder: '',
    email: '',
    servicePhone: '',
    area: undefined,
    description: '',
    remark: ''
  })) {
    ElMessageBox.confirm('当前表单有未保存的内容，确定要离开吗？', '提示', {
      confirmButtonText: '确定离开',
      cancelButtonText: '继续编辑',
      type: 'warning'
    }).then(() => {
      router.push('/merchant/apply')
    }).catch(() => {})
  } else {
    router.push('/merchant/apply')
  }
}
</script>

<style lang="scss" scoped>
.merchant-add-container {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 16px;
    font-weight: bold;
  }

  .section-title {
    font-size: 15px;
    font-weight: bold;
    color: #303133;
    margin-bottom: 20px;
    padding-left: 10px;
    border-left: 4px solid #409eff;
    line-height: 1.5;
  }

  .merchant-form {
    margin-top: 20px;

    .el-form-item {
      margin-bottom: 22px;
    }

    .form-actions {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #ebeef5;

      .el-button {
        min-width: 120px;
        margin-right: 15px;
      }
    }
  }
}

@media screen and (max-width: 768px) {
  .merchant-add-container {
    .merchant-form {
      :deep(.el-form-item__label) {
        width: 100px !important;
        text-align: left;
      }
    }
  }
}
</style>
