import { defineStore } from 'pinia'
import '@/assets/styles/element-variables.scss'
import defaultSettings from '@/settings'

const { sideTheme, showSettings, tagsView, fixedHeader, sidebarLogo } = defaultSettings

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    theme: '#1890ff',
    sideTheme: sessionStorage.getItem('sideTheme') || 'menuBg',
    showSettings,
    tagsView,
    fixedHeader,
    sidebarLogo,
    themList: sessionStorage.getItem('themList') ? JSON.parse(sessionStorage.getItem('themList')) : [],
    rowBgColor: sessionStorage.getItem('rowBgColor') || '#1183fb linear-gradient(-90deg,#0a48d1 0,#1183fb 100%)',
    colBgColor: sessionStorage.getItem('colBgColor') || '#C0DAF2'
  }),
  actions: {
    changeSetting({ key, value }) {
      if (Object.prototype.hasOwnProperty.call(this.$state, key)) {
        this[key] = value
      }
    }
  }
})

