<script setup lang="ts">
import { ref } from 'vue'
import { useUser } from '@/composables/useUser'
import { sendCode } from '@/api/auth'

const { state, isLoggedIn, login, logout } = useUser()

const phone = ref('')
const code = ref('')
const nickname = ref('')
const tip = ref('')
const sending = ref(false)
const countdown = ref(0)

const PHONE_RE = /^1[3-9]\d{9}$/

async function onSendCode() {
  if (!PHONE_RE.test(phone.value)) {
    tip.value = '请输入正确的手机号'
    return
  }
  try {
    await sendCode(phone.value)
    tip.value = '验证码已发送，本地开发可看后端控制台'
    sending.value = true
    countdown.value = 60
    const timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(timer)
        sending.value = false
      }
    }, 1000)
  } catch (e) {
    tip.value = (e as Error).message
  }
}

async function onLogin() {
  if (!PHONE_RE.test(phone.value) || code.value.length !== 6) {
    tip.value = '请填好手机号和 6 位验证码'
    return
  }
  tip.value = '登录中...'
  try {
    await login(phone.value, code.value, nickname.value)
    tip.value = ''
    code.value = ''
  } catch (e) {
    tip.value = (e as Error).message
  }
}

function onLogout() {
  logout()
  tip.value = '已退出登录'
}
</script>

<template>
  <div class="account">
    <section v-if="isLoggedIn" class="card">
      <h2 class="title">账户</h2>
      <p class="row"><span class="label">用户 ID</span><span>{{ state.userId }}</span></p>
      <p class="row"><span class="label">手机号</span><span>{{ state.phone || '—' }}</span></p>
      <p class="row"><span class="label">昵称</span><span>{{ state.nickname || '—' }}</span></p>
      <button class="btn ghost" @click="onLogout">退出登录</button>
    </section>

    <section v-else class="card">
      <h2 class="title">手机号登录</h2>
      <p class="hint">无需密码，验证码 5 分钟内有效</p>

      <label class="field">
        <span class="label">手机号</span>
        <input v-model="phone" type="tel" maxlength="11" placeholder="请输入手机号" />
      </label>

      <label class="field">
        <span class="label">验证码</span>
        <div class="code-row">
          <input v-model="code" type="text" maxlength="6" placeholder="6 位验证码" />
          <button class="btn ghost" :disabled="sending" @click="onSendCode">
            {{ sending ? `${countdown}s 后重发` : '发送验证码' }}
          </button>
        </div>
      </label>

      <label class="field">
        <span class="label">昵称（首次登录选填）</span>
        <input v-model="nickname" type="text" maxlength="32" placeholder="不填则自动生成" />
      </label>

      <p v-if="tip" class="tip">{{ tip }}</p>
      <button class="btn primary" @click="onLogin">登录</button>
    </section>
  </div>
</template>

<style scoped>
.account {
  min-height: 70vh;
  display: grid;
  place-items: center;
}
.card {
  width: 100%;
  max-width: 460px;
  margin: 0 auto;
  padding: 28px;
  border: 1px solid rgba(232, 179, 57, 0.2);
  border-radius: 12px;
  background: #171a21;
}

.title {
  margin-bottom: 8px;
  color: #e8b339;
  font-size: 20px;
}

.hint {
  margin-bottom: 20px;
  color: #9aa0a8;
  font-size: 13px;
}

.field {
  display: block;
  margin-bottom: 16px;
}

.label {
  display: block;
  margin-bottom: 6px;
  color: #9aa0a8;
  font-size: 13px;
}

.code-row {
  display: flex;
  gap: 8px;
}

input {
  width: 100%;
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  outline: none;
  background: #0f1115;
  color: #e6e8eb;
  font-size: 14px;
}

input:focus {
  border-color: #e8b339;
}

.btn {
  padding: 10px 16px;
  border: 1px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  white-space: nowrap;
}

.btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.primary {
  width: 100%;
  background: #e8b339;
  color: #14161c;
  font-weight: 500;
}

.ghost {
  border-color: rgba(232, 179, 57, 0.4);
  background: transparent;
  color: #e8b339;
}

.tip {
  margin-bottom: 12px;
  color: #f0997b;
  font-size: 13px;
}

.row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  color: #e6e8eb;
  font-size: 14px;
}

.row .label {
  margin: 0;
}
</style>