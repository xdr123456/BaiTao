<template>
    <div>
        <el-tabs type="card" v-model="activeName" @tab-click="handleTabsClick">
            <el-tab-pane name="first" style="padding: 0">
                <template #label>
                    <div class="myTabsLabel"><span><svg-icon icon-class="styleSetting"/></span></div>
                </template>
                <div class="drawer-container setting-drawer-content">
                    <div class="setting-drawer-title">
                        <h3 class="drawer-title">主题风格设置</h3>
                    </div>
                    <div class="setting-drawer-block-checbox">
                        <div class="setting-drawer-block-checbox-item" @click="handleTheme(item.them, item.bgcCur, item.colBgColor)" v-for="item in themList" :key="item.them">
                            <!-- <img src="@/assets/images/dark.svg" alt="dark"> -->
                            <div class="out_box_fix">
                                <div class="violet_bottom" :style="{ '--bcColor': item.bgcCur, '--bcColColor': item.colBgColor  }" ></div>
                            </div>
                            <div v-if="sideTheme === item.them" class="setting-drawer-block-checbox-selectIcon"
                                 style="display: block;" >
                                <i aria-label="图标: check" class="anticon anticon-check">
                                    <svg viewBox="64 64 896 896" data-icon="check" width="1em" height="1em" :fill="theme"
                                         aria-hidden="true"
                                         focusable="false" class="">
                                        <path
                                            d="M912 190h-69.9c-9.8 0-19.1 4.5-25.1 12.2L404.7 724.5 207 474a32 32 0 0 0-25.1-12.2H112c-6.7 0-10.4 7.7-6.3 12.9l273.9 347c12.8 16.2 37.4 16.2 50.3 0l488.4-618.9c4.1-5.1.4-12.8-6.3-12.8z"/>
                                    </svg>
                                </i>
                            </div>
                        </div>
                        <!-- <div class="setting-drawer-block-checbox-item" @click="handleTheme('menuLightBg')">
                          <img src="@/assets/images/light.svg" alt="light">
                          <div v-if="sideTheme === 'menuLightBg'" class="setting-drawer-block-checbox-selectIcon"
                               style="display: block;">
                            <i aria-label="图标: check" class="anticon anticon-check">
                              <svg viewBox="64 64 896 896" data-icon="check" width="1em" height="1em" :fill="theme"
                                   aria-hidden="true"
                                   focusable="false" class="">
                                <path
                                  d="M912 190h-69.9c-9.8 0-19.1 4.5-25.1 12.2L404.7 724.5 207 474a32 32 0 0 0-25.1-12.2H112c-6.7 0-10.4 7.7-6.3 12.9l273.9 347c12.8 16.2 37.4 16.2 50.3 0l488.4-618.9c4.1-5.1.4-12.8-6.3-12.8z"/>
                              </svg>
                            </i>
                          </div>
                        </div> -->
                    </div>

                    <div class="drawer-item">
                        <span>主题颜色</span>
                        <theme-picker style="float: right;height: 26px;margin: -3px 8px 0 0;" @change="themeChange"/>
                    </div>
                </div>
            </el-tab-pane>
            <el-tab-pane label="配置管理" name="second">
                <template #label>
                    <div class="myTabsLabel"><span><svg-icon icon-class="bsSetting"/></span></div>
                </template>
                <div class="drawer-container">
                    <h3 class="drawer-title">系统布局配置</h3>

                    <div class="drawer-item">
                        <span>开启 Tags-Views</span>
                        <el-switch v-model="tagsView" class="drawer-switch"/>
                    </div>

                    <!-- <div class="drawer-item">
                      <span>固定 Header</span>
                      <el-switch v-model="fixedHeader" class="drawer-switch"/>
                    </div>

                    <div class="drawer-item">
                      <span>显示 Logo</span>
                      <el-switch v-model="sidebarLogo" class="drawer-switch"/>
                    </div> -->
                </div>
            </el-tab-pane>
        </el-tabs>


        <el-divider/>


    </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useStore } from 'vuex'
import ThemePicker from '@/components/ThemePicker'
import { changeThme } from '@/api/menu'

