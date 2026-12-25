<template>
  <div class="feedback-create-page">
    <el-form
      ref="feedbackForm"
      class="feedback-form"
      :model="form"
      :rules="rules"
      label-width="58px"
    >
      <div class="feedback-layout">
        <el-form-item prop="menuId" class="menu-form-item" label-width="0">
          <div class="section-title required-title" style="width: 100%; text-align: left;">选择反馈菜单</div>
          <el-input
            v-model="menuSearch"
            class="menu-search"
            clearable
            :prefix-icon="Search"
            placeholder="输入菜单名称搜索"
          />
          <div class="menu-tip" style="width: 100%; text-align: left;">单选菜单，选择后自动展示完整路径。</div>
          <el-tree
            ref="menuTree"
            v-loading="menuLoading"
            class="feedback-menu-tree"
            :data="menuOptions"
            :props="defaultProps"
            node-key="id"
            :filter-node-method="filterNode"
            :default-expand-all="false"
            :expand-on-click-node="true"
            :highlight-current="true"
            :current-node-key="selectedMenuId"
            @node-click="handleMenuSelect"
          >
            <template #default="{ data }">
              <span class="menu-node">
              <el-icon
                v-if="data.children && data.children.length"
                class="menu-node__icon menu-node__folder"
              >
                <FolderOpened />
              </el-icon>
              <span
                v-else
                :class="[
                  'menu-node__radio',
                  {
                    'menu-node__radio--selected':
                      String(data.id) === String(selectedMenuId),
                    'menu-node__radio--disabled': data.disabled
                  }
                ]"
              />
              <span
                :class="[
                  'menu-node__label',
                  { 'menu-node__label--disabled': data.disabled }
                ]"
              >{{ data.label }}</span>
              </span>
            </template>
          </el-tree>
        </el-form-item>

        <div class="feedback-content">
          <div class="section-title selected-title">已选菜单</div>
          <div class="selected-menu-path">
            <el-icon>
              <LocationInformation />
            </el-icon>
            <span v-if="selectedMenuPath.length">
              <span
                v-for="(item, index) in selectedMenuPath"
                :key="item.id"
                class="path-item"
              >
                <span>{{ item.label }}</span>
                <el-icon v-if="index < selectedMenuPath.length - 1">
                  <ArrowRight />
                </el-icon>
              </span>
            </span>
            <span v-else class="path-placeholder">请选择左侧菜单</span>
          </div>

          <el-form-item label="标题" prop="title">
            <el-input
              v-model="form.title"
              maxlength="200"
              clearable
              placeholder="请输入建议标题"
            />
          </el-form-item>

          <el-form-item label="正文" prop="content" class="content-form-item">
            <div class="feedback-editor">
              <Editor v-model="form.content" />
            </div>
            <div class="editor-helper">
              <span>
                <el-icon>
                  <InfoFilled />
                </el-icon>
                支持图文混排，可上传或粘贴图片。
              </span>
              <span>文字 {{ contentText.length }} / 5000</span>
            </div>
          </el-form-item>

          <div class="feedback-actions">
            <el-button
              type="primary"
              :loading="submitting"
              @click="handleSubmit"
            >提交反馈</el-button>
            <el-button :disabled="submitting" @click="resetForm">重置</el-button>
          </div>
          <div class="anonymous-tip">
            <el-icon>
              <Lock />
            </el-icon>
            匿名发布，每次提交会自动生成一个随机昵称。昵称随本条记录永久保留，不展示真实姓名。
          </div>
        </div>
      </div>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch, nextTick } from 'vue'
import { ElMessage, type FormInstance, type FormItemRule, type FormRules, type TreeInstance } from 'element-plus'
import { ArrowRight, FolderOpened, InfoFilled, LocationInformation, Lock, Search } from '@element-plus/icons-vue'
import Editor from '@/components/Editor/index.vue'
import { getFeedbackMenus, submitFeedback } from '@/api/feedback/create'
import type { FeedbackId, FeedbackMenu } from '@/types/feedback'

