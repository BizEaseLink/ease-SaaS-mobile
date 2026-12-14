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
      >
        <template #right-icon>
          <van-icon name="plus" class="add-batch-icon" @click.stop="openBatchForm" />
        </template>
      </van-field>
      <van-field
        label="投入重量(kg)"
        v-model.number="form.inputWeight"
        type="number"
        placeholder="请输入投入重量"
      />
      <van-field
        label="员工"
        :model-value="employeeName"
        is-link
        readonly
        placeholder="请选择员工"
        @click="pickerVisible.employee = true"
      />
      <van-field
        label="去皮去心计件数量"
        v-model.number="form.peelCorePieceworkQty"
        type="number"
        placeholder="请输入计件数量"
      />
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

    <!-- 选择器弹层 -->
    <van-popup v-model:show="pickerVisible.fruitType" position="bottom">
      <van-picker
        :columns="fruitTypeColumns"
        @confirm="onPickerConfirm('fruitType', $event)"
        @cancel="pickerVisible.fruitType = false"
      />
    </van-popup>
    <van-popup v-model:show="pickerVisible.batch" position="bottom">
      <van-picker
        :columns="batchColumns"
        @confirm="onPickerConfirm('batch', $event)"
        @cancel="pickerVisible.batch = false"
      />
    </van-popup>
    <van-popup v-model:show="pickerVisible.employee" position="bottom">
      <van-picker
        :columns="employeeColumns"
        @confirm="onPickerConfirm('employee', $event)"
        @cancel="pickerVisible.employee = false"
      />
    </van-popup>
    <van-popup v-model:show="showDatePicker" position="bottom">
      <van-date-picker
        :columns-type="['year', 'month', 'day']"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
      />
    </van-popup>

    <!-- 当场新建生产批次 -->
    <van-popup v-model:show="showBatchForm" position="bottom">
      <van-form @submit="submitBatchForm">
        <van-cell-group inset>
          <van-field
            label="品种"
            :model-value="batchForm.fruitTypeName"
            is-link
            readonly
            placeholder="请选择品种"
            @click="pickerVisible.batchFruitType = true"
          />
          <van-field
            label="开始日期"
            v-model="batchForm.startDate"
            placeholder="请选择开始日期"
            readonly
            @click="showBatchDatePicker = true"
          />
        </van-cell-group>
        <div class="batch-form-actions">
          <van-button block type="primary" native-type="submit" :loading="batchSubmitting">
            创建批次
          </van-button>
        </div>
      </van-form>
    </van-popup>
    <van-popup v-model:show="pickerVisible.batchFruitType" position="bottom">
      <van-picker
        :columns="fruitTypeColumns"
        @confirm="onBatchFruitTypeConfirm"
        @cancel="pickerVisible.batchFruitType = false"
      />
    </van-popup>
    <van-popup v-model:show="showBatchDatePicker" position="bottom">
      <van-date-picker
        :columns-type="['year', 'month', 'day']"
        @confirm="onBatchDateConfirm"
        @cancel="showBatchDatePicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { getBasicDataSimpleList, getProductionBatchPage, createProductionBatch } from '@/api/basicData'
import { createProductionRecord, confirmProductionRecord } from '@/api/productionRecord'

/** 生产录入页（FE-3.3，UI 骨架，等后端 BE-3.2 生产记录 API 就绪后填充提交） */
const router = useRouter()
const onBack = () => router.back()

const form = reactive({
  productionDate: '',
  fruitTypeId: undefined,
  productionBatchId: undefined,
  inputWeight: undefined,
  employeeId: undefined,
  peelCorePieceworkQty: undefined,
  remark: '',
})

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
const employeeColumns = computed(() => toColumns(employeeOptions.value, 'name'))

const pickerVisible = reactive({
  fruitType: false,
  batch: false,
  employee: false,
  batchFruitType: false,
})
const showDatePicker = ref(false)

// 当场新建生产批次
const showBatchForm = ref(false)
const showBatchDatePicker = ref(false)
const batchSubmitting = ref(false)
const batchForm = reactive({
  fruitTypeId: undefined,
  fruitTypeName: '',
  startDate: '',
})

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

const openBatchForm = () => {
  batchForm.fruitTypeId = undefined
  batchForm.fruitTypeName = ''
  batchForm.startDate = ''
  showBatchForm.value = true
}
const onBatchFruitTypeConfirm = ({ selectedValues }) => {
  const id = Number(selectedValues[0])
  batchForm.fruitTypeId = id
  batchForm.fruitTypeName = fruitTypeOptions.value.find((f) => f.id === id)?.name ?? ''
  pickerVisible.batchFruitType = false
}
const onBatchDateConfirm = ({ selectedValues }) => {
  batchForm.startDate = selectedValues.join('-')
  showBatchDatePicker.value = false
}
const submitBatchForm = async () => {
  if (!batchForm.fruitTypeId) return showToast({ message: '请选择品种', type: 'fail' })
  if (!batchForm.startDate) return showToast({ message: '请选择开始日期', type: 'fail' })
  batchSubmitting.value = true
  try {
    const newId = await createProductionBatch({
      fruitTypeId: batchForm.fruitTypeId,
      startDate: batchForm.startDate,
    })
    showToast({ message: '批次已创建', type: 'success' })
    showBatchForm.value = false
    const refreshed = await getProductionBatchPage({ pageNo: 1, pageSize: 100 })
    batchOptions.value = refreshed?.list ?? batchOptions.value
    form.productionBatchId = Number(newId)
  } catch (e) {
    showToast({ message: e.message || '创建批次失败', type: 'fail' })
  } finally {
    batchSubmitting.value = false
  }
}

const onPickerConfirm = (key, { selectedValues }) => {
  const id = Number(selectedValues[0])
  if (key === 'fruitType') form.fruitTypeId = id
  if (key === 'batch') form.productionBatchId = id
  if (key === 'employee') form.employeeId = id
  pickerVisible[key] = false
}

const onDateConfirm = ({ selectedValues }) => {
  form.productionDate = selectedValues.join('-')
  showDatePicker.value = false
}

const submitting = ref(false)
const handleConfirm = async () => {
  if (!form.productionDate) return showToast({ message: '请选择生产日期', type: 'fail' })
  if (!form.fruitTypeId) return showToast({ message: '请选择品种', type: 'fail' })
  if (!form.productionBatchId) return showToast({ message: '请选择生产批次', type: 'fail' })
  if (!form.inputWeight) return showToast({ message: '请输入投入重量', type: 'fail' })
  if (!form.employeeId) return showToast({ message: '请选择员工', type: 'fail' })
  if (!form.peelCorePieceworkQty) return showToast({ message: '请输入去皮去心计件数量', type: 'fail' })
  submitting.value = true
  try {
    const recordId = await createProductionRecord({
      productionDate: form.productionDate,
      fruitTypeId: form.fruitTypeId,
      productionBatchId: form.productionBatchId,
      employeeId: form.employeeId,
      inputWeight: form.inputWeight,
      pieceworkQuantity: form.peelCorePieceworkQty,
      remark: form.remark,
    })
    await confirmProductionRecord(recordId)
    showToast({ message: '生产记录已提交', type: 'success' })
    router.back()
  } catch (e) {
    showToast({ message: e.message || '提交失败', type: 'fail' })
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  loadOptions()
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
.add-batch-icon {
  color: #1989fa;
  font-size: calc(20px * var(--app-icon-scale));
  padding: 0 4px;
}
.batch-form-actions {
  padding: 16px;
}
</style>
