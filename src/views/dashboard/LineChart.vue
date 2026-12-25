<template>
  <div ref="chartRef" :class="className" :style="{ height, width }" />
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import echarts from 'echarts'
import 'echarts/theme/macarons'

const props = defineProps({
  className: { type: String, default: 'chart' }, width: { type: String, default: '100%' }, height: { type: String, default: '350px' },
  autoResize: { type: Boolean, default: true }, chartData: { type: Object, required: true }
})
const chartRef = ref()
const chart = ref(null)
function resize() { chart.value?.resize() }
function setOptions({ expectedData, actualData } = {}) {
  if (!chart.value) return
  chart.value.setOption({
    xAxis: { data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], boundaryGap: false, axisTick: { show: false } },
    grid: { left: 10, right: 10, bottom: 20, top: 30, containLabel: true },
    tooltip: { trigger: 'axis', axisPointer: { type: 'cross' }, padding: [5, 10] },
    yAxis: { axisTick: { show: false } }, legend: { data: ['expected', 'actual'] },
    series: [
      { name: 'expected', itemStyle: { normal: { color: '#FF005A', lineStyle: { color: '#FF005A', width: 2 } } }, smooth: true, type: 'line', data: expectedData, animationDuration: 2800, animationEasing: 'cubicInOut' },
      { name: 'actual', smooth: true, type: 'line', itemStyle: { normal: { color: '#3888fa', lineStyle: { color: '#3888fa', width: 2 }, areaStyle: { color: '#f3f8ff' } } }, data: actualData, animationDuration: 2800, animationEasing: 'quadraticOut' }
    ]
  })
}
function initChart() { chart.value = echarts.init(chartRef.value, 'macarons'); setOptions(props.chartData) }
watch(() => props.chartData, value => setOptions(value), { deep: true })
onMounted(() => nextTick(() => { initChart(); if (props.autoResize) window.addEventListener('resize', resize) }))
onBeforeUnmount(() => { window.removeEventListener('resize', resize); chart.value?.dispose(); chart.value = null })
</script>
