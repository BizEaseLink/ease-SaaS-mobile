<template>
  <div class="production-page">
    <van-nav-bar
      title="生产录入"
      left-text="返回"
      left-arrow
      fixed
      placeholder
      @click-left="onBack"
    />

    <!-- 生产信息 -->
    <van-cell-group inset title="生产信息">
      <van-field
        label="生产日期"
        v-model="form.productionDate"
        placeholder="请选择生产日期"
        readonly
        @click="showDatePicker = true"
      />
      <van-field
        label="品种"
        :model-value="fruitTypeName"
        is-link
        readonly
        placeholder="请选择品种"
        @click="pickerVisible.fruitType = true"
      />
      <van-field
        label="生产批次"
        :model-value="batchNo"
        is-link
        readonly
        placeholder="请选择生产批次"
        @click="pickerVisible.batch = true"
      />
      <van-field
        label="原料总量(kg)"
        :model-value="rawMaterialTotal || '-'"
        readonly
        placeholder="选择批次后自动显示"
      />
      <van-field
        label="加工重量"
        v-model.number="form.inputWeight"
        type="number"
        :placeholder="`请输入加工重量(${inputWeightUnitLabel})`"
      >
        <template #right-icon>
          <span class="unit-toggle" @click.stop="showWeightUnitPicker = true">{{ inputWeightUnitLabel }}</span>
        </template>
      </van-field>
      <van-field
        label="员工"
        :model-value="employeeName"
        readonly
        placeholder="请选择员工"
        @click="pickerVisible.employee = true"
      >
        <template #right-icon>
          <van-icon v-if="form.employeeId" name="clear" class="employee-clear-icon" @click.stop="clearEmployee" />
          <van-icon v-else name="arrow" />
        </template>
      </van-field>
      <van-field
        label="备注"
        v-model="form.remark"
        type="textarea"
        placeholder="备注（选填）"
        :rows="2"
        autosize
      />
    </van-cell-group>

    <div class="production-submit">
      <van-button block type="primary" :loading="submitting" @click="handleConfirm">确认</van-button>
    </div>

    <!-- 品种选择器 -->
    <van-popup v-model:show="pickerVisible.fruitType" position="bottom">
      <van-picker
        :columns="fruitTypeColumns"
        @confirm="onPickerConfirm('fruitType', $event)"
        @cancel="pickerVisible.fruitType = false"
      />
    </van-popup>
    <!-- 批次选择器 -->
    <van-popup v-model:show="pickerVisible.batch" position="bottom">
      <van-picker
        :columns="batchColumns"
        @confirm="onPickerConfirm('batch', $event)"
        @cancel="pickerVisible.batch = false"
      />
    </van-popup>
    <!-- 员工选择器（搜索：编码 + 姓名） -->
    <van-popup v-model:show="pickerVisible.employee" position="bottom">
      <van-search v-model="employeeSearchKeyword" placeholder="按编码 / 姓名搜索" />
      <van-picker
        :columns="filteredEmployeeColumns"
        @confirm="onPickerConfirm('employee', $event)"
        @cancel="pickerVisible.employee = false"
      />
    </van-popup>
    <!-- 日期选择器 -->
    <van-popup v-model:show="showDatePicker" position="bottom">
      <van-date-picker
        v-model="datePickerValue"
        :columns-type="['year', 'month', 'day']"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
      />
    </van-popup>
    <!-- 加工重量单位选择 -->
    <van-popup v-model:show="showWeightUnitPicker" position="bottom">
      <van-picker
        :model-value="[form.inputWeightUnit]"
        :columns="weightUnitColumns"
        @confirm="onWeightUnitConfirm"
        @cancel="showWeightUnitPicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { getBasicDataSimpleList, getProductionBatchPage, getProductionBatchStatistics } from '@/api/basicData'
import { createProductionRecord, confirmProductionRecord } from '@/api/productionRecord'
import { getDictDataByType } from '@/api/dict'

/** 生产录入页（FE-3.3，接入 BE-3.2 生产记录 API） */
const router = useRouter()
const onBack = () => router.back()

const form = reactive({
  productionDate: '',
  fruitTypeId: undefined,
  productionBatchId: undefined,
  inputWeight: undefined,
  inputWeightUnit: 'kg',
  employeeId: undefined,
  remark: '',
})

// 表单记忆（localStorage）：除生产日期外，其余字段持久化
const STORAGE_KEY = 'production-entry-form'
const PERSIST_FIELDS = ['fruitTypeId', 'productionBatchId', 'inputWeight', 'inputWeightUnit', 'employeeId', 'remark']

const todayArray = () => {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return [String(d.getFullYear()), m, day]
}

const restoreForm = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    const saved = JSON.parse(raw)
    PERSIST_FIELDS.forEach((k) => {
      if (saved[k] !== undefined && saved[k] !== null) form[k] = saved[k]
    })
  } catch (e) {
    /* 忽略读取异常，按空表单处理 */
  }
}

