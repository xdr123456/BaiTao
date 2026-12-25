<template>
    <div class="menu_top_planel">
        <div class="left_logo">
            <img src="@/assets/logo/BaitaoLogo-login.png" alt="" v-if="settings.sideTheme === 'menuBg'">
            <img src="@/assets/logo/wbaitao_logo.png" alt="" v-else>
        </div>
        <div class="right_can_click_area">
            <div class="left_changge_system" ref="vessel" :class="{ 'have_next_prex': overflowContainer }">
                <div class="to_left" :class="{ 'is_over': overflowContainer }" @click.stop="toTraslate('left')"><ArrowLeft /></div>
                <div class="to_right" :class="{ 'is_over': overflowContainer }" @click.stop="toTraslate('right')"><ArrowRight /></div>
                <transition-group name="list-complete" class="group_ws" ref="grop" :style="modelTrastion">
                    <div class="no_group_span" v-for="(item,index) in newTableBar" :key="item.menuId"
                         :style="{color: settings.sideTheme === 'menuBg' || settings.sideTheme == 'violetBg' ? '#fff' : 'rgba(0,0,0,.65)'}"
                         @mouseover="mouseOver(index)" @mouseleave="mouseleave" @click="clickTableBar(item)"
                         :class="{ 'showDel': showIndexDelet == index+1, 'isin': inMenuId == item.menuId }">
                        {{ item.menuName }}
                        <Close @click.stop="clickDel(item)" />
                    </div>
                </transition-group>
            </div>
            <div class="home_full_area">
                <el-tooltip class="item" effect="dark" content="主页" placement="bottom">
                    <homeSvg id="newHome" class="right-menu-item hover-effect"  :style="{color: settings.sideTheme === 'menuBg' || settings.sideTheme == 'violetBg' ? '#fff' : 'rgba(0,0,0,.65)'}"/>
                </el-tooltip>
                <el-tooltip class="item" effect="dark" :content="screenfullStatus? '全屏' : '退出全屏'"
                            placement="bottom">
                    <template v-if="device!=='mobile'">
                        <screenfull id="screenfull" class="right-menu-item hover-effect" ref="screenfull"
                                    @handleScreenfull="handleScreenfull"  :style="{color: settings.sideTheme === 'menuBg' || settings.sideTheme == 'violetBg' ? '#fff' : 'rgba(0,0,0,.65)'}"/>
                    </template>
                </el-tooltip>
                <el-dropdown class="avatar-container" trigger="click" style="max-height: 60px">
                    <el-tooltip class="item" effect="dark" content="设置"
                                placement="bottom">
                        <settingSvg id="setting" class="right-menu-item hover-effect" style="font-size: 24px"  :style="{color: settings.sideTheme === 'menuBg' || settings.sideTheme == 'violetBg' ? '#fff' : 'rgba(0,0,0,.65)'}"/>
                    </el-tooltip>
                    <template #dropdown>
                    <el-dropdown-menu>
                        <router-link to="/user/profile">
                            <el-dropdown-item>
                                <span>个人中心</span>
                            </el-dropdown-item>
                        </router-link>
                        <el-dropdown-item divided @click="setting = true">
                            <span>布局设置</span>
                        </el-dropdown-item>
                        <el-dropdown-item divided @click="logout">
                            <span>退出登录</span>
                        </el-dropdown-item>
                    </el-dropdown-menu>
                    </template>
                </el-dropdown>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { ArrowLeft, ArrowRight, Close } from '@element-plus/icons-vue'
import HomeSvg from '@/components/homeSvg'
import Screenfull from '@/components/Screenfull'
import SettingSvg from '@/components/SettingSvg'
import { useSettingsStore } from '@/store/modules/settings'
import { useTableBarStore } from '@/store/modules/tableBar'
import { useAppStore } from '@/store/modules/app'
import { usePermissionStore } from '@/store/modules/permission'
import { useUserStore } from '@/store/modules/user'