const store = useStore()
const activeName = ref('first')
const theme = computed(() => store.state.settings.theme)
const sideTheme = computed(() => store.state.settings.sideTheme)
const themList = computed(() => store.state.settings.themList)
const settingValue = key => computed({
  get: () => store.state.settings[key],
  set: value => store.dispatch('settings/changeSetting', { key, value })
})
const fixedHeader = settingValue('fixedHeader')
const tagsView = settingValue('tagsView')
const sidebarLogo = settingValue('sidebarLogo')
function themeChange(value) { store.dispatch('settings/changeSetting', { key: 'theme', value }) }
function handleTheme(value, rowBgColor, colBgColor) {
  store.dispatch('settings/changeSetting', { key: 'sideTheme', value })
  store.dispatch('settings/changeSetting', { key: 'rowBgColor', value: rowBgColor })
  store.dispatch('settings/changeSetting', { key: 'colBgColor', value: colBgColor })
  changeThme({ themeStyle: value }).then(res => {
    if (res.code === 200) {
      sessionStorage.setItem('sideTheme', value)
      sessionStorage.setItem('rowBgColor', rowBgColor)
      sessionStorage.setItem('colBgColor', colBgColor)
    }
  })
}
function handleTabsClick(tab) { activeName.value = tab.name }
</script>

<style lang="scss" scoped>
.setting-drawer-content {
    .setting-drawer-title {
        margin-bottom: 12px;
        color: rgba(0, 0, 0, .85);
        font-size: 14px;
        line-height: 22px;
        font-weight: bold;
    }
    .setting-drawer-block-checbox {
        // display: flex;
        // justify-content: flex-start;
        align-items: center;
        margin-top: 10px;
        margin-bottom: 20px;

        .setting-drawer-block-checbox-item {
            position: relative;
            margin-right: 16px;
            border-radius: 2px;
            cursor: pointer;
            display: inline-block;
            img {
                width: 48px;
                height: 48px;
            }

            .setting-drawer-block-checbox-selectIcon {
                position: absolute;
                top: 0;
                right: 0;
                width: 100%;
                height: 100%;
                padding-top: 15px;
                padding-left: 24px;
                color: #1890ff;
                font-weight: 700;
                font-size: 14px;
            }
        }
    }
}

.drawer-container {
    padding: 24px;
    font-size: 14px;
    line-height: 1.5;
    word-wrap: break-word;

    .drawer-title {
        margin-bottom: 12px;
        color: rgba(0, 0, 0, .85);
        font-size: 14px;
        line-height: 22px;
    }

    .drawer-item {
        color: rgba(0, 0, 0, .65);
        font-size: 14px;
        padding: 12px 0;
    }

    .drawer-switch {
        float: right
    }
}

.myTabsLabel {
    width: 88px;
    text-align: center;
    font-size: 20px;
}
.out_box_fix{
    width: 48px;
    height: 48px;
    display: inline-block;
}
 .violet_bottom{
    width: 100%;
    height: 40px;
    background: #f5f5f5;
    border-radius: 4px;
    box-shadow: 1px 1px 6px rgba(0, 0, 0, .5);
    position: relative;
    &::after{
        position: absolute;
        content: '';
        width: 15px;
        height: 30px;
        margin-top: 10px;
        left: 0;
        top: 0;
        //background-color: rgb(48, 65, 86);
        background: var(--bcColColor);
        border-radius: 0 0 0 4px;
    }
    &::before{
        position: absolute;
        content: '';
        width: 100%;
        height: 10px;
        left: 0;
        top: 0;
        background: var(--bcColor);
        border-radius: 4px 4px 0 0;
    }
}
// .blue_bottom{
//     &::before{
//         background: #1183fb linear-gradient(-90deg,#0a48d1 0,#1183fb 100%);
//     }
//     &::after{
//         background: #C0DAF2;
//     }
// }
// .violet_bottom{
//     &::before{
//         background: #9958dc linear-gradient(-90deg,#3123ae 0,#9958dc 100%);
//     }
//     &::after{
//         background: #A38FB4;
//     }
// }
</style>
