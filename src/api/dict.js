import request from './request'

// 系统字典数据 API
// 按字典类型取该类型下全部启用项（label/value），后端 /type 端点直接返回该 type 列表
export const getDictDataByType = (dictType) =>
  request.get('/system/dict-data/type', { params: { type: dictType } })
