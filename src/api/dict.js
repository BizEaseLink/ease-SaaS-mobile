import request from './request'

// 系统字典数据 API
// 按字典类型取该类型下全部字典项（label/value）
export const getDictDataByType = (dictType) =>
  request.get('/system/dict-data/type', { params: { type: dictType } })
