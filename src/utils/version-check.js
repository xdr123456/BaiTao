/* global __APP_BUILD_VERSION__ */
import { ElMessageBox } from 'element-plus'

const CHECK_INTERVAL = 30 * 1000
const VERSION_QUERY_KEY = '__version'
const LAST_RELOAD_KEY = '__app_last_update__'
const RELOAD_COOLDOWN = 60 * 1000
const CURRENT_VERSION =
  typeof __APP_BUILD_VERSION__ === 'undefined'
    ? ''
    : __APP_BUILD_VERSION__

let checkTimer = null
let updatePending = false

function getVersionUrl() {
  const baseUrl = import.meta.env.BASE_URL || '/'
  const normalizedBaseUrl = baseUrl.endsWith('/')
    ? baseUrl
    : `${baseUrl}/`
  return `${normalizedBaseUrl}version.json?t=${Date.now()}`
}

function getLastReload() {
  try {
    return JSON.parse(sessionStorage.getItem(LAST_RELOAD_KEY)) || {}
  } catch {
    return {}
  }
}

function isReloadCoolingDown(version) {
  const lastReload = getLastReload()
  return (
    lastReload.version === version &&
    Date.now() - lastReload.time < RELOAD_COOLDOWN
  )
}

function clearCompletedReload() {
  const lastReload = getLastReload()
  if (lastReload.version === CURRENT_VERSION) {
    sessionStorage.removeItem(LAST_RELOAD_KEY)
  }

  const url = new URL(window.location.href)
  if (url.searchParams.get(VERSION_QUERY_KEY) === CURRENT_VERSION) {
    url.searchParams.delete(VERSION_QUERY_KEY)
    window.history.replaceState(null, '', url.toString())
  }
}

function forceReload(version) {
  sessionStorage.setItem(
    LAST_RELOAD_KEY,
    JSON.stringify({ version, time: Date.now() })
  )
  const url = new URL(window.location.href)
  url.searchParams.set(VERSION_QUERY_KEY, version)
  window.location.replace(url.toString())
}

function showUpdateDialog(version) {
  if (updatePending || isReloadCoolingDown(version)) {
    return
  }
  updatePending = true

  ElMessageBox.confirm(
    '检测到系统已发布新版本，是否立即更新？刷新页面可能会导致未保存的草稿丢失，请先保存。',
    '系统更新',
    {
      confirmButtonText: '立即更新',
      cancelButtonText: '取消',
      type: 'warning',
      showClose: false,
      closeOnClickModal: false,
      closeOnPressEscape: false
    }
  )
    .then(() => {
      forceReload(version)
    })
    .catch(() => {
      updatePending = false
    })
}

function checkVersion() {
  if (updatePending || document.hidden) {
    return Promise.resolve()
  }
  return window
    .fetch(getVersionUrl(), {
      cache: 'no-store',
      credentials: 'same-origin'
    })
    .then(response => {
      if (!response.ok) {
        throw new Error(`Version check failed: ${response.status}`)
      }
      return response.json()
    })
    .then(data => {
      const latestVersion = String((data && data.version) || '')
      if (latestVersion && latestVersion !== CURRENT_VERSION) {
        showUpdateDialog(latestVersion)
      }
    })
    .catch(() => undefined)
}

export function startVersionCheck() {
  if (
    !import.meta.env.PROD ||
    !CURRENT_VERSION ||
    !window.fetch
  ) {
    return
  }

  clearCompletedReload()
  const handleVisibilityChange = () => {
    if (!document.hidden) {
      checkVersion()
    }
  }

  checkVersion()
  checkTimer = window.setInterval(checkVersion, CHECK_INTERVAL)
  window.addEventListener('focus', checkVersion)
  window.addEventListener('online', checkVersion)
  document.addEventListener('visibilitychange', handleVisibilityChange)

  return () => {
    if (checkTimer) {
      window.clearInterval(checkTimer)
      checkTimer = null
    }
    window.removeEventListener('focus', checkVersion)
    window.removeEventListener('online', checkVersion)
    document.removeEventListener(
      'visibilitychange',
      handleVisibilityChange
    )
  }
}
