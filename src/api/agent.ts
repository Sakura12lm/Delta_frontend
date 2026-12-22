import request from '@/utils/request'

/** 后端 EquipmentDetail：七类装备归一化后的统一视图 */
export interface AgentEquipment {
    category: string
    id: number
    name: string
    price?: number
    rarity?: string
    img?: string
    description?: string
    stats?: string
}

/** 后端 LoadoutResponse 的公共子集（复用 loadout.ts 也行，这里独立定义省得耦合） */
export interface AgentLoadout {
    id: number | null
    weapon?: { name: string } | null
    helmet?: { name: string } | null
    armor?: { name: string } | null
    rig?: { name: string } | null
    backpack?: { name: string } | null
    operator?: { name: string } | null
    map?: { name: string } | null
    attachments?: { name: string }[]
    totalPrice?: number
    aiComment?: string | null
}

export interface ChatReply {
    text: string
    action: 'NONE' | 'SHOW_EQUIPMENT' | 'SHOW_LOADOUT'
    targetId?: number | null
    equipment?: AgentEquipment | null
    loadout?: AgentLoadout | null
}

/** 和助手对话；convId 同一轮对话要保持一致 */
export function chat(convId: string, text: string): Promise<ChatReply> {
    return request.post('/agent/chat', { convId, text })
}
