import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', {
  state: () => ({
    maximized: false
  }),
  actions: {
    toggleMaximize() {
      this.maximized = !this.maximized
    },
    exitMaximize() {
      this.maximized = false
    }
  }
})
