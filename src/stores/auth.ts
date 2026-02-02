import type { PermissionNode } from '@/router/dynamic'
import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: '',
    routesLoaded: false,
    menus: [] as PermissionNode[],
    indexPath: '/dashboard' // 用户首页地址
  }),
  actions: {
    setMenus(m: PermissionNode[]) {
      this.menus = m ?? []
    },
    setToken(t: string) {
      this.token = t
    },
    clearToken() {
      this.token = ''
      this.routesLoaded = false
      this.menus = []
      this.indexPath = '/dashboard'
    }
  },
  persist: {
    key: 'auth',
    storage: localStorage,
    pick: ['token', 'indexPath']
  }
})