const menuTree = ref<TreeInstance>()
const feedbackForm = ref<FormInstance>()
const menuLoading = ref(false)
const submitting = ref(false)
const menuSearch = ref('')
const menuOptions = ref<FeedbackMenu[]>([])
const selectedMenuId = ref<FeedbackId | null>(null)
const selectedMenuPath = ref<FeedbackMenu[]>([])
const defaultProps = { children: 'children', label: 'label', disabled: 'disabled' }
const form = reactive<{ menuId: FeedbackId | null; title: string; content: string }>({ menuId: null, title: '', content: '' })
function getContentText(value: string) { return String(value || '').replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;/gi, ' ').replace(/\s/g, '') }
const contentText = computed(() => getContentText(form.content))
const validateContent: NonNullable<FormItemRule['validator']> = (_rule, value, callback) => {
  const html = String(value || '')
  const text = getContentText(html)
  const hasImage = /<img\b[^>]*\bsrc\s*=\s*["'][^"']+["'][^>]*>/i.test(html)
  if (!text && !hasImage) return callback(new Error('请输入反馈正文'))
  if (text.length > 5000) return callback(new Error('反馈正文不能超过5000个字符'))
  if (html.length > 100000) return callback(new Error('反馈正文内容过长'))
  callback()
}
const validateTitle: NonNullable<FormItemRule['validator']> = (_rule, value, callback) => {
  const title = String(value || '').trim()
  if (!title) return callback(new Error('请输入建议标题'))
  if (title.length > 200) return callback(new Error('建议标题不能超过200个字符'))
  callback()
}
const rules: FormRules = {
  menuId: [{ required: true, message: '请选择反馈菜单', trigger: 'change' }],
  title: [{ validator: validateTitle, trigger: 'blur' }],
  content: [{ validator: validateContent, trigger: 'blur' }]
}
function getMenuList() {
  menuLoading.value = true
  getFeedbackMenus().then(response => { menuOptions.value = Array.isArray(response.data) ? response.data : [] }).catch(() => { menuOptions.value = [] }).finally(() => { menuLoading.value = false })
}
function filterNode(value: string, data: FeedbackMenu) { return !value || String(data.label || '').toLowerCase().includes(value.toLowerCase()) }
function isSelectableMenu(data: FeedbackMenu) { return !data.disabled && (!data.children || data.children.length === 0) }
function findMenuPath(nodes: FeedbackMenu[], targetId: FeedbackId, parents: FeedbackMenu[] = []): FeedbackMenu[] {
  for (const item of nodes) {
    const currentPath = parents.concat(item)
    if (String(item.id) === String(targetId)) return currentPath
    if (item.children?.length) {
      const path = findMenuPath(item.children, targetId, currentPath)
      if (path.length) return path
    }
  }
  return []
}
function handleMenuSelect(data: FeedbackMenu) {
  if (!isSelectableMenu(data)) { nextTick(() => menuTree.value?.setCurrentKey(selectedMenuId.value)); return }
  selectedMenuId.value = data.id; selectedMenuPath.value = findMenuPath(menuOptions.value, data.id); form.menuId = data.id
  feedbackForm.value?.validateField('menuId')
}
function handleSubmit() {
  if (submitting.value) return
  submitting.value = true
  feedbackForm.value?.validate((valid: boolean) => {
    if (!valid) { submitting.value = false; return }
    if (form.menuId === null) { submitting.value = false; return }
    submitFeedback({ menuId: form.menuId, title: form.title.trim(), content: form.content }).then(response => {
      if (response.code === 200) { ElMessage.success(response.msg || '提交成功'); resetForm() }
    }).finally(() => { submitting.value = false })
  })
}
function resetForm() {
  selectedMenuId.value = null; selectedMenuPath.value = []; menuSearch.value = ''
  Object.assign(form, { menuId: null, title: '', content: '' })
  menuTree.value?.setCurrentKey(null)
  nextTick(() => feedbackForm.value?.clearValidate())
}
watch(menuSearch, (value: string) => menuTree.value?.filter(value))
onMounted(getMenuList)
</script>

