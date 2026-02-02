<template>
  <div>
    <h2 class="text-xl font-bold">Dashboard</h2>
    <p>Welcome to dashboard.</p>
    <p>Random: {{ random }}</p>
    <a-button @click="random = Math.random()">Change Random</a-button>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, onActivated, onDeactivated } from 'vue'

defineOptions({
  name: 'Dashboard'
})

const random = ref(Math.random())

onMounted(() => {
  console.log('✅ Dashboard - onMounted (组件首次创建)')
})

onUnmounted(() => {
  console.log('❌ Dashboard - onUnmounted (组件被销毁)')
})

onActivated(() => {
  console.log('🔄 Dashboard - onActivated (从缓存中激活)')
})

onDeactivated(() => {
  console.log('💤 Dashboard - onDeactivated (被缓存)')
})
</script>
