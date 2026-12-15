<template>
  <div class="labor-page">
    <van-nav-bar
      title="计件查看"
      left-text="返回"
      left-arrow
      fixed
      placeholder
      @click-left="onBack"
    />

    <!-- 筛选：结算状态 + 员工 -->
    <van-cell-group inset class="filter-bar">
      <van-field
        label="结算状态"
        :model-value="settlementStatusText"
        is-link
        readonly
        placeholder="全部"
        @click="showStatusPicker = true"
      />
      <van-field
        label="员工"
        :model-value="employeeName"
        is-link
        readonly
        placeholder="全部"
        @click="showEmployeePicker = true"
      />
    </van-cell-group>

    <!-- 视图切换：明细 / 汇总 -->
    <div class="view-toggle">
      <van-button
        :type="view === 'detail' ? 'primary' : 'default'"
        size="small"
        @click="switchView('detail')"
      >
        计件明细
      </van-button>
      <van-button
        :type="view === 'summary' ? 'primary' : 'default'"
        size="small"
        @click="switchView('summary')"
      >
        汇总
      </van-button>
    </div>

    <!-- 明细视图（只读列表） -->
    <template v-if="view === 'detail'">
      <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
        <van-list
          v-model:loading="loading"
          :finished="finished"
          finished-text="没有更多了"
          @load="loadDetailList"
        >
          <div v-for="row in detailList" :key="row.id" class="card">
            <div class="card-head">
              <span class="card-title">{{ empName(row.employeeId) || ('员工#' + row.employeeId) }}</span>
              <van-tag :type="settlementTagType(row.settlementStatus)">
                {{ settlementLabel(row.settlementStatus) }}
              </van-tag>
            </div>
            <van-cell-group :border="false" class="card-body">
              <van-cell title="生产日期" :value="row.productionDate || '-'" />
              <van-cell title="工序" :value="processTypeName(row.processTypeId) || '-'" />
              <van-cell title="数量(kg)" :value="row.quantity || '-'" />
              <van-cell title="单价(元/kg)" :value="row.unitPrice || '-'" />
              <van-cell title="金额(元)" :value="calcAmount(row)" />
            </van-cell-group>
          </div>
          <van-empty v-if="!loading && detailList.length === 0" description="暂无计件明细" />
        </van-list>
      </van-pull-refresh>
    </template>

    <!-- 汇总视图（summary 端点，只读） -->
    <template v-else>
      <van-pull-refresh v-model="summaryRefreshing" @refresh="loadSummary">
        <div class="summary-list">
          <div v-for="(row, idx) in summaryList" :key="idx" class="card">
            <div class="card-head">
              <span class="card-title">{{ empName(row.employeeId) || ('员工#' + row.employeeId) }}</span>
              <span class="summary-amount">{{ row.amount || '0.00' }}</span>
            </div>
            <van-cell-group :border="false" class="card-body">
              <van-cell title="生产日期" :value="row.productionDate || '-'" />
              <van-cell title="工序" :value="processTypeName(row.processTypeId) || '-'" />
              <van-cell title="汇总数量(kg)" :value="row.quantity || '-'" />
              <van-cell title="汇总金额(元)" :value="row.amount || '-'" />
            </van-cell-group>
          </div>
          <van-empty v-if="!summaryRefreshing && summaryList.length === 0" description="暂无汇总数据" />
        </div>
      </van-pull-refresh>
    </template>

    <!-- 结算状态选择器 -->
    <van-popup v-model:show="showStatusPicker" position="bottom">
      <van-picker
        :columns="statusColumns"
        @confirm="onStatusConfirm"
        @cancel="showStatusPicker = false"
      />
    </van-popup>
    <!-- 员工选择器 -->
    <van-popup v-model:show="showEmployeePicker" position="bottom">
      <van-search v-model="employeeSearchKeyword" placeholder="按编码 / 姓名搜索" />
      <van-picker
        :columns="filteredEmployeeColumns"
        @confirm="onEmployeeConfirm"
        @cancel="showEmployeePicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { getProductionLaborDetailPage, getProductionLaborDetailSummary } from '@/api/productionRecord'
import { getBasicDataSimpleList } from '@/api/basicData'

/** 计件查看页（FE-4.4，D-23：生产管理员/老板手机查看计件明细与汇总，只读，不引入 vxe） */
const router = useRouter()
const onBack = () => router.back()

const STATUS_OPTIONS = [
  { value: '', label: '全部' },
  { value: 'UNSETTLED', label: '未结算' },
  { value: 'SETTLED', label: '已结算' },
]
const settlementLabel = (status) =>
  STATUS_OPTIONS.find((s) => s.value === status)?.label ?? status ?? '未知'
const settlementTagType = (status) => (status === 'SETTLED' ? 'success' : 'warning')
const statusColumns = STATUS_OPTIONS.map((s) => ({ text: s.label, value: s.value }))

