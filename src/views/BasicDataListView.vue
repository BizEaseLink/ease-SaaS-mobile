<template>
  <div class="list-page">
    <van-nav-bar
      :title="entry?.name || '基础资料'"
      left-text="返回"
      left-arrow
      fixed
      placeholder
      @click-left="onClickLeft"
    />
    <van-pull-refresh v-model="refreshing" @refresh="onRefresh" success-text="刷新成功">
      <van-list
        v-model:loading="listLoading"
        :finished="finished"
        finished-text="没有更多了"
        @load="onLoad"
      >
        <van-cell
          v-for="item in list"
          :key="item.id"
          :title="item.name"
          :label="item.remark || item.code || ''"
        />
      </van-list>
    </van-pull-refresh>

    <van-empty
      v-if="error"
      image="error"
      description="接口暂未就绪（等待后端 BE-3 落地）"
    >
      <div class="error-detail">{{ entry?.apiPath }}/page：{{ error }}</div>
    </van-empty>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getCatalogEntry } from '@/config/basicDataCatalog'
import { getBasicDataPage } from '@/api/basicData'

const route = useRoute()
const router = useRouter()

const list = ref([])
const listLoading = ref(false)
const finished = ref(false)
const refreshing = ref(false)
const error = ref('')
const pageNo = ref(1)

const entry = computed(() => getCatalogEntry(route.params.key))

const fetchData = async () => {
  if (!entry.value) {
    error.value = '未知的基础资料分类'
    finished.value = true
    return
  }
  try {
    error.value = ''
    const data = await getBasicDataPage(entry.value.apiPath, {
      pageNo: pageNo.value,
      pageSize: 20
    })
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

const onClickLeft = () => router.back()

// 复用同一页面实例切换分类时重置状态
watch(
  () => route.params.key,
  () => {
    list.value = []
    error.value = ''
    pageNo.value = 1
    finished.value = false
    listLoading.value = true
    fetchData().finally(() => {
      listLoading.value = false
    })
  }
)
</script>

<style scoped>
.list-page {
  min-height: 100vh;
  background-color: #f7f8fa;
}
.error-detail {
  font-size: 12px;
  color: #969799;
  padding: 0 24px;
  word-break: break-all;
}
</style>
