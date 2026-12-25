import '@/assets/styles/element-variables.scss'
import defaultSettings from '@/settings'

const {sideTheme, showSettings, tagsView, fixedHeader, sidebarLogo,} = defaultSettings

const state = {
    theme: '#1890ff',
    sideTheme: sessionStorage.getItem('sideTheme') || 'menuBg',
    showSettings: showSettings,
    tagsView: tagsView,
    fixedHeader: fixedHeader,
    sidebarLogo: sidebarLogo,
    themList: sessionStorage.getItem('themList') ? JSON.parse(sessionStorage.getItem('themList')) : [],
    rowBgColor: sessionStorage.getItem('rowBgColor') || '#1183fb linear-gradient(-90deg,#0a48d1 0,#1183fb 100%)',
    colBgColor: sessionStorage.getItem('colBgColor') || '#C0DAF2',
}

const mutations = {
    CHANGE_SETTING: (state, {key, value}) => {
        if (state.hasOwnProperty(key)) {
            state[key] = value
        }
    }
}

const actions = {
    changeSetting({commit}, data) {
        commit('CHANGE_SETTING', data)
    }
}

export default {
    namespaced: true,
    state,
    mutations,
    actions
}

