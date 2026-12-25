<template>
  <el-switch
    class="switch"
    v-model="switchValue"
    :active-value="1"
    :inactive-value="0"
    active-text="开"
    inactive-text="关"
    @change="(e) => handleSwitchSelect(e)"
  >
  </el-switch>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({ mySwitchValue: { type: Number, default: 1 } })
const emit = defineEmits(['handleSwitchSelect'])
const switchValue = ref(props.mySwitchValue)

function handleSwitchSelect(value) {
  emit('handleSwitchSelect', value)
}
</script>

<style>
  /* switch按钮样式 不加scoped生效 加个父类防止造成泄漏*/
  .switch .el-switch__label {
    position: absolute;
    display: none;
    color: #fff !important;
  }

  /*打开时文字位置设置*/
  .switch .el-switch__label--right {
    z-index: 1;
  }

  /* 调整打开时文字的显示位子 */
  .switch .el-switch__label--right span {
    margin-left: 9px;
  }

  /*关闭时文字位置设置*/
  .switch .el-switch__label--left {
    z-index: 1;
  }

  /* 调整关闭时文字的显示位子 */
  .switch .el-switch__label--left span {
    margin-left: 23px;
  }

  /*显示文字*/
  .switch .el-switch__label.is-active {
    display: block;
  }

  /* 调整按钮的宽度 */
  .switch.el-switch .el-switch__core,
  .el-switch .el-switch__label {
    width: 45px !important;
    margin: 0;
  }
</style>
