import { request } from "@/config/axios";

// 查询权限列表
export function getPermissionTreeApi(data: PermissionQuery): Promise<{ data: PermissionVO[] }> {
    return request.get("/sys/permission", data);
}


// 新增权限
export function createPermissionApi(data: PermissionDTO) {
    return request.post("/sys/permission", data);
}

// 更新权限
export function updatePermissionApi(data: PermissionDTO) {
    return request.put(`/sys/permission`, data);
}

// 更新权限状态
export function updatePermissionStatusApi(data: PermissionUpdateStatusDTO) {
    return request.put(`/sys/permission/status/${data.id}/${data.status}`);
}

export interface PermissionQuery {
    /** 权限名称 */
    name?: string | null;
}


export interface PermissionDTO {
    /** ID */
    id?: string;
    /** 权限名称 */
    name: string;
    /** 上级 ID */
    pid?: string;
    /** 路由地址 */
    path?: string;
    /** 重定向地址 */
    redirect?: string;
    /** 组件路径 */
    component?: string;
    /** 权限编码 */
    authCode?: string;
    /** 权限类型 */
    type: number;
    /** 图标 */
    icon?: string;
    /** 状态 0禁用 1启用 */
    status?: number;
    /** 是否固定标签栏 0否 1是 */
    affix?: number;
    /** 是否缓存页面 0否 1是 */
    keepAlive?: number;
    /** 是否隐藏 0否 1是 */
    hidden?: number;
    /** 排序 */
    sort?: number;
}

export interface PermissionUpdateStatusDTO {
    /** 状态 0禁用 1启用 */
    status: number;
    /** ID */
    id: string;
}

/** SysPermissionVO */
export interface PermissionVO {
    /** ID */
    id: string

    /** 上级 ID */
    pid: string

    /** 权限名称 */
    name: string

    /** 路由地址 */
    path: string

    /** 重定向地址 */
    redirect: string

    /** 页面组件 */
    component: string

    /** 权限标识 */
    authCode: string

    /** 权限类型 1目录 2菜单 3按钮 */
    type: 1 | 2 | 3

    /** 图标 */
    icon: string

    /** 状态 0禁用 1启用 */
    status: 0 | 1

    /** 是否固定标签栏 0否 1是 */
    affix: 0 | 1

    /** 是否缓存页面 0否 1是 */
    keepAlive: 0 | 1

    /** 是否隐藏 0否 1是 */
    hidden: 0 | 1

    /** 排序 */
    sort: number
}
