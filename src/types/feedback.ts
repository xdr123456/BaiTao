export type FeedbackId = string | number

export type FeedbackVote = -1 | 0 | 1

export interface FeedbackMenu {
  id: FeedbackId
  label: string
  disabled?: boolean
  children?: FeedbackMenu[]
}

export interface FeedbackSummary {
  id: FeedbackId
  menuPath?: string
  title?: string
  summary?: string
  nickname?: string
  createTime?: string
  imageCount?: number
  likeCount?: number
  dislikeCount?: number
  commentCount?: number
  userVote?: FeedbackVote
}

export interface FeedbackDetail extends FeedbackSummary {
  content?: string
}

export interface FeedbackComment {
  id: FeedbackId
  content: string
  nickname?: string
  createTime?: string
  likeCount?: number
  dislikeCount?: number
  userVote?: FeedbackVote
}

export interface FeedbackPage<T> {
  rows: T[]
  total: number
}

export interface ApiResponse<T = unknown> {
  code: number
  msg?: string
  data?: T
}

export interface FeedbackListQuery {
  pageNum?: number
  pageSize?: number
  menuId?: FeedbackId | null
  keyword?: string
  beginTime?: string
  endTime?: string
  sortBy?: 'latest' | 'likes' | 'comments'
}

export interface FeedbackCommentQuery {
  id: FeedbackId
  pageNum: number
  pageSize: number
}

export interface SubmitFeedbackPayload {
  menuId: FeedbackId
  title: string
  content: string
}

export interface PostFeedbackCommentPayload {
  id: FeedbackId
  content: string
}

export interface FeedbackVotePayload {
  targetType: 1 | 2
  targetId: FeedbackId
  voteType: FeedbackVote
}
