import request from './request'

// 系统字典数据 API
// 后端 DictDataController 无 /type 端点，走 /simple-list 拉全量后按 dictType 过滤
// 返回：该类型下全部字典项（label/value）
export const getDictDataByType = (dictType) =>
  request.get('/system/dict-data/simple-list').then((list) =>
    (list ?? []).filter((d) => d.dictType === dictType)
  )
