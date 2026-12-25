<template>
  <div
    class="sidebar-logo-container"
    :class="{ collapse: collapse }"
    :style="{ backgroundColor: variables[sideTheme] }"
  >
    <transition name="sidebarLogoFade">
      <router-link
        v-if="collapse"
        key="collapse"
        class="sidebar-logo-link"
        to="/"
      >
        <!-- <img v-if="logo" :src="logo" class="sidebar-logo"> -->
        <svg-icon
          v-if="logo"
          :icon-class="logo"
          class-name="custom-class no_mr"
        />
        <h1
          v-else
          class="sidebar-title"
          :style="{
            color:
              sideTheme === 'menuBg' ||
              sideTheme === 'goldenBg' ||
              sideTheme === 'greenBg' ||
              sideTheme === 'depGreenBg'
                ? variables.sidebarTitle
                : variables.sidebarLightTitle,
          }"
        >
          {{ title }}
        </h1>
      </router-link>
      <router-link v-else key="expand" class="sidebar-logo-link" to="/">
        <!-- <img v-if="logo" :src="logo" class="sidebar-logo"> -->
        <svg-icon v-if="logo" :icon-class="logo" class-name="custom-class" />
        <h1
          class="sidebar-title"
          :style="{
            color:
              sideTheme === 'menuBg' ||
              sideTheme === 'goldenBg' ||
              sideTheme === 'greenBg' ||
              sideTheme === 'depGreenBg'
                ? variables.sidebarTitle
                : variables.sidebarLightTitle,
          }"
        >
          {{ title }}
        </h1>
      </router-link>
    </transition>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import variables from '@/assets/styles/variables.js'
import { useSettingsStore } from '@/store/modules/settings'

defineProps({ collapse: { type: Boolean, required: true } })
const settingsStore = useSettingsStore()
const title = ref('')
const logo = ref('')
const sideTheme = computed(() => settingsStore.sideTheme)
onMounted(() => {
  const info = JSON.parse(sessionStorage.getItem('fluctuantInfo') || '{}')
  title.value = info.menuName || ''
})
</script>


<style lang="scss" scoped>
.sidebarLogoFade-enter-active {
  transition: opacity 1.5s;
}

.sidebarLogoFade-enter,
.sidebarLogoFade-leave-to {
  opacity: 0;
}
.no_mr {
  margin-right: 0 !important;
}

.sidebar-logo-container {
  position: relative;
  width: 100%;
  height: 50px;
  line-height: 50px;
  background: #2b2f3a;
  text-align: center;
  overflow: hidden;
  .custom-class {
    width: 30px;
    height: 25px;
    margin-top: 12px;
  }

  & .sidebar-logo-link {
    height: 100%;
    width: 100%;

    & .sidebar-logo {
      width: 32px;
      // height: 32px;
      vertical-align: middle;
      margin-right: 12px;
    }

    & .sidebar-title {
      display: inline-block;
      margin: 0;
      color: #fff;
      font-weight: 600;
      line-height: 50px;
      font-size: 18px;
      font-family: Avenir, Helvetica Neue, Arial, Helvetica, sans-serif;
      vertical-align: top;
    }
  }

  &.collapse {
    .sidebar-logo {
      margin-right: 0px;
    }
  }
}
</style>
