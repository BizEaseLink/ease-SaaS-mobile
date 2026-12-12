import request from './request'

// BE-3 完成后此接口可用；当前可能 404，页面层做兜底展示
export const getFruitTypePage = (params) =>
  request.get('/fruit/fruit-type/page', { params })
