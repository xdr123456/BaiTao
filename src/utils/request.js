import axios from 'axios'
import { ElMessageBox, ElMessage } from 'element-plus'
import { useTableBarStore } from '@/store/modules/tableBar'
import { useUserStore } from '@/store/modules/user'
import { getToken } from '@/utils/auth'
import errorCode from '@/utils/errorCode'

axios.defaults.headers['Content-Type'] = 'application/json;charset=utf-8'
// 创建axios实例
const service = axios.create({
    // axios中请求配置有baseURL选项，表示请求URL公共部分
    baseURL: import.meta.env.VITE_APP_BASE_API
    // 超时
    // timeout: 10000
})

// request拦截器
service.interceptors.request.use(config => {
    // 是否需要设置 token
    const isToken = (config.headers || {}).isToken === false
    if (getToken() && !isToken) {
        config.headers['Authorization'] = 'Bearer ' + getToken() // 让每个请求携带自定义token 请根据实际情况自行修改
    }
    // get请求映射params参数
    if (config.method === 'get' && config.params) {
        let url = config.url + '?'
        for (const propName of Object.keys(config.params)) {
            const value = config.params[propName]
            var part = encodeURIComponent(propName) + '='
            if (value !== null && typeof (value) !== 'undefined') {
                if (typeof value === 'object') {
                    for (const key of Object.keys(value)) {
                        let params = propName + '[' + key + ']'
                        var subPart = encodeURIComponent(params) + '='
                        url += subPart + encodeURIComponent(value[key]) + '&'
                    }
                } else {
                    url += part + encodeURIComponent(value) + '&'
                }
            }
        }
        url = url.slice(0, -1)
        config.params = {}
        config.url = url
    }
    return config
}, error => {
    Promise.reject(error)
})

// 响应拦截器
service.interceptors.response.use(res => {
    if (res.config && res.config.data && typeof res.config.data === 'string' && JSON.parse(JSON.parse(JSON.stringify(res.config.data))).listStatus) {
        useTableBarStore().setPageLoading(false)
    } else if (res.config && res.config.data && JSON.parse(JSON.stringify(res.config.data)).listStatus) {
        useTableBarStore().setPageLoading(false)
    }
    // 未设置状态码则默认成功状态
    const code = res.data.code || 200
    // 获取错误信息
    const msg = errorCode[code] || res.data.msg || errorCode['default']
    if (msg == '登录状态已过期') {
        useUserStore().logOut().then(() => {
            location.href = `${import.meta.env.BASE_URL}login`
        })
    }
    if (code === 401) {
        ElMessageBox.confirm('登录状态已过期，您可以继续留在该页面，或者重新登录', '系统提示', {
            confirmButtonText: '重新登录',
            cancelButtonText: '取消',
            type: 'warning'
        }
        ).then(() => {
            useUserStore().logOut().then(() => {
                location.href = `${import.meta.env.BASE_URL}login`
            })
        })
    } else if (code !== 200) {
        ElMessage({
            message: msg,
            type: 'error'
        })
        return Promise.reject(new Error(msg))
    } else {
        const re = res.data
        if (res.config && res.config.responseType === 'blob' && !res.config.customStatus) {
            // 判断是否是下载或导出请求
            const excelUrl = window.URL.createObjectURL(new Blob([re]))
            const link = window.document.createElement('a')
            const fileName = decodeURI(res.headers['content-disposition'].split(';')[1].split('filename=')[1])
            link.href = excelUrl
            link.download = fileName.substring(1, fileName.length - 1)
            document.body.appendChild(link)
            link.click()
            window.URL.revokeObjectURL(excelUrl)
            link.remove()
        }
        return res.data
    }
},
    error => {
        useTableBarStore().setPageLoading(false)
        let { message } = error
        if (message == 'Network Error') {
            message = '后端接口连接异常'
        } else if (message.includes('timeout')) {
            message = '系统接口请求超时'
        } else if (message.includes('Request failed with status code')) {
            message = '系统接口' + message.substr(message.length - 3) + '异常'
        }
        ElMessage({
            message: message,
            type: 'error',
            duration: 5 * 1000
        })
        return Promise.reject(error)
    }
)

// 通用下载方法
export function postDownload(url, params, filename) {
    return service.post(url, params, {
        data: params,
        headers: {
            'Content-Type': 'application/json'
        },
        responseType: 'blob',
        customStatus: true // 判断是否走通用方法
    }).then((data) => {
        const content = data
        const blob = new Blob([content])
        if ('download' in document.createElement('a')) {
            const elink = document.createElement('a')
            elink.download = filename
            elink.style.display = 'none'
            elink.href = URL.createObjectURL(blob)
            document.body.appendChild(elink)
            elink.click()
            URL.revokeObjectURL(elink.href)
            document.body.removeChild(elink)
        } else {
            navigator.msSaveBlob(blob, filename)
        }
    })
}

export default service
