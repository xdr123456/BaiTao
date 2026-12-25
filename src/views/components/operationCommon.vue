<template>
  <div class="tableOperation_box">
    <span class="span_mr10">{{ title }}</span>
    <el-dropdown :hide-on-click="false">
      <span class="el-dropdown-link">
        <svg-icon icon-class="saixuan" class-name="saixuan_icon" />
      </span>
      <template #dropdown>
        <el-dropdown-menu class="tableOperation_box_selectBox">
        <el-scrollbar style="height: 100%">
          <el-dropdown-item>
            <el-checkbox @change="handleCheckAllChange">全选</el-checkbox>
          </el-dropdown-item>
          <div style="margin: 10px">
            <el-input placeholder="请输入内容" v-model="searchInput" clearable>
            </el-input>
          </div>
          <el-checkbox-group v-model="defCheckList" @change="checkListChange">
            <el-dropdown-item v-for="(item, index) in items" :key="index">
              <el-checkbox :label="item.value" :disabled="item.disable">
                {{ item.name }}
              </el-checkbox>
            </el-dropdown-item>
            <el-dropdown-item style="text-align: right; margin-top: 10px">
              <el-button
                plain
                size="small"
                :icon="Refresh"
                @click="resetCheck()"
                >重置</el-button
              >
            </el-dropdown-item>
          </el-checkbox-group>
        </el-scrollbar>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
const props = defineProps({
  checkList: { type: Array, default: () => [] },
  defaultCheckList: { type: Array, default: () => [] },
  allCheckList: { type: Array, default: () => [] },
  groupList: { type: Array, default: () => [] },
  title: { type: String, default: '操作' }
})
const emit = defineEmits(['handleCheckAllChangeButton', 'resetCheckButton', 'checkListIsChange'])
const defCheckList = ref([])
const searchInput = ref('')
const items = computed(() => {
  if (!searchInput.value) return props.groupList
  const reg = new RegExp(searchInput.value, 'ig')
  return props.groupList.filter(item => Object.keys(item).some(key => String(item[key]).match(reg)))
})
watch(() => props.checkList, value => { defCheckList.value = value }, { immediate: true })
function handleCheckAllChange(value) { defCheckList.value = value ? props.allCheckList : props.defaultCheckList; emit('handleCheckAllChangeButton', value) }
function resetCheck() { defCheckList.value = props.defaultCheckList; emit('resetCheckButton') }
function checkListChange(value) { emit('checkListIsChange', value) }
</script>

<style lang="scss">
.tableOperation_box_selectBox {
  width: 300px !important;
  height: 50% !important;

  .el-scrollbar__wrap {
    overflow-x: hidden;
  }
}

.span_mr10 {
  margin-right: 10px !important;
}

.saixuan_icon {
  width: 20px !important;
  height: 20px !important;
  cursor: pointer;
  position: relative;
  top: 3px;
}
</style>
