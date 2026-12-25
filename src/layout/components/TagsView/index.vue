<template>
  <div id="tags-view-container" ref="container" class="tags-view-container">
    <ScrollPane
      ref="scrollPane"
      class="tags-view-wrapper"
      @scroll="handleScroll"
    >
      <router-link
        v-for="tag in visibleViews"
        ref="tag"
        :key="tag.path"
        :class="isActive(tag) ? 'active' : ''"
        :to="tagLocation(tag)"
        class="tags-view-item"
        :style="activeStyle(tag)"
        @click.middle="!isAffix(tag) ? closeSelectedTag(tag) : ''"
        @contextmenu.prevent="openMenu(tag, $event)"
      >
        {{ tag.title }}
        <span
          v-if="!isAffix(tag)"
          class="tag-close"
          @click.prevent.stop="closeSelectedTag(tag)"
        ><Close /></span>
      </router-link>
    </ScrollPane>

    <ul
      v-show="visible"
      :style="{ left: left + 'px', top: top + 'px' }"
      class="contextmenu"
    >
      <li @click="refreshSelectedTag(selectedTag)">刷新页面</li>
      <li v-if="!isAffix(selectedTag)" @click="closeSelectedTag(selectedTag)">
        关闭当前
      </li>
      <li @click="closeOthersTags">关闭其他</li>
    <li @click="closeAllTags">关闭所有</li>
    </ul>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Close } from '@element-plus/icons-vue'
import ScrollPane from "./ScrollPane";
import { resolvePath } from '@/utils/path'
import { useTagsViewStore } from '@/store/modules/tagsView'
import { usePermissionStore } from '@/store/modules/permission'
import { useSettingsStore } from '@/store/modules/settings'

const tagsViewStore = useTagsViewStore()
const permissionStore = usePermissionStore()
const settingsStore = useSettingsStore()
const route = useRoute()
const router = useRouter()
const container = ref()
const scrollPane = ref()
const tag = ref([])
const visible = ref(false)
const top = ref(0)
const left = ref(0)
const selectedTag = ref({})
const affixTags = ref([])
const visibleViews = computed(() => tagsViewStore.visitedViews.filter(view => view.title && view.title !== 'no-name'))
const routes = computed(() => permissionStore.routes)
const theme = computed(() => settingsStore.theme)
function isActive(view) { return view.path === route.path }
function activeStyle(view) { return isActive(view) ? { 'background-color': theme.value, 'border-color': theme.value } : {} }
function isAffix(view) { return Boolean(view.meta?.affix) }
function tagLocation(view) { return { path: view.path, query: view.query } }
function filterAffixTags(routeList, basePath = '/') {
  let result = []
  routeList.forEach(item => {
    if (item.meta?.affix) {
      const path = resolvePath(basePath, item.path)
      result.push({ fullPath: path, path, name: item.name, meta: { ...item.meta } })
    }
    if (item.children) result = result.concat(filterAffixTags(item.children, item.path))
  })
  return result
}
function initTags() {
  affixTags.value = filterAffixTags(routes.value)
}
function addTags(currentRoute = route) {
  if (!currentRoute.path || ['/login', '/401', '/404'].includes(currentRoute.path) || currentRoute.path.startsWith('/redirect/')) return
  if (sessionStorage.getItem('tagsView:skipNextRoute') === '1') {
    sessionStorage.removeItem('tagsView:skipNextRoute')
    return
  }
  tagsViewStore.addView({ ...currentRoute, source: 'route', meta: { ...(currentRoute.meta || {}) } })
}
function moveToCurrentTag() {
  nextTick(() => {
    const current = (Array.isArray(tag.value) ? tag.value : [tag.value]).find(item => {
      const link = item?.$el || item
      return link?.getAttribute?.('href') === router.resolve({ path: route.path, query: route.query }).href
    })
    if (current) scrollPane.value?.moveToTarget(current)
  })
}
function refreshSelectedTag(view) {
  tagsViewStore.delCachedView(view).then(() => nextTick(() => router.replace({ path: '/redirect' + (view.fullPath || view.path) })))
}
function closeSelectedTag(view) {
  tagsViewStore.delView(view).then(({ visitedViews: views }) => {
    if (isActive(view)) toLastView(views)
  })
}
async function closeOthersTags() {
  const target = selectedTag.value
  await tagsViewStore.delOthersViews(target)
  if (!isActive(target)) await router.push(tagLocation(target))
  closeMenu()
  moveToCurrentTag()
}
async function closeAllTags() {
  await tagsViewStore.delAllViews()
  const currentIsAffix = affixTags.value.some(item => item.path === route.path)
  if (!currentIsAffix) router.push('/home')
  closeMenu()
}
function toLastView(views) {
  const latestView = views.slice(-1)[0]
  if (latestView) router.push(tagLocation(latestView))
  else router.push('/home')
}
function openMenu(view, event) {
  const menuMinWidth = 105
  const offsetLeft = container.value.getBoundingClientRect().left
  const maxLeft = container.value.offsetWidth - menuMinWidth
  left.value = Math.min(event.clientX - offsetLeft + 15, maxLeft)
  top.value = event.clientY; visible.value = true; selectedTag.value = view
}
function closeMenu() { visible.value = false }
function handleScroll() { closeMenu() }
watch(() => route.fullPath, () => { addTags(); moveToCurrentTag(); closeMenu() })
watch(visible, value => {
  if (value) document.body.addEventListener('click', closeMenu)
  else document.body.removeEventListener('click', closeMenu)
})
onMounted(() => { initTags(); addTags(); moveToCurrentTag() })
onBeforeUnmount(() => document.body.removeEventListener('click', closeMenu))
</script>

<style lang="scss" scoped>
.tags-view-container {
  height: 40px;
  width: 100%;
  background: #fff;
  border-bottom: 1px solid #d8dce5;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.12), 0 0 3px 0 rgba(0, 0, 0, 0.04);
  .tags-view-wrapper {
    .tags-view-item {
      display: inline-flex;
      align-items: center;
      position: relative;
      cursor: pointer;
      height: 40px;
      line-height: 40px;
      border: 1px solid #d8dce5;
      color: #495060;
      background: #fff;
      padding: 0 12px;
      font-size: 14px;
      /*margin-left: 5px;
      margin-top: 4px;*/
      &:last-of-type {
        margin-right: 15px;
      }
      &.active {
        color: #409eff !important;
        background-color: #ffffff !important;
        border-color: #e4e7ed !important;
        /*background-color: #42b983;
        color: #fff;
        border-color: #42b983;
        &::before {
          content: '';
          background: #fff;
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          position: relative;
          margin-right: 2px;
        }*/
      }
    }
  }
  .contextmenu {
    margin: 0;
    background: #fff;
    z-index: 3000;
    position: absolute;
    list-style-type: none;
    padding: 5px 0;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 400;
    color: #333;
    box-shadow: 2px 2px 3px 0 rgba(0, 0, 0, 0.3);
    li {
      margin: 0;
      padding: 7px 16px;
      cursor: pointer;
      &:hover {
        background: #eee;
      }
    }
  }
}
</style>

<style lang="scss">
//reset element css of el-icon-close
.tags-view-wrapper {
  .tags-view-item {
    .tag-close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 16px;
      height: 16px;
      margin-left: 6px;
      border-radius: 50%;
      text-align: center;
      transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
      transform-origin: 100% 50%;
      svg {
        width: 12px;
        height: 12px;
      }
      &:hover {
        background-color: #b4bccc;
        color: #fff;
      }
    }
  }
}
</style>
