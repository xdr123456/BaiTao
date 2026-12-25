<template>
  <div
    class="navbar"
    :class="{ noBgc: !leftShow, violetBg: changeBgc == 'violetBg' }"
    :style="{
      boxShadow: noHome || '0 1px 4px' + variables[changeBgc],
      '--bcColor': settings.rowBgColor,
    }"
  >
    <router-link v-if="leftShow" class="float_left_title" to="/">{{
      title
    }}</router-link>
    <!-- <div v-if="leftShow">
          <hamburger id="hamburger-container" :is-active="sidebar.opened" class="hamburger-container"
                     @toggleClick="toggleSideBar"/>

          <breadcrumb id="breadcrumb-container" class="breadcrumb-container"/>
        </div> -->
    <div class="right-menu">
      <el-tooltip v-if="!noHome" class="item" effect="dark" content="主页" placement="bottom">
        <homeSvg
          id="newHome"
          class="right-menu-item hover-effect"
          :isDefault="
            changeBgc == 'menuBg' ||
            changeBgc == 'violetBg' ||
            changeBgc == 'depWhiteBg'
              ? true
              : false
          "
        />
      </el-tooltip>
      <!-- <svg-icon icon-class="newHome" class-name='home-class'  @click="home" /> -->
      <!-- <i class="el-icon-s-home to_home_i" @click="home" ></i> -->
      <el-tooltip
        class="item"
        effect="dark"
        :content="screenfullStatus ? '全屏' : '退出全屏'"
        placement="bottom"
      >
        <template v-if="device !== 'mobile'">
          <!-- <search id="header-search" class="right-menu-item" /> -->
          <screenfull
            id="screenfull"
            class="right-menu-item hover-effect"
            ref="screenfull"
            @handleScreenfull="handleScreenfull"
            :isDefault="
              changeBgc == 'menuBg' ||
              changeBgc == 'violetBg' ||
              noHome ||
              changeBgc == 'depWhiteBg'
                ? true
                : false
            "
          />
          <!-- <el-tooltip content="布局大小" effect="dark" placement="bottom">
                      <size-select id="size-select" class="right-menu-item hover-effect" />
                    </el-tooltip> -->
        </template>
      </el-tooltip>
      <el-dropdown class="right-menu-item hover-effect" trigger="click">
        <span class="setting-trigger" title="设置">
            <Setting
              id="setting"
              class="setting-icon hover-effect"
              :style="{
                color:
                changeBgc == 'menuBg' ||
                changeBgc == 'violetBg' ||
                noHome ||
                changeBgc == 'depWhiteBg'
                  ? '#fff'
                  : 'rgba(0,0,0,.65)'
              }"
            />
        </span>
        <template #dropdown>
        <el-dropdown-menu>
          <router-link to="/user/profile" v-if="leftShow">
            <el-dropdown-item>
              <span>个人中心</span>
            </el-dropdown-item>
          </router-link>
          <template v-else>
            <div @click="openPersonalCenter">
              <el-dropdown-item>
                <span>个人中心</span>
              </el-dropdown-item>
            </div>
          </template>
          <el-dropdown-item @click="openSettings">
            <span>布局设置</span>
          </el-dropdown-item>
          <el-dropdown-item divided @click="logout">
            <span>退出登录</span>
          </el-dropdown-item>
        </el-dropdown-menu>
        </template>
      </el-dropdown>
      <template v-if="noHome">
        <img :src="avatar" class="user-avatar" />
      </template>
    </div>
    <div style="float: right; margin-right: 100px">
      <div class="seamless-warp2">
        <ul class="item">
          <li
            v-for="(item, index) in noticeArr"
            :key="index"
            v-text="item"
          ></li>
        </ul>
      </div>
    </div>
    <!-- <div v-else>
          <div class="home_full_area">
              <el-tooltip class="item" effect="dark" content="主页" placement="bottom">
                  <homeSvg id="newHome" class="right-menu-item hover-effect"  :style="{color: settings.sideTheme === 'theme-dark' ? '#fff' : 'rgba(0,0,0,.65)'}"/>
              </el-tooltip>
              <el-tooltip class="item" effect="dark" :content="screenfullStatus? '全屏' : '退出全屏'"
                          placement="bottom">
                  <template v-if="device!=='mobile'">
                      <screenfull id="screenfull" class="right-menu-item hover-effect" ref="screenfull"
                                  @handleScreenfull="handleScreenfull"  :style="{color: settings.sideTheme === 'theme-dark' ? '#fff' : 'rgba(0,0,0,.65)'}"/>
                  </template>
              </el-tooltip>
              <el-dropdown class="avatar-container" trigger="click" style="max-height: 60px">
                  <el-tooltip class="item" effect="dark" content="设置"
                              placement="bottom">
                      <settingSvg id="setting" class="right-menu-item hover-effect" style="font-size: 24px"  :style="{color: settings.sideTheme === 'theme-dark' ? '#fff' : 'rgba(0,0,0,.65)'}"/>
                  </el-tooltip>
                  <el-dropdown-menu slot="dropdown">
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
              </el-dropdown>
          </div>
        </div> -->
  </div>
