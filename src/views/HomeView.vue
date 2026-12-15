<template>
  <div class="home-page">
    <van-nav-bar title="基础资料">
      <template #right>
        <van-button
          size="small"
          plain
          type="primary"
          class="font-scale-btn"
          @click="onCycleFontScale"
        >
          字号·{{ fontScaleLabel }}
        </van-button>
        <span v-if="userStore.isLoggedIn" class="logout-link" @click="onLogout">退出</span>
      </template>
    </van-nav-bar>
    <div class="user-card">
      <van-icon name="user-o" class="user-card-icon" />
      <div class="user-info">
        <div class="user-name">{{ userStore.nickname || '未登录' }}</div>
        <div class="user-dept">{{ deptNames }}</div>
      </div>
    </div>

    <van-cell-group inset title="业务操作">
      <van-cell title="原料验收" icon="todo-list-o" is-link @click="router.push('/receipt-entry')" />
      <van-cell title="生产录入" icon="records" is-link @click="router.push('/production-entry')" />
      <van-cell title="计件查看" icon="balance-o" is-link @click="router.push('/production-labor')" />
    </van-cell-group>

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
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { useUserStore } from '@/stores/user'
import { BASIC_DATA_CATALOG } from '@/config/basicDataCatalog'
import { cycleFontScale, getFontScaleLabel } from '@/utils/fontScale'

const router = useRouter()
const userStore = useUserStore()
const catalog = BASIC_DATA_CATALOG

// 字号档位标签（右上角按钮循环切换）
const fontScaleLabel = ref(getFontScaleLabel())
const onCycleFontScale = () => {
  const next = cycleFontScale()
  fontScaleLabel.value = next.label
  showToast(`字号：${next.label}`)
}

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
  font-size: calc(18px * var(--app-font-scale));
  font-weight: 600;
  color: #323233;
  line-height: 1.5;
}
.user-dept {
  margin-top: 6px;
  font-size: calc(14px * var(--app-font-scale));
  color: #969799;
  line-height: 1.5;
}
/* 导航栏右侧：字号按钮与退出链接 */
.font-scale-btn {
  margin-right: 8px;
}
.logout-link {
  color: var(--van-nav-bar-text-color);
  font-size: calc(14px * var(--app-font-scale));
  cursor: pointer;
}

/* 用户卡片图标（随图标缩放系数放大） */
.user-card-icon {
  font-size: calc(24px * var(--app-icon-scale));
}

/* iPad 及以上大屏：自定义字号同步放大（无内容限宽） */
@media screen and (min-width: 768px) {
  .user-name {
    font-size: calc(20px * var(--app-font-scale));
  }
  .user-dept {
    font-size: calc(16px * var(--app-font-scale));
  }
}
</style>
