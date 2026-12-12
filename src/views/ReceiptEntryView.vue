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

    <!-- 步骤一：到货登记（骨架，待 BE-2.3 接口接入） -->
    <van-cell-group inset title="到货登记">
      <van-field label="供应商" placeholder="待后端接口接入" />
      <van-field label="生产批次" placeholder="待后端接口接入" />
      <van-field label="到货日期" placeholder="待后端接口接入" />
    </van-cell-group>

    <!-- 步骤二：明细录入（骨架，待 BE-2.3 接口接入） -->
    <van-cell-group inset title="明细录入">
      <van-field label="品种" placeholder="待后端接口接入" />
      <van-field label="到货重量" placeholder="待后端接口接入" />
      <van-field label="扣减比例/重量" placeholder="待后端接口接入" />
      <van-field label="单价" placeholder="待后端接口接入" />
    </van-cell-group>

    <!-- 步骤三：确认（骨架，待接口接入后启用） -->
    <div class="receipt-submit">
      <van-button block type="primary" disabled>确认（待后端接口接入）</van-button>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

/** 原料验收录入页（阶段 2 骨架，待 BE-2.3 接口就绪后填充 FE-2.4） */
const router = useRouter()
const onBack = () => router.back()
</script>

<style scoped>
.receipt-page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 24px;
}
.receipt-submit {
  margin: 24px 16px;
}
</style>
