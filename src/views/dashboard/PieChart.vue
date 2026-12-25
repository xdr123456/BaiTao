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
    tooltip: { trigger: 'item', formatter: '{a} <br/>{b} : {c} ({d}%)' },
    legend: { left: 'center', bottom: '10', data: ['Industries', 'Technology', 'Forex', 'Gold', 'Forecasts'] },
    series: [{
      name: 'WEEKLY WRITE ARTICLES', type: 'pie', roseType: 'radius', radius: [15, 95], center: ['50%', '38%'],
      data: [{ value: 320, name: 'Industries' }, { value: 240, name: 'Technology' }, { value: 149, name: 'Forex' }, { value: 100, name: 'Gold' }, { value: 59, name: 'Forecasts' }],
      animationEasing: 'cubicInOut', animationDuration: 2600
    }]
  })
}
onMounted(() => nextTick(() => { initChart(); window.addEventListener('resize', resize) }))
onBeforeUnmount(() => { window.removeEventListener('resize', resize); chart.value?.dispose(); chart.value = null })
</script>
