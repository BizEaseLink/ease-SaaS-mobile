import request from './request'

// 原料验收单 API（阶段 2，待后端 BE-2.3 接口就绪后联调）

// 新建验收草稿（到货登记 + 明细录入）
export const createRawMaterialReceipt = (data) =>
  request.post('/fruit/raw-material-receipt/create', data)

// 确认验收（生成原料入库流水，后端重算净重/金额）
export const confirmRawMaterialReceipt = (id) =>
  request.post('/fruit/raw-material-receipt/confirm', { id })

// 反确认（校验批次余额 ≥ 该验收单入库量）
export const cancelRawMaterialReceipt = (id) =>
  request.post('/fruit/raw-material-receipt/cancel', { id })

// 查询验收单分页
export const getRawMaterialReceiptPage = (params) =>
  request.get('/fruit/raw-material-receipt/page', { params })
