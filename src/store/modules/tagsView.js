import { defineStore } from 'pinia'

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

export const useTagsViewStore = defineStore('tagsView', {
  state: () => ({
    visitedViews: readVisitedViews(),
    cachedViews: []
  }),
  actions: {
    addView(view) {
      this.addVisitedView(view)
      this.addCachedView(view)
    },
    addVisitedView(view) {
      const existing = this.visitedViews.find(item => item.path === view.path)
      if (existing) {
        if (view.source) existing.source = view.source
        saveVisitedViews(this.visitedViews)
        return
      }
      const menuInfo = JSON.parse(sessionStorage.getItem('fluctuantInfo') || '{}')
      const menuPath = String(menuInfo.path || '').replace(/^\/+/, '')
      const viewPath = String(view.path || '').replace(/^\/+/, '')
      const title = view.meta?.title || (menuPath === viewPath ? menuInfo.menuName : '') || view.name || view.path
      this.visitedViews.push({
        path: view.path,
        fullPath: view.fullPath || view.path,
        name: view.name,
        query: view.query || {},
        hash: view.hash || '',
        meta: { ...(view.meta || {}) },
        source: view.source,
        title: title || 'no-name'
      })
      saveVisitedViews(this.visitedViews)
    },
    addCachedView(view) {
      if (this.cachedViews.includes(view.name)) return
      if (!view.meta?.noCache && view.name) this.cachedViews.push(view.name)
    },
    async delView(view) {
      await this.delVisitedView(view)
      await this.delCachedView(view)
      return {
        visitedViews: [...this.visitedViews],
        cachedViews: [...this.cachedViews]
      }
    },
    async delVisitedView(view) {
      const index = this.visitedViews.findIndex(item => item.path === view.path)
      if (index !== -1) {
        this.visitedViews.splice(index, 1)
        saveVisitedViews(this.visitedViews)
      }
      return [...this.visitedViews]
    },
    async delCachedView(view) {
      const index = this.cachedViews.indexOf(view.name)
      if (index > -1) this.cachedViews.splice(index, 1)
      return [...this.cachedViews]
    },
    async delOthersViews(view) {
      await this.delOthersVisitedViews(view)
      await this.delOthersCachedViews(view)
      return {
        visitedViews: [...this.visitedViews],
        cachedViews: [...this.cachedViews]
      }
    },
    async delOthersVisitedViews(view) {
      this.visitedViews = this.visitedViews.filter(item => item.meta?.affix || item.path === view.path)
      saveVisitedViews(this.visitedViews)
      return [...this.visitedViews]
    },
    async delOthersCachedViews(view) {
      const index = this.cachedViews.indexOf(view.name)
      this.cachedViews = index > -1 ? this.cachedViews.slice(index, index + 1) : []
      return [...this.cachedViews]
    },
    async delAllViews() {
      await this.delAllVisitedViews()
      await this.delAllCachedViews()
      return {
        visitedViews: [...this.visitedViews],
        cachedViews: [...this.cachedViews]
      }
    },
    async delAllVisitedViews() {
      this.visitedViews = this.visitedViews.filter(view => view.meta?.affix)
      saveVisitedViews(this.visitedViews)
      return [...this.visitedViews]
    },
    async delAllCachedViews() {
      this.cachedViews = []
      return [...this.cachedViews]
    },
    clearViews() {
      this.visitedViews = []
      this.cachedViews = []
      saveVisitedViews(this.visitedViews)
    },
    updateVisitedView(view) {
      const index = this.visitedViews.findIndex(item => item.path === view.path)
      if (index !== -1) {
        this.visitedViews[index] = Object.assign(this.visitedViews[index], view)
        saveVisitedViews(this.visitedViews)
      }
    }
  }
})
