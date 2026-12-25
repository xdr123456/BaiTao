import request from '@/utils/request'
import { urlString } from '@/utils/objectToUrl'

/**
 * @param data
 * 查询反馈菜单树
 * @returns {Promise}
 * @description: 查询反馈菜单树
 */
export function getFeedbackMenus(data) {
  return request({
    url: `/system/feedback/menus`,
    method: 'get',
    params: data,
  })
}

/**
 * @param data
 * 提交意见反馈
 * @returns {Promise}
 * @description: 提交意见反馈
 */
export function submitFeedback(data) {
  return request({
    url: `/system/feedback`,
    method: 'post',
    data,
  })
}