const settingsStore = useSettingsStore()
const tableBarStore = useTableBarStore()
const appStore = useAppStore()
const permissionStore = usePermissionStore()
const userStore = useUserStore()
const router = useRouter()
const settings = computed(() => settingsStore)
const tableBar = computed(() => tableBarStore.tableBar)
const device = computed(() => appStore.device)
const inMenuId = computed(() => tableBarStore.inMenuId)
const setting = computed({
  get: () => settingsStore.showSettings,
  set: value => settingsStore.changeSetting({ key: 'showSettings', value })
})
const vessel = ref()
const grop = ref()
const showIndexDelet = ref('')
const newTableBar = ref([])
const vesselWidth = ref(0)
const tableWidth = ref(0)
const overflowContainer = ref(false)
const modelTrastion = ref({ transform: 'translateX(0px)' })
const initialValue = ref(0)
const screenfullStatus = ref(true)
function mouseOver(index) { showIndexDelet.value = index + 1 }
function mouseleave() { showIndexDelet.value = '' }
function clickTableBar(item) {
  if (item.menuId === inMenuId.value) return
  sessionStorage.setItem('routerId', item.menuId); sessionStorage.setItem('fluctuantInfo', JSON.stringify(item))
  permissionStore.generateRoutes()
  if (item.isFrame === 0) window.open(item.path)
  else { router.push({ path: '/' + item.path }); window.location.reload() }
}
function clickDel(item) { if (item.menuId !== inMenuId.value) tableBarStore.delTablebar(item) }
function tableWidthChange() {
  vesselWidth.value = vessel.value?.offsetWidth || 0
  tableWidth.value = grop.value?.offsetWidth || 0
  overflowContainer.value = tableWidth.value > vesselWidth.value
}
function toTraslate(value) {
  initialValue.value += value === 'left' ? 200 : -200
  if (initialValue.value > 0) initialValue.value = 0
  if (value !== 'left' && initialValue.value < vesselWidth.value - tableWidth.value) initialValue.value = vesselWidth.value - tableWidth.value - 40
  modelTrastion.value = { transform: `translateX(${initialValue.value}px)` }
}
function handleScreenfull(value) { screenfullStatus.value = value }
function clearAllCookie() { window.localStorage.clear(); window.sessionStorage.clear() }
function logout() {
  ElMessageBox.confirm('确定注销并退出系统吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }).then(() => {
    clearAllCookie(); userStore.logOut().then(() => { location.href = `${import.meta.env.BASE_URL}login` })
  }).catch(() => {})
}
function resizeHandler() { tableWidthChange() }
onMounted(() => {
  nextTick(() => {
    newTableBar.value = tableBar.value
    tableWidthChange()
    setTimeout(tableWidthChange, 100)
  })
  window.addEventListener('resize', resizeHandler)
})
onBeforeUnmount(() => window.removeEventListener('resize', resizeHandler))
</script>

<style lang="scss" scoped>
.menu_top_planel {
    height: 60px;
    position: relative;
    background: rgb(48, 65, 86);
    user-select: none;

    .left_logo {
        float: left;
        width: 200px;
        height: 60px;
        display: flex;
        align-items: center;

        img {
            width: 119px;
            pointer-events: none;
            margin: 0 auto;
        }
    }

    .right_can_click_area {
        padding-left: 200px;
        height: 60px;
    }

    .home_full_area {
        line-height: 60px;
        position: absolute;
        right: 0;
        top: 0;
        padding-right: 20px;
    }

    .right-menu-item {
        display: inline-block;
        padding: 0 8px;
        height: 100%;
        font-size: 18px;
        color: #fff;
        vertical-align: text-bottom;

        &.hover-effect {
            cursor: pointer;
            transition: background .3s;

            &:hover {
                background: rgba(0, 0, 0, .025)
            }
        }
    }

    .left_changge_system {
        width: calc(100% - 88px - 40px);
        height: 60px;
        overflow: hidden;
        transition: all .5s;
        padding: 0;
        position: relative;

        .no_group_span {
            font-weight: bold;
            color: #fff;
            line-height: 60px;
            display: inline-block;
            padding: 0 25px 0 10px;
            cursor: pointer;
            transition: all .5s;
            position: relative;

            &:hover {
                background: #1f2d3d;
            }

            i {
                position: absolute;
                top: 12px;
                right: 5px;
                border-radius: 50%;
                transition: all .3s;
                opacity: 0;

                &:hover {
                    background: #fff;
                    color: #F56C6C;
                }
            }

            &.showDel {
                i {
                    opacity: 1;
                }
            }

            &.isin {
                color: #409EFF !important;
            }
        }

        &.have_next_prex {
            padding: 0 20px;
        }
    }

    .list-complete-enter, .list-complete-leave-to
        /* .list-complete-leave-active for below version 2.1.8 */
    {
        opacity: 0;
        transform: translateY(30px);
    }

    .list-complete-leave-active {
        position: absolute;
    }

    .group_ws {
        white-space: nowrap;
        display: inline-block;
        transition: all .5s;
    }

    .to_left, .to_right {
        width: 0;
        overflow: hidden;
        transition: all .5s;
        position: absolute;
        line-height: 60px;
        cursor: pointer;
        background: rgb(48, 65, 86);
        color: #fff;
        z-index: 20;
        text-align: center;

        &:hover {
            background: #1f2d3d;
        }

        &.is_over {
            width: 20px;
        }
    }

    .to_left {
        left: 0;
    }

    .to_right {
        right: 0;
    }
}
</style>
