<template>
    <div class="login_out_box">
        <!-- <div class="logo_img"></div> -->
        <div class="logo_content_box">
            <div class="logo_content_left"></div>
            <div class="logo_content_right">
                <div class="top_logo_img"></div>
                <div class="top_logo_write">BaiTaoCloud</div>
                <section class="logo_area_box">
                    <transition name="el-zoom-in-top">
                        <div v-show="loginWay == 'erCode' ">
                            <div id="login-img" class="main-er"/>
                        </div>
                    </transition>
                    <transition name="el-zoom-in-top">
                        <div v-show="loginWay == 'usePass' " class="login_pt">
                            <el-form ref="loginFormRef" :model="loginForm" :rules="loginRules" class="login-form">
                                <el-form-item prop="username">
                                    <el-input v-model="loginForm.username" type="text" auto-complete="off"
                                              placeholder="账号">
                                        <template #prefix><svg-icon icon-class="user" class="el-input__icon input-icon"/></template>
                                    </el-input>
                                </el-form-item>
                                <el-form-item prop="password">
                                    <el-input
                                        v-model="loginForm.password"
                                        type="password"
                                        auto-complete="off"
                                        placeholder="密码"
                                        @keyup.enter="handleLogin"
                                    >
                                        <template #prefix><svg-icon icon-class="password" class="el-input__icon input-icon"/></template>
                                    </el-input>
                                </el-form-item>
                                <el-form-item prop="code" class="alone_height_form">
                                    <el-input
                                        v-model="loginForm.code"
                                        auto-complete="off"
                                        placeholder="验证码"
                                        style="width: 63%"
                                        @keyup.enter="handleLogin"
                                    >
                                        <template #prefix><svg-icon icon-class="validCode" class="el-input__icon input-icon"/></template>
                                    </el-input>
                                    <div class="login-code">
                                        <img :src="codeUrl" @click="getCode" class="login-code-img" />
                                    </div>
                                </el-form-item>
                                <el-checkbox v-model="loginForm.rememberMe" @change="rememberChange"
                                             style="margin:0px 0px 25px 0px;">记住密码
                                </el-checkbox>
                                <el-form-item style="width:100%;">
                                    <el-button
                                        :loading="loading"
                                        size="default"
                                        type="primary"
                                        style="width:100%;"
                                        @click.prevent="handleLogin">
                                        <span v-if="!loading">登录</span>
                                        <span v-else>登录中...</span>
                                    </el-button>
                                </el-form-item>
                            </el-form>
                        </div>
                    </transition>

                </section>
                <div class="change_logo_way">
                    <Iphone />
                    其他登录方式
                </div>
                <div class="change_button_area">
                    <div class="change_button_bottom" @click="changeLogingWay('usePass')"
                         :class="{ 'is_active' : loginWay == 'usePass' }">
                        <div class="change_bottom_icon">
                            <img src="../assets/images/login/computer.svg" alt="">
                        </div>
                        <div class="change_bottom_write">账号登录</div>
                    </div>
                    <div class="change_button_bottom" @click="changeLogingWay('erCode')"
                         :class="{ 'is_active' : loginWay == 'erCode' }">
                        <div class="change_bottom_icon">
                            <img src="../assets/images/login/erCode.svg" alt="">
                        </div>
                        <div class="change_bottom_write">扫码登录</div>
                    </div>
                </div>

                <div class="horizontal_stripe_one"></div>
                <div class="horizontal_stripe_tow"></div>
                <div class="horizontal_stripe_three"></div>
            </div>
        </div>
        <div class="foot_version_number">Copyright © 2021-2024 baitao All Rights Reserved.</div>
    </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Iphone } from '@element-plus/icons-vue'
