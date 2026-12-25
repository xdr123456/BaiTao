<template>
  <div>
    <el-upload
      :action="uploadImgUrl"
      list-type="picture-card"
      :on-success="handleUploadSuccess"
      :before-upload="handleBeforeUpload"
      :on-error="handleUploadError"
      :on-preview="handlePictureCardPreview"
      :on-remove="handleRemove"
      name="file"
      :headers="headers"
      :data="{ bucketName: 'product', fileType: 'image', fileCate: 'companyimage' }"
      :file-list="fileList"
    >
      <Plus />
    </el-upload>
    <el-dialog v-model="dialogVisible" title="预览" width="800">
      <img :src="dialogImageUrl" >
    </el-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { ElLoading, ElMessage } from 'element-plus'
import { getToken } from '@/utils/auth'

const dialogVisible = ref(false)
const dialogImageUrl = ref('')
const uploadImgUrl = import.meta.env.VITE_APP_BASE_API + '/file/minio/file/upload'
const headers = { Authorization: 'Bearer ' + getToken() }
const fileList = ref([])
const loading = ref(null)
function handleRemove(file, files) { fileList.value = files }
function handlePictureCardPreview(file) { dialogImageUrl.value = file.url; dialogVisible.value = true }
function handleUploadSuccess(res, file) { if (res.code === 200) fileList.value.push(file); loading.value?.close() }
function handleBeforeUpload() {
  loading.value = ElLoading.service({ lock: true, text: '上传中', background: 'rgba(0, 0, 0, 0.7)' })
  return true
}
function handleUploadError() { ElMessage.error('上传失败'); loading.value?.close() }
function getFileList(type) {
  const list = fileList.value.map(item => item.urlType === 1 ? item.url : item.response?.data)
  return type ? list.join(',') : list
}
defineExpose({ getFileList })
</script>

<style scoped lang="scss">
.image {
  position: relative;
  .mask {
    opacity: 0;
    position: absolute;
    top: 0;
    width: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    transition: all 0.3s;
  }
  &:hover .mask {
    opacity: 1;
  }
}
</style>
