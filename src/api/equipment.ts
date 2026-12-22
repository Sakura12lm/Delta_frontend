import request from '@/utils/request'

/** 9 类 Response 的公共子集；字段全可选，卡片里用 ?? 兜底 */
export interface EquipItem {
    id: number
    name: string
    price?: number
    rarity?: string
    img?: string
    imageUrl?: string
    description?: string
    operatorClass?: string
    realName?: string
    caliber?: string
    typeId?: number
}

export type Category =
    | 'operators' | 'weapons' | 'melee' | 'attachments'
    | 'helmets' | 'armors' | 'rigs' | 'backpacks' | 'maps'

/** 各类别搜索参数（后端要求不同，见 EquipmentController） */
export interface EquipQuery {
    name?: string
    rarity?: string
    caliber?: string
    typeId?: number
    operatorClass?: string
}

const PATH: Partial<Record<Category, string>> = { melee: 'melee-weapons' }
const path = (c: Category) => PATH[c] ?? c
const has = (v: unknown) => v !== undefined && v !== null && v !== ''

/**
 * 统一入口：有参数走 search/filter，无参数走「全部」。
 * 注意 melee / maps 的 search 端点 name 是必填，所以空搜索必须走 all。
 */
export function fetchEquipment(category: Category, q: EquipQuery): Promise<EquipItem[]> {
    const name = q.name?.trim() || undefined
    switch (category) {
        case 'operators': {
            const params = { keyword: name, operatorClass: q.operatorClass || undefined }
            return has(params.keyword) || has(params.operatorClass)
                ? request.get('/equipment/operators', { params })
                : request.get('/equipment/operators/all')
        }
        case 'weapons': {
            const params = { name, rarity: q.rarity || undefined, caliber: q.caliber || undefined }
            return has(params.name) || has(params.rarity) || has(params.caliber)
                ? request.get('/equipment/weapons/search', { params })
                : request.get('/equipment/weapons')
        }
        case 'melee':
            return has(name)
                ? request.get('/equipment/melee-weapons/search', { params: { name } })
                : request.get('/equipment/melee-weapons')
        case 'attachments': {
            const params = { typeId: q.typeId, name }
            return has(params.typeId) || has(params.name)
                ? request.get('/equipment/attachments/search', { params })
                : request.get('/equipment/attachments')
        }
        case 'maps':
            return has(name)
                ? request.get('/equipment/maps/search', { params: { name } })
                : request.get('/equipment/maps')
        default: {
            const params = { rarity: q.rarity || undefined, name }
            return has(params.rarity) || has(params.name)
                ? request.get(`/equipment/${path(category)}/filter`, { params })
                : request.get(`/equipment/${path(category)}`)
        }
    }
}

/** 枪械口径下拉，来自后端 /equipment/calibers */
export function fetchCalibers(): Promise<string[]> {
    return request.get('/equipment/calibers')
}
