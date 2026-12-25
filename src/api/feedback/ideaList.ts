import request from '@/utils/request'
import { urlString } from '@/utils/objectToUrl'
import type {
  ApiResponse,
  FeedbackComment,
  FeedbackCommentQuery,
  FeedbackDetail,
  FeedbackId,
  FeedbackListQuery,
  FeedbackPage,
  FeedbackSummary,
  FeedbackVotePayload,
  PostFeedbackCommentPayload
} from '@/types/feedback'

export function getFeedbackList(data: FeedbackListQuery = {}): Promise<FeedbackPage<FeedbackSummary>> {
  return request({
    url: '/system/feedback/list',
    method: 'get',
    params: data
  }) as unknown as Promise<FeedbackPage<FeedbackSummary>>
}

export function getFeedbackDetail(data: { id: FeedbackId }): Promise<ApiResponse<FeedbackDetail>> {
  return request({
    url: `/system/feedback/${data.id}`,
    method: 'get'
  }) as unknown as Promise<ApiResponse<FeedbackDetail>>
}

export function getFeedbackComments(data: FeedbackCommentQuery): Promise<FeedbackPage<FeedbackComment>> {
  return request({
    url: `/system/feedback/${data.id}/comments`,
    method: 'get',
    params: {
      pageNum: data.pageNum,
      pageSize: data.pageSize
    }
  }) as unknown as Promise<FeedbackPage<FeedbackComment>>
}

export function postFeedbackComment(data: PostFeedbackCommentPayload): Promise<ApiResponse> {
  return request({
    url: `/system/feedback/${data.id}/comments`,
    method: 'post',
    data
  }) as unknown as Promise<ApiResponse>
}

export function postFeedbackVote(data: FeedbackVotePayload): Promise<ApiResponse<Partial<FeedbackSummary>>> {
  return request({
    url: '/system/feedback/vote',
    method: 'post',
    data
  }) as unknown as Promise<ApiResponse<Partial<FeedbackSummary>>>
}
