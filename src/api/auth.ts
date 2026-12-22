import request from '@/utils/request'

/** 登录成功后的用户信息，对应后端 LoginResponse */
export interface LoginResult {
  token: string
  userId: number
  phone: string
  nickname: string | null
}

/** 发送验证码：body 只有 phone（Jackson 3 按字段名取 key，必须小写） */
export function sendCode(phone: string): Promise<void> {
  return request.post('/auth/send-code', { phone })
}

/**
 * 登录：code 正确时后端自动注册并签发 token。
 * nickname 仅首次注册需要，可传空字符串或省略。
 */
export function login(phone: string, code: string, nickname?: string): Promise<LoginResult> {
  return request.post('/auth/login', { phone, code, nickname })
}

/**
 * 启动时探活：token 是否有效、我是谁。
 * 游客（无 token / 过期）时后端返 401，request.ts 里已特判不跳登录页，
 * 这里把异常吞掉转成 null，调用方只需判空、不用 try/catch。
 */
export async function fetchMe(): Promise<number | null> {
  try {
    return await request.get('/auth/me')
  } catch {
    return null
  }
}