const settlementStatus = ref('')
const settlementStatusText = computed(
  () => STATUS_OPTIONS.find((s) => s.value === settlementStatus.value)?.label ?? ''
)

const employeeOptions = ref([])
const employeeId = ref(undefined)
const employeeName = computed(
  () => employeeOptions.value.find((e) => e.id === employeeId.value)?.name ?? ''
)
const employeeSearchKeyword = ref('')
const filteredEmployeeColumns = computed(() => {
  const kw = employeeSearchKeyword.value.trim().toLowerCase()
  const list = !kw
    ? employeeOptions.value
    : employeeOptions.value.filter(
        (e) =>
          String(e.code ?? '').toLowerCase().includes(kw) ||
          String(e.name ?? '').toLowerCase().includes(kw)
      )
  return list.map((e) => ({ text: e.name, value: e.id }))
})

// 名称映射（后端 RespVO 只返回编号，前端用下拉 options 做 id→name 映射，HIGH-2）
const processTypeOptions = ref([])
const fruitTypeOptions = ref([])
const empName = (id) => employeeOptions.value.find((e) => e.id === id)?.name ?? ''
const processTypeName = (id) => processTypeOptions.value.find((p) => p.id === id)?.name ?? ''
const fruitTypeName = (id) => fruitTypeOptions.value.find((f) => f.id === id)?.name ?? ''
// 金额本地计算（后端 labor-detail RespVO 无 amount 字段，只读视图按 数量×单价 展示）
const calcAmount = (row) => (Number(row.quantity || 0) * Number(row.unitPrice || 0)).toFixed(2)

const view = ref('detail')

// 明细视图（分页）
const detailList = ref([])
const loading = ref(false)
const finished = ref(false)
const refreshing = ref(false)
const pageNo = ref(1)
const pageSize = 20

const loadDetailList = async () => {
  try {
    const data = await getProductionLaborDetailPage({
      pageNo: pageNo.value,
      pageSize,
      employeeId: employeeId.value,
      settlementStatus: settlementStatus.value || undefined,
    })
    const list = data?.list ?? []
    detailList.value.push(...list)
    if (list.length < pageSize) {
      finished.value = true
    } else {
      pageNo.value++
    }
  } catch (e) {
    finished.value = true
    showToast({ message: e.message || '加载失败', type: 'fail' })
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

const onRefresh = async () => {
  finished.value = false
  pageNo.value = 1
  detailList.value = []
  await loadDetailList()
}

// 汇总视图
const summaryList = ref([])
const summaryRefreshing = ref(false)
const loadSummary = async () => {
  summaryRefreshing.value = true
  try {
    const data = await getProductionLaborDetailSummary({
      employeeId: employeeId.value,
      settlementStatus: settlementStatus.value || undefined,
    })
    summaryList.value = data ?? []
  } catch (e) {
    showToast({ message: e.message || '加载汇总失败', type: 'fail' })
  } finally {
    summaryRefreshing.value = false
  }
}

const switchView = (v) => {
  if (view.value === v) return
  view.value = v
  if (v === 'summary') {
    loadSummary()
  } else {
    onRefresh()
  }
}

// 筛选确认：重新加载当前视图
const onStatusConfirm = ({ selectedValues }) => {
  settlementStatus.value = selectedValues[0] || ''
  showStatusPicker.value = false
  refreshCurrent()
}
const onEmployeeConfirm = ({ selectedValues }) => {
  employeeId.value = selectedValues[0]
  employeeSearchKeyword.value = ''
  showEmployeePicker.value = false
  refreshCurrent()
}
const refreshCurrent = () => {
  if (view.value === 'summary') {
    loadSummary()
  } else {
    onRefresh()
  }
}

const showStatusPicker = ref(false)
const showEmployeePicker = ref(false)

onMounted(async () => {
  const [employees, processes, types] = await Promise.all([
    getBasicDataSimpleList('/fruit/employee').catch(() => []),
    getBasicDataSimpleList('/fruit/process-type').catch(() => []),
    getBasicDataSimpleList('/fruit/fruit-type').catch(() => []),
  ])
  employeeOptions.value = employees ?? []
  processTypeOptions.value = processes ?? []
  fruitTypeOptions.value = types ?? []
})
</script>

<style scoped>
.labor-page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 24px;
}
.filter-bar {
  margin-bottom: 12px;
}
.view-toggle {
  display: flex;
  gap: 10px;
  padding: 0 16px 12px;
}
.card {
  margin: 12px 16px;
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
}
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px 8px;
}
.card-title {
  font-size: calc(16px * var(--app-font-scale));
  font-weight: 600;
  color: #323233;
}
.summary-amount {
  font-size: calc(16px * var(--app-font-scale));
  font-weight: 600;
  color: #ff6017;
}
.card-body :deep(.van-cell) {
  font-size: calc(14px * var(--app-font-scale));
  padding: 8px 16px;
}
</style>
