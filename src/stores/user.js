import { defineStore } from 'pinia'
import { getTenantIdByName, login, getPermissionInfo } from '@/api/auth'
import { getToken, setToken, setTenantId, clearAuth } from '@/api/request'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: getToken() || '',
    userInfo: null
  }),
  getters: {
    isLoggedIn: (state) => !!state.token,
    nickname: (state) => state.userInfo?.nickname || state.userInfo?.username || ''
  },
  actions: {
    async loginAction({ tenantName, username, password }) {
      const tenantId = await getTenantIdByName(tenantName)
      if (tenantId === null || tenantId === undefined || tenantId === '') {
        throw new Error('租户不存在，请检查租户名称')
      }
      setTenantId(String(tenantId))
      const data = await login({ username, password })
      if (!data?.accessToken) {
        throw new Error('登录失败：未返回令牌')
      }
      setToken(data.accessToken)
      this.token = data.accessToken
      const info = await getPermissionInfo()
      this.userInfo = info?.user || null
    },
    logout() {
      clearAuth()
      this.token = ''
      this.userInfo = null
    }
  }
})
