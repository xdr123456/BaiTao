<template>
  <el-scrollbar ref="scrollContainer" :vertical="false" class="scroll-container" @wheel.prevent="handleScroll">
    <slot />
  </el-scrollbar>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
const tagAndTagSpacing = 4 // tagAndTagSpacing
const emit = defineEmits(['scroll'])
const scrollContainer = ref()
function scrollWrapper() { return scrollContainer.value?.wrapRef || scrollContainer.value?.$refs?.wrap }
function handleScroll(event) {
  const wrapper = scrollWrapper()
  if (wrapper) wrapper.scrollLeft += (event.wheelDelta || -event.deltaY * 40) / 4
}
function emitScroll() { emit('scroll') }
function moveToTarget(currentTag) {
  const container = scrollContainer.value?.$el
  const wrapper = scrollWrapper()
  if (!container || !wrapper || !currentTag) return
  const tags = Array.from(container.querySelectorAll('.tags-view-item'))
  const current = currentTag.$el || currentTag
  const index = tags.indexOf(current)
  if (index < 0) return
  const width = container.offsetWidth
  if (index === 0) wrapper.scrollLeft = 0
  else if (index === tags.length - 1) wrapper.scrollLeft = wrapper.scrollWidth - width
  else {
    const prev = tags[index - 1]
    const next = tags[index + 1]
    const afterNext = next.offsetLeft + next.offsetWidth + tagAndTagSpacing
    const beforePrev = prev.offsetLeft - tagAndTagSpacing
    if (afterNext > wrapper.scrollLeft + width) wrapper.scrollLeft = afterNext - width
    else if (beforePrev < wrapper.scrollLeft) wrapper.scrollLeft = beforePrev
  }
}
defineExpose({ moveToTarget })
onMounted(() => nextTick(() => scrollWrapper()?.addEventListener('scroll', emitScroll, true)))
onBeforeUnmount(() => scrollWrapper()?.removeEventListener('scroll', emitScroll, true))
</script>

<style lang="scss" scoped>
.scroll-container {
  white-space: nowrap;
  position: relative;
  overflow: hidden;
  width: 100%;
  ::v-deep {
    .el-scrollbar__bar {
      bottom: 0px;
    }
    .el-scrollbar__wrap {
      height: 49px;
    }
  }
}
</style>
