<template>
  <div class="top-right-btn">
    <el-row>
      <el-tooltip class="item" effect="dark" :content="showSearch ? '隐藏搜索' : '显示搜索'" placement="top">
        <el-button size="small" circle :icon="Search" @click="toggleSearch()" />
      </el-tooltip>
      <el-tooltip class="item" effect="dark" content="刷新" placement="top">
        <el-button size="small" circle :icon="Refresh" @click="refresh()" />
      </el-tooltip>
      <el-tooltip class="item" effect="dark" content="显隐列" placement="top" v-if="columns">
        <el-button size="small" circle :icon="Menu" @click="showColumn()" />
      </el-tooltip>
    </el-row>
    <el-dialog :title="title" v-model="open" append-to-body>
      <el-transfer
        :titles="['显示', '隐藏']"
        v-model="value"
        :data="columns"
        @change="dataChange"
      ></el-transfer>
    </el-dialog>
  </div>
</template>
<script setup>
import { ref } from 'vue'
import { Menu, Refresh, Search } from '@element-plus/icons-vue'

const props = defineProps({
  showSearch: { type: Boolean, default: true },
  columns: { type: Array }
})
const emit = defineEmits(['update:showSearch', 'queryTable'])
const value = ref([])
const title = '显示/隐藏'
const open = ref(false)

function toggleSearch() { emit('update:showSearch', !props.showSearch) }
function refresh() { emit('queryTable') }
function dataChange(data) {
  props.columns?.forEach(column => { column.visible = !data.includes(column.key) })
}
function showColumn() { open.value = true }
</script>
<style lang="scss" scoped>
::v-deep .el-transfer__button {
  border-radius: 50%;
  padding: 12px;
  display: block;
  margin-left: 0px;
}
::v-deep .el-transfer__button:first-child {
  margin-bottom: 10px;
}
</style>
