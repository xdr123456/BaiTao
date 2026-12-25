<template>
  <div class="feedback-detail-page">
    <div v-loading="loading" class="feedback-detail-card">
      <div class="detail-layout">
        <main class="detail-main">
          <el-button class="back-button" link :icon="ArrowLeft" @click="goBack">
            返回列表
          </el-button>
          <h1>{{ detail.title || '反馈详情' }}</h1>
          <div class="detail-meta">
            <span>{{ detail.nickname || '匿名用户' }}</span>
            <i />
            <span>{{ detail.createTime || '-' }}</span>
          </div>

          <div class="detail-menu-path">
            <el-icon><LocationInformation /></el-icon>
            <span>{{ detail.menuPath || '未指定菜单' }}</span>
          </div>

          <div v-if="detail.content" class="detail-content ql-snow">
            <div class="ql-editor" v-html="detail.content" />
          </div>
          <div v-else class="detail-content-empty">暂无反馈正文</div>

          <div v-if="detail.imageCount" class="detail-image-tip">
            <el-icon><Picture /></el-icon>
            共 {{ detail.imageCount }} 张图片
          </div>

          <div class="vote-actions">
            <el-button
              class="vote-button"
              :class="{ 'vote-button--active': detail.userVote === 1 }"
              plain
              :loading="voteLoading === 'feedback-like'"
              :disabled="Boolean(voteLoading)"
              @click="handleFeedbackVote(1)"
            >
              <el-icon><Pointer /></el-icon>
              赞 {{ detail.likeCount || 0 }}
            </el-button>
            <el-button
              class="vote-button"
              :class="{ 'vote-button--active': detail.userVote === -1 }"
              plain
              :loading="voteLoading === 'feedback-dislike'"
              :disabled="Boolean(voteLoading)"
              @click="handleFeedbackVote(-1)"
            >
              <el-icon><ChatLineSquare /></el-icon>
              踩 {{ detail.dislikeCount || 0 }}
            </el-button>
          </div>
          <div class="vote-tip">赞和踩只能选一个，再次点击可取消。</div>
        </main>

        <aside class="comments-panel">
          <div class="comments-heading">
            <div>
              <h2>留言交流</h2>
              <span>{{ commentsTotal === null ? detail.commentCount || 0 : commentsTotal }} 条</span>
            </div>
            <span>按时间顺序</span>
          </div>
          <div v-loading="commentLoading" class="comments-list">
            <div v-if="!commentLoading && !comments.length" class="comments-placeholder">
              <el-icon><ChatDotRound /></el-icon>
              <p v-if="commentError">留言加载失败</p>
              <p v-else>暂无留言</p>
              <span v-if="commentError">
                <el-button link @click="getComments">重新加载</el-button>
              </span>
              <span v-else>发表第一条留言，参与反馈讨论。</span>
            </div>
            <div
              v-for="comment in comments"
              :key="comment.id"
              class="comment-item"
            >
              <div class="comment-item__header">
                <span class="comment-nickname">{{ comment.nickname || '匿名用户' }}</span>
                <span>{{ comment.createTime || '-' }}</span>
              </div>
              <div class="comment-item__content">{{ comment.content }}</div>
              <div class="comment-item__actions">
                <el-button
                  :class="{ 'comment-vote--active': comment.userVote === 1 }"
                  plain
                  :loading="voteLoading === 'comment-like-' + comment.id"
                  :disabled="Boolean(voteLoading)"
                  @click="handleCommentVote(comment, 1)"
                >
                  <el-icon><Pointer /></el-icon>
                  {{ comment.likeCount || 0 }}
                </el-button>
                <el-button
                  :class="{ 'comment-vote--active': comment.userVote === -1 }"
                  plain
                  :loading="voteLoading === 'comment-dislike-' + comment.id"
                  :disabled="Boolean(voteLoading)"
                  @click="handleCommentVote(comment, -1)"
                >
                  <el-icon><ChatLineSquare /></el-icon>
                  {{ comment.dislikeCount || 0 }}
                </el-button>
              </div>
            </div>
          </div>
          <el-pagination
            v-if="commentsTotal"
            class="comments-pagination"
            small
            background
            layout="prev, pager, next"
            :current-page="commentsPageNum"
            :page-size="commentsPageSize"
            :total="commentsTotal"
            @current-change="handleCommentPageChange"
          />
          <div class="comment-compose">
            <el-input
              v-model="commentContent"
              type="textarea"
              :rows="3"
              maxlength="5000"
              show-word-limit
              :disabled="commentSubmitting"
              placeholder="补充建议，或提出不同意见……"
            />
            <div class="comment-compose-footer">
              <span>
                <el-icon><Lock /></el-icon>
                每次发表自动生成随机昵称。
              </span>
              <el-button
                type="primary"
                :loading="commentSubmitting"
                :disabled="commentSubmitting"
                @click="handleCommentSubmit"
              >发表留言</el-button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, toRefs, watch } from 'vue'
