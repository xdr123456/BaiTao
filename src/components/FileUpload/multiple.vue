<template>
  <div class="upload-file">
    <el-upload
      :action="uploadFileUrl"
      :before-upload="handleBeforeUpload"
      :file-list="fileList"
      :limit="9"
      :on-error="handleUploadError"
      :on-exceed="handleExceed"
      :on-success="handleUploadSuccess"
      :on-remove="handleRemove"
      :headers="headers"
      :data="{ bucketName: 'product', fileType: 'file', fileCate: 'companyfile' }"
      class="upload-file-uploader"
      ref="upload"
    >
      <!-- 上传按钮 -->
      <el-button size="small" type="primary">选取文件</el-button>
      <!-- 上传提示 -->
      <template #tip>
        <div class="el-upload__tip" v-if="showTip">
        请上传
        <template v-if="fileSize"> 大小不超过 <b style="color: #f56c6c">{{ fileSize }}MB</b> </template>
        <template v-if="fileType"> 格式为 <b style="color: #f56c6c">{{ fileType.join("/") }}</b> </template>
        的文件
        </div>
      </template>
    </el-upload>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getToken } from '@/utils/auth'

const props = defineProps({
  fileSize: { type: Number, default: 0 },
  fileType: { type: Array, default: () => ['doc', 'xls', 'ppt', 'txt', 'pdf'] },
  isShowTip: { type: Boolean, default: true }
})
const uploadFileUrl = import.meta.env.VITE_APP_BASE_API + '/file/minio/file/upload'
const headers = { Authorization: 'Bearer ' + getToken() }
const fileList = ref([])
const showTip = computed(() => props.isShowTip && (props.fileType || props.fileSize))
function handleBeforeUpload(file) {
  if (props.fileType) {
    const extension = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.') + 1) : ''
    if (!props.fileType.some(type => file.type.includes(type) || extension.includes(type))) {
      ElMessage.error(`文件格式不正确, 请上传${props.fileType.join('/')}格式文件!`); return false
    }
  }
  if (props.fileSize && file.size / 1024 / 1024 >= props.fileSize) {
    ElMessage.error(`上传文件大小不能超过 ${props.fileSize} MB!`); return false
  }
  return true
}
function handleExceed() { ElMessage.error('最多允许上传9个文件') }
function handleUploadError() { ElMessage.error('上传失败, 请重试') }
function handleUploadSuccess(res, file) { if (res.code === 200) fileList.value.push(file); ElMessage.success('上传成功') }
function handleRemove(file, files) { fileList.value = files }
function getFileList(type) {
  const list = fileList.value.map(item => item.urlType === 1 ? item.url : item.response?.data)
  return type ? list.join(',') : list
}
defineExpose({ getFileList })
</script>

<style scoped lang="scss"></style>
