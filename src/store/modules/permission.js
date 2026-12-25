import { markRaw } from 'vue'
import { constantRoutes } from '@/router'
import { getRouters } from '@/api/menu'
import Layout from '@/layout/index'
import ParentView from '@/components/ParentView';
let openArr = []
const permission = {
  state: {
    routes: [],
    addRoutes: [],
    sidebarRouters: [],
    openMenu: [],
  },
  mutations: {
    SET_ROUTES: (state, routes) => {
      state.addRoutes = routes
      state.routes = constantRoutes.concat(routes)
    },
    SET_SIDEBAR_ROUTERS: (state, routers) => {
      state.sidebarRouters = constantRoutes.concat(routers)
    },
    OPEN_MENU: (state, menuList) => {
      state.openMenu = menuList
    }
  },
  actions: {
    // 生成路由
    GenerateRoutes({ commit }) {
      let queryId = ''
      if (sessionStorage.routerId) {
        queryId = sessionStorage.routerId == undefined ? '' : sessionStorage.routerId
      }
      return new Promise ( resolve => {
        // 向后端请求路由数据
        getRouters( queryId ).then(res => {
          if (res.code == 200) {
            let data = res.data
            const openMenu = forOpenMenu(data)
            const sdata = JSON.parse(JSON.stringify(res.data))
            const rdata = JSON.parse(JSON.stringify(res.data))
            const sidebarRoutes = filterAsyncRouter(sdata)
            const rewriteRoutes = filterAsyncRouter(rdata, false, true)
            normalizeRouteNames(sidebarRoutes, collectRouteNames(constantRoutes))
            normalizeRouteNames(rewriteRoutes, collectRouteNames(constantRoutes))
            commit('SET_ROUTES', rewriteRoutes)
            commit('SET_SIDEBAR_ROUTERS', sidebarRoutes)
            commit('OPEN_MENU', openMenu)
            resolve(rewriteRoutes)
          }
        })
      })
    }
  }
}
function forOpenMenu(data) {
  for (let i = 0; i < data.length; i++) {
    if (data[i].children) {
      openArr.push( '/' + data[i].path)
      forOpenMenu(data[i].children)
    }
  }
  return openArr;
}

// 遍历后台传来的路由字符串，转换为组件对象
function filterAsyncRouter(asyncRouterMap, lastRouter = false, type = false, isRoot = true) {
  return asyncRouterMap.filter(route => {
    if (isRoot) {
      route.path = normalizeRoutePath(route.path)
    }
    if (type && route.children) {
      route.children = filterChildren(route.children)
    }
    if (route.component) {
      if (route.component == 'Layout') {
        route.component = markRaw(Layout)
      } else if (route.component == 'ParentView') {
        route.component = markRaw(ParentView)
      } else {
        route.component = markRaw(loadView(route.component))
      }
    }
    if (route.children != null && route.children && route.children.length) {
      route.children = filterAsyncRouter(route.children, route, type, false)
    }
    return true
  })
}

function normalizeRoutePath(routePath) {
  if (!routePath || routePath === '/' || routePath.startsWith('/') || /^https?:\/\//.test(routePath)) {
    return routePath || '/'
  }
  return `/${routePath}`
}

function collectRouteNames(routes, names = new Set()) {
  routes.forEach(route => {
    if (route.name) names.add(route.name)
    if (route.children) collectRouteNames(route.children, names)
  })
  return names
}

function normalizeRouteNames(routes, usedNames) {
  routes.forEach(route => {
    if (route.name) {
      const baseName = String(route.name)
      let name = baseName
      let suffix = 1
      while (usedNames.has(name)) {
        name = `${baseName}_${suffix++}`
      }
      route.name = name
      usedNames.add(name)
    }
    if (route.children) normalizeRouteNames(route.children, usedNames)
  })
}

function filterChildren(childrenMap, lastRouter = false) {
  var children = []
  childrenMap.forEach((el, index) => {
    if (el.children && el.children.length) {
      if (el.component == 'ParentView') {
        el.children.forEach(c => {
          c.path = el.path + '/' + c.path
          if (c.children && c.children.length) {
            children = children.concat(filterChildren(c.children, c))
            return
          }
          children.push(c)
        })
        return
      }
    }
    if (lastRouter) {
      el.path = lastRouter.path + '/' + el.path
    }
    children = children.concat(el)
  })
  return children
}

const viewModules = import.meta.glob('../../views/**/*.vue')

export const loadView = (view) => {
  const normalizedView = view.replace(/^\//, '').replace(/\.vue$/, '')
  const loader = viewModules[`../../views/${normalizedView}.vue`] || viewModules[`../../views/${normalizedView}/index.vue`]
  return loader || (() => import('@/views/error/404.vue'))
}

export default permission