import { useRoute, useRouter, type LocationQueryValue } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, ChatDotRound, ChatLineSquare, LocationInformation, Lock, Picture, Pointer } from '@element-plus/icons-vue'
import 'quill/dist/quill.core.css'
import 'quill/dist/quill.snow.css'
import { getFeedbackComments, getFeedbackDetail, postFeedbackComment, postFeedbackVote } from '@/api/feedback/ideaList'
import type { FeedbackComment, FeedbackId, FeedbackSummary, FeedbackVote } from '@/types/feedback'

interface FeedbackDetailState {
  id: FeedbackId | null
  menuPath: string
  title: string
  nickname: string
  createTime: string
  likeCount: number
  dislikeCount: number
  commentCount: number
  userVote: FeedbackVote
  imageCount: number
  content: string
  summary: string
}

interface FeedbackCommentState extends FeedbackComment {
  likeCount: number
  dislikeCount: number
  userVote: FeedbackVote
}

interface FeedbackPageState {
  loading: boolean
  detail: FeedbackDetailState
  comments: FeedbackCommentState[]
  commentsTotal: number | null
  commentsPageNum: number
  commentsPageSize: number
  commentContent: string
  commentSubmitting: boolean
  commentLoading: boolean
  commentError: boolean
  voteLoading: string | null
  detailRequestToken: number
  commentsRequestToken: number
  commentSubmitToken: number
  voteRequestToken: number
}

type VoteTarget = Pick<FeedbackCommentState, 'likeCount' | 'dislikeCount' | 'userVote'>

