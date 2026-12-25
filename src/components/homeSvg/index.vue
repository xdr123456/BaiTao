<template>
    <div>
        <svg-icon icon-class="newHome" @click="click" v-if="isDefault" />
        <svg-icon icon-class="newHomeBlack" @click="click" v-else />
    </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

defineProps({ isDefault: { type: Boolean, default: true } })
const router = useRouter()

function click() {
  router.push('/home')
}
</script>

<style scoped>
.screenfull-svg {
    display: inline-block;
    cursor: pointer;
    fill: #5a5e66;
    width: 20px;
    height: 20px;
    vertical-align: 10px;
}
</style>
