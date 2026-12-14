<template>
  <div class="receipt-page">
    <van-nav-bar
      title="原料验收"
      left-text="返回"
      left-arrow
      fixed
      placeholder
      @click-left="onBack"
    />

    <!-- 到货登记 -->
    <van-cell-group inset title="到货登记">
      <van-field
        label="供应商"
        :model-value="supplierName"
        is-link
        readonly
        placeholder="请选择供应商"
        @click="openPicker('supplier')"
      />
      <van-field
        label="生产批次"
        :model-value="batchNo"
        is-link
        readonly
        placeholder="请选择生产批次"
        @click="openPicker('batch')"
      >
        <template #right-icon>
          <van-icon name="plus" class="add-batch-icon" @click.stop="openBatchForm" />
        </template>
      </van-field>
      <van-field
        label="入库仓库"
        :model-value="warehouseName"
        is-link
        readonly
        placeholder="请选择入库仓库"
        @click="openPicker('warehouse')"
      />
      <van-field
        label="到货日期"
        v-model="form.receiptDate"
        placeholder="请选择到货日期"
        readonly
        @click="showDatePicker = true"
      />
    </van-cell-group>

    <!-- 明细录入 -->
    <van-cell-group inset title="明细录入">
      <div class="receipt-items-tip">每张验收单限一个品种，一次到货多品种请拆单。</div>
      <van-field
        v-for="(item, index) in form.items"
        :key="index"
        :label="`明细 ${index + 1}`"
      >
        <template #input>
          <div class="item-row">
            <van-field
              v-model="item.fruitTypeName"
              is-link
              readonly
              placeholder="品种"
              class="!w-80px"
              @click="openItemPicker('fruitType', index)"
            />
            <van-field
              v-model="item.productName"
              is-link
              readonly
              placeholder="原料SKU"
              class="!w-90px"
              @click="openItemPicker('product', index)"
            />
            <van-field
              v-model.number="item.supplierWeight"
              type="number"
              :placeholder="`到货重${unitLabelOf(item)}`"
              class="!w-70px"
              @change="onDeductionByWeight(item)"
            />
            <van-field
              v-model.number="item.deductionRate"
              type="number"
              placeholder="扣减比例"
              class="!w-70px"
              @change="onDeductionByRate(item)"
            />
            <van-field
              v-model.number="item.deductionWeight"
              type="number"
              :placeholder="`扣减重${unitLabelOf(item)}`"
              class="!w-70px"
              @change="onDeductionByWeight(item)"
            />
            <van-field
              v-model.number="item.unitPrice"
              type="number"
              placeholder="单价"
              class="!w-60px"
            />
            <span class="calc-text">净{{ calcAccepted(item) }}{{ unitLabelOf(item) }}</span>
            <span class="calc-text">结{{ calcSettlement(item) }}</span>
            <van-icon name="cross" class="remove-icon" @click="removeItem(index)" />
          </div>
        </template>
      </van-field>
      <div class="add-item" @click="addItem">+ 添加明细</div>
    </van-cell-group>

    <div class="receipt-submit">
      <van-button block type="primary" :loading="submitting" @click="handleConfirm">确认</van-button>
    </div>

    <!-- 下拉选择弹层 -->
    <van-popup v-model:show="pickerVisible.supplier" position="bottom">
      <van-picker
        :columns="supplierColumns"
        @confirm="onPickerConfirm('supplier', $event)"
        @cancel="pickerVisible.supplier = false"
      />
    </van-popup>
    <van-popup v-model:show="pickerVisible.batch" position="bottom">
      <van-picker
        :columns="batchColumns"
        @confirm="onPickerConfirm('batch', $event)"
        @cancel="pickerVisible.batch = false"
      />
    </van-popup>
    <van-popup v-model:show="pickerVisible.warehouse" position="bottom">
      <van-picker
        :columns="warehouseColumns"
        @confirm="onPickerConfirm('warehouse', $event)"
        @cancel="pickerVisible.warehouse = false"
      />
    </van-popup>
    <van-popup v-model:show="pickerVisible.fruitType" position="bottom">
      <van-picker
        :columns="fruitTypeColumns"
        @confirm="onItemPickerConfirm('fruitType', $event)"
        @cancel="pickerVisible.fruitType = false"
      />
    </van-popup>
    <van-popup v-model:show="pickerVisible.product" position="bottom">
      <van-picker
        :columns="productColumns"
        @confirm="onItemPickerConfirm('product', $event)"
        @cancel="pickerVisible.product = false"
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
            @click="openBatchFruitTypePicker"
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
    <van-popup v-model:show="showBatchFruitTypePicker" position="bottom">
      <van-picker
        :columns="fruitTypeColumns"
        @confirm="onBatchFruitTypeConfirm"
        @cancel="showBatchFruitTypePicker = false"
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
import { createRawMaterialReceipt, confirmRawMaterialReceipt } from '@/api/receipt'
import { getBasicDataSimpleList, getProductionBatchPage, createProductionBatch } from '@/api/basicData'

