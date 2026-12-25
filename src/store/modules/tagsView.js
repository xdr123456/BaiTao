const STORAGE_KEY = 'tagsView:visitedViews'

function readVisitedViews() {
  try {
    const views = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(views) ? views.filter(view => view?.path && ['route', 'sidebar'].includes(view.source)) : []
  } catch {
    return []
  }
}

function saveVisitedViews(views) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(views))
}

const state = {
  visitedViews: readVisitedViews(),
  cachedViews: []
}

const mutations = {
  ADD_VISITED_VIEW: (state, view) => {
    const existing = state.visitedViews.find(v => v.path === view.path)
    if (existing) {
      if (view.source) existing.source = view.source
      saveVisitedViews(state.visitedViews)
      return
    }
    const menuInfo = JSON.parse(sessionStorage.getItem('fluctuantInfo') || '{}')
    const menuPath = String(menuInfo.path || '').replace(/^\/+/, '')
    const viewPath = String(view.path || '').replace(/^\/+/, '')
    const title = view.meta?.title || (menuPath === viewPath ? menuInfo.menuName : '') || view.name || view.path
    state.visitedViews.push({
      path: view.path,
      fullPath: view.fullPath || view.path,
      name: view.name,
      query: view.query || {},
      hash: view.hash || '',
      meta: { ...(view.meta || {}) },
      source: view.source,
      title: title || 'no-name'
    })
    saveVisitedViews(state.visitedViews)
  },
  ADD_CACHED_VIEW: (state, view) => {
    if (state.cachedViews.includes(view.name)) return
    if (!view.meta?.noCache && view.name) {
      state.cachedViews.push(view.name)
    }
  },

  DEL_VISITED_VIEW: (state, view) => {
    for (const [i, v] of state.visitedViews.entries()) {
      if (v.path === view.path) {
        state.visitedViews.splice(i, 1)
        saveVisitedViews(state.visitedViews)
        break
      }
    }
  },
  DEL_CACHED_VIEW: (state, view) => {
    const index = state.cachedViews.indexOf(view.name)
    index > -1 && state.cachedViews.splice(index, 1)
  },

  DEL_OTHERS_VISITED_VIEWS: (state, view) => {
    state.visitedViews = state.visitedViews.filter(v => {
      return v.meta?.affix || v.path === view.path
    })
    saveVisitedViews(state.visitedViews)
  },
  DEL_OTHERS_CACHED_VIEWS: (state, view) => {
    const index = state.cachedViews.indexOf(view.name)
    if (index > -1) {
      state.cachedViews = state.cachedViews.slice(index, index + 1)
    } else {
      state.cachedViews = []
    }
  },

  DEL_ALL_VISITED_VIEWS: state => {
    // keep affix tags
    const affixTags = state.visitedViews.filter(tag => tag.meta?.affix)
    state.visitedViews = affixTags
    saveVisitedViews(state.visitedViews)
  },
  CLEAR_VISITED_VIEWS: state => {
    state.visitedViews = []
    saveVisitedViews(state.visitedViews)
  },
  DEL_ALL_CACHED_VIEWS: state => {
    state.cachedViews = []
  },

  UPDATE_VISITED_VIEW: (state, view) => {
    const index = state.visitedViews.findIndex(v => v.path === view.path)
    if (index !== -1) {
      state.visitedViews[index] = Object.assign(state.visitedViews[index], view)
      saveVisitedViews(state.visitedViews)
    }
  }
}

const actions = {
  addView({ dispatch }, view) {
    dispatch('addVisitedView', view)
    dispatch('addCachedView', view)
  },
  addVisitedView({ commit }, view) {
    commit('ADD_VISITED_VIEW', view)
  },
  addCachedView({ commit }, view) {
    commit('ADD_CACHED_VIEW', view)
  },

  delView({ dispatch, state }, view) {
    return new Promise(resolve => {
      dispatch('delVisitedView', view)
      dispatch('delCachedView', view)
      resolve({
        visitedViews: [...state.visitedViews],
        cachedViews: [...state.cachedViews]
      })
    })
  },
  delVisitedView({ commit, state }, view) {
    return new Promise(resolve => {
      commit('DEL_VISITED_VIEW', view)
      resolve([...state.visitedViews])
    })
  },
  delCachedView({ commit, state }, view) {
    return new Promise(resolve => {
      commit('DEL_CACHED_VIEW', view)
      resolve([...state.cachedViews])
    })
  },

  delOthersViews({ dispatch, state }, view) {
    return new Promise(resolve => {
      dispatch('delOthersVisitedViews', view)
      dispatch('delOthersCachedViews', view)
      resolve({
        visitedViews: [...state.visitedViews],
        cachedViews: [...state.cachedViews]
      })
    })
  },
  delOthersVisitedViews({ commit, state }, view) {
    return new Promise(resolve => {
      commit('DEL_OTHERS_VISITED_VIEWS', view)
      resolve([...state.visitedViews])
    })
  },
  delOthersCachedViews({ commit, state }, view) {
    return new Promise(resolve => {
      commit('DEL_OTHERS_CACHED_VIEWS', view)
      resolve([...state.cachedViews])
    })
  },

  delAllViews({ dispatch, state }, view) {
    return new Promise(resolve => {
      dispatch('delAllVisitedViews', view)
      dispatch('delAllCachedViews', view)
      resolve({
        visitedViews: [...state.visitedViews],
        cachedViews: [...state.cachedViews]
      })
    })
  },
  delAllVisitedViews({ commit, state }) {
    return new Promise(resolve => {
      commit('DEL_ALL_VISITED_VIEWS')
      resolve([...state.visitedViews])
    })
  },
  delAllCachedViews({ commit, state }) {
    return new Promise(resolve => {
      commit('DEL_ALL_CACHED_VIEWS')
      resolve([...state.cachedViews])
    })
  },
  clearViews({ commit }) {
    commit('CLEAR_VISITED_VIEWS')
    commit('DEL_ALL_CACHED_VIEWS')
  },

  updateVisitedView({ commit }, view) {
    commit('UPDATE_VISITED_VIEW', view)
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
