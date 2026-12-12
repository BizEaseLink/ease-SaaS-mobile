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

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh" success-text="刷新成功">
      <van-list
        v-model:loading="listLoading"
        :finished="finished"
        finished-text="没有更多了"
        error.sync
        @load="onLoad"
      >
        <van-cell
          v-for="item in list"
          :key="item.id"
          :title="item.name"
          :label="item.remark || item.code || ''"
          is-link
        />
      </van-list>
    </van-pull-refresh>

    <van-empty
      v-if="error"
      image="error"
      description="基础资料接口暂未就绪（等待后端 BE-3 落地）"
    >
      <div class="error-detail">{{ error }}</div>
    </van-empty>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { useUserStore } from '@/stores/user'
import { getFruitTypePage } from '@/api/fruitType'

const router = useRouter()
const userStore = useUserStore()

const list = ref([])
const listLoading = ref(false)
const finished = ref(false)
const refreshing = ref(false)
const error = ref('')
const pageNo = ref(1)

const deptNames = computed(() => {
  const depts = userStore.userInfo?.dept ?? userStore.userInfo?.depts
  if (!depts) return ''
  if (Array.isArray(depts)) return depts.map((d) => d.name).join('、')
  return depts.name || ''
})

const fetchData = async () => {
  try {
    error.value = ''
    const data = await getFruitTypePage({ pageNo: pageNo.value, pageSize: 20 })
    const records = data?.list ?? []
    list.value = pageNo.value === 1 ? records : [...list.value, ...records]
    finished.value = list.value.length >= (data?.total ?? 0)
    pageNo.value += 1
  } catch (e) {
    error.value = e.message || '请求失败'
    finished.value = true
  }
}

const onLoad = async () => {
  listLoading.value = true
  await fetchData()
  listLoading.value = false
  refreshing.value = false
}

const onRefresh = async () => {
  pageNo.value = 1
  finished.value = false
  await fetchData()
  refreshing.value = false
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
  font-size: 16px;
  font-weight: 600;
  color: #323233;
}
.user-dept {
  margin-top: 4px;
  font-size: 12px;
  color: #969799;
}
.error-detail {
  font-size: 12px;
  color: #969799;
  padding: 0 24px;
  word-break: break-all;
}
</style>
