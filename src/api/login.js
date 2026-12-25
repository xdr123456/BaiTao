import request from '@/utils/request'

// 登录方法
export function login(username, password, code, uuid, authCode) {
  return request({
    url: '/auth/login',
    method: 'post',
    data: { username, password, code, uuid ,authCode}
  })
}

// 刷新方法
export function refreshToken() {
  return request({
    url: '/auth/refresh',
    method: 'post'
  })
}

// 获取用户详细信息
export function getInfo() {
  return request({
    url: '/system/user/getInfo',
    method: 'get'
  })
}

// 退出方法
export function logout() {
  return request({
    url: '/auth/logout',
    method: 'delete'
  })
}

// 获取验证码
export function getCodeImg() {
  return request({
    url: '/code',
    method: 'get'
  })
}

// 获取用户信息
export function getUserInfo(code) {
  return request({
    url: '/system/dingding/code',
    method: 'post',
    params: code
  })
}

// 查询code是否有效
export function authCheckMac(data) {
    return request({
        url: '/system/mac/auth/checkCode',
        method: 'post',
        data: data
    })
}
