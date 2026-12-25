<template>
  <div>
    <svg-icon :icon-class="isFullscreen ? 'exit-fullscreen' : 'fullscreen'" @click="click" v-if="isDefault" />
    <svg-icon :icon-class="isFullscreen ? 'exit-fullscreenBlack' : 'fullscreenBlack'" @click="click" v-else />
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import screenfull from 'screenfull'

defineProps({ isDefault: { default: true } })
const emit = defineEmits(['handleScreenfull'])
const isFullscreen = ref(false)

function change() {
  isFullscreen.value = screenfull.isFullscreen
  emit('handleScreenfull', isFullscreen.value)
}
function click() {
  if (!screenfull.isEnabled) {
    ElMessage.warning('你的浏览器不支持全屏')
    return false
  }
  screenfull.toggle()
}
onMounted(() => screenfull.isEnabled && screenfull.on('change', change))
onBeforeUnmount(() => screenfull.isEnabled && screenfull.off('change', change))
</script>

<style scoped>
.screenfull-svg {
  display: inline-block;
  cursor: pointer;
  fill: #5a5e66;
  width: 20px;
  height: 20px;
  vertical-align: 10px;
}
</style>
