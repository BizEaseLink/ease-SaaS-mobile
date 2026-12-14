import request from './request'

// 基础资料通用分页查询：apiPath 来自 BASIC_DATA_CATALOG（如 /fruit/fruit-type）
export const getBasicDataPage = (apiPath, params) =>
  request.get(`${apiPath}/page`, { params })

// 基础资料下拉（simple-list）：apiPath 如 /fruit/supplier
export const getBasicDataSimpleList = (apiPath) =>
  request.get(`${apiPath}/simple-list`)

// 生产批次分页（批次无 simple-list，用 page 取全部做下拉）
export const getProductionBatchPage = (params) =>
  request.get('/fruit/production-batch/page', { params })

// 生产批次统计（累计1 原料入库 = totalInputWeight，D18）
export const getProductionBatchStatistics = (batchId) =>
  request.get('/fruit/production-batch/statistics', { params: { batchId } })

// 创建生产批次（移动验收录入页当场新建）
export const createProductionBatch = (data) =>
  request.post('/fruit/production-batch/create', data)
