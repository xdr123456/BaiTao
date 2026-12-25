import request from '@/utils/request'

// 获取路由
export const getRouters = (query) => {
    return request({
        url: '/system/menu/getRouters2?menuId=' + query,
        method: 'get',
    })
}

//修改系统主题
export function changeThme(data) {
    return request({
        url: '/system/theme/addorupdate/theme',
        method: 'post',
        data,
    })
}

//获取主题
export function getThme() {
    return request({
        url: '/system/theme/get/user/style',
        method: 'get',
    })
}

//获取banner
export function getHomeBanner() {
    return request({
        url: `system/homeimg/show/list`,
        method: 'get'
    })
}