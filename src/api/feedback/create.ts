import request from '@/utils/request'
import { urlString } from '@/utils/objectToUrl'
import type { ApiResponse, FeedbackMenu, SubmitFeedbackPayload } from '@/types/feedback'

export function getFeedbackMenus(): Promise<ApiResponse<FeedbackMenu[]>> {
  return request({
    url: '/system/feedback/menus',
    method: 'get'
  }) as unknown as Promise<ApiResponse<FeedbackMenu[]>>
}

export function submitFeedback(data: SubmitFeedbackPayload): Promise<ApiResponse> {
  return request({
    url: '/system/feedback',
    method: 'post',
    data
  }) as unknown as Promise<ApiResponse>
}
