<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script setup>
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import { useTableBarStore } from '@/store/modules/tableBar'

const route = useRoute()
const tableBarStore = useTableBarStore()

watch(route, () => tableBarStore.setPageLoading(false))

function changeTitle() {
  const jsonString = sessionStorage.getItem('fluctuantInfo')
  const pathObj = jsonString ? JSON.parse(jsonString) : {}
  const link = document.querySelector("link[rel*='icon']") || document.createElement('link')
  link.type = 'image/x-icon'
  link.rel = 'shortcut icon'
  link.href = `titleIcon/${pathObj.quireIcon}.ico`
  document.head.appendChild(link)
}
</script>

<style>
::-webkit-scrollbar {
  width: 7px;
  height: 7px;
}
::-webkit-scrollbar-thumb {
  background-color: #b6b6b6;
}
</style>