/** 原料验收录入页（FE-2.4，375px 全链路） */
const router = useRouter()
const onBack = () => router.back()

const form = reactive({
  supplierId: undefined,
  productionBatchId: undefined,
  warehouseId: undefined,
  receiptDate: '',
  items: [
    {
      fruitTypeId: undefined,
      fruitTypeName: '',
      productId: undefined,
      productName: '',
      supplierWeight: undefined,
      deductionRate: undefined,
      deductionWeight: undefined,
      unitPrice: undefined,
      deductionReason: '',
    },
  ],
})

// 下拉选项
const supplierOptions = ref([])
const batchOptions = ref([])
const warehouseOptions = ref([])
const fruitTypeOptions = ref([])
const productOptions = ref([])

const supplierName = computed(() => supplierOptions.value.find((s) => s.id === form.supplierId)?.name ?? '')
const batchNo = computed(() => batchOptions.value.find((b) => b.id === form.productionBatchId)?.batchNo ?? '')
const warehouseName = computed(() => warehouseOptions.value.find((w) => w.id === form.warehouseId)?.name ?? '')

// 计量单位：label 展示、factor 换算（与后端 UnitConvertUtil/FRUIT_UNIT 字典一致，仅前端辅助计算，后端重算为准）
const unitLabelMap = { kg: '千克', jin: '斤', ton: '吨', box_12_5: '12.5kg/箱', box_10: '10kg/箱', bag_20: '20kg/袋', piece: '件', basket: '筐' }
const unitFactorMap = { kg: 1, jin: 0.5, ton: 1000, box_12_5: 12.5, box_10: 10, bag_20: 20 }
// 从所选原料 SKU 带出计量单位
const productUnit = (productId) => productOptions.value.find((p) => p.id === productId)?.unit ?? ''
const unitLabelOf = (item) => {
  const u = productUnit(item.productId)
  return u ? (unitLabelMap[u] ?? u) : ''
}
const toKg = (qty, unit) => {
  const f = unitFactorMap[unit]
  return f == null ? null : qty * f
}

const toColumns = (list, textKey) => list.map((x) => ({ text: x[textKey], value: x.id }))
const supplierColumns = computed(() => toColumns(supplierOptions.value, 'name'))
const batchColumns = computed(() => toColumns(batchOptions.value, 'batchNo'))
const warehouseColumns = computed(() => toColumns(warehouseOptions.value, 'name'))
const fruitTypeColumns = computed(() => toColumns(fruitTypeOptions.value, 'name'))
const productColumns = computed(() =>
  toColumns(
    productOptions.value.filter((p) => p.fruitTypeId === currentItem.value?.fruitTypeId && p.category === 'RAW'),
    'name',
  ),
)

// 当前操作的明细行（供 SKU 过滤）
const currentItem = ref(null)
const currentItemIndex = ref(0)

const pickerVisible = reactive({
  supplier: false,
  batch: false,
  warehouse: false,
  fruitType: false,
  product: false,
})
const showDatePicker = ref(false)

