import { defineStore } from 'pinia'

export const useTableBarStore = defineStore('tableBar', {
  state: () => ({
    tableBar: JSON.parse(sessionStorage.getItem('tableBar')) || [],
    inMenuId: sessionStorage.getItem('routerId') || '',
    pageLoading: false
  }),
  actions: {
    setTablebar(tableBar) {
      const isSame = this.tableBar.some(item => item.menuId == tableBar.menuId)
      if (!isSame) this.tableBar.push(tableBar)
      sessionStorage.setItem('tableBar', JSON.stringify(this.tableBar))
    },
    delTablebar(tableBar) {
      for (let i = 0; i < this.tableBar.length; i++) {
        if (this.tableBar[i].menuId == tableBar.menuId) {
          this.tableBar.splice(i, 1)
        }
      }
      sessionStorage.setItem('tableBar', JSON.stringify(this.tableBar))
    },
    setPageLoading(value) {
      this.pageLoading = value
    }
  }
})
