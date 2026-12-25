<template>
    <div :class="{'has-logo':showLogo}" :style="{ backgroundColor: variables[settings.sideTheme] , backgroundColor: settings.colBgColor}">
        <!-- <logo v-if="showLogo" :collapse="isCollapse" style="text-align: left;padding-left: 20px;"/> -->
        <div class="left_sildebar_head_portrait">
<!--            <img src="../../../assets/images/touxiang.png" alt="" :class="sidebar.opened || 'isBig' "> -->
            <img :src="avatar" alt="" :class="sidebar.opened || 'isBig' ">
        </div>

        <div>
            <hamburger id="hamburger-container" :is-active="sidebar.opened" class="hamburger-container"
                       @toggleClick="toggleSideBar"/>
<!--    :fill="settings.sideTheme === 'menuBg' || settings.sideTheme === 'violetBg' "         -->
        </div>
        <el-scrollbar wrap-class="scrollbar-wrapper">
            <el-menu
                :default-active="activeMenu"
                :collapse="isCollapse"
                :background-color="settings.colBgColor"
                :text-color="settings.sideTheme === 'menuBg' || settings.sideTheme === 'violetBg' ? variables.menuText : 'rgba(0,0,0,.65)'"
                :unique-opened="true"
                :active-text-color="settings.theme"
                :collapse-transition="false"
                mode="vertical"
                :default-openeds="openMenu"
            >
                <sidebar-item
                    v-for="(route, index) in coprRouter"
                    :key="route.path  + index"
                    :item="route"
                    :base-path="route.path"
                />
            </el-menu>
        </el-scrollbar>
    </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import SidebarItem from './SidebarItem'
import variables from '@/assets/styles/variables.js'
import Hamburger from '@/components/Hamburger'
import { useAppStore } from '@/store/modules/app'
import { useSettingsStore } from '@/store/modules/settings'
import { usePermissionStore } from '@/store/modules/permission'
import { useUserStore } from '@/store/modules/user'

const appStore = useAppStore()
const settingsStore = useSettingsStore()
const permissionStore = usePermissionStore()
const userStore = useUserStore()
const route = useRoute()
const settings = computed(() => settingsStore)
const sidebar = computed(() => appStore.sidebar)
const sidebarRouters = computed(() => permissionStore.sidebarRouters)
const openMenu = computed(() => permissionStore.openMenu)
const avatar = computed(() => userStore.avatar)
const showLogo = computed(() => settingsStore.sidebarLogo)
const isCollapse = computed(() => !sidebar.value.opened)
const activeMenu = computed(() => route.meta?.activeMenu || route.path)
const coprRouter = ref([])
function fillRouter(list, isFalse) {
  list.forEach(element => {
    if (element.children && element.children.length > 1) fillRouter(element.children, true)
    if (isFalse) {
      if (element.children && element.children.length > 1) fillRouter(element.children, true)
      else if (element.children) element.children.forEach(child => { if (child.meta?.icon) delete child.meta.icon })
    }
  })
}
function toggleSideBar() { appStore.toggleSideBar() }
onMounted(() => { coprRouter.value = [...sidebarRouters.value]; fillRouter(coprRouter.value, false) })
</script>

<style lang="scss" scoped>
.left_sildebar_head_portrait {
    font-size: 14px;
    text-align: center;
    padding: 15px 0;

    img {
        width: 100px;
        max-height: 100px;
        border-radius: 50%;
        pointer-events: none;
        transition: all .28s;

        &.isBig {
            width: 30px;
            max-height: 30px;
        }
    }
}
</style>
