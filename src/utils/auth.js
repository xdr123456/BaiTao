import Cookies from 'js-cookie'

const TokenKey = 'Admin-Token'

const ExpiresInKey = 'Admin-Expires-In'

export function getToken() {
  return Cookies.get(TokenKey)
}

export function setToken(token) {
  return Cookies.set(TokenKey, token)
}

export function removeToken() {
  return Cookies.remove(TokenKey)
}

export function getExpiresIn() {
  return Cookies.get(ExpiresInKey) || -1
}

export function setExpiresIn(time) {
  return Cookies.set(ExpiresInKey, time)
}

export function removeExpiresIn() {
  return Cookies.remove(ExpiresInKey)
}
// 设置cookie
export function setCookie(key,value){
  Cookies.set(key,value)
}

// 获取cookie
export function getCookie(key){
  return Cookies.get(key)
}

// 移除cookie
export function removeCookie(key){
  Cookies.remove(key)
}
// 设置localStorage
export function setStorage(key,value){
  localStorage.setItem(key,value)
}
// 获取localStorage
export function getStorage(key){
  return localStorage.getItem(key)
}
// 移除localStorage
export function removeStorage(key){
  localStorage.removeItem(key)
}
// 清除localStorage
export function clearStoragr(){
  localStorage.clear()
  sessionStorage.clear()
}
