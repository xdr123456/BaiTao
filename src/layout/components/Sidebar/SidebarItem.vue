<template>
  <div v-if="!item.hidden">
    <template v-if="hasOneShowingChild(item.children,item) && (!onlyOneChild.children||onlyOneChild.noShowingChildren)&&!item.alwaysShow">
      <app-link v-if="onlyOneChild.meta" :to="resolvePath(onlyOneChild.path)">
        <el-menu-item :index="resolvePath(onlyOneChild.path)" :class="{'submenu-title-noDropdown':!isNest}" class="sidebarCss">
          <span v-if="isLine"> <span class="border_line"></span> {{ onlyOneChild.meta.title }}</span>
          <item v-else :icon="onlyOneChild.meta.icon||(item.meta&&item.meta.icon)" :title="onlyOneChild.meta.title" />
        </el-menu-item>
      </app-link>
    </template>

    <el-sub-menu v-else ref="subMenu" :index="resolvePath(item.path)" popper-append-to-body>
      <template #title>
        <item v-if="item.meta" :icon="item.meta && item.meta.icon" :title="item.meta.title" />
      </template>
      <sidebar-item
        v-for="(child, idx) in item.children"
        :key="child.path + idx"
        :is-nest="true"
        :item="child"
        :base-path="resolvePath(child.path)"
        class="nest-menu"
        :isLine='!child.icon'
      />
    </el-sub-menu>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useAppStore } from '@/store/modules/app'
import { isExternal } from '@/utils/validate'
import { resolvePath as normalizePath } from '@/utils/path'
import Item from './Item'
import AppLink from './Link'
const props = defineProps({
  item: { type: Object, required: true },
  isNest: { type: Boolean, default: false },
  basePath: { type: String, default: '' },
  isLine: { type: Boolean, default: false }
})
const appStore = useAppStore()
const onlyOneChild = ref(null)
const subMenu = ref()
const device = computed(() => appStore.device)
function hasOneShowingChild(children = [], parent) {
  const showingChildren = children.filter(child => {
    if (child.hidden) return false
    onlyOneChild.value = child
    return true
  })
  if (showingChildren.length === 1) return true
  if (showingChildren.length === 0) {
    onlyOneChild.value = { ...parent, path: '', noShowingChildren: true }
    return true
  }
  return false
}
function resolvePath(routePath) {
  if (isExternal(routePath)) return routePath
  if (isExternal(props.basePath)) return props.basePath
  return normalizePath(props.basePath, routePath)
}
onMounted(() => {
  const menu = subMenu.value
  if (menu?.handleMouseleave) {
    const original = menu.handleMouseleave
    menu.handleMouseleave = event => { if (device.value !== 'mobile') original(event) }
  }
})
</script>
<!--<style lang="scss" scoped>
    .sidebarCss{
        border-bottom: 1px solid #04aeff;
    }
</style>-->
