<template>
  <div ref="chartRef" :class="className" :style="{ height, width }" />
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import echarts from 'echarts'
import 'echarts/theme/macarons'

defineProps({ className: { type: String, default: 'chart' }, width: { type: String, default: '100%' }, height: { type: String, default: '300px' } })
const chartRef = ref()
const chart = ref(null)
function resize() { chart.value?.resize() }
function initChart() {
  chart.value = echarts.init(chartRef.value, 'macarons')
  chart.value.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { top: 10, left: '2%', right: '2%', bottom: '3%', containLabel: true },
    xAxis: [{ type: 'category', data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], axisTick: { alignWithLabel: true } }],
    yAxis: [{ type: 'value', axisTick: { show: false } }],
    series: [
      { name: 'pageA', type: 'bar', stack: 'vistors', barWidth: '60%', data: [79, 52, 200, 334, 390, 330, 220], animationDuration: 6000 },
      { name: 'pageB', type: 'bar', stack: 'vistors', barWidth: '60%', data: [80, 52, 200, 334, 390, 330, 220], animationDuration: 6000 },
      { name: 'pageC', type: 'bar', stack: 'vistors', barWidth: '60%', data: [30, 52, 200, 334, 390, 330, 220], animationDuration: 6000 }
    ]
  })
}
onMounted(() => nextTick(() => { initChart(); window.addEventListener('resize', resize) }))
onBeforeUnmount(() => { window.removeEventListener('resize', resize); chart.value?.dispose(); chart.value = null })
</script>
