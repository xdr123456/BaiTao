/**
 * 文件下载、上传接口
 */
import request from '@/utils/request'

/**
 * 图片上传
 * @param data
 * @returns {AxiosPromise}
 */
export function pirUpload (data) {
    return request({
        headers: {
            'Content-Type': 'multipart/form-data'
        },
        url: `/file/file/imgcompresslen`,
        method: 'post',
        data
    })
}

/**
 * 图片上传-url
 * @param data
 * @returns {AxiosPromise}
 */
export function pirUrlUpload (data) {
    return request({
        url: '/file/file/imgcompresslenbyurl',
        method: 'post',
        data
    })
}

/**
 * 图片上传-url-批量
 * @param data
 * @returns {AxiosPromise}
 */
export function batchPirUrlUpload (data) {
    return request({
        url: '/file/minio/file/uploadmultipefilebyurl',
        method: 'post',
        data
    })
}

/**
 * 文件上传
 * @param data
 * @returns {params}
 */
export function fileUpload (data) {
    return request({
        headers: {
            'Content-Type': 'multipart/form-data'
        },
        url: `/file/file/upload`,
        method: 'post',
        data
    })
}

/**
 * 文件上传-url
 * @param data
 */
export function fileUrlUpload (data) {
    return request({
        headers: {
            'Content-Type': 'multipart/form-data'
        },
        url: `/file/file/uploadbyurl`,
        method: 'post',
        data
    })
}

/**
 * 下载
 * @param data
 * @returns {AxiosPromise}
 */
export function fileByUrlDownload(url, data) {
    return request({
        url: url,
        method: 'post',
        responseType: 'blob',
        data: {
            isDownload: true,
            suffix: 'xlsx',
            ...data
        }
    })
}
