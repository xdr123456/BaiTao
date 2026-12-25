<template>
  <el-dialog
    title="导出"
    v-model="dialogVisible"
    width="500px"
    :close-on-click-modal="false"
    @closed="dialogClosed"
  >
    <div>
      <p>确定已选择筛选条件并导出</p>
      <p>温馨提示：单次导出不可超过50000条记录</p>
    </div>
    <template #footer>
      <el-button @click="dialogClosed">取 消</el-button>
      <el-button type="primary" @click="handleExport" :loading="loading"
        >确 定</el-button
      >
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const dialogVisible = ref(false)
const loading = ref(false)
const mForm = ref({})
const fun = ref(null)

function dialogClosed() {
  loading.value = false
  dialogVisible.value = false
}
function setVisible(data, callback) {
  dialogVisible.value = true
  mForm.value = data
  fun.value = callback
}
function handleExport() {
  loading.value = true
  fun.value && fun.value(mForm.value).then(response => {
    if (response.type) {
      ElMessage.success(response.msg || '操作成功')
      dialogClosed()
    }
  }).finally(() => { loading.value = false })
}
</script>

<style scoped></style>