<style lang="scss">
.feedback-create-page {
  height: calc(100vh - 84px);
  min-height: 0;
  padding: 24px;
  background: #f5f7fa;
  box-sizing: border-box;
  overflow: hidden;

  .feedback-form {
    height: calc(100vh - 132px);
    min-height: 0;
    margin: 0 auto;
    padding: 20px 24px 28px;
    background: #ffffff;
    border: 1px solid #ebeef5;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(31, 56, 88, 0.04);
    box-sizing: border-box;
    overflow: hidden;
  }

  .feedback-layout {
    display: flex;
    align-items: flex-start;
    height: 100%;
    min-height: 0;
  }

  .menu-form-item {
    display: flex;
    flex-direction: column;
    flex: 0 0 318px;
    height: 100%;
    min-height: 0;
    margin: 0;
    padding-right: 20px;
    border-right: 1px solid #ebeef5;

    .el-form-item__content {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-height: 0;
      margin-left: 0 !important;
      line-height: normal;
    }

    .el-form-item__error {
      position: static;
      padding-top: 6px;
    }
  }

  .section-title {
    position: relative;
    margin-bottom: 14px;
    color: #1f2d3d;
    font-size: 14px;
    font-weight: 600;
    line-height: 20px;
  }

  .required-title::before {
    margin-right: 4px;
    color: #f56c6c;
    content: '*';
  }

  .selected-title {
    margin-bottom: 12px;
  }

  .menu-search {
    margin-bottom: 8px;
  }

  .menu-tip {
    margin-bottom: 12px;
    color: #9aa5b5;
    font-size: 12px;
    line-height: 18px;
  }

  .feedback-menu-tree {
    flex: 1;
    align-self: stretch;
    width: 100%;
    height: auto;
    min-height: 0;
    overflow-y: auto;
    padding: 6px 0;
    border: 1px solid #ebeef5;
    border-radius: 4px;

    .el-tree-node__content {
      height: 32px;
      padding-right: 8px;
      border-radius: 4px;
    }

    .el-tree-node__content:hover {
      background: #f2f8ff;
    }

    .el-tree-node.is-current > .el-tree-node__content {
      color: #1b75df;
      background: #edf7ff;
    }
  }

  .menu-node {
    display: inline-flex;
    align-items: center;
    width: 100%;
    min-width: 0;
    color: #303133;
    font-size: 13px;
    line-height: 28px;
  }

  .menu-node__icon {
    margin-right: 8px;
    color: #2388df;
    font-size: 15px;
  }

  .menu-node__radio {
    width: 12px;
    height: 12px;
    margin: 0 8px 0 1px;
    border: 1px solid #c0c4cc;
    border-radius: 50%;
    box-sizing: border-box;
  }

  .menu-node__radio--selected {
    position: relative;
    border-color: #409eff;

    &::after {
      position: absolute;
      top: 3px;
      left: 3px;
      width: 4px;
      height: 4px;
      background: #409eff;
      border-radius: 50%;
      content: '';
    }
  }

  .menu-node__radio--disabled {
    background: #f5f7fa;
    border-color: #dcdfe6;
  }

  .menu-node__label--disabled {
    color: #c0c4cc;
  }

  .feedback-content {
    display: flex;
    flex: 1;
    flex-direction: column;
    height: 100%;
    min-width: 0;
    min-height: 0;
    padding-left: 20px;
  }

  .selected-menu-path {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    min-height: 34px;
    margin-bottom: 18px;
    padding: 0 12px;
    color: #2f5597;
    background: #edf7ff;
    border-radius: 4px;
    font-size: 13px;
    overflow: hidden;
    overflow-wrap: anywhere;
    word-break: break-all;
  }

  .selected-menu-path > span {
    min-width: 0;
    max-width: calc(100% - 24px);
  }

  .selected-menu-path > .el-icon {
    margin-right: 8px;
    color: #409eff;
    font-size: 16px;
  }

  .path-item {
    display: inline-flex;
    align-items: center;
    max-width: 100%;
  }

  .path-item .el-icon {
    margin: 0 4px;
    color: #8ca4c4;
    font-size: 12px;
  }

  .path-placeholder {
    color: #9aa5b5;
  }

  .feedback-content > .el-form-item {
    margin-bottom: 18px;
  }

  .content-form-item {
    display: flex;
    flex: 1;
    min-height: 0;
  }

  .content-form-item .el-form-item__content {
    display: flex;
    flex: 1;
    align-items: stretch;
    flex-direction: column;
    min-height: 0;
    margin-left: 0 !important;
  }

  .feedback-content .el-form-item__label {
    color: #1f2d3d;
    font-weight: 600;
  }

  .feedback-editor {
    display: flex;
    flex: 1;
    flex-direction: column;
    width: 100%;
    min-height: 0;
    overflow: hidden;
    border: 1px solid #dcdfe6;
    border-radius: 4px;

    .editor {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      min-height: 0;
      overflow: hidden;
    }

    .ql-toolbar.ql-snow {
      border: 0;
      border-bottom: 1px solid #ebeef5;
      background: #f8fafc;
    }

    .ql-container.ql-snow {
      flex: 1;
      height: auto;
      min-height: 0;
      border: 0;
      overflow: hidden;
    }

    .ql-editor {
      height: 100%;
      overflow-y: auto;
    }
  }

  .editor-helper {
    display: flex;
    justify-content: space-between;
    margin-top: 8px;
    color: #9aa5b5;
    font-size: 12px;
    line-height: 18px;

    .el-icon {
      margin-right: 4px;
      color: #7f8fa6;
    }
  }

  .feedback-actions {
    margin-top: 4px;
    padding-left: 58px;

    .el-button {
      min-width: 96px;
    }
  }

  .anonymous-tip {
    margin: 10px 0 0 58px;
    color: #9aa5b5;
    font-size: 12px;
    line-height: 18px;

    .el-icon {
      margin-right: 4px;
      color: #7f8fa6;
    }
  }

  @media screen and (max-width: 900px) {
    padding: 12px;

    .feedback-form {
      padding: 16px;
    }

    .feedback-layout {
      display: block;
    }

    .menu-form-item {
      padding-right: 0;
      padding-bottom: 18px;
      border-right: 0;
      border-bottom: 1px solid #ebeef5;
    }

    .feedback-content {
      padding-top: 18px;
      padding-left: 0;
    }
  }
}
</style>