const props = withDefaults(defineProps<{ feedbackId?: FeedbackId | null }>(), { feedbackId: null })
const emit = defineEmits<{ (event: 'back'): void }>()
const route = useRoute()
const router = useRouter()
const state = reactive<FeedbackPageState>({
  loading: false, detail: createDetail(), comments: [], commentsTotal: null, commentsPageNum: 1, commentsPageSize: 5,
  commentContent: '', commentSubmitting: false, commentLoading: false, commentError: false, voteLoading: null,
  detailRequestToken: 0, commentsRequestToken: 0, commentSubmitToken: 0, voteRequestToken: 0
})
const { loading, detail, comments, commentsTotal, commentsPageNum, commentsPageSize, commentContent, commentSubmitting, commentLoading, commentError, voteLoading } = toRefs(state)
function createDetail(): FeedbackDetailState { return { id: null, menuPath: '', title: '', nickname: '', createTime: '', likeCount: 0, dislikeCount: 0, commentCount: 0, userVote: 0, imageCount: 0, content: '', summary: '' } }
function normalizeRouteId(value: LocationQueryValue | LocationQueryValue[] | undefined): FeedbackId | null { return Array.isArray(value) ? value[0] || null : value || null }
function getFeedbackId(): FeedbackId | null { return props.feedbackId ?? normalizeRouteId(route.params.id) ?? normalizeRouteId(route.query.id) }
function isCurrentFeedback(id: FeedbackId | null): boolean { return String(getFeedbackId()) === String(id) }
function resetComments(): void { state.commentsRequestToken += 1; state.commentSubmitToken += 1; Object.assign(state, { comments: [], commentsTotal: null, commentsPageNum: 1, commentContent: '', commentError: false, commentSubmitting: false, commentLoading: false }) }
function isCurrentFeedbackRequest(token: number, id: FeedbackId): boolean { return token === state.detailRequestToken && isCurrentFeedback(id) }
function getDetail() {
  const requestToken = ++state.detailRequestToken
  const id = getFeedbackId(); state.voteRequestToken += 1; resetComments(); state.detail = createDetail(); state.voteLoading = null
  if (id === null || id === '') { state.loading = false; ElMessage.warning('缺少反馈记录ID'); return }
  state.loading = true
  getFeedbackDetail({ id }).then(response => { if (isCurrentFeedbackRequest(requestToken, id)) { state.detail = Object.assign(createDetail(), response.data || {}); getComments(id) } }).catch(() => { if (isCurrentFeedbackRequest(requestToken, id)) state.detail = createDetail() }).finally(() => { if (isCurrentFeedbackRequest(requestToken, id)) state.loading = false })
}
function normalizeComment(comment: FeedbackComment): FeedbackCommentState { return { ...comment, likeCount: comment.likeCount || 0, dislikeCount: comment.dislikeCount || 0, userVote: comment.userVote || 0 } }
function isCurrentCommentsRequest(token: number, id: FeedbackId): boolean { return token === state.commentsRequestToken && isCurrentFeedback(id) }
function getComments(feedbackId: FeedbackId | null = getFeedbackId()): void {
  if (feedbackId === null || feedbackId === '') return
  const requestToken = ++state.commentsRequestToken; state.commentLoading = true; state.commentError = false
  getFeedbackComments({ id: feedbackId, pageNum: state.commentsPageNum, pageSize: state.commentsPageSize }).then(response => {
    if (isCurrentCommentsRequest(requestToken, feedbackId)) { state.comments = Array.isArray(response.rows) ? response.rows.map(normalizeComment) : []; state.commentsTotal = Number(response.total) || 0 }
  }).catch(() => { if (isCurrentCommentsRequest(requestToken, feedbackId)) { state.comments = []; state.commentsTotal = 0; state.commentError = true } }).finally(() => { if (requestToken === state.commentsRequestToken) state.commentLoading = false })
}
function handleCommentPageChange(page: number): void { state.commentsPageNum = page; getComments() }
function handleCommentSubmit() {
  if (state.commentSubmitting) return
  const id = getFeedbackId(); const content = String(state.commentContent || '').trim()
  if (!id) return ElMessage.warning('缺少反馈记录ID')
  if (!content) return ElMessage.warning('请输入留言内容')
  if (content.length > 5000) return ElMessage.warning('留言内容不能超过5000个字符')
  const requestToken = ++state.commentSubmitToken; state.commentSubmitting = true
  postFeedbackComment({ id, content }).then(response => {
    if (requestToken !== state.commentSubmitToken || !isCurrentFeedback(id)) return
    if (response.code === 200) { state.commentContent = ''; state.commentsPageNum = 1; ElMessage.success(response.msg || '留言成功'); getDetail() }
  }).finally(() => { if (requestToken === state.commentSubmitToken) state.commentSubmitting = false })
}
function getVoteType(currentVote: FeedbackVote, targetVote: 1 | -1): FeedbackVote { return currentVote === targetVote ? 0 : targetVote }
function applyVoteResult(target: VoteTarget, data?: Partial<FeedbackSummary>): void {
  if (!data) return
  if (data.likeCount !== undefined) target.likeCount = data.likeCount
  if (data.dislikeCount !== undefined) target.dislikeCount = data.dislikeCount
  if (data.userVote !== undefined) target.userVote = data.userVote
}
function isCurrentVote(token: number, id: FeedbackId | null): boolean { return token === state.voteRequestToken && isCurrentFeedback(id) }
function handleFeedbackVote(targetVote: 1 | -1): void {
  if (state.detail.id === null || state.detail.id === '' || state.voteLoading) return
  const feedbackId = state.detail.id; const requestToken = ++state.voteRequestToken; state.voteLoading = targetVote === 1 ? 'feedback-like' : 'feedback-dislike'
  postFeedbackVote({ targetType: 1, targetId: feedbackId, voteType: getVoteType(state.detail.userVote, targetVote) }).then(response => { if (isCurrentVote(requestToken, feedbackId) && response.code === 200) applyVoteResult(state.detail, response.data) }).finally(() => { if (isCurrentVote(requestToken, feedbackId)) state.voteLoading = null })
}
function isCurrentCommentVote(token: number, feedbackId: FeedbackId | null, commentId: FeedbackId): boolean { return isCurrentVote(token, feedbackId) && state.comments.some(item => String(item.id) === String(commentId)) }
function handleCommentVote(comment: FeedbackCommentState, targetVote: 1 | -1): void {
  if (comment.id === '' || state.voteLoading) return
  const feedbackId = getFeedbackId(); const requestToken = ++state.voteRequestToken; const action = targetVote === 1 ? 'like' : 'dislike'; state.voteLoading = `comment-${action}-${comment.id}`
  postFeedbackVote({ targetType: 2, targetId: comment.id, voteType: getVoteType(comment.userVote, targetVote) }).then(response => { if (isCurrentCommentVote(requestToken, feedbackId, comment.id) && response.code === 200) applyVoteResult(comment, response.data) }).finally(() => { if (isCurrentCommentVote(requestToken, feedbackId, comment.id)) state.voteLoading = null })
}
function goBack(): void { emit('back'); if (!route.name) router.push({ path: '/feedback/ideaList' }) }
watch(() => [route.fullPath, props.feedbackId], getDetail)
onMounted(getDetail)
</script>

