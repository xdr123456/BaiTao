<template>
    <div :class="classObj" class="app-wrapper" :style="{'--current-color': theme}">
        <!-- <top-panel
          :style="{ backgroundColor: sideTheme === 'theme-dark' ? variables.menuBg : variables.menuLightBg }"></top-panel> -->
        <div v-if="device==='mobile'&&sidebar.opened" class="drawer-bg" @click="handleClickOutside"/>
        <Sidebar class="sidebar-container"
                 :style="{ backgroundColor: variables[sideTheme], backgroundColor: settings.colBgColor }"
        />
        <!-- :style="{ backgroundColor: sideTheme === 'theme-dark' ? variables.menuBg : variables.menuLightBg }"/> -->
        <Navbar :changeBgc="sideTheme" />
        <div :class="{hasTagsView:needTagsView}" class="main-container">
            <div :class="{'fixed-header':fixedHeader}">
                <TagsView v-if="needTagsView" />
            </div>
            <AppMain v-loading="pageLoading" element-loading-text="拼命加载中" element-loading-background="rgba(0, 0, 0, 0.4)" />
            <el-drawer
                v-model="showSettings"
                :with-header="false"
                size="260"
            >
                <RightPanel>
                    <Settings />
                </RightPanel>
            </el-drawer>
        </div>
    </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import RightPanel from '@/components/RightPanel'
import { AppMain, Navbar, Settings, Sidebar, TagsView } from './components'
import variables from '@/assets/styles/variables.js'
import { useAppStore } from '@/store/modules/app'
import { useSettingsStore } from '@/store/modules/settings'
import { useTableBarStore } from '@/store/modules/tableBar'

const appStore = useAppStore()
const settingsStore = useSettingsStore()
const tableBarStore = useTableBarStore()
const route = useRoute()
const settings = computed(() => settingsStore)
const theme = computed(() => settings.value.theme)
const sideTheme = computed(() => settings.value.sideTheme)
const sidebar = computed(() => appStore.sidebar)
const device = computed(() => appStore.device)
const needTagsView = computed(() => settings.value.tagsView)
const fixedHeader = computed(() => settings.value.fixedHeader)
const pageLoading = computed(() => tableBarStore.pageLoading)
const showSettings = computed({
  get: () => settings.value.showSettings,
  set: value => settingsStore.changeSetting({ key: 'showSettings', value })
})
const classObj = computed(() => ({
  hideSidebar: !sidebar.value.opened,
  openSidebar: sidebar.value.opened,
  withoutAnimation: sidebar.value.withoutAnimation,
  mobile: device.value === 'mobile',
  loading: pageLoading.value
}))
function handleClickOutside() { appStore.closeSideBar({ withoutAnimation: false }) }
function isMobile() { return document.body.getBoundingClientRect().width - 1 < 992 }
function resizeHandler() {
  if (document.hidden) return
  const mobile = isMobile()
  appStore.toggleDevice(mobile ? 'mobile' : 'desktop')
  if (mobile) appStore.closeSideBar({ withoutAnimation: true })
}
watch(route, () => { if (device.value === 'mobile' && sidebar.value.opened) handleClickOutside() })
onMounted(() => { window.addEventListener('resize', resizeHandler); resizeHandler() })
onBeforeUnmount(() => window.removeEventListener('resize', resizeHandler))
</script>

<style lang="scss" scoped>
@import "@/assets/styles/mixin.scss";
@import "@/assets/styles/variables.scss";

.app-wrapper {
    @include clearfix;
    position: relative;
    height: 100%;
    width: 100%;
    overflow: hidden;

    &.mobile.openSidebar {
        position: fixed;
        top: 0;
    }
}

.drawer-bg {
    background: #000;
    opacity: 0.3;
    width: 100%;
    top: 0;
    height: 100%;
    position: absolute;
    z-index: 999;
}

.fixed-header {
    position: fixed;
    top: 0;
    right: 0;
    z-index: 9;
    width: calc(100% - #{$sideBarWidth});
    transition: width 0.28s;
}

.hideSidebar .fixed-header {
    width: calc(100% - 54px)
}

.mobile .fixed-header {
    width: 100%;
}

.fade-enter-active {
    transition: all .5s;
}

.fade-leave-active {
    transition: all .5s;
}

.fade-enter, .fade-leave-to /* .fade-leave-active below version 2.1.8 */
{
    /*opacity: 0;*/
    transform: translateX(260px);
}
</style>
