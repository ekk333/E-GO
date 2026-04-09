<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <img src="@/assets/logo.svg" alt="logo" class="logo" />
        <h2>易购社区小店 管理后台</h2>
      </div>
      <el-form ref="loginFormRef" :model="loginForm" :rules="loginRules" class="login-form">
        <el-form-item prop="username">
          <el-input v-model="loginForm.username" placeholder="用户名" prefix-icon="User" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="密码"
            prefix-icon="Lock"
            show-password
          />
        </el-form-item>
        <el-form-item prop="captcha">
          <div class="captcha-wrapper">
            <el-input v-model="loginForm.captcha" placeholder="验证码" prefix-icon="Key" style="flex: 1" />
            <canvas
              ref="captchaCanvasRef"
              class="captcha-canvas"
              @click="refreshCaptcha"
              :title="'点击刷新'"
            />
          </div>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loading" class="login-btn" @click="handleLogin">
            登 录
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

const router = useRouter()
const loginFormRef = ref<FormInstance>()
const captchaCanvasRef = ref<HTMLCanvasElement>()
const loading = ref(false)
let captchaText = ''

const loginForm = reactive({
  username: 'ekke',
  password: 'ekke.35678.',
  captcha: ''
})

const loginRules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  captcha: [{ required: true, message: '请输入验证码', trigger: 'blur' }]
}

const refreshCaptcha = () => {
  if (!captchaCanvasRef.value) return
  const canvas = captchaCanvasRef.value
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const width = canvas.width = 120
  const height = canvas.height = 40

  ctx.fillStyle = '#f0f0f0'
  ctx.fillRect(0, 0, width, height)

  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
  captchaText = ''
  for (let i = 0; i < 4; i++) {
    const char = chars[Math.floor(Math.random() * chars.length)]
    captchaText += char
    ctx.save()
    ctx.translate(20 + i * 25, height / 2)
    ctx.rotate((Math.random() - 0.5) * 0.4)
    ctx.font = 'bold 20px Arial'
    ctx.fillStyle = `rgb(${Math.random() * 100}, ${Math.random() * 100}, ${Math.random() * 100})`
    ctx.fillText(char, -10, 8)
    ctx.restore()
  }

  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = `rgba(${Math.random() * 255}, ${Math.random() * 255}, ${Math.random() * 255}, 0.5)`
    ctx.beginPath()
    ctx.moveTo(Math.random() * width, Math.random() * height)
    ctx.lineTo(Math.random() * width, Math.random() * height)
    ctx.stroke()
  }

  for (let i = 0; i < 30; i++) {
    ctx.fillStyle = `rgba(${Math.random() * 255}, ${Math.random() * 255}, ${Math.random() * 255}, 0.5)`
    ctx.beginPath()
    ctx.arc(Math.random() * width, Math.random() * height, 1, 0, 2 * Math.PI)
    ctx.fill()
  }
}

const handleLogin = async () => {
  if (!loginFormRef.value) return
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      if (loginForm.captcha.toLowerCase() !== captchaText.toLowerCase()) {
        ElMessage.error('验证码错误')
        refreshCaptcha()
        loginForm.captcha = ''
        return
      }

      loading.value = true
      try {
        if (loginForm.username === 'ekke' && loginForm.password === 'ekke.35678.') {
          localStorage.setItem('token', 'mock-token')
          ElMessage.success('登录成功')
          router.push('/')
        } else {
          ElMessage.error('用户名或密码错误')
        }
      } catch (error) {
        ElMessage.error('登录失败')
      } finally {
        loading.value = false
      }
    }
  })
}

onMounted(() => {
  refreshCaptcha()
})
</script>

<style lang="scss" scoped>
.login-container {
  width: 100%;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  
  .login-box {
    width: 400px;
    padding: 40px;
    background: #fff;
    border-radius: 10px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    
    .login-header {
      text-align: center;
      margin-bottom: 30px;
      
      .logo {
        width: 60px;
        height: 60px;
      }
      
      h2 {
        margin-top: 15px;
        color: #333;
      }
    }
    
    .login-form {
      .captcha-wrapper {
        display: flex;
        gap: 10px;
        align-items: center;
      }
      
      .captcha-canvas {
        cursor: pointer;
        border-radius: 4px;
      }
      
      .login-btn {
        width: 100%;
        height: 42px;
      }
    }
  }
}
</style>
