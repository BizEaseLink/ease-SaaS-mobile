import request from './request'

// 原料验收单 API（后端路径 /fruit/raw-receipt，阶段 2）

// 新建验收草稿（到货登记 + 明细录入）
export const createRawMaterialReceipt = (data) =>
  request.post('/fruit/raw-receipt/create', data)

// 确认验收（DRAFT→CONFIRMED，生成原料入库流水，后端重算净重/金额）；id 走 query
export const confirmRawMaterialReceipt = (id) =>
  request.post('/fruit/raw-receipt/confirm', null, { params: { id } })

// 反确认（CONFIRMED→CANCELLED，校验批次余额 ≥ 入库量）；id 走 query
export const cancelRawMaterialReceipt = (id) =>
  request.post('/fruit/raw-receipt/cancel', null, { params: { id } })

// 查询验收单分页
export const getRawMaterialReceiptPage = (params) =>
  request.get('/fruit/raw-receipt/page', { params })