const persistForm = () => {
  const data = {}
  PERSIST_FIELDS.forEach((k) => {
    data[k] = form[k]
  })
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

watch(form, persistForm, { deep: true })

// 下拉选项
const fruitTypeOptions = ref([])
const batchOptions = ref([])
const employeeOptions = ref([])

const fruitTypeName = computed(
  () => fruitTypeOptions.value.find((f) => f.id === form.fruitTypeId)?.name ?? ''
)
const batchNo = computed(() => batchOptions.value.find((b) => b.id === form.productionBatchId)?.batchNo ?? '')
const employeeName = computed(
  () => employeeOptions.value.find((e) => e.id === form.employeeId)?.name ?? ''
)

const toColumns = (list, textKey) => list.map((x) => ({ text: x[textKey], value: x.id }))
const fruitTypeColumns = computed(() => toColumns(fruitTypeOptions.value, 'name'))
const batchColumns = computed(() => toColumns(batchOptions.value, 'batchNo'))

// 加工重量单位：从 FRUIT_UNIT 字典取，仅保留 kg/斤（与后端 UnitConvertUtil 口径一致，前端辅助换算，后端重算为准）
const unitFactorMap = { kg: 1, jin: 0.5 }
const weightUnitOptions = ref([])
const weightUnitColumns = computed(() =>
  weightUnitOptions.value.map((u) => ({ text: u.label, value: u.value }))
)
const inputWeightUnitLabel = computed(
  () => weightUnitOptions.value.find((u) => u.value === form.inputWeightUnit)?.label ?? form.inputWeightUnit
)
const toKgWeight = (qty, unit) => {
  const f = unitFactorMap[unit]
  return f == null ? null : Number((Number(qty) * f).toFixed(3))
}

// 员工搜索：按编码 + 姓名过滤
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
  return toColumns(list, 'name')
})

const pickerVisible = reactive({
  fruitType: false,
  batch: false,
  employee: false,
})

// 原料总量：选批次后调 statistics 取累计1（原料入库累计）显示，只读不提交
const rawMaterialTotal = ref('')
const loadRawMaterialTotal = async (batchId) => {
  if (!batchId) {
    rawMaterialTotal.value = ''
    return
  }
  try {
    const stat = await getProductionBatchStatistics(batchId)
    rawMaterialTotal.value = stat?.totalInputWeight != null ? String(stat.totalInputWeight) : ''
  } catch (e) {
    rawMaterialTotal.value = ''
  }
}
watch(() => form.productionBatchId, (id) => loadRawMaterialTotal(id), { immediate: true })

const showDatePicker = ref(false)
const datePickerValue = ref(todayArray())
const showWeightUnitPicker = ref(false)

const loadOptions = async () => {
  const [fruitTypes, batches, employees] = await Promise.all([
    getBasicDataSimpleList('/fruit/fruit-type'),
    getProductionBatchPage({ pageNo: 1, pageSize: 100 }),
    getBasicDataSimpleList('/fruit/employee'),
  ])
  fruitTypeOptions.value = fruitTypes ?? []
  batchOptions.value = batches?.list ?? []
  employeeOptions.value = employees ?? []
}

// 加工重量单位下拉：从 FRUIT_UNIT 字典取，过滤仅保留 kg/斤，兜底硬编码两项保证可用
const FALLBACK_WEIGHT_UNITS = [
  { label: '千克', value: 'kg' },
  { label: '斤', value: 'jin' },
]
const loadWeightUnits = async () => {
  try {
    const list = await getDictDataByType('FRUIT_UNIT')
    const filtered = (list ?? []).filter((d) => d.value === 'kg' || d.value === 'jin')
    weightUnitOptions.value = filtered.length
      ? filtered.map((d) => ({ label: d.label, value: d.value }))
      : FALLBACK_WEIGHT_UNITS
  } catch (e) {
    weightUnitOptions.value = FALLBACK_WEIGHT_UNITS
  }
}

const onPickerConfirm = (key, { selectedValues }) => {
  const id = Number(selectedValues[0])
  if (key === 'fruitType') form.fruitTypeId = id
  if (key === 'batch') form.productionBatchId = id
  if (key === 'employee') {
    form.employeeId = id
    employeeSearchKeyword.value = ''
  }
  pickerVisible[key] = false
}

const onDateConfirm = ({ selectedValues }) => {
  form.productionDate = selectedValues.join('-')
  datePickerValue.value = selectedValues
  showDatePicker.value = false
}

const onWeightUnitConfirm = ({ selectedValues }) => {
  form.inputWeightUnit = selectedValues[0]
  showWeightUnitPicker.value = false
}

const clearEmployee = () => {
  form.employeeId = undefined
}

const submitting = ref(false)
const handleConfirm = async () => {
  if (!form.productionDate) return showToast({ message: '请选择生产日期', type: 'fail' })
  if (!form.fruitTypeId) return showToast({ message: '请选择品种', type: 'fail' })
  if (!form.productionBatchId) return showToast({ message: '请选择生产批次', type: 'fail' })
  if (!form.inputWeight) return showToast({ message: '请输入加工重量', type: 'fail' })
  if (!form.employeeId) return showToast({ message: '请选择员工', type: 'fail' })
  submitting.value = true
  try {
    const recordId = await createProductionRecord({
      productionDate: form.productionDate,
      fruitTypeId: form.fruitTypeId,
      productionBatchId: form.productionBatchId,
      employeeId: form.employeeId,
      inputWeight: toKgWeight(form.inputWeight, form.inputWeightUnit),
      pieceworkQuantity: toKgWeight(form.inputWeight, form.inputWeightUnit),
      remark: form.remark,
    })
    await confirmProductionRecord(recordId)
    showToast({ message: '生产记录已提交', type: 'success' })
    form.employeeId = undefined
  } catch (e) {
    showToast({ message: e.message || '提交失败', type: 'fail' })
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  await Promise.all([loadOptions(), loadWeightUnits()])
  // 生产日期每次默认今天，不持久化（覆盖上次日期值）
  const today = todayArray()
  form.productionDate = today.join('-')
  datePickerValue.value = today
  restoreForm()
})
</script>

<style scoped>
.production-page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 24px;
}
.production-submit {
  margin: 24px 16px;
}
.unit-toggle {
  color: #1989fa;
  font-size: calc(14px * var(--app-font-scale));
  padding: 0 8px;
  white-space: nowrap;
}
.employee-clear-icon {
  color: #969799;
  font-size: calc(18px * var(--app-icon-scale));
  padding: 0 4px;
}
</style>
