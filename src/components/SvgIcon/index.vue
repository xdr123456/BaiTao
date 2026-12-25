<template>
  <div v-if="external" :style="styleExternalIcon" class="svg-external-icon svg-icon" />
  <img v-else :src="iconUrl" :class="svgClass" aria-hidden="true" />
</template>

<script setup>
import { computed } from 'vue'
import { isExternal } from '@/utils/validate'
import { iconUrls } from '@/assets/icons'
const props = defineProps({
    iconClass: {
      type: String,
      required: true
    },
    className: {
      type: String,
      default: ''
    }
})
const external = computed(() => isExternal(props.iconClass))
const iconUrl = computed(() => iconUrls[`./svg/${props.iconClass}.svg`])
const svgClass = computed(() => `svg-icon${props.className ? ` ${props.className}` : ''}`)
const styleExternalIcon = computed(() => ({
  mask: `url(${props.iconClass}) no-repeat 50% 50%`,
  '-webkit-mask': `url(${props.iconClass}) no-repeat 50% 50%`
}))
</script>

<style scoped>
.svg-icon {
  width: 1em;
  height: 1em;
  vertical-align: -0.15em;
  fill: currentColor;
  overflow: hidden;
}

.svg-external-icon {
  background-color: currentColor;
  mask-size: cover!important;
  display: inline-block;
}
</style>
