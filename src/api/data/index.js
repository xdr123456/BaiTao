import request from '@/utils/request';

//获取所有店铺站点
export function allPlat() {
  return request({
    url: `/data/erpPlatList/all/plat`,
    method: 'get',
  })
}

// 仓库下拉框
export function getWareHouse(data) {
  return request({
    url: `/data/erpWareHouse/houseList`,
    method: 'post',
    data
  })
}

// 仓库下拉
export function wareHouseTypePage(params) {
  return request({
    url: `/data/erpWareHouse/gruop/type`,
    method: 'get',
    params
  })
}

/**
 * 站点
 */
export function getWebsiteList(data) {
  return request({
    url: `/data/erpWebsiteList/plat/list`,
    method: 'post',
    data
  })
}

/**
 * 币种
 */
export function getCurrencyTypeList() {
  return request({
    url: `/data/erpRate/all/list`,
    method: 'get'
  })
}

// 汇率
export function erpRateData() {
  return request({
    url: '/data/erpRate/all/list',
    method: 'get'
  })
}
