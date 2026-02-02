// src/router/dynamic.ts
import type { MenuProps } from 'ant-design-vue'
import type { RouteRecordRaw } from 'vue-router'
export interface PermissionNode {
    id: string
    parentId: string
    name: string
    path: string
    hidden: 0 | 1
    redirect?: string
    component?: string
    type: 1 | 2 | 3 // 1目录 2菜单 3按钮
    icon?: string
    sort?: number
    meta?: {
        icon?: string
        keepAlive?: 0 | 1
        affix?: 0 | 1
        [k: string]: any
    }
    children?: PermissionNode[]
}

const viewModules = import.meta.glob('/src/views/**/*.vue')


function normalizePath(p?: string) {
    return (p ?? '').trim()
}

function resolveView(component: string) {
    const raw = normalizePath(component)
    const noLeadSlash = raw.replace(/^\/+/, '')
    const full = `/src/views/${noLeadSlash}.vue`

    const loader = (viewModules as Record<string, any>)[full]
    if (!loader) {
        console.warn(`[dynamic-route] 找不到组件：${component} -> ${full}`)
        return () => import('@/views/error/404.vue')
    }
    return loader
}

function sortChildren(list?: PermissionNode[]) {
    return (list ?? []).slice().sort((a, b) => (a.sort ?? 999999) - (b.sort ?? 999999))
}

/** ✅ 路由扁平化：把后端菜单树转成扁平的路由数组，所有页面都是 Root 的直接子路由 */
export function buildRoutesFromMenus(menus: PermissionNode[]): RouteRecordRaw[] {
    const flatRoutes: RouteRecordRaw[] = []
    
    // 递归提取所有叶子节点（实际页面）
    function extractLeafRoutes(nodes: PermissionNode[], parentPath = '') {
        for (const node of sortChildren(nodes)) {
            if (node.type === 3) continue // 跳过按钮权限
            
            const currentPath = normalizePath(node.path).replace(/^\/+/, '')
            const fullPath = parentPath ? `${parentPath}/${currentPath}` : currentPath
            
            // 只处理叶子节点（有 component 的菜单项）
            if (node.type === 2 && node.component) {
                // 生成组件名称
                const componentPath = normalizePath(node.component)
                const componentName = componentPath
                    .replace(/^\/+/, '')
                    .split('/')
                    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
                    .join('')
                    .replace(/\.vue$/, '')
                
                flatRoutes.push({
                    path: fullPath,
                    name: componentName,
                    component: resolveView(node.component),
                    meta: {
                        title: node.name,
                        icon: node.meta?.icon ?? node.icon ?? '',
                        hidden: node.hidden === 1,
                        keepAlive: node.meta?.keepAlive === 1,
                        affix: node.meta?.affix === 1,
                        permissionId: node.id
                    }
                })
                
                console.log('📋 扁平化路由:', fullPath, '→', componentName, 'keepAlive:', node.meta?.keepAlive === 1)
            }
            
            // 递归处理子节点
            if (node.children?.length) {
                extractLeafRoutes(node.children, fullPath)
            }
        }
    }
    
    extractLeafRoutes(menus)
    return flatRoutes
}

export function buildMenuItemsFromMenus(
    menus: PermissionNode[],
    parentFullPath = ''
): MenuProps['items'] {
    const items: MenuProps['items'] = []

    for (const n of sortChildren(menus)) {
        if (n.hidden === 1) continue
        if (n.type === 3) continue

        const seg = normalizePath(n.path).replace(/^\/+/, '')
        const fullPath = joinFullPath(parentFullPath, seg)

        const children = n.children?.length
            ? buildMenuItemsFromMenus(n.children, fullPath)
            : undefined

        // 目录：如果 children 为空，就不显示
        if (n.type === 1 && (!children || children.length === 0)) continue

        items.push({
            key: fullPath,
            label: n.name,
            children: children && children.length ? children : undefined
        })
    }

    return items
}

function joinFullPath(parent: string, seg: string) {
    const p = parent.replace(/\/+$/, '')
    const s = seg.replace(/^\/+/, '')
    if (!p) return `/${s}`
    return `/${[p.replace(/^\/+/, ''), s].filter(Boolean).join('/')}`
}