// 当场新建生产批次
const showBatchForm = ref(false)
const showBatchFruitTypePicker = ref(false)
const showBatchDatePicker = ref(false)
const batchSubmitting = ref(false)
const batchForm = reactive({
  fruitTypeId: undefined,
  fruitTypeName: '',
  startDate: '',
})

const openBatchForm = () => {
  batchForm.fruitTypeId = undefined
  batchForm.fruitTypeName = ''
  batchForm.startDate = ''
  showBatchForm.value = true
}
const openBatchFruitTypePicker = () => {
  showBatchFruitTypePicker.value = true
}
const onBatchFruitTypeConfirm = ({ selectedValues }) => {
  const id = Number(selectedValues[0])
  batchForm.fruitTypeId = id
  batchForm.fruitTypeName = fruitTypeOptions.value.find((f) => f.id === id)?.name ?? ''
  showBatchFruitTypePicker.value = false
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
    // 刷新批次下拉并自动选中新建批次
    const refreshed = await getProductionBatchPage({ pageNo: 1, pageSize: 100 })
    batchOptions.value = refreshed?.list ?? batchOptions.value
    form.productionBatchId = Number(newId)
  } catch (e) {
    showToast({ message: e.message || '创建批次失败', type: 'fail' })
  } finally {
    batchSubmitting.value = false
  }
}

const loadOptions = async () => {
  const [suppliers, batches, warehouses, fruitTypes, products] = await Promise.all([
    getBasicDataSimpleList('/fruit/supplier'),
    getProductionBatchPage({ pageNo: 1, pageSize: 100 }),
    getBasicDataSimpleList('/fruit/warehouse'),
    getBasicDataSimpleList('/fruit/fruit-type'),
    getBasicDataSimpleList('/fruit/product'),
  ])
  supplierOptions.value = suppliers ?? []
  batchOptions.value = batches?.list ?? []
  warehouseOptions.value = warehouses ?? []
  fruitTypeOptions.value = fruitTypes ?? []
  productOptions.value = products ?? []
}

const openPicker = (key) => {
  pickerVisible[key] = true
}
const onPickerConfirm = (key, { selectedValues }) => {
  const id = Number(selectedValues[0])
  if (key === 'supplier') form.supplierId = id
  if (key === 'batch') form.productionBatchId = id
  if (key === 'warehouse') form.warehouseId = id
  pickerVisible[key] = false
}

const openItemPicker = (key, index) => {
  currentItemIndex.value = index
  if (key === 'fruitType') {
    currentItem.value = form.items[index]
  }
  pickerVisible[key] = true
}
const onItemPickerConfirm = (key, { selectedValues }) => {
  const id = Number(selectedValues[0])
  const item = form.items[currentItemIndex.value]
  if (key === 'fruitType') {
    item.fruitTypeId = id
    item.fruitTypeName = fruitTypeOptions.value.find((f) => f.id === id)?.name ?? ''
    item.productId = undefined
    item.productName = ''
  }
  if (key === 'product') {
    item.productId = id
    item.productName = productOptions.value.find((p) => p.id === id)?.name ?? ''
  }
  pickerVisible[key] = false
}

const onDateConfirm = ({ selectedValues }) => {
  form.receiptDate = selectedValues.join('-')
  showDatePicker.value = false
}

// 扣减联动（前端辅助，后端重算为准）
const onDeductionByRate = (item) => {
  if (item.deductionRate != null && item.supplierWeight) {
    item.deductionWeight = Number((Number(item.supplierWeight) * Number(item.deductionRate)).toFixed(3))
  }
}
const onDeductionByWeight = (item) => {
  if (item.deductionWeight != null && item.supplierWeight) {
    item.deductionRate = Number((Number(item.deductionWeight) / Number(item.supplierWeight)).toFixed(5))
  }
}

const calcAccepted = (item) => {
  // 扣减有效（已填扣减比例或扣减重量，含 0）时显示净重，未填时显示 '—'
  if (!item.supplierWeight || item.deductionWeight == null || item.deductionWeight === '') return '—'
  return (Number(item.supplierWeight) - Number(item.deductionWeight)).toFixed(3)
}
const calcSettlement = (item) => {
  if (calcAccepted(item) === '—' || !item.unitPrice) return '—'
  // 结算 = 净重(kg) × 单价(元/kg)，净重按产品单位换算为 kg
  const kg = toKg(Number(calcAccepted(item)), productUnit(item.productId))
  if (kg == null) return '—'
  return (kg * Number(item.unitPrice)).toFixed(2)
}

