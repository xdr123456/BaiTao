<template>
  <div>
    <svg-icon icon-class="github" @click="goto"/>
  </div>
</template>

<script setup>
const url = 'https://gitee.com/y_project/RouYi-Vue'

function goto() {
  window.open(url)
}
</script>
