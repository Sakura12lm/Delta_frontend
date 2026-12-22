import axios from 'axios'

const TOKEN_KEY = 'delta_token'

/** token 读写集中在这里，别处不许直接碰 localStorage */
export function getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
    localStorage.removeItem(TOKEN_KEY)
}

/** axios 实例：路径写成 /auth/xxx 这种相对路径，由 Vite proxy 转发 */
const request = axios.create({
    timeout: 30000,
})

/** 请求拦截：有 token 就自动带上，业务代码不用每次手写 */
request.interceptors.request.use((config) => {
    const token = getToken()
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

/** 响应拦截：拆掉 Result 外壳，统一处理错误 */
request.interceptors.response.use(
    (response) => {
        const body = response.data
        if (body?.code === 200) {
            return body.data
        }
        return Promise.reject(new Error(body?.message || '请求失败'))
    },
    (error) => {
        if (error.response?.status === 401) {
            clearToken()
            const url: string = error.config?.url ?? ''
            // /auth/me 是启动探活：游客没 token 时返 401 属正常，不能跳登录页
            if (!url.includes('/auth/me')) {
                window.location.href = '/account'
            }
        }
        return Promise.reject(error)
    }
)

export default request