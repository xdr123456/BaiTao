<template>
  <div class="home">
    <el-header class="home-header" :style="{ background: rowBgColor }">
      <div class="home-header-left">
        <img src="@/assets/logo/BaitaoLogo-login.png" alt="" />
        <span />
      </div>
      <Navbar
        :left-show="false"
        :noHome="true"
        @openPersonalCenter="openPersonalCenter"
      />
    </el-header>
    <!-- <div class="home-carousel">
      <div class="content_box">
        <el-carousel height="300px">
          <el-carousel-item v-for="(item, idx) in imgList" :key="idx">
            <el-image :src="item" style="width: 100%; height: 100%">
              <div slot="placeholder" class="image-slot">
                加载中<span class="dot">...</span>
              </div>
            </el-image>
          </el-carousel-item>
        </el-carousel>
      </div>
    </div> -->
    <div class="notice-card">
      <div class="content_box">
        <el-card class="box-card" :body-style="{ maxHeight: '176px', overflow: 'hidden' }">
          <template #header>
          <div class="clearfix">
            <span>公告</span>
            <el-button
              style="float: right; padding: 3px 0"
              type="primary"
              link
              @click="moreNoticeList"
              >更多</el-button
            >
          </div>
          </template>
          <el-scrollbar class="notice-scrollbar-right">
            <ul>
              <li v-for="(it, index) in noticeList" :key="index">
                <div class="title_icon">
                  <el-image
                    :src="
                        it.urgentStatus === 1 ? Notice2 : Notice1
                    "
                  />
                </div>
                <div
                  class="title"
                  :style="{ color: it.urgentStatus === 1 ? 'red' : 'blue' }"
                >
                  [系统公告]
                </div>
                <div
                  class="content"
                  :title="it.noticeTitle"
                  @click="handleNoticeClick(it.noticeId)"
                >
                  {{ it.noticeTitle }}
                </div>
                <div
                  class="isRead"
                  :style="{ color: it.readType === 0 ? '#acacac' : '' }"
                >
                  {{ it.readType === 0 ? "已读" : "未读" }}
                </div>
                <div class="date_content">
                  {{ formatTime("YYYY-mm-dd", new Date(it.createTime)) }}
                </div>
              </li>
            </ul>
          </el-scrollbar>
        </el-card>
      </div>
    </div>
    <div class="menu-tabs">
      <div class="content_box">
        <!-- <div class="menu_title">
          <span>控制台</span>
        </div> -->
        <div style="margin-top: 16px">
          <el-tabs
            v-model="activeName"
            @tab-click="handleClick"
            class="xiaLine"
          >
            <el-tab-pane
              :label="item.menuName"
              :name="item.menuName"
              v-for="(item, idx) in menuTabs"
              :key="idx"
              class="xiaLine"
            >
              <el-row :gutter="20">
                <el-col
                  :span="6"
                  v-for="(card, indexs) in item.child"
                  :key="indexs"
                  style="padding-left: 25px; padding-right: 25px"
                >
                  <div
                    class="all_model_box"
                    :class="mouse_index == indexs ? 'mouse0ver-item-sel' : ''"
                    @mouseleave="mouseLeave()"
                    @mouseover="mouseOver(indexs)"
                  >
                    <el-progress
                      v-if="indexs == mouse_index"
                      class="progress-class"
                      color="#1c84c6"
                      :stroke-width="3"
                      :percentage="progressNum"
                      :show-text="false"
                    />
                    <el-row :gutter="20">
                      <el-col :span="11" class="left_img">
                        <svg-icon
                          :icon-class="card.quireIcon"
                          class-name="custom-class"
                          v-if="card.quireIcon"
                        />
                        <svg-icon
                          icon-class="theme"
                          class-name="custom-class"
                          v-else
                        />
                      </el-col>
                      <el-col :span="13" style="padding-left: 1px !important">
                        <div class="model_name">{{ card.menuName }}</div>
                        <div
                          class="model_click"
                          @click="jumpUrl(item, item.path, card)"
                        >
                          点击进入 <DArrowRight />
                        </div>
                      </el-col>
                    </el-row>
                  </div>
                </el-col>
              </el-row>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
    </div>
    <el-drawer v-model="showSettings" :with-header="false" size="260">
      <RightPanel>
        <Settings />
      </RightPanel>
    </el-drawer>
    <el-dialog
      title="公告"
      v-model="dialogVisible"
      destroy-on-close
      width="50%"
    >
      <div>
        <span style="margin-right: 8px">
          发布人：<span style="color: #000">{{ dialogObj.createBy }}</span>
        </span>
        <span>
          发布时间：<span style="color: #000">{{ dialogObj.createTime }}</span>
        </span>
      </div>
      <el-row :gutter="16" class="notice_title">
        <el-col :span="24">
          <h1>{{ dialogObj.noticeTitle }}</h1>
        </el-col>
      </el-row>
      <el-row :gutter="16" class="notice_content">
        <el-col :span="24">
          <el-scrollbar class="notice-scrollbar">
              <div
              class="notice-content-body ql-editor"
              @click="previewPicture($event)"
              v-html="dialogObj.noticeContent"
            />
          </el-scrollbar>
        </el-col>
      </el-row>
    </el-dialog>
    <!-- 个人中心弹窗 -->
    <el-dialog
      v-model="openVisible"
      title="个人中心"
      destroy-on-close
      width="60%"
    >
      <el-scrollbar class="notice-scrollbar">
        <profile @userInfoClose="userInfoClose" />
      </el-scrollbar>
    </el-dialog>
    <el-image-viewer
      v-if="previewVisible"
      :url-list="imgs"
      @close="closePreview"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElImageViewer, ElMessageBox } from 'element-plus'