</template>

<script setup>
import { computed, onMounted, ref, toRefs } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { Setting } from '@element-plus/icons-vue'
import HomeSvg from '@/components/homeSvg'
import Screenfull from '@/components/Screenfull'
import variables from '@/assets/styles/variables.js'
import { useAppStore } from '@/store/modules/app'
import { useSettingsStore } from '@/store/modules/settings'
import { useUserStore } from '@/store/modules/user'

const props = defineProps({
  leftShow: { type: Boolean, default: true },
  noHome: { type: Boolean, default: false },
  changeBgc: { type: String, default: '' }
})
const { leftShow, noHome, changeBgc } = toRefs(props)
const emit = defineEmits(['openPersonalCenter'])
const appStore = useAppStore()
const settingsStore = useSettingsStore()
const userStore = useUserStore()
const router = useRouter()
const settings = computed(() => settingsStore)
const sidebar = computed(() => appStore.sidebar)
const avatar = computed(() => userStore.avatar)
const device = computed(() => appStore.device)
const noticeArr = computed(() => userStore.noticeArr)
const title = ref('')
const screenfullStatus = ref(true)
const setting = computed({
  get: () => settingsStore.showSettings,
  set: value => settingsStore.changeSetting({ key: 'showSettings', value })
})
onMounted(() => {
  const info = JSON.parse(sessionStorage.getItem('fluctuantInfo') || '{}')
  title.value = info.menuName || ''
})
function openPersonalCenter() { emit('openPersonalCenter') }
function openSettings() { setting.value = true }
function home() { router.push('/home') }
function toggleSideBar() { appStore.toggleSideBar() }
function clearAllCookie() { window.localStorage.clear(); window.sessionStorage.clear() }
function logout() {
  ElMessageBox.confirm('确定注销并退出系统吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }).then(() => {
    clearAllCookie(); userStore.logOut().then(() => { location.href = `${import.meta.env.BASE_URL}login` })
  }).catch(() => {})
}
function handleScreenfull(value) { screenfullStatus.value = value }
</script>

<style lang="scss" scoped>
.seamless-warp2 {
  color: white;
  justify-self: center;
  align-items: center;
  overflow: hidden;
  height: 35px;
  width: calc(100vw - 600px);
  ul.item {
    list-style: none;
    width: calc(100vw - 300px);
    li {
      display: inline;
      //float: left;
      margin-right: 10px;
    }
  }
}
.navbar {
  height: 50px;
  overflow: hidden;
  position: relative;
  // background: #1183fb linear-gradient(-90deg,#0a48d1 0,#1183fb 100%);
  background: var(--bcColor);
  z-index: 1002;
  &.noBgc {
    background: none;
    box-shadow: none;
  }
  // &.violetBg{
  //     background: #9958dc linear-gradient(-90deg,#3123ae 0,#9958dc 100%);
  // }

  .to_home_i {
    font-size: 24px;
    color: #5a5e66;
    position: relative;
    top: -13px;
    cursor: pointer;
  }

  .hamburger-container {
    line-height: 46px;
    height: 100%;
    float: left;
    cursor: pointer;
    transition: background 0.3s;
    -webkit-tap-highlight-color: transparent;

    &:hover {
      background: rgba(0, 0, 0, 0.025);
    }
  }

  .breadcrumb-container {
    float: left;
  }

  .errLog-container {
    display: inline-block;
    vertical-align: top;
  }

  .right-menu {
    float: right;
    height: 100%;
    line-height: 50px;

    &:focus {
      outline: none;
    }

    .right-menu-item {
      display: inline-block;
      padding: 0 8px;
      height: 100%;
      font-size: 18px;
      color: #5a5e66;
      vertical-align: text-bottom;

      &.hover-effect {
        cursor: pointer;
        transition: background 0.3s;

        &:hover {
          background: rgba(0, 0, 0, 0.025);
        }
      }
    }

    .setting-icon {
      width: 24px;
      height: 24px;
      vertical-align: middle;
    }

    .setting-trigger {
      display: inline-flex;
      align-items: center;
      height: 100%;
    }

    .avatar-container {
      margin-right: 30px;

      .avatar-wrapper {
        margin-top: 5px;
        position: relative;

        .user-avatar {
          cursor: pointer;
          width: 40px;
          height: 40px;
          border-radius: 50%;
        }

        .el-icon-caret-bottom {
          cursor: pointer;
          position: absolute;
          right: -20px;
          top: 25px;
          font-size: 12px;
        }
      }
    }
    .user-avatar {
      margin: 0 30px 0 10px;
      cursor: pointer;
      width: 40px;
      height: 40px;
      border-radius: 50%;
    }
  }
  .float_left_title {
    float: left;
    font-size: 20px;
    font-weight: bold;
    line-height: 50px;
    padding-left: 20px;
    color: #fff;
  }
}
</style>
