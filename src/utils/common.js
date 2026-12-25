import { formatTime } from './formatTime'
import _ from 'lodash'

export function filterRepeatArr(person, key) {
    let obj = {}

    let peon = person.reduce((cur, next) => {
        obj[next[key]] ? '' : obj[next[key]] = true && cur.push(next)
        return cur
    }, []) //设置cur默认类型为数组，并且初始值为空的数组

    return peon
}

export function S4() {
    return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1)
}

export function guid() {
    return (S4() + S4() + '-' + S4() + '-' + S4() + '-' + S4() + '-' + S4() + S4() + S4())
}

export function isKong(val) {
    if (val === undefined || val == null || val === '' || (Array.isArray(val) && val.length === 0) || JSON.stringify(val) === '{}' || !val) { // 只能用 === 运算来测试某个值是否是未定义的
        return true
    }
    return false
}

/**
 * 格式化 列表数据
 * @param val
 * @param labelKey
 * @param valueKey
 * @param arr
 * @returns {*}
 */
export function formatListData(val, labelKey, valueKey, arr) {
    return val || val === 0 ? !_.isEmpty(arr.find(item => item[valueKey].toString() === val.toString())) ? arr.find(item => item[valueKey].toString() === val.toString())[labelKey] : val : val
}

/**
 * 格式化时间
 * @param val dete格式时间
 * @returns {*}
 */
export function formatListTime(val, fmt) {
    const format = fmt || 'YYYY-mm-dd HH:MM:SS'
    return val ? formatTime(format, new Date(val)) : val
}

/**
 * 格式化区间
 * @param min
 * @param max
 * @param placeholder 分隔符
 * @returns {string|*}
 */
export function formatNull(min, max, placeholder) {
    if (min !== 0 && max !== 0) {
        if (!min && max) {
            return max
        }
        if (min && !max) {
            return min
        }
        if (!min && !max) {
            return ''
        }
    }

    return min + placeholder + max
}

/**
 * @param val 表格数据
 * @param arrKay 树形表格数据数组key
 * @param isCopy 是否子集复制父级内容
 * @param isFirst 判断是否父级
 * @param first 暂存的父级值
 * @returns {*}
 */
export function formatTableData(val, arrKay, isCopy, isFirst, first) {
    let firstObj = !isKong(first) ? first : {}
    const newData = val.map((it) => {
        let children = it[arrKay]

        if (!isFirst) {
            firstObj = { ...it, [arrKay]: undefined }
        }

        if (children && children.length > 0) {
            return {
                ...it,
                guid: guid(),
                [arrKay]: formatTableData(it[arrKay], arrKay, isCopy, true, firstObj)
            }
        } else {
            delete it[arrKay]
        }

        if (isCopy) {
            return !isFirst ? { ...it, guid: guid() } : { ...firstObj, ...it, guid: guid() }
        } else {
            return { ...it, guid: guid() }
        }
    })
    return newData
}

export function loadFileImage(file, cb) {
  const url = window.URL || window.webkitURL;
  const img = new Image();
  img.src = url.createObjectURL(file);
  img.onload = () => {
    cb(img);
  };
}

export function loadUrlImage(url, cb) {
  const img = new Image();
  img.src = url;
  img.onload = () => {
    cb(img);
  };
}


/**
 * 十六进制颜色随机
 * @returns {string}
 */
export function randomColor16() {
    var r = Math.floor(Math.random() * 256)
    var g = Math.floor(Math.random() * 256)
    var b = Math.floor(Math.random() * 256)
    var color = '#' + r.toString(16) + g.toString(16) + b.toString(16)
    return color
}

/**
 * rgb颜色随机
 * @returns {string}
 */
export function randomrgb() {
    var r = Math.floor(Math.random() * 256);
    var g = Math.floor(Math.random() * 256);
    var b = Math.floor(Math.random() * 256);
    var rgb = '(' + r + ',' + g + ',' + b + ')';
    return rgb;
}

/**
 * 保留两位小数
 */
export function keepTwoDecimal(num) {
    if (!num) return '0.00'
    var result = Math.round(num * 100) / 100
    var s_x = result.toString()
    var pos_decimal = s_x.indexOf('.')
    if (pos_decimal < 0) {
        pos_decimal = s_x.length
        s_x += '.'
    }
    while (s_x.length <= pos_decimal + 2) {
        s_x += '0'
    }
    return s_x
}

// 下载文件
export function exportFile(url) {
    const elink = document.createElement('a')
    elink.style.display = 'none'
    elink.href = url
    document.body.appendChild(elink)
    elink.click()
    URL.revokeObjectURL(elink.href)
    document.body.removeChild(elink)
}
