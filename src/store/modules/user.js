import { defineStore } from 'pinia'
import { login as requestLogin, logout as requestLogout, getInfo as requestUserInfo, refreshToken as requestRefreshToken } from '@/api/login'
import { getToken, setToken, setExpiresIn, removeToken } from '@/utils/auth'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: getToken(),
    expires_in: null,
    name: '',
    avatar: '',
    roles: [],
    permissions: [],
    noticeArr: sessionStorage.getItem('noticeArr') ? JSON.parse(sessionStorage.getItem('noticeArr')) : []
  }),
  actions: {
    async login(userInfo) {
      const username = userInfo.username.trim()
      const { password, code, uuid, authCode } = userInfo
      const res = await requestLogin(username, password, code, uuid, authCode)
      const data = res.data
      this.token = data.access_token
      setToken(data.access_token)
      this.expires_in = data.expires_in
      setExpiresIn(data.expires_in)
    },
    async getInfo() {
      const res = await requestUserInfo(this.token)
      const user = res.user
      this.avatar = user.avatar == '' ? require('@/assets/images/profile.jpg') : user.avatar
      if (res.roles && res.roles.length > 0) {
        this.roles = res.roles
        this.permissions = res.permissions
      } else {
        this.roles = ['ROLE_DEFAULT']
      }
      this.name = user.userName
      return res
    },
    async refreshToken() {
      const res = await requestRefreshToken(this.token)
      this.expires_in = res.data
      setExpiresIn(res.data)
    },
    async logOut() {
      await requestLogout(this.token)
      this.token = ''
      this.roles = []
      this.permissions = []
      removeToken()
    },
    fedLogOut() {
      this.token = ''
      removeToken()
    },
    setNotice(noticeArr) {
      this.noticeArr = noticeArr
    },
    setAvatar(avatar) {
      this.avatar = avatar
    }
  }
})
