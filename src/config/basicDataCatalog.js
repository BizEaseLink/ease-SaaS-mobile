// 基础资料 11 分类统一配置（Contract-First：apiPath 取自 docs/api-contracts.md §基础资料，禁止本地发明路径）
// BE-3 落地前 fruit 接口返回 404，列表页有错误兜底
export const BASIC_DATA_CATALOG = [
  { key: 'fruit-type', name: '水果品种', apiPath: '/fruit/fruit-type' },
  { key: 'supplier', name: '供应商', apiPath: '/fruit/supplier' },
  { key: 'customer', name: '客户', apiPath: '/fruit/customer' },
  { key: 'employee', name: '员工', apiPath: '/fruit/employee' },
  { key: 'warehouse', name: '仓库', apiPath: '/fruit/warehouse' },
  { key: 'warehouse-location', name: '库位', apiPath: '/fruit/warehouse-location' },
  { key: 'product', name: '产品', apiPath: '/fruit/product' },
  { key: 'product-attribute', name: '产品属性', apiPath: '/fruit/product-attribute' },
  { key: 'process-type', name: '工序', apiPath: '/fruit/process-type' },
  { key: 'settlement-account', name: '结算账户', apiPath: '/fruit/settlement-account' },
  { key: 'piecework-price', name: '计件默认单价', apiPath: '/fruit/piecework-price' }
]

export const getCatalogEntry = (key) =>
  BASIC_DATA_CATALOG.find((item) => item.key === key) || null