import Cookies from 'js-cookie'
import { useUserStore } from '@/store/modules/user'
import { setCookie, setStorage } from '@/utils/auth.js'
import { getCodeImg, getUserInfo, authCheckMac } from '@/api/login'
import { encrypt, decrypt } from '@/utils/jsencrypt'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const loginFormRef = ref()
const loginWay = ref('usePass')
const loading = ref(false)
const codeUrl = ref('')
const authCode = ref('')
const loginRules = { username: [{ required: true, trigger: 'blur', message: '用户名不能为空' }], password: [{ required: true, trigger: 'blur', message: '密码不能为空' }], code: [{ required: true, trigger: 'change', message: '验证码不能为空' }] }
const loginForm = reactive({ username: '', password: '', rememberMe: false, code: '', uuid: '', authCode: '' })
function getQueryString(name) { const match = window.location.search.substr(1).match(new RegExp('(^|&)' + name + '=([^&]*)(&|$)', 'i')); return match ? unescape(match[2]) : null }
function rememberChange(value) {
  if (value) Cookies.set('remember', JSON.stringify({ username: loginForm.username, password: loginForm.password, rememberMe: loginForm.rememberMe }), { expires: 60 })
  else Cookies.remove('remember')
}
function changeLogingWay(value) { if (loginWay.value !== value) { loginWay.value = ''; setTimeout(() => { loginWay.value = value }, 300) } }
function loginStatus() { authCode.value = getQueryString('authCode') || ''; authCheckMac({ authCode: authCode.value }).then(response => { if (response.code === 200) loginForm.authCode = authCode.value }) }
function codeLogin() {
  let code = ''
  if (route.query.code) code = route.query.code
  else if (route.query.state && route.query.redirect) code = String(route.query.redirect).replace('/index?code=', '')
  setStorage('code', code)
  if (code) getUserInfo({ code }).then(response => { setStorage('authorization', response.data.access_token); setStorage('expirres_in', response.data.expires_in); setStorage('userID', response.data.userId); setCookie('Admin-Token', response.data.access_token); router.push('/home') })
}
function getCode() { getCodeImg().then(response => { codeUrl.value = 'data:image/gif;base64,' + response.img; loginForm.uuid = response.uuid }) }
function getCookie() {
  const username = Cookies.get('username'); const password = Cookies.get('password'); const rememberMe = Cookies.get('rememberMe'); const savedAuthCode = Cookies.get('authCode')
  loginForm.username = username ?? ''; loginForm.password = password ? decrypt(password) : ''; loginForm.rememberMe = rememberMe === 'true'; loginForm.authCode = savedAuthCode || ''
}
function handleLogin() {
  loginFormRef.value?.validate(valid => {
    if (!valid) return
    loading.value = true
    if (loginForm.rememberMe) { Cookies.set('username', loginForm.username, { expires: 7 }); Cookies.set('password', encrypt(loginForm.password), { expires: 7 }); Cookies.set('rememberMe', loginForm.rememberMe, { expires: 7 }); Cookies.set('authCode', authCode.value, { expires: 7 }) }
    else { ['username', 'password', 'rememberMe', 'authCode'].forEach(key => Cookies.remove(key)) }
    loginForm.authCode = authCode.value
    userStore.login(loginForm).then(() => router.push('/home')).catch(() => { loading.value = false; getCode() })
  })
}
function setupDingTalkLogin() {
  if (typeof window.DDLogin !== 'function') return
  const url = encodeURIComponent('http://120.77.217.216/login')
  const goto = encodeURIComponent('https://oapi.dingtalk.com/connect/oauth2/sns_authorize?appid=dingoamjipquu8uepvsayg&response_type=code&scope=snsapi_login&state=' + authCode.value + '&redirect_uri=' + url)
  window.DDLogin({ id: 'login-img', goto, style: 'border:none;background-color:#FFFFFF;', width: '350', height: '290' })
}
onMounted(() => { getCookie(); loginStatus(); setupDingTalkLogin(); getCode(); codeLogin() })
onBeforeUnmount(() => {})
</script>

