import axios from 'axios'

const TOKEN_KEY = 'MOBILE_ACCESS_TOKEN'
const TENANT_KEY = 'MOBILE_TENANT_ID'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token)
export const getTenantId = () => localStorage.getItem(TENANT_KEY)
export const setTenantId = (id) => localStorage.setItem(TENANT_KEY, id)
export const clearAuth = () => {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(TENANT_KEY)
}

// 401 处理由 router 注册，避免循环依赖
let unauthorizedHandler = null
export const setUnauthorizedHandler = (fn) => {
  unauthorizedHandler = fn
}

const service = axios.create({
  baseURL: `${import.meta.env.VITE_BASE_URL}${import.meta.env.VITE_API_URL}`,
  timeout: 10000
})

service.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = 'Bearer ' + token
  }
  const tenantId = getTenantId()
  if (tenantId) {
    config.headers['tenant-id'] = tenantId
  }
  return config
})

service.interceptors.response.use(
  (response) => {
    const res = response.data
    // 成功码与 PC 端对齐：0 为标准成功码，200 为防御性兼容（PC service.ts:260 同款写法）
    if (res.code !== 0 && res.code !== 200) {
      if (res.code === 401 && unauthorizedHandler) {
        clearAuth()
        unauthorizedHandler()
      }
      return Promise.reject(new Error(res.msg || '请求失败'))
    }
    return res.data
  },
  (error) => {
    if (error.response?.status === 401 && unauthorizedHandler) {
      clearAuth()
      unauthorizedHandler()
    }
    const msg = error.response?.data?.msg || error.message || '网络异常'
    return Promise.reject(new Error(msg))
  }
)

export default service
