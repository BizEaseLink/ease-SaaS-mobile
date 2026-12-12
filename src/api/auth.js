import request from './request'

// 租户名换取 tenant-id
export const getTenantIdByName = (name) =>
  request.get('/system/tenant/get-id-by-name', { params: { name } })

// 登录，返回 { userId, accessToken, refreshToken, expiresTime }
export const login = (data) => request.post('/system/auth/login', data)

// 当前用户权限信息，返回 { user, roles, permissions }
export const getPermissionInfo = () => request.get('/system/auth/get-permission-info')
