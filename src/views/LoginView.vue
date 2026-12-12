<template>
  <div class="login-page">
    <div class="login-header">
      <div class="login-logo">鲜果加工</div>
      <div class="login-subtitle">食品加工管理系统</div>
    </div>
    <van-form @submit="onSubmit">
      <van-cell-group inset>
        <van-field
          v-model="tenantName"
          name="tenantName"
          label="租户"
          placeholder="请输入租户名称"
          :rules="[{ required: true, message: '请填写租户名称' }]"
        />
        <van-field
          v-model="username"
          name="username"
          label="账号"
          placeholder="请输入账号"
          :rules="[{ required: true, message: '请填写账号' }]"
        />
        <van-field
          v-model="password"
          type="password"
          name="password"
          label="密码"
          placeholder="请输入密码"
          :rules="[{ required: true, message: '请填写密码' }]"
        />
      </van-cell-group>
      <div class="login-submit">
        <van-button
          round
          block
          type="primary"
          native-type="submit"
          :loading="loading"
          loading-text="登录中..."
        >
          登录
        </van-button>
      </div>
    </van-form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const tenantName = ref(import.meta.env.VITE_APP_TENANT_NAME || '')
const username = ref('')
const password = ref('')
const loading = ref(false)

const onSubmit = async () => {
  loading.value = true
  try {
    await userStore.loginAction({
      tenantName: tenantName.value,
      username: username.value,
      password: password.value
    })
    showToast({ message: '登录成功', type: 'success' })
    router.replace('/home')
  } catch (e) {
    showToast({ message: e.message || '登录失败', type: 'fail' })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  padding-top: 20vh;
  background-color: #f7f8fa;
}
.login-header {
  text-align: center;
  margin-bottom: 32px;
}
.login-logo {
  font-size: calc(30px * var(--app-font-scale));
  font-weight: 600;
  color: #323233;
  line-height: 1.4;
}
.login-subtitle {
  margin-top: 10px;
  font-size: calc(15px * var(--app-font-scale));
  color: #969799;
  line-height: 1.5;
}
.login-submit {
  margin: 24px 16px;
}

/* iPad 及以上大屏：登录内容居中限宽，不空旷，页头字号同步放大 */
@media screen and (min-width: 768px) {
  .login-page {
    max-width: 560px;
    margin: 0 auto;
  }
  .login-logo {
    font-size: calc(34px * var(--app-font-scale));
  }
  .login-subtitle {
    font-size: calc(17px * var(--app-font-scale));
  }
}
</style>
