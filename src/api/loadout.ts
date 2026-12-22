import request from '@/utils/request'
import type { EquipItem } from '@/api/equipment'

/** 后端 LoadoutResponse 的公共子集，槽位都是 EquipItem 结构 */
export interface LoadoutResult {
    id: number | null
    source?: string
    weapon: EquipItem | null
    helmet: EquipItem | null
    armor: EquipItem | null
    rig: EquipItem | null
    backpack: EquipItem | null
    operator: EquipItem | null
    map: EquipItem | null
    attachments: EquipItem[]
    totalPrice: number
    aiComment: string | null
    aiStatus: number | null
}

/** 自选：body 只放选了的槽位 id，如 { weaponId: 1, helmetId: 3 } */
export function buildLoadout(body: Record<string, number>): Promise<LoadoutResult> {
    return request.post('/loadout/build', body)
}

/** 随机全抽：withAttachments=true 给枪械配配件 */
export function randomLoadout(): Promise<LoadoutResult> {
    return request.post('/loadout/random', { withAttachments: true })
}

/** 单查一条，AI 评价轮询用 */
export function getLoadout(id: number): Promise<LoadoutResult> {
    return request.get(`/loadout/${id}`)
}


/** 历史记录（新的在前） */
export function historyLoadouts(): Promise<LoadoutResult[]> {
    return request.get('/loadout/history')
}

/** 重新生成 AI 评价；force=true 强制重跑 */
export function evaluateLoadout(id: number, force = false): Promise<string> {
    return request.post(`/loadout/${id}/evaluate`, null, { params: { force } })
}

/** 删除一条历史 */
export function deleteLoadout(id: number): Promise<void> {
    return request.delete(`/loadout/${id}`)
}