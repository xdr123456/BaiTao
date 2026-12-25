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
import { useStore } from 'vuex'
import SidebarItem from './SidebarItem'
import variables from '@/assets/styles/variables.js'
import Hamburger from '@/components/Hamburger'

const store = useStore()
const route = useRoute()
const settings = computed(() => store.state.settings)
const sidebar = computed(() => store.getters.sidebar)
const sidebarRouters = computed(() => store.getters.sidebarRouters)
const openMenu = computed(() => store.getters.openMenu)
const avatar = computed(() => store.getters.avatar)
const showLogo = computed(() => store.state.settings.sidebarLogo)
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
function toggleSideBar() { store.dispatch('app/toggleSideBar') }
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