import { DArrowRight } from '@element-plus/icons-vue'
import Navbar from '@/layout/components/Navbar'
import RightPanel from '@/components/RightPanel'
import { Settings } from '@/layout/components'
import profile from '@/views/system/user/profile/index'
import _ from 'lodash'
import { homePage } from '@/api/system/menu'
import { getList } from '@/api/system/sysurl'
import { getThemeColourList } from '@/api/system/themeColour'
import { getThme, getHomeBanner } from '@/api/menu'
import { clearStoragr } from '@/utils/auth.js'
import { formatTime } from '@/utils/formatTime'
import { noticeList as fetchNoticeList, findListByNoticeId, findNotice, getNotice } from '@/api/system/notice'
import Notice1 from '@/assets/images/Notice1.gif'
import Notice2 from '@/assets/images/Notice2.gif'
import { useSettingsStore } from '@/store/modules/settings'
import { useUserStore } from '@/store/modules/user'
import { usePermissionStore } from '@/store/modules/permission'
import { useTagsViewStore } from '@/store/modules/tagsView'

const settingsStore = useSettingsStore()
const userStore = useUserStore()
const permissionStore = usePermissionStore()
const tagsViewStore = useTagsViewStore()
const router = useRouter()
const showSettings = computed({ get: () => settingsStore.showSettings, set: value => settingsStore.changeSetting({ key: 'showSettings', value }) })
const rowBgColor = computed(() => settingsStore.rowBgColor)
const imgs = ref([]); const previewVisible = ref(false); const openVisible = ref(false); const dialogVisible = ref(false); const dialogObj = ref({}); const pathUrlList = ref([]); const progressNum = ref(0); const mouse_index = ref(null); const imgList = ref([]); const activeName = ref(''); const menuTabs = ref([]); const themList = ref([]); const noticeList = ref([])
function previewPicture(event) { if (event.target.tagName === 'IMG') { imgs.value = [event.target.src]; previewVisible.value = true } }
function closePreview() { previewVisible.value = false; imgs.value = [] }
function openPersonalCenter() { openVisible.value = true }
function userInfoClose() { openVisible.value = false }
function findNoticeData() { findNotice().then(response => { const noticeTitle = response.data?.noticeTitle; if (response.code === 200 && noticeTitle) { userStore.setNotice([noticeTitle]); sessionStorage.setItem('noticeArr', JSON.stringify([noticeTitle])) } }) }
function findNoticeList() { fetchNoticeList({ selectSum: 5 }).then(response => { if (response.code === 200) noticeList.value = response.data || [] }) }
function moreNoticeList() { fetchNoticeList({ selectSum: 0 }).then(response => { if (response.code === 200) noticeList.value = response.data || [] }) }
function handleNoticeClick(noticeId) {
  dialogVisible.value = true; dialogObj.value = {}; findListByNoticeId({ noticeId })
  getNotice(noticeId).then(response => { if (response.code === 200) { dialogObj.value = response.data; noticeList.value = _.cloneDeep(noticeList.value).map(item => item.noticeId === noticeId ? { ...item, readType: 0 } : item) } })
}
function getUrlPath() { getList().then(response => { pathUrlList.value = response.data }) }
function getHomeBannerData() { getHomeBanner().then(response => { if (response.code === 200) imgList.value = response.data }) }
function getThmeData() {
  getThemeColourList().then(response => {
    themList.value = response.data || []; settingsStore.changeSetting({ key: 'themList', value: themList.value }); sessionStorage.setItem('themList', JSON.stringify(themList.value))
    getThme().then(themeResponse => {
      if (themeResponse.code !== 200) return
      const data = themeResponse.data; const theme = themList.value.find(item => item.them === data.themeStyle)
      settingsStore.changeSetting({ key: 'sideTheme', value: data.themeStyle }); settingsStore.changeSetting({ key: 'rowBgColor', value: theme?.bgcCur || '' }); settingsStore.changeSetting({ key: 'colBgColor', value: theme?.colBgColor || '' })
      sessionStorage.setItem('sideTheme', data.themeStyle); sessionStorage.setItem('rowBgColor', theme?.bgcCur || ''); sessionStorage.setItem('colBgColor', theme?.colBgColor || '')
    })
  })
}
function inits() { setTimeout(() => { progressNum.value = 30; setTimeout(() => { progressNum.value = 60; setTimeout(() => { progressNum.value = 100 }, 100) }, 100) }, 100) }
function mouseOver(index) { if (index !== mouse_index.value) { progressNum.value = 0; inits() }; mouse_index.value = index }
function mouseLeave() { mouse_index.value = null }
function closeLogin() { ElMessageBox.confirm('确定注销并退出系统吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }).then(() => userStore.logOut().then(() => { clearStoragr(); router.replace('/login') })).catch(() => {}) }
function homePages() { homePage().then(response => { menuTabs.value = response.data || []; if (menuTabs.value.length) activeName.value = menuTabs.value[0].menuName }) }
function handleClick() { mouse_index.value = null }
function jumpUrl(item, path, card) {
  sessionStorage.setItem('routerId', card.menuId); sessionStorage.setItem('fluctuantInfo', JSON.stringify(card)); permissionStore.generateRoutes()
  pathUrlList.value.forEach(value => {
    if (value.path === card.path) {
      const basePath = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '')
      const routePath = String(value.path || '').replace(/^\/+/, '')
      tagsViewStore.clearViews()
      sessionStorage.setItem('tagsView:skipNextRoute', '1')
      window.open(window.location.origin + basePath + '/' + routePath)
      sessionStorage.removeItem('tagsView:skipNextRoute')
    }
  })
}
function errorHandler() { return true }
onMounted(() => { document.body.setAttribute('style', 'background-color:#f7f7f7'); getThmeData(); homePages(); getUrlPath(); findNoticeData(); findNoticeList() })
</script>

<style lang="scss" scoped>
.home {
  .home-header {
    width: 100%;
    height: 70px;
    padding: 0 20px;
    background: #58b7ef;
    filter: progid:DXImageTransform.Microsoft.gradient(startColorstr=#7f000000, endColorstr=#7f000000);
    display: flex;
    align-items: center;

    .home-header-left {
      flex: 1;
      display: flex;
      align-items: center;

      img {
        display: block;
        width: 128px;
        margin-right: 10px;
      }

      span {
        color: #fff;
        font-size: 20px;
      }
    }
  }

  .content_box {
    width: 1000px;
    margin: 0 auto;
  }
}

.home-carousel {
  padding-top: 50px;
}

.menu-tabs {
  margin-top: 45px;
}

.box {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
}

.transition-box {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  margin-bottom: 10px;
  width: 24%;
  height: 100px;
  border-radius: 4px;
  background-color: #ffffff;
  box-sizing: border-box;
  margin-right: 10px;
  cursor: pointer;
}

.custom-class {
  width: 60px;
  height: 60px;
}

.commonlySystem {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  width: 24%;
  height: 100px;
  border-radius: 4px;
  background-color: #ffffff;
  box-sizing: border-box;
  margin-right: 10px;
  border: 1px dashed #f00;
  margin-top: 10px;
}

.xiaLine {
  .el-tabs__header {
    .el-tabs__nav-wrap:after {
      background-color: red !important;
    }
  }
}

.el-tabs__nav-wrap:after {
  background-color: red !important;
}

.menu_title {
  font-size: 30px;
  text-align: center;

  span {
    color: rgb(125 67 67 / 25%);
    position: relative;
    &::after {
      content: "";
      position: absolute;
      left: -60px;
      width: 45px;
      height: 2px;
      top: 17px;
      background: rgb(125 67 67 / 25%);
    }

    &::before {
      content: "";
      position: absolute;
      right: -60px;
      width: 45px;
      height: 2px;
      top: 17px;
      background: rgb(125 67 67 / 25%);
    }
  }
}

.new_write {
  font-size: 14px;
  padding: 0 5px;
  background: red;
  border-radius: 4px;
  display: inline-block;
  color: #fff;
  line-height: 18px;
}

.all_model_box {
  position: relative;
  overflow: hidden;
  padding: 15px 10px;
  background: #fff;
  border: 1px solid #e8e8e8;
  margin-bottom: 20px;
  border-radius: 4px;
}

.left_img {
  text-align: center;

  img {
    width: 100%;
  }
}

.model_name {
  color: rgb(119, 119, 119);
  margin-top: 3px;
  font-size: 14px;
  display: -webkit-box;
  text-overflow: ellipsis;
  overflow: hidden;
  line-clamp: 1;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
}

.model_click {
  color: rgb(28, 132, 198);
  cursor: pointer;
  display: flex;
  align-items: center;
  margin-top: 6px;
  font-size: 14px;
  line-height: 20px;

  svg {
    width: 16px;
    height: 16px;
    flex: none;
    margin-left: 3px;
  }
}

.fade-enter {
  opacity: 0;
  transform: translateX(100%);
  z-index: 40000;
}

.fade-leave-to {
  opacity: 0;
  transform: translateX(-100%);
  // 解决页面从上往下位移问题
  position: absolute;
  z-index: 40000;
}

.fade-enter-active,
.fade-leave-active {
  transition: all 0.35s ease;
  z-index: 40000;
}

.mouse0ver-item-sel {
  box-shadow: 1px 1px 3px 3px #e2e2e2;
}

.progress-class {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1;
}

.notice-card {
  height: 270px;
  padding-top: 50px;
  .box-card {
    height: 100%;
    ul {
      list-style: none;
      padding: 0;
      margin-top: 0;
      font-size: 15px;
      font-family: "微软雅黑";

      li {
        height: 30px;
        line-height: 30px;

        .title_icon {
          width: 30px;
          height: 30px;
          float: left;
          margin-right: 8px;
        }

        .title {
          float: left;
          margin-right: 10px;
        }

        .content {
          float: left;
          width: 600px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          word-break: keep-all;
          margin-right: 25px;
          cursor: pointer;
        }

        .date_content {
          float: right;
          margin-right: 20px;
        }

        .isRead {
          float: right;
        }
      }
    }
  }
}

.notice_title {
  //margin-bottom: 20px;

  h1 {
    text-align: left;
  }
}

.notice_content {
  .notice_value {
    height: 600px;
    padding: 10px;
  }

  img {
    max-width: 100%;
  }

  .notice-content-body {
    box-sizing: border-box;
    height: auto;
    min-height: 0;
    overflow: visible;
    overflow-x: hidden;
    padding: 0 8px 20px;
    text-align: left;
    white-space: normal;
    word-break: break-word;

    ::v-deep img {
      display: block;
      width: 100% !important;
      max-width: 100% !important;
      height: auto !important;
      max-height: none;
      object-fit: contain;
      object-position: center;
      margin: 12px auto;
      cursor: zoom-in;
    }
  }
}
</style>

<style lang="scss">
.el-progress-bar__outer {
  background-color: #ffffff !important;
}

.notice-scrollbar {
  height: 100%;

  .el-scrollbar__wrap {
    max-height: 600px;
  }

  .el-scrollbar__bar.is-horizontal {
    height: 0;
  }
}

.notice-scrollbar-right {
  height: 100%;

  .el-scrollbar__wrap {
    overflow-x: hidden;
    max-height: 190px;
  }

  .el-scrollbar__bar.is-horizontal {
    height: 0;
  }
}
</style>
