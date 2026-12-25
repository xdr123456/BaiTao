<template>
  <el-color-picker
    v-model="theme"
    :predefine="['#409EFF', '#1890ff', '#304156','#212121','#11a983', '#13c2c2', '#6959CD', '#f5222d', ]"
    class="theme-picker"
    popper-class="theme-picker-dropdown"
  />
</template>

<script setup>
import { ref, watch } from 'vue'
import { useSettingsStore } from '@/store/modules/settings'

const settingsStore = useSettingsStore()
const emit = defineEmits(['change'])
const theme = ref(settingsStore.theme || '#409EFF')

watch(theme, value => {
  if (typeof value !== 'string') return
  document.documentElement.style.setProperty('--el-color-primary', value)
  settingsStore.changeSetting({ key: 'theme', value })
  emit('change', value)
})
watch(() => settingsStore.theme, value => {
  if (value && value !== theme.value) theme.value = value
}, { immediate: true })
</script>

<style>
.theme-message,
.theme-picker-dropdown {
  z-index: 99999 !important;
}

.theme-picker .el-color-picker__trigger {
  height: 26px !important;
  width: 26px !important;
  padding: 2px;
}

.theme-picker-dropdown .el-color-dropdown__link-btn {
  display: none;
}
</style>