<style lang="scss" scoped>
.login_out_box {
    min-height: 100vh;
    overflow: auto;
    background: #409ef6 linear-gradient(-90deg, #5ac4f8 0, #409ef6 100%);
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;

    .logo_img {
        position: absolute;
        top: 50px;
        left: 50px;
        width: 50px;
        height: 50px;
        background-color: red;
    }

    .logo_content_box {
        width: 1420px;
        height: 700px;
        background-color: #fff;
        display: flex;
        border-radius: 24px;
    }

    .logo_content_left {
        flex: 0 0 1000px;
        height: 100%;
        border-radius: 24px 0 0 24px;
        background-image: url('../assets/images/login/leftImg.gif');
        background-position: center;
        background-size: cover;
    }

    .logo_content_right {
        flex: 0 0 420px;
        border-radius: 0 24px 24px 0;
        padding: 30px;
        position: relative;
    }

    .top_logo_img {
        height: 150px;
        width: 75%;
        margin: 0 auto;
        background: url('../assets/images/login/logo-nowz.png') round;
    }

    .top_logo_write {
        font-size: 32px;
        color: #000;
        font-weight: bold;
        text-align: center;
        font-family: Georgia;
        position: relative;
        top: 15px;
        z-index: 99;
    }

    .logo_area_box {
        height: 310px;
        overflow: hidden;

        .main-er {
            width: 350px;
            height: 290px;
            margin: 0 auto;
        }
    }

    .change_logo_way {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 20px;
        line-height: 20px;
        text-align: center;
        font-size: 14px;
        color: #303133;
        position: relative;

        svg {
            width: 16px;
            height: 16px;
            flex: none;
            margin-right: 4px;
            vertical-align: middle;
        }

        &::before, &::after {
            content: '';
            position: absolute;
            height: 1px;
            width: 95px;
            top: 10px;
            background-color: #dcdfe6;
        }

        &::before {
            left: 20px;
        }

        &::after {
            right: 20px;
        }
    }

    .change_button_area {
        display: flex;
        justify-content: center;
        margin-top: 30px;
    }

    .change_button_bottom {
        width: 90px;
        text-align: center;
        margin: 0 40px;
        cursor: pointer;
        transition: all .5s;
        border-radius: 4px;
        padding: 5px;
        user-select: none;

        &:hover {
            // box-shadow: 0 2px 20px 0 rgb(14 46 96 / 20%);
            .change_bottom_write {
                color: rgb(34, 33, 33);
                font-weight: bold;
            }
        }

        &.is_active {
            // box-shadow: 0 2px 20px 0 rgb(14 46 96 / 20%);
            .change_bottom_write {
                font-weight: bold;
                color: rgb(34, 33, 33);
            }
        }
    }

    .change_bottom_icon {
        img {
            width: 40%;
            pointer-events: none;
        }
    }

    .change_bottom_write {
        text-align: center;
        color: #9289a6;
        transition: all .3s;
    }

    .login-code {
        float: right;
        cursor: pointer;
    }

    .login-code-img {
        vertical-align: middle;
        margin-left: 16px;
        width: 90px;
    }

    .login_pt {
        padding: 30px 20px 0px 20px;

        .el-form-item {
            margin-bottom: 18px;
        }

        .el-input__wrapper {
            min-height: 36px;
        }

        .input-icon {
            opacity: .45;
        }

        .el-button {
            height: 36px;
        }
    }

    .horizontal_stripe_one {
        position: absolute;
        height: 25px;
        background: #fff;
        width: 75px;
        right: -75px;
        border-radius: 0 15px 15px 0;
        top: 22px;
    }

    .horizontal_stripe_tow {
        position: absolute;
        height: 25px;
        background-color: #59c2f8;
        width: 60px;
        right: 0;
        border-radius: 15px 0 0 15px;
        top: 47px;
    }

    .horizontal_stripe_three {
        position: absolute;
        height: 25px;
        background: #fff;
        width: 45px;
        right: -45px;
        border-radius: 0 15px 15px 0;
        top: 72px;
    }

    .foot_version_number {
        position: fixed;
        bottom: 5px;
        color: #fff;
    }
}
</style>
