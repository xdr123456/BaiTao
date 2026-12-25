<template>
  <div>
    <el-tabs
      v-model="editableTabsValue"
      type="card"
      closable
      @tab-remove="removeTab"
    >
      <el-tab-pane
        v-for="(item, index) in visitedViews"
        :key="index"
        v-show="item.title != 'no-name'"
        :label="item.title"
        :name="item.title"
        @change="routerTo(item)"
      >
        <AppMain
          v-loading="loading"
          element-loading-text="拼命加载中"
          element-loading-background="rgba(0, 0, 0, 0.4)"
        />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AppMain } from "@/layout/components/index";
import { useTagsViewStore } from '@/store/modules/tagsView'
import { useTableBarStore } from '@/store/modules/tableBar'

const tagsViewStore = useTagsViewStore()
const tableBarStore = useTableBarStore()
const route = useRoute()
const router = useRouter()
const editableTabsValue = ref('')
const visitedViews = computed(() => tagsViewStore.visitedViews)
const loading = computed(() => tableBarStore.pageLoading)
function routerTo(tag) { editableTabsValue.value = tag.title; router.push({ path: tag.path, query: tag.query, fullPath: tag.fullPath }) }
function removeTab() {}
function addTags() {
  if (route.name) tagsViewStore.addView(route)
  const current = visitedViews.value.find(item => item.name === route.name)
  if (current) editableTabsValue.value = current.title
}
watch(route, addTags)
onMounted(addTags)
</script>

<style scoped></style>
