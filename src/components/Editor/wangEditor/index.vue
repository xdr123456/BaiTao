<template>
  <div id="content" ref="contentRef"></div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { getToken } from '@/utils/auth'
import E from 'wangeditor'

const props = defineProps({
  editValue: { default: null },
  uploadImgParams: { default: () => ({ bucketName: 'listing', fileType: 'amazon', fileCate: 'image' }) }
})
const emit = defineEmits(['wangEditorChange', 'wangEditorFocus'])
const contentRef = ref()
const wangEditor = ref(null)
function escape2Html(value) {
  if (!value) return value
  return value.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&npsp;/g, ' ').replace(/\n/g, '<br />').replace(/\r/g, '<br />')
}
function init() {
  const editor = new E(contentRef.value)
  wangEditor.value = editor
  editor.config.uploadImgShowBase64 = false
  editor.config.uploadImgServer = import.meta.env.VITE_APP_BASE_API + '/file/minio/file/uploads'
  editor.config.uploadImgHeaders = { Authorization: 'Bearer ' + getToken() }
  editor.config.uploadFileName = 'file'
  editor.config.uploadImgMaxLength = 3
  editor.config.uploadImgParams = props.uploadImgParams
  editor.config.uploadImgHooks = {
    customInsert(insertImg, result) {
      if (result.code === 200) (result.data ? result.data.split(',') : []).forEach(url => { if (url) insertImg(url) })
    }
  }
  editor.config.onchange = html => emit('wangEditorChange', html, editor.txt.text())
  editor.config.onfocus = html => emit('wangEditorFocus', html, editor.txt.text())
  editor.config.zIndex = 1000
  editor.create()
  editor.txt.html(escape2Html(props.editValue))
}
function updateValue(value) { wangEditor.value?.txt.html(value) }
defineExpose({ updateValue })
onMounted(init)
onBeforeUnmount(() => { wangEditor.value?.destroy(); wangEditor.value = null })
</script>

<style scoped></style>
