import request from './request'

// 生产记录 API（后端路径 /fruit/production-record，阶段 3 BE-3.2）

// 创建生产记录草稿（7 项录入：批次/品种/员工/生产日期/投入重量/计件数量/备注）
export const createProductionRecord = (data) =>
  request.post('/fruit/production-record/create', data)

// 确认生产记录（DRAFT→CONFIRMED：写投入流水、更新批次 last_production_date、生成计件明细）；id 走 query
export const confirmProductionRecord = (id) =>
  request.post('/fruit/production-record/confirm', null, { params: { id } })

// 反确认（CONFIRMED→CANCELLED，冲回流水与计件明细）；id 走 query（移动端暂不提供入口，封装预留）
export const cancelProductionRecord = (id) =>
  request.post('/fruit/production-record/cancel', null, { params: { id } })

// 查询生产记录分页
export const getProductionRecordPage = (params) =>
  request.get('/fruit/production-record/page', { params })