<style lang="scss">
.feedback-detail-page {
  min-height: calc(100vh - 84px);
  padding: 20px 24px 28px;
  background: #f5f7fa;
  box-sizing: border-box;

  .feedback-detail-card {
    min-height: 650px;
    margin: 0 auto;
    background: #ffffff;
    border: 1px solid #ebeef5;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(31, 56, 88, 0.04);
  }

  .detail-layout {
    display: grid;
    grid-template-columns: minmax(0, 1.35fr) minmax(340px, 0.95fr);
    min-height:  calc(100vh - 140px);
  }

  .detail-main {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    padding: 20px 24px 30px;
  }

  .back-button {
    align-self: flex-start;
    margin: 0;
    padding: 0;
    color: #1269d3;
    font-size: 13px;
  }

  h1 {
    margin: 16px 0 4px;
    color: #17243c;
    font-size: 22px;
    line-height: 30px;
  }

  .detail-meta {
    display: flex;
    align-items: center;
    color: #7c8ba0;
    font-size: 12px;

    i {
      width: 3px;
      height: 3px;
      margin: 0 9px;
      background: #9aa5b5;
      border-radius: 50%;
    }
  }

  .detail-menu-path {
    display: flex;
    align-items: center;
    min-height: 34px;
    margin: 12px 0 18px;
    padding: 0 12px;
    color: #2f5597;
    background: #edf7ff;
    border-radius: 4px;
    font-size: 13px;

    .el-icon {
      flex: 0 0 16px;
      width: 16px;
      height: 16px;
      margin-right: 8px;
      color: #409eff;
      font-size: 16px;

      svg {
        width: 100%;
        height: 100%;
      }
    }
  }

  .detail-content {
    color: #27364e;
    font-size: 14px;
    line-height: 1.9;
    word-break: break-word;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    background: #ffffff;
    max-height: 500px;
    overflow-y: auto;
    p {
      margin: 0 0 8px;
    }

    img {
      display: block;
      max-width: 100%;
      margin: 10px 0;
    }
  }

  .detail-content-empty {
    min-height: 120px;
    color: #a0a9b8;
    font-size: 14px;
    line-height: 120px;
    text-align: center;
  }

  .detail-image-tip {
    margin-top: 14px;
    color: #7c8ba0;
    font-size: 12px;

    .el-icon {
      margin-right: 4px;
    }
  }

  .vote-actions {
    display: flex;
    margin-top: auto;
    padding-top: 24px;

    .vote-button {
      min-width: 84px;
      margin-right: 10px;
      color: #31517f;
      border-color: #d8e0ec;

      .el-icon {
        margin-right: 5px;
        color: #4168a5;
      }
    }

    .vote-button--active {
      color: #1269d3;
      background: #edf7ff;
      border-color: #409eff;
    }
  }

  .vote-tip {
    margin-top: 8px;
    color: #9aa5b5;
    font-size: 12px;
  }

  .comments-panel {
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 22px 20px 20px;
    border-left: 1px solid #ebeef5;
  }

  .comments-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 14px;
    border-bottom: 1px solid #ebeef5;

    > div {
      display: flex;
      align-items: baseline;
    }

    h2 {
      margin: 0;
      color: #17243c;
      font-size: 16px;
    }

    span {
      color: #7c8ba0;
      font-size: 12px;
    }

    h2 + span {
      margin-left: 10px;
      color: #43659b;
    }
  }

  .comments-list {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
    overflow-y: auto;
  }

  .comments-placeholder {
    display: flex;
    flex: 1;
    flex-direction: column;
    justify-content: center;
    padding: 70px 20px 30px;
    color: #9aa5b5;
    text-align: center;

    > .el-icon {
      color: #9eb5d5;
      font-size: 34px;
    }

    p {
      margin: 14px 0 6px;
      color: #526683;
      font-size: 14px;
    }

    span {
      font-size: 12px;
    }
  }

  .comment-item {
    padding: 14px 0;
    border-bottom: 1px solid #d8e0ec;

    &:last-child {
      border-bottom: 0;
    }
  }

  .comment-item__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: #8290a5;
    font-size: 12px;
  }

  .comment-nickname {
    color: #1269d3;
    font-weight: 600;
  }

  .comment-item__content {
    margin-top: 8px;
    color: #27364e;
    font-size: 13px;
    line-height: 20px;
    word-break: break-word;
    max-height: 280px;
    overflow-y: auto;
  }

  .comment-item__actions {
    display: flex;
    margin-top: 8px;

    .el-button {
      min-width: 58px;
      padding: 5px 8px;
      color: #7c8ba0;
      border-color: #d8e0ec;
      font-size: 12px;

      .el-icon {
        margin-right: 4px;
      }
    }

    .comment-vote--active {
      color: #1269d3;
      background: #edf7ff;
      border-color: #409eff;
    }
  }

  .comments-pagination {
    margin: 12px 0 8px;
    padding: 0;
    text-align: right;
  }

  .comment-compose {
    margin-top: 8px;

    .el-textarea__inner {
      min-height: 78px !important;
      padding: 10px;
      background: #ffffff;
      border-color: #d8e0ec;
      font-size: 12px;
    }
  }

  .comment-compose-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 8px;
    color: #9aa5b5;
    font-size: 12px;

    .el-icon {
      margin-right: 4px;
    }

    .el-button {
      padding: 8px 15px;
    }
  }

  @media screen and (max-width: 900px) {
    padding: 12px;

    .detail-layout {
      display: block;
    }

    .comments-panel {
      min-height: 380px;
      border-top: 1px solid #ebeef5;
      border-left: 0;
    }
  }
}
</style>
