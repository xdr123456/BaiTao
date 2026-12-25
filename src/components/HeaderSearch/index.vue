<template>
  <div :class="{'show':show}" class="header-search">
    <svg-icon class-name="search-icon" icon-class="search" @click.stop="click" />
    <el-select
      ref="headerSearchSelect"
      v-model="search"
      :remote-method="querySearch"
      filterable
      default-first-option
      remote
      placeholder="Search"
      class="header-search-select"
      @change="change"
    >
      <el-option v-for="option in options" :key="option.item.path" :value="option.item" :label="option.item.title.join(' > ')" />
    </el-select>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import Fuse from 'fuse.js/dist/fuse.min.js'
import { resolvePath } from '@/utils/path'
import { usePermissionStore } from '@/store/modules/permission'

const permissionStore = usePermissionStore()
const router = useRouter()
const headerSearchSelect = ref()
const search = ref('')
const options = ref([])
const searchPool = ref([])
const show = ref(false)
const fuse = ref()
const routes = computed(() => permissionStore.routes)
const ishttp = url => url.indexOf('http://') !== -1 || url.indexOf('https://') !== -1
function initFuse(list) {
  fuse.value = new Fuse(list, { shouldSort: true, threshold: 0.4, location: 0, distance: 100, maxPatternLength: 32, minMatchCharLength: 1, keys: [{ name: 'title', weight: 0.7 }, { name: 'path', weight: 0.3 }] })
}
function generateRoutes(routeList, basePath = '/', prefixTitle = []) {
  let result = []
  for (const route of routeList) {
    if (route.hidden) continue
    const data = { path: !ishttp(route.path) ? resolvePath(basePath, route.path) : route.path, title: [...prefixTitle] }
    if (route.meta?.title) {
      data.title = [...data.title, route.meta.title]
      if (route.redirect !== 'noRedirect') result.push(data)
    }
    if (route.children) result = result.concat(generateRoutes(route.children, data.path, data.title))
  }
  return result
}
function click() {
  show.value = !show.value
  if (show.value) nextTick(() => headerSearchSelect.value?.focus())
}
function close() {
  headerSearchSelect.value?.blur(); options.value = []; show.value = false
}
function change(value) {
  if (ishttp(value.path)) window.open(value.path, '_blank')
  else router.push(value.path)
  search.value = ''; options.value = []
  nextTick(() => { show.value = false })
}
function querySearch(query) { options.value = query && fuse.value ? fuse.value.search(query) : [] }
watch(routes, value => { searchPool.value = generateRoutes(value || []) }, { immediate: true })
watch(searchPool, value => initFuse(value))
watch(show, value => {
  if (value) document.body.addEventListener('click', close)
  else document.body.removeEventListener('click', close)
})
onMounted(() => { searchPool.value = generateRoutes(routes.value || []) })
onUnmounted(() => document.body.removeEventListener('click', close))
</script>

<style lang="scss" scoped>
.header-search {
  font-size: 0 !important;

  .search-icon {
    cursor: pointer;
    font-size: 18px;
    vertical-align: middle;
  }

  .header-search-select {
    font-size: 18px;
    transition: width 0.2s;
    width: 0;
    overflow: hidden;
    background: transparent;
    border-radius: 0;
    display: inline-block;
    vertical-align: middle;

    ::v-deep .el-input__inner {
      border-radius: 0;
      border: 0;
      padding-left: 0;
      padding-right: 0;
      box-shadow: none !important;
      border-bottom: 1px solid #d9d9d9;
      vertical-align: middle;
    }
  }

  &.show {
    .header-search-select {
      width: 210px;
      margin-left: 10px;
    }
  }
}
</style>
