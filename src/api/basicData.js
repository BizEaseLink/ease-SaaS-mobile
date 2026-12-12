import request from './request'

// 基础资料通用分页查询：apiPath 来自 BASIC_DATA_CATALOG（如 /fruit/fruit-type）
export const getBasicDataPage = (apiPath, params) =>
  request.get(`${apiPath}/page`, { params })
