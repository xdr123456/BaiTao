<template>
    <transition name="fade">
        <i class="shou_seach_i" v-show="fadeTrue" :class="{ 'isActive': iconRotate, 'is_hover': mousIsIn }"  @click="showSearch" @mouseleave="isleave" @mouseenter="isEnter">
            <DArrowRight class="indicator" />
        </i>
    </transition>
</template>

<script setup>
import { ref } from 'vue'
import { DArrowRight } from '@element-plus/icons-vue'

defineProps({
  iconRotate: { default: false, type: Boolean },
  fadeTrue: { default: true, type: Boolean }
})
const emit = defineEmits(['showSearch'])
const mousIsIn = ref(false)

function isleave() { mousIsIn.value = false }
function isEnter() { mousIsIn.value = true }
function showSearch() { emit('showSearch') }
</script>

<style lang="scss" scoped>
.shou_seach_i{
    font-size: 24px;
    width: 40px;
    height: 20px;
    position: absolute;
    left: 50%;
    margin-left: -20px;
    bottom: -20px;
    cursor: pointer;
    overflow: hidden;
    transition: all .3s;
    &::after, &::before{
        position:absolute;
        content:'';
        width: 20px;
        height: 20px;
        bottom: 10px;
        left: 50%;
        margin-left:-13px;
        overflow:hidden;
        pointer-events:none;
        transform:rotate(45deg);
    }
    &::before{
        background: #fff;
        box-shadow:1px 1px 2px rgba(0,0,0,.5)
    }
    &.isActive{
        transform: rotateX(180deg);
        bottom: 0px;
        &::after{
            background-color: #f5f5f5;
        }
        &.is_hover{
            .indicator{
                animation: topMove 1s infinite;
                z-index: 2;
            }
        }
    }
    &.is_hover{
        &::after{
            animation: topDown 2s infinite;
            animation-timing-function: cubic-bezier(0.3, 1, 0.7);
        }
        .indicator{
            animation: topMove 1s infinite;
        }
    }
}
@keyframes topDown {
    0%{
        box-shadow:2px 2px 2px rgba(0,0,0,.5);
    }
    50%{
        box-shadow: 2px 2px 2px #1890ff;
    }
    100%{
        box-shadow:2px 2px 2px rgba(0,0,0,.5);
    }
}
.indicator{
    transform: rotate(90deg);
    margin-left: 9px;
    position: absolute;
    top: -2px;
    font-size: 16px;
    opacity: 0;
}

@keyframes topMove {
    0%{
        opacity: 1;
        top: -13px;
    }
    70%{
        opacity: 1;
    }
    100%{
        top: 4px;
        opacity: 0;
    }
}
</style>
