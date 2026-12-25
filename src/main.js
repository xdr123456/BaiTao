import { createApp } from 'vue'
import Cookies from 'js-cookie'
import ElementPlus, { ElMessage } from 'element-plus'
import 'element-plus/dist/index.css'

import '@/assets/styles/index.scss'
import '@/assets/styles/baitao.scss'
import App from './App.vue'
import pinia from './store'
import router from './router'
import permission from './directive/permission'
import { registerIcons } from './assets/icons'
import './permission'

import { resetForm } from '@/utils/baitao'
import { useTableBarStore } from '@/store/modules/tableBar'
import { startVersionCheck } from '@/utils/version-check'
import Pagination from '@/components/Pagination'
import RightToolbar from '@/components/RightToolbar'
import showSeachButton from '@/components/ShowSeach'
import * as baitao from '@/utils/baitao'
import * as state from '@/utils/state'
import * as common from '@/utils/common'

const app = createApp(App)
registerIcons(app)

app.use(pinia)
app.use(router)
app.use(ElementPlus, {
  size: Cookies.get('size') || 'default'
})
app.use(permission)

app.component('Pagination', Pagination)
app.component('RightToolbar', RightToolbar)
app.component('showSeachButton', showSeachButton)

app.config.globalProperties.$baitao = baitao
app.config.globalProperties.$state = state
app.config.globalProperties.$common = common
app.config.globalProperties.resetForm = resetForm
app.config.globalProperties.pageLoading = (value) => useTableBarStore(pinia).setPageLoading(value)
app.config.globalProperties.msgSuccess = (message) => ElMessage.success(message)
app.config.globalProperties.msgError = (message) => ElMessage.error(message)

router.beforeEach((to, from, next) => {
  const jsonString = sessionStorage.getItem('fluctuantInfo')
  const pathObj = jsonString ? JSON.parse(jsonString) : {}
  document.title = to.name ? pathObj.menuName : 'BaiTaoCloud'
  next()
})

app.mount('#app')
startVersionCheck()