const addItem = () => {
  showToast('每张验收单限一个品种，多品种请拆单')
  form.items.push({
    fruitTypeId: undefined,
    fruitTypeName: '',
    productId: undefined,
    productName: '',
    supplierWeight: undefined,
    deductionRate: undefined,
    deductionWeight: undefined,
    unitPrice: undefined,
    deductionReason: '',
  })
}
const removeItem = (index) => {
  form.items.splice(index, 1)
}

const submitting = ref(false)
const handleConfirm = async () => {
  if (!form.supplierId) return showToast({ message: '请选择供应商', type: 'fail' })
  if (!form.productionBatchId) return showToast({ message: '请选择生产批次', type: 'fail' })
  if (!form.warehouseId) return showToast({ message: '请选择入库仓库', type: 'fail' })
  if (!form.receiptDate) return showToast({ message: '请选择到货日期', type: 'fail' })
  if (!form.items.length) return showToast({ message: '请添加明细', type: 'fail' })
  for (let i = 0; i < form.items.length; i++) {
    const it = form.items[i]
    if (!it.fruitTypeId) return showToast({ message: `明细 ${i + 1}：请选择品种`, type: 'fail' })
    if (!it.productId) return showToast({ message: `明细 ${i + 1}：请选择原料SKU`, type: 'fail' })
    if (!it.supplierWeight) return showToast({ message: `明细 ${i + 1}：请输入到货重`, type: 'fail' })
    if (!it.unitPrice) return showToast({ message: `明细 ${i + 1}：请输入单价`, type: 'fail' })
    if ((it.deductionRate == null || it.deductionRate === '') && (it.deductionWeight == null || it.deductionWeight === '')) {
      return showToast({ message: `明细 ${i + 1}：扣减比例与扣减重量至少填一项`, type: 'fail' })
    }
  }
  submitting.value = true
  try {
    const receiptId = await createRawMaterialReceipt({
      supplierId: form.supplierId,
      productionBatchId: form.productionBatchId,
      warehouseId: form.warehouseId,
      receiptDate: form.receiptDate,
      remark: '',
      items: form.items.map((it) => ({
        fruitTypeId: it.fruitTypeId,
        productId: it.productId,
        supplierWeight: it.supplierWeight != null ? Number(it.supplierWeight).toFixed(3) : undefined,
        deductionRate: it.deductionRate != null ? Number(it.deductionRate).toFixed(5) : undefined,
        deductionWeight: it.deductionWeight != null ? Number(it.deductionWeight).toFixed(3) : undefined,
        unitPrice: it.unitPrice != null ? Number(it.unitPrice).toFixed(4) : undefined,
        deductionReason: it.deductionReason,
      })),
    })
    // 立即确认（DRAFT→CONFIRMED，生成原料入库流水+库存余额）；确认失败时草稿已建，提示到 PC 处理
    try {
      await confirmRawMaterialReceipt(Number(receiptId))
      showToast({ message: '验收单已创建并确认', type: 'success' })
    } catch (e2) {
      showToast({ message: `草稿已创建，确认失败：${e2.message || '请到 PC 重试'}`, type: 'fail' })
    }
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
.receipt-page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 24px;
}
.item-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.receipt-items-tip {
  margin: 12px 16px 0;
  color: #969799;
  font-size: calc(12px * var(--app-font-scale));
  line-height: 1.5;
}
.calc-text {
  color: #07c160;
  font-size: calc(12px * var(--app-font-scale));
  white-space: nowrap;
}
.remove-icon {
  color: #ee0a24;
  font-size: calc(18px * var(--app-icon-scale));
  padding: 0 4px;
}
.add-item {
  text-align: center;
  padding: 12px;
  color: #1989fa;
  font-size: calc(14px * var(--app-font-scale));
}
.receipt-submit {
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
