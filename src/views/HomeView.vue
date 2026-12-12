<template>
  <div class="home-page">
    <van-nav-bar
      title="基础资料"
      :right-text="userStore.isLoggedIn ? '退出' : ''"
      @click-right="onLogout"
    />
    <div class="user-card">
      <van-icon name="user-o" size="24" />
      <div class="user-info">
        <div class="user-name">{{ userStore.nickname || '未登录' }}</div>
        <div class="user-dept">{{ deptNames }}</div>
      </div>
    </div>

    <van-cell-group inset title="基础资料分类">
      <van-cell
        v-for="item in catalog"
        :key="item.key"
        :title="item.name"
        icon="label-o"
        is-link
        @click="onEnter(item)"
      />
    </van-cell-group>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { useUserStore } from '@/stores/user'
import { BASIC_DATA_CATALOG } from '@/config/basicDataCatalog'

const router = useRouter()
const userStore = useUserStore()
const catalog = BASIC_DATA_CATALOG

const deptNames = computed(() => {
  const depts = userStore.userInfo?.dept ?? userStore.userInfo?.depts
  if (!depts) return ''
  if (Array.isArray(depts)) return depts.map((d) => d.name).join('、')
  return depts.name || ''
})

const onEnter = (item) => {
  router.push(`/list/${item.key}`)
}

const onLogout = () => {
  userStore.logout()
  showToast('已退出登录')
  router.replace('/login')
}

onMounted(() => {
  if (!userStore.isLoggedIn) {
    router.replace('/login')
  }
})
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  padding-bottom: 24px;
  background-color: #f7f8fa;
}
.user-card {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 12px 12px 0;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
}
.user-name {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  line-height: 1.5;
}
.user-dept {
  margin-top: 6px;
  font-size: 14px;
  color: #969799;
  line-height: 1.5;
}

/* iPad 及以上大屏：页面内容居中限宽，舒展不空旷，自定义字号同步放大 */
@media screen and (min-width: 768px) {
  .home-page {
    max-width: 720px;
    margin: 0 auto;
  }
  .user-name {
    font-size: 20px;
  }
  .user-dept {
    font-size: 16px;
  }
}
</style>
