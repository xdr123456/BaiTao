<template>
  <div class="component-upload-image">
    <el-upload
      :action="uploadImgUrl"
      list-type="picture-card"
      :on-success="handleUploadSuccess"
      :before-upload="handleBeforeUpload"
      :on-error="handleUploadError"
      name="file"
      :show-file-list="false"
      :headers="headers"
      :data="{ bucketName: 'product', fileType: 'image', fileCate: 'companyimage' }"
      style="display: inline-block; vertical-align: top"
    >
      <el-image v-if="!modelValue" :src="modelValue">
        <template #error>
          <div class="image-slot"><Plus /></div>
        </template>
      </el-image>
      <div v-else class="image">
        <el-image :src="modelValue" :style="`width:150px;height:150px;`" fit="fill"/>
        <div class="mask">
          <div class="actions">
            <span title="预览" @click.stop="dialogVisible = true">
              <ZoomIn />
            </span>
            <span title="移除" @click.stop="removeImage">
              <Delete />
            </span>
          </div>
        </div>
      </div>
    </el-upload>
    <el-dialog v-model="dialogVisible" title="预览" width="800" append-to-body>
      <img :src="modelValue" style="display: block; max-width: 100%; margin: 0 auto;">
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { Delete, Plus, ZoomIn } from '@element-plus/icons-vue'
import { ElLoading, ElMessage } from 'element-plus'
import { getToken } from '@/utils/auth'

const props = defineProps({ modelValue: { type: String, default: '' } })
const emit = defineEmits(['update:modelValue'])
const dialogVisible = ref(false)
const loading = ref(null)
const uploadImgUrl = import.meta.env.VITE_APP_BASE_API + '/file/minio/file/upload'
const headers = { Authorization: 'Bearer ' + getToken() }
const modelValue = computed(() => props.modelValue)
function removeImage() { emit('update:modelValue', '') }
function handleUploadSuccess(res) { emit('update:modelValue', res.data); loading.value?.close() }
function handleBeforeUpload() {
  loading.value = ElLoading.service({ lock: true, text: '上传中', background: 'rgba(0, 0, 0, 0.7)' })
  return true
}
function handleUploadError() { ElMessage.error('上传失败'); loading.value?.close() }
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
