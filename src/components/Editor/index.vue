<template>
    <div class="editor" ref="editor" :style="styles"></div>
</template>

<script>
import Quill from "quill";
import "quill/dist/quill.core.css";
import "quill/dist/quill.snow.css";
import "quill/dist/quill.bubble.css";
const BlockEmbed = Quill.import("blots/block/embed");
class UploadedVideo extends BlockEmbed {
  static create(value) {
    const node = super.create();
    node.setAttribute("controls", "controls");
    node.setAttribute("preload", "metadata");
    node.setAttribute("src", value);
    return node;
  }

  static value(domNode) {
    return domNode.getAttribute("src");
  }
}
UploadedVideo.blotName = "uploaded-video";
UploadedVideo.className = "ql-uploaded-video";
UploadedVideo.tagName = "video";
Quill.register(UploadedVideo);

</script>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'

const props = defineProps({
  modelValue: { type: String, default: '' },
  value: { type: String, default: '' },
  height: { type: Number, default: null },
  minHeight: { type: Number, default: null }
})
const emit = defineEmits(['update:modelValue', 'input', 'on-change', 'on-text-change', 'on-selection-change', 'on-editor-change'])
const editor = ref()
const quill = shallowRef(null)
const currentValue = ref(props.modelValue || props.value || '')
const styles = computed(() => ({
  ...(props.minHeight ? { minHeight: `${props.minHeight}px` } : {}),
  ...(props.height ? { height: `${props.height}px` } : {})
}))
const options = {
  theme: 'snow', bounds: document.body, debug: 'warn',
  modules: { toolbar: [
    ['bold', 'italic', 'underline', 'strike'], ['blockquote', 'code-block'],
    [{ list: 'ordered' }, { list: 'bullet' }], [{ indent: '-1' }, { indent: '+1' }],
    [{ size: ['small', false, 'large', 'huge'] }], [{ header: [1, 2, 3, 4, 5, 6, false] }],
    [{ color: [] }, { background: [] }], [{ align: [] }], ['clean'], ['link', 'image']
  ] }, placeholder: '请输入内容', readOnly: false
}
function updateValue(value) {
  if (value !== currentValue.value) {
    currentValue.value = value || ''
    quill.value?.pasteHTML(currentValue.value)
  }
}
watch(() => props.modelValue || props.value, updateValue, { immediate: true })
function selectLocalMedia(type) {
  const input = document.createElement('input')
  input.type = 'file'; input.accept = type === 'image' ? 'image/*' : 'video/*'
  input.onchange = () => { const file = input.files?.[0]; if (file) uploadMedia(file, type === 'image' ? 'image' : 'uploaded-video') }
  input.click()
}
function uploadMedia(file, blotName) {
  const formData = new FormData()
  formData.append('file', file); formData.append('bucketName', 'listing'); formData.append('fileType', 'wish'); formData.append('fileCate', 'image')
  request({ url: '/file/minio/file/upload', method: 'post', headers: { 'Content-Type': 'multipart/form-data' }, data: formData }).then(response => {
    const data = response?.data
    const mediaUrl = typeof data === 'string' ? data : data?.url || data?.fileUrl
    if (!mediaUrl) { ElMessage.error('文件上传失败'); return }
    const range = quill.value.getSelection(true) || { index: quill.value.getLength() }
    quill.value.insertEmbed(range.index, blotName, mediaUrl, 'user')
    quill.value.setSelection(range.index + 1, 0, 'silent')
  }).catch(() => ElMessage.error('文件上传失败，请重试'))
}
function init() {
  quill.value = new Quill(editor.value, options)
  const toolbar = quill.value.getModule('toolbar')
  toolbar.addHandler('image', () => selectLocalMedia('image'))
  toolbar.addHandler('video', () => selectLocalMedia('video'))
  quill.value.pasteHTML(currentValue.value)
  quill.value.on('text-change', (delta, oldDelta, source) => {
    const html = editor.value.children[0].innerHTML
    const text = quill.value.getText()
    currentValue.value = html
    emit('update:modelValue', html); emit('input', html); emit('on-change', { html, text, quill: quill.value })
    emit('on-text-change', delta, oldDelta, source)
  })
  quill.value.on('selection-change', (range, oldRange, source) => emit('on-selection-change', range, oldRange, source))
  quill.value.on('editor-change', (eventName, ...args) => emit('on-editor-change', eventName, ...args))
}
onMounted(init)
onBeforeUnmount(() => { quill.value = null })
</script>

<style>
.editor, .ql-toolbar {
  white-space: pre-wrap!important;
  line-height: normal !important;
}
.editor .ql-editor img {
  width: 40px;
  height: 40px;
  object-fit: contain;
}
.editor .ql-editor .ql-uploaded-video {
  display: block;
  max-width: 100%;
}
.quill-img {
  display: none;
}
.ql-snow .ql-tooltip[data-mode="link"]::before {
  content: "请输入链接地址:";
}
.ql-snow .ql-tooltip.ql-editing a.ql-action::after {
  border-right: 0px;
  content: "保存";
  padding-right: 0px;
}

.ql-snow .ql-tooltip[data-mode="video"]::before {
  content: "请输入视频地址:";
}

.ql-snow .ql-picker.ql-size .ql-picker-label::before,
.ql-snow .ql-picker.ql-size .ql-picker-item::before {
  content: "14px";
}
.ql-snow .ql-picker.ql-size .ql-picker-label[data-value="small"]::before,
.ql-snow .ql-picker.ql-size .ql-picker-item[data-value="small"]::before {
  content: "10px";
}
.ql-snow .ql-picker.ql-size .ql-picker-label[data-value="large"]::before,
.ql-snow .ql-picker.ql-size .ql-picker-item[data-value="large"]::before {
  content: "18px";
}
.ql-snow .ql-picker.ql-size .ql-picker-label[data-value="huge"]::before,
.ql-snow .ql-picker.ql-size .ql-picker-item[data-value="huge"]::before {
  content: "32px";
}

.ql-snow .ql-picker.ql-header .ql-picker-label::before,
.ql-snow .ql-picker.ql-header .ql-picker-item::before {
  content: "文本";
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value="1"]::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value="1"]::before {
  content: "标题1";
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value="2"]::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value="2"]::before {
  content: "标题2";
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value="3"]::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value="3"]::before {
  content: "标题3";
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value="4"]::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value="4"]::before {
  content: "标题4";
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value="5"]::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value="5"]::before {
  content: "标题5";
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value="6"]::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value="6"]::before {
  content: "标题6";
}

.ql-snow .ql-picker.ql-font .ql-picker-label::before,
.ql-snow .ql-picker.ql-font .ql-picker-item::before {
  content: "标准字体";
}
.ql-snow .ql-picker.ql-font .ql-picker-label[data-value="serif"]::before,
.ql-snow .ql-picker.ql-font .ql-picker-item[data-value="serif"]::before {
  content: "衬线字体";
}
.ql-snow .ql-picker.ql-font .ql-picker-label[data-value="monospace"]::before,
.ql-snow .ql-picker.ql-font .ql-picker-item[data-value="monospace"]::before {
  content: "等宽字体";
}
</style>
