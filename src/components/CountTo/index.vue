<template>
  <span><slot>{{ displayValue }}</slot></span>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'

const props = defineProps({
  startVal: { type: Number, default: 0 },
  endVal: { type: Number, default: 0 },
  duration: { type: Number, default: 2000 }
})

const value = ref(props.startVal)
let frame

const displayValue = computed(() => Math.round(value.value).toLocaleString())

function animate() {
  const start = performance.now()
  const from = props.startVal
  const distance = props.endVal - from

  const step = (now) => {
    const progress = Math.min((now - start) / props.duration, 1)
    value.value = from + distance * progress
    if (progress < 1) frame = requestAnimationFrame(step)
  }

  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(step)
}

onMounted(animate)
watch(() => [props.startVal, props.endVal, props.duration], animate)
</script>
