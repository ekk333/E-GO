<template>
  <div class="system-config-cache">
    <el-card class="page-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>缓存配置</span>
          <el-button type="primary" @click="saveConfig" :loading="loading">保存配置</el-button>
        </div>
      </template>

      <el-form :model="form" label-width="220px" :rules="rules" ref="formRef">
        <el-divider>数据缓存时间配置</el-divider>

        <el-form-item label="商品数据缓存时间" prop="productCacheTime">
          <el-input-number v-model="form.productCacheTime" :min="1" :max="1440" style="width: 200px" />
          <span class="form-unit">分钟</span>
        </el-form-item>

        <el-form-item label="订单数据缓存时间" prop="orderCacheTime">
          <el-input-number v-model="form.orderCacheTime" :min="1" :max="1440" style="width: 200px" />
          <span class="form-unit">分钟</span>
        </el-form-item>

        <el-form-item label="用户数据缓存时间" prop="userCacheTime">
          <el-input-number v-model="form.userCacheTime" :min="1" :max="1440" style="width: 200px" />
          <span class="form-unit">分钟</span>
        </el-form-item>

        <el-form-item label="团长推广数据缓存时间" prop="promoterCacheTime">
          <el-input-number v-model="form.promoterCacheTime" :min="1" :max="1440" style="width: 200px" />
          <span class="form-unit">分钟</span>
        </el-form-item>

        <el-divider>Redis缓存配置</el-divider>

        <el-form-item label="Redis主机地址" prop="redisHost">
          <el-input v-model="form.redisHost" placeholder="请输入Redis主机地址" style="width: 400px" />
        </el-form-item>

        <el-form-item label="Redis端口" prop="redisPort">
          <el-input-number v-model="form.redisPort" :min="1" :max="65535" style="width: 200px" />
        </el-form-item>

        <el-form-item label="Redis密码" prop="redisPassword">
          <el-input v-model="form.redisPassword" type="password" placeholder="请输入Redis密码" style="width: 400px" show-password />
        </el-form-item>

        <el-form-item label="Redis数据库" prop="redisDatabase">
          <el-input-number v-model="form.redisDatabase" :min="0" :max="15" style="width: 200px" />
        </el-form-item>

        <el-form-item label="连接超时时间" prop="redisTimeout">
          <el-input-number v-model="form.redisTimeout" :min="1" :max="60" style="width: 200px" />
          <span class="form-unit">秒</span>
        </el-form-item>

        <el-form-item label="最大连接数" prop="redisMaxConnections">
          <el-input-number v-model="form.redisMaxConnections" :min="1" :max="1000" style="width: 200px" />
        </el-form-item>

        <el-divider>缓存策略配置</el-divider>

        <el-form-item label="缓存淘汰策略" prop="cacheEvictionPolicy">
          <el-select v-model="form.cacheEvictionPolicy" style="width: 300px">
            <el-option label="LRU（最近最少使用）" value="lru" />
            <el-option label="LFU（最不经常使用）" value="lfu" />
            <el-option label="FIFO（先进先出）" value="fifo" />
            <el-option label="TTL（时间到期）" value="ttl" />
          </el-select>
        </el-form-item>

        <el-form-item label="最大内存使用" prop="maxMemoryUsage">
          <el-input-number v-model="form.maxMemoryUsage" :min="100" :max="10000" style="width: 200px" />
          <span class="form-unit">MB</span>
        </el-form-item>

        <el-form-item label="缓存预热">
          <el-switch v-model="form.cacheWarmup" />
          <span class="switch-label">{{ form.cacheWarmup ? '启用' : '禁用' }}</span>
        </el-form-item>

        <el-form-item label="缓存预热时间" prop="cacheWarmupTime" v-if="form.cacheWarmup">
          <el-time-picker v-model="form.cacheWarmupTime" placeholder="选择缓存预热时间" style="width: 200px" />
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="stats-card" shadow="hover">
      <template #header>
        <span>缓存状态</span>
      </template>

      <el-row :gutter="20">
        <el-col :span="6">
          <el-statistic title="缓存命中率" :value="cacheStats.hitRate" suffix="%" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="缓存键数量" :value="cacheStats.keyCount" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="内存使用" :value="cacheStats.memoryUsage" suffix="MB" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="连接数" :value="cacheStats.connections" />
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const formRef = ref()
const loading = ref(false)

const form = reactive({
  productCacheTime: 30,
  orderCacheTime: 15,
  userCacheTime: 60,
  promoterCacheTime: 20,
  redisHost: 'localhost',
  redisPort: 6379,
  redisPassword: '',
  redisDatabase: 0,
  redisTimeout: 5,
  redisMaxConnections: 100,
  cacheEvictionPolicy: 'lru',
  maxMemoryUsage: 2048,
  cacheWarmup: true,
  cacheWarmupTime: new Date(2024, 0, 1, 3, 0)
})

const cacheStats = reactive({
  hitRate: 85.6,
  keyCount: 12580,
  memoryUsage: 512,
  connections: 45
})

const rules = {
  productCacheTime: [
    { required: true, message: '请设置商品数据缓存时间', trigger: 'change' }
  ],
  orderCacheTime: [
    { required: true, message: '请设置订单数据缓存时间', trigger: 'change' }
  ],
  userCacheTime: [
    { required: true, message: '请设置用户数据缓存时间', trigger: 'change' }
  ],
  promoterCacheTime: [
    { required: true, message: '请设置团长推广数据缓存时间', trigger: 'change' }
  ],
  redisHost: [
    { required: true, message: '请输入Redis主机地址', trigger: 'blur' }
  ],
  redisPort: [
    { required: true, message: '请设置Redis端口', trigger: 'change' }
  ],
  redisDatabase: [
    { required: true, message: '请设置Redis数据库', trigger: 'change' }
  ],
  redisTimeout: [
    { required: true, message: '请设置连接超时时间', trigger: 'change' }
  ],
  redisMaxConnections: [
    { required: true, message: '请设置最大连接数', trigger: 'change' }
  ],
  cacheEvictionPolicy: [
    { required: true, message: '请选择缓存淘汰策略', trigger: 'change' }
  ],
  maxMemoryUsage: [
    { required: true, message: '请设置最大内存使用', trigger: 'change' }
  ]
}

const saveConfig = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    loading.value = true
    
    setTimeout(() => {
      loading.value = false
      ElMessage.success('配置保存成功')
    }, 1000)
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

onMounted(() => {
  setTimeout(() => {
  }, 500)
})
</script>

<style scoped>
.system-config-cache {
  padding: 20px;
}

.page-card {
  margin-bottom: 20px;
}

.stats-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.form-unit {
  margin-left: 10px;
  color: #909399;
}

.switch-label {
  margin-left: 10px;
  color: #606266;
}
</style>
