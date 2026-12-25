import request from '@/utils/request'
import { urlString } from '@/utils/objectToUrl'

/**
 * @param data
 * 查询反馈列表
 * @returns {Promise}
 * @description: 查询反馈列表
 */
export function getFeedbackList(data) {
  return request({
    url: `/system/feedback/list`,
    method: 'get',
    params: data,
  })
}

/**
 * @param data
 * 查询反馈详情
 * @returns {Promise}
 * @description: 查询反馈详情
 */
export function getFeedbackDetail(data) {
  return request({
    url: `/system/feedback/${data.id}`,
    method: 'get',
  })
}

/**
 * @param data
 * 分页查询反馈留言
 * @returns {Promise}
 * @description: 分页查询反馈留言
 */
export function getFeedbackComments(data) {
  return request({
    url: `/system/feedback/${data.id}/comments`,
    method: 'get',
    params: {
      pageNum: data.pageNum,
      pageSize: data.pageSize
    }
  })
}

/**
 * @param data
 * 发表反馈留言
 * @returns {Promise}
 * @description: 发表反馈留言
 */
export function postFeedbackComment(data) {
  return request({
    url: `/system/feedback/${data.id}/comments`,
    method: 'post',
    data,
  })
}

/**
 * @param data
 *  设置或取消建议及留言的赞踩
 * @returns {Promise}
 * @description: 设置或取消建议及留言的赞踩
 */
export function postFeedbackVote(data) {
  return request({
    url: `/system/feedback/vote`,
    method: 'post',
    data,
  })
}
