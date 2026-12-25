<template>
  <div class="upload-file">
    <el-upload
      :action="uploadFileUrl"
      :before-upload="handleBeforeUpload"
      :file-list="fileList"
      :limit="1"
      :on-error="handleUploadError"
      :on-exceed="handleExceed"
      :on-success="handleUploadSuccess"
      :show-file-list="false"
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

    <!-- 文件列表 -->
    <transition-group class="upload-file-list el-upload-list el-upload-list--text" name="el-fade-in-linear" tag="ul">
      <li :key="file.uid" class="el-upload-list__item ele-upload-list__item-content" v-for="(file, index) in list">
        <el-link :href="file.url" :underline="false" target="_blank">
          <Document /> {{ getFileName(file.name) }}
        </el-link>
        <div class="ele-upload-list__item-content-action">
          <el-link :underline="false" @click="handleDelete(index)" type="danger">删除</el-link>
        </div>
      </li>
    </transition-group>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Document } from '@element-plus/icons-vue'
import { getToken } from '@/utils/auth'

const props = defineProps({
  modelValue: { type: [String, Object, Array], default: '' },
  fileSize: { type: Number, default: 5 },
  fileType: { type: Array, default: () => ['doc', 'xls', 'ppt', 'txt', 'pdf'] },
  isShowTip: { type: Boolean, default: true }
})
const emit = defineEmits(['update:modelValue'])
const uploadFileUrl = import.meta.env.VITE_APP_BASE_API + '/file/minio/file/upload'
const headers = { Authorization: 'Bearer ' + getToken() }
const fileList = ref([])
const showTip = computed(() => props.isShowTip && (props.fileType || props.fileSize))
const list = computed(() => {
  if (!props.modelValue) { fileList.value = []; return [] }
  let temp = 1
  const values = Array.isArray(props.modelValue) ? props.modelValue : [props.modelValue]
  return values.map(item => {
    const file = typeof item === 'string' ? { name: item, url: item } : { ...item }
    file.uid = file.uid || Date.now() + temp++
    return file
  })
})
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
function handleExceed() { ElMessage.error('只允许上传单个文件') }
function handleUploadError() { ElMessage.error('上传失败, 请重试') }
function handleUploadSuccess(res) { ElMessage.success('上传成功'); emit('update:modelValue', res.data) }
function handleDelete(index) { fileList.value.splice(index, 1); emit('update:modelValue', '') }
function getFileName(name) { return name.lastIndexOf('/') > -1 ? name.slice(name.lastIndexOf('/') + 1).toLowerCase() : '' }
</script>

<style scoped lang="scss">
.upload-file-uploader {
  margin-bottom: 5px;
}
.upload-file-list .el-upload-list__item {
  border: 1px solid #e4e7ed;
  line-height: 2;
  margin-bottom: 10px;
  position: relative;
}
.upload-file-list .ele-upload-list__item-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: inherit;
}
.ele-upload-list__item-content-action .el-link {
  margin-right: 10px;
}
</style>
