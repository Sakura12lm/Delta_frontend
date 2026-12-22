import { reactive, computed } from 'vue'
import { login as apiLogin, fetchMe } from '@/api/auth'
import { getToken, setToken, clearToken } from '@/utils/request'

interface UserState {
    userId: number | null
    phone: string
    nickname: string
}

// 模块顶层单例：所有组件 import 后共享同一份 state（全局状態）
const state = reactive<UserState>({
    userId: null,
    phone: '',
    nickname: ''
})

const isLoggedIn = computed(() => state.userId != null)

export function useUser() {
    /** 启动时恢复登录态：本地有 token 就问后端「我是谁」 */
    async function restore(): Promise<void> {
        state.userId = await fetchMe()   // 失败已在 fetchMe 里吞成 null
    }

    /** 登录：成功即存 token + 更新状态 */
    async function doLogin(phone: string, code: string, nickname?: string): Promise<void> {
        const result = await apiLogin(phone, code, nickname)
        setToken(result.token)
        state.userId = result.userId
        state.phone = result.phone
        state.nickname = result.nickname ?? ''
    }

    /** 退出：只删前端本地那份，后端那串 token 到 exp 前仍有效 */
    function logout(): void {
        clearToken()
        state.userId = null
        state.phone = ''
        state.nickname = ''
    }

    return { state, isLoggedIn, restore, login: doLogin, logout }
}