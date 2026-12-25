<template>
  <div :class="['feedback-list-page', { 'feedback-list-page--detail': showDetail }]">
    <div v-show="!showDetail" class="feedback-list-card">
      <el-form
        class="feedback-filter-form"
        :model="queryParams"
        :inline="true"
        @submit.prevent
        size="small"
      >
        <el-form-item label="反馈菜单">
          <el-cascader
            v-model="menuCascaderValue"
            clearable
            class="menu-select"
            filterable
            :options="menuOptions"
            placeholder="请选择菜单"
            :props="menuCascaderProps"
            @change="handleMenuChange"
          />
        </el-form-item>
        <el-form-item label="创建时间">
          <el-date-picker
            v-model="dateRange"
            class="date-range"
            type="daterange"
            value-format="YYYY-MM-DD"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :clearable="true"
          />
        </el-form-item>
        <el-form-item label="关键词">
          <el-input
            v-model="queryParams.keyword"
            class="keyword-input"
            clearable
            :prefix-icon="Search"
            placeholder="搜索反馈内容"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="排序">
          <el-select
            v-model="queryParams.sortBy"
            class="sort-select"
            @change="handleQuery"
            style="width: 120px"
          >
            <el-option label="最新发布" value="latest" />
            <el-option label="点赞最多" value="likes" />
            <el-option label="留言最多" value="comments" />
          </el-select>
        </el-form-item>
        <el-form-item class="filter-actions">
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <div class="feedback-list-heading">
        <div class="heading-title">
          反馈记录
          <span>共 {{ total }} 条</span>
        </div>
        <div class="heading-tip">点击记录查看详情，点击留言数参与讨论。</div>
      </div>

      <el-table
        v-loading="loading"
        class="feedback-table"
        :height="tableHeight"
        :data="feedbackList"
        row-key="id"
        stripe
        :header-cell-style="tableHeaderStyle"
        empty-text="暂无反馈记录"
      >
        <el-table-column label="序号" width="58" align="center">
          <template #default="scope">
            {{ scope.$index + 1 + (queryParams.pageNum - 1) * queryParams.pageSize }}
          </template>
        </el-table-column>
        <el-table-column label="反馈菜单" min-width="150">
          <template #default="scope">
            <span class="menu-path">{{ scope.row.menuPath || '未指定菜单' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="标题 / 正文摘要" min-width="250">
          <template #default="scope">
            <div class="feedback-title">{{ scope.row.title || '未命名建议' }}</div>
            <div class="feedback-summary">{{ scope.row.summary || '暂无正文摘要' }}</div>
            <div v-if="scope.row.imageCount" class="image-summary">
              <el-icon><Picture /></el-icon>
              {{ scope.row.imageCount }} 张图片
            </div>
          </template>
        </el-table-column>
        <el-table-column label="随机昵称" width="110">
          <template #default="scope">
            {{ scope.row.nickname || '匿名用户' }}
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="150">
          <template #default="scope">
            {{ scope.row.createTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="点赞数量" width="82" align="center">
          <template #default="scope">
            {{ scope.row.likeCount || 0 }}
          </template>
        </el-table-column>
        <el-table-column label="留言" width="82" align="center">
          <template #default="scope">
            <span v-if="scope.row.commentCount" class="comment-count">
              <el-icon><ChatDotRound /></el-icon>
              {{ scope.row.commentCount + ' 条' }}
            </span>
            <span v-else class="comment-count comment-count--link" @click="handleDetail(scope.row)">
              <el-icon><ChatDotRound /></el-icon>
              去留言
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="92" align="center">
          <template #default="scope">
            <el-button link @click="handleDetail(scope.row)">查看详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="feedback-pagination">
        <span>共 {{ total }} 条</span>
        <el-config-provider :locale="zhCn">
          <el-pagination
            background
            layout="sizes, prev, pager, next, jumper"
            :current-page="queryParams.pageNum"
            :page-size="queryParams.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="total"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </el-config-provider>
      </div>
    </div>
    <feedback-comments
      v-if="showDetail"
      :feedback-id="selectedFeedbackId"
      @back="handleBackToList"
    />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { ChatDotRound, Picture, Search } from '@element-plus/icons-vue'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import FeedbackComments from './comments.vue'
import { getFeedbackMenus } from '@/api/feedback/create'
import { getFeedbackList } from '@/api/feedback/ideaList'
import type { FeedbackId, FeedbackListQuery, FeedbackMenu, FeedbackSummary } from '@/types/feedback'

interface FeedbackMenuOption {
  value: FeedbackId
  label: string
  disabled: boolean
  children?: FeedbackMenuOption[]
  leaf?: boolean
}

interface FeedbackQueryState {
  pageNum: number
  pageSize: number
  menuId: FeedbackId | null
  keyword: string
  beginTime: string
  endTime: string
  sortBy: 'latest' | 'likes' | 'comments'
}

const loading = ref(false)
const showDetail = ref(false)
const selectedFeedbackId = ref<FeedbackId | null>(null)
const feedbackList = ref<FeedbackSummary[]>([])
const menuOptions = ref<FeedbackMenuOption[]>([])
const menuCascaderValue = ref<FeedbackId | FeedbackId[] | null>(null)
const dateRange = ref<Array<string | null>>([])
const total = ref(0)
const tableHeight = ref(700)
const menuCascaderProps = { emitPath: false }
const tableHeaderStyle = { color: '#2f5597', background: '#f4f7fb', fontWeight: '600' }
function createQueryParams(): FeedbackQueryState { return { pageNum: 1, pageSize: 20, menuId: null, keyword: '', beginTime: '', endTime: '', sortBy: 'latest' } }
const queryParams = reactive(createQueryParams())
function formatMenuOptions(nodes: FeedbackMenu[]): FeedbackMenuOption[] { return nodes.map(item => ({ value: item.id, label: item.label || '', disabled: item.disabled === true, ...(item.children?.length ? { children: formatMenuOptions(item.children) } : { leaf: true }) })) }
function getMenuOptions() {
  getFeedbackMenus().then(response => { menuOptions.value = formatMenuOptions(response.data || []) }).catch(() => { menuOptions.value = [] })
}
function handleMenuChange(value: FeedbackId | FeedbackId[] | null) { const selectedValue = Array.isArray(value) ? value[value.length - 1] : value; queryParams.menuId = selectedValue == null ? null : selectedValue; handleQuery() }
function getList() {
  loading.value = true
  const date = dateRange.value || []
  const params: FeedbackListQuery = {
    pageNum: queryParams.pageNum,
    pageSize: queryParams.pageSize,
    sortBy: queryParams.sortBy
  }
  if (queryParams.menuId !== null) params.menuId = queryParams.menuId
  if (queryParams.keyword) params.keyword = queryParams.keyword
  if (date[0]) params.beginTime = date[0]
  if (date[1]) params.endTime = date[1]
  getFeedbackList(params).then(response => { feedbackList.value = Array.isArray(response.rows) ? response.rows : []; total.value = Number(response.total) || 0 }).catch(() => { feedbackList.value = []; total.value = 0 }).finally(() => { loading.value = false })
}
function handleQuery() { queryParams.pageNum = 1; getList() }
function resetQuery() { Object.assign(queryParams, createQueryParams()); menuCascaderValue.value = null; dateRange.value = []; getList() }
function handlePageChange(page: number) { queryParams.pageNum = page; getList() }
function handleSizeChange(size: number) { queryParams.pageSize = size; queryParams.pageNum = 1; getList() }
function handleDetail(row: FeedbackSummary) { if (row.id) { selectedFeedbackId.value = row.id; showDetail.value = true } }
function handleBackToList() { showDetail.value = false; selectedFeedbackId.value = null; getList() }
function updateTableHeight(): void { tableHeight.value = Math.max(window.innerHeight - 300, 480) }
onMounted(() => {
  updateTableHeight()
  window.addEventListener('resize', updateTableHeight)
  getMenuOptions()
  getList()
})
onBeforeUnmount(() => window.removeEventListener('resize', updateTableHeight))
</script>

<style lang="scss">
.feedback-list-page {
  min-height: calc(100vh - 84px);
  padding: 20px 24px 28px;
  background: #f5f7fa;
  box-sizing: border-box;

  &.feedback-list-page--detail {
    padding: 0;
    background: transparent;
  }

  .feedback-list-card {
    margin: 0 auto;
    padding: 18px 20px 12px;
    background: #ffffff;
    border: 1px solid #ebeef5;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(31, 56, 88, 0.04);
  }

  .feedback-filter-form {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    margin-bottom: 4px;

    .el-form-item {
      margin-right: 14px;
      margin-bottom: 12px;
    }

    .el-form-item__label {
      padding-right: 7px;
      color: #344563;
      // font-size: 14px;
    }

    .el-input__inner,
    .el-range-input,
    .el-range-separator,
    .el-select__selected-item,
    .el-select__placeholder,
    .el-button {
      // font-size: 14px;
    }
  }

  .menu-select {
    width: 160px;
  }

  .date-range {
    width: 280px;
  }

  .keyword-input {
    width: 200px;
  }

  .sort-select {
    width: 120px;
  }

  .filter-actions {
    margin-right: 0 !important;

    .el-button {
      min-width: 64px;
      padding: 11px 16px;
    }
  }

  .feedback-list-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 6px 0 12px;
  }

  .heading-title {
    color: #1f2d3d;
    font-size: 15px;
    font-weight: 600;

    span {
      margin-left: 8px;
      color: #8290a5;
      font-size: 12px;
      font-weight: 400;
    }
  }

  .heading-tip {
    color: #a0a9b8;
    font-size: 12px;
  }

  .feedback-table {
    width: 100%;
    color: #30466f;
    font-size: 12px;

    .el-table__row:hover > td {
      background: #edf7ff !important;
    }

    .cell {
      line-height: 20px;
    }
  }

  .menu-path {
    color: #274a86;
    line-height: 18px;
  }

  .feedback-title {
    overflow: hidden;
    color: #123d87;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .feedback-summary {
    overflow: hidden;
    max-width: 270px;
    color: #7c8ba0;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .image-summary {
    color: #7c8ba0;
    font-size: 11px;

    .el-icon {
      margin-right: 2px;
    }
  }

  .comment-count {
    color: #1b75df;
    white-space: nowrap;

    .el-icon {
      margin-right: 2px;
    }
  }

  .comment-count--link {
    cursor: pointer;
  }

  .feedback-pagination {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding-top: 14px;
    color: #8290a5;

    > span {
      margin-right: 12px;
    }

    .el-pagination {
      padding: 0;
    }
  }

  @media screen and (max-width: 1000px) {
    padding: 12px;

    .feedback-list-card {
      padding: 14px;
      overflow-x: auto;
    }

    .feedback-filter-form {
      min-width: 840px;
    }

    .feedback-list-heading {
      min-width: 840px;
    }

    .feedback-table {
      min-width: 930px;
    }
  }
}
</style>
