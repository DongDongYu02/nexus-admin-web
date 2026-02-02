<template>
  <a-layout-header class="app-header">
    <div class="ml-3 h-full flex items-center gap-2 text-[14px]">
      <!-- 折叠按钮 -->
      <menu-unfold-outlined v-if="collapsed" class="icon-btn" @click="toggleCollapsed" />
      <menu-fold-outlined v-else class="icon-btn" @click="toggleCollapsed" />

      <!-- 刷新按钮 -->
      <reload-outlined class="icon-btn" @click="emitRefresh" />

      <!-- 面包屑 -->
      <!-- <transition name="bc" mode="out-in"> -->
        <a-breadcrumb class="ml-2" :key="breadcrumbKey">
          <template #separator>
            <right-outlined v-if="breadcrumbs.length > 1" style="font-size: 10px;" />
            <span v-else></span>
          </template>
          <a-breadcrumb-item v-for="(item, idx) in breadcrumbs" :key="idx">
            {{ item }}
          </a-breadcrumb-item>
        </a-breadcrumb>
      <!-- </transition> -->

      <div class="ml-auto pr-1">
        <a-dropdown v-model:open="userMenuOpen" :trigger="['hover']" placement="bottomRight"
          overlayClassName="user-dropdown-overlay">
          <a-avatar class="user-avatar" :size="40" :src="logo" />
          <template #overlay>
            <div class="user-pop" @click.stop>
              <!-- 顶部用户信息 -->
              <div class="user-head">
                <a-avatar :size="40" :src="logo" />
                <div class="user-info">
                  <div class="user-name">
                    Admin
                  </div>
                </div>
              </div>

              <a-divider style="margin: 10px 0;" />

              <!-- 菜单项 -->
              <div class="user-item" @click="onMenuClick('profile')">
                <UserOutlined class="user-item-icon" />
                <span>个人中心</span>
              </div>

              <a-divider style="margin: 10px 0;" />

              <div class="user-item" @click="onMenuClick('resetPassword')">
                <LockOutlined class="user-item-icon" />
                <span>修改密码</span>
              </div>

              <div class="user-item danger" @click="onMenuClick('logout')">
                <LogoutOutlined class="user-item-icon" />
                <span>退出登录</span>
              </div>
            </div>
          </template>
        </a-dropdown>
      </div>
    </div>
  </a-layout-header>
  <!-- 退出确认弹窗 -->
  <a-modal v-model:open="logoutComfirmModalVisible" title="提示" @ok="onConfirmLogoutClick"
    @cancel="logoutComfirmModalVisible = false" ok-text="确定" cancel-text="取消">
    <p>您确定要退出登录吗？</p>
  </a-modal>
</template>

<script setup lang="ts">
import {
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  ReloadOutlined,
  RightOutlined,
  UserOutlined,
  LogoutOutlined,
  LockOutlined
} from '@ant-design/icons-vue'
import { computed, ref } from 'vue'
import logo from '@/assets/nexus-logo.png'

import { useAuthStore } from "@/stores/auth";
import router from "@/router"
const breadcrumbKey = computed(() => props.breadcrumbs.join(' / '))
const props = defineProps<{
  collapsed: boolean
  breadcrumbs: string[]
}>()

const emit = defineEmits<{
  (e: 'update:collapsed', v: boolean): void
  (e: 'refresh'): void
}>()

const toggleCollapsed = () => {
  emit('update:collapsed', !props.collapsed)
}

const emitRefresh = () => {
  emit('refresh')
}

const userMenuOpen = ref(false)

const onMenuClick = (key: string) => {
  userMenuOpen.value = false

  switch (key) {
    case 'profile':
      console.log('跳转：个人中心')
      break
    case 'resetPassword':
      console.log('修改密码')
      break
    case 'logout':
      onLogoutClick()
      break
  }
}

const logoutComfirmModalVisible = ref(false)

const onLogoutClick = () => {
  logoutComfirmModalVisible.value = true
}

const onConfirmLogoutClick = () => {
  useAuthStore().clearToken();
  router.push(`/login`);
}
</script>

<style scoped>
.app-header {
  background: #fff;
  padding: 0;
  height: 50px;
  border-bottom: 1px solid #f0f0f0;
}

.icon-btn {
  cursor: pointer;
  border-radius: 6px;
  padding: 8px;
  transition: all 0.2s;
}

.icon-btn:hover {
  background: rgba(0, 0, 0, 0.06);
  color: #1677ff;
}

.icon-btn:active {
  transform: scale(0.95);
}

:deep(.ant-breadcrumb-separator) {
  display: inline-flex !important;
  align-items: center !important;
  height: 100%;
  position: relative;
  top: -1px;
  justify-content: center !important;
}

/* ✅ TransitionGroup 必须有一个容器保持 inline */
.bc-group {
  display: inline-flex;
  align-items: center;
}

/* 进入/离开动画 */
.bc-enter-active,
.bc-leave-active {
  transition: all 0.22s ease;
}

/* 进入起点 */
.bc-enter-from {
  opacity: 0;
  transform: translateX(6px);
}

/* 离开终点 */
.bc-leave-to {
  opacity: 0;
  transform: translateX(-6px);
}

:deep(.ant-avatar >img) {
  object-fit: contain !important;
}

:deep(.ant-avatar) {
  padding: 3px;
  transition: all 0.2s ease;
  /* 添加平滑过渡效果 */
}

:deep(.ant-avatar:hover) {
  border: 1px solid #1677ff;
  /* 添加蓝色边框 */
  box-shadow: 0 0 1px rgba(22, 119, 255, 0.5);
  /* 添加阴影效果 */
  cursor: pointer;
}


/* 头像 hover 选中效果 */
.user-avatar {
  cursor: pointer;
  transition: all 0.2s ease;
}

.user-avatar:hover {
  box-shadow: 0 0 0 3px rgba(22, 119, 255, 0.2);
}

/* 弹窗容器 */
.user-pop {
  width: 180px;
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
}

/* 顶部信息 */
.user-head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
}

.user-email {
  font-size: 12px;
  color: #8c8c8c;
  margin-top: 2px;
}

/* 菜单项 */
.user-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.15s;
}

.user-item:hover {
  background: rgba(0, 0, 0, 0.05);
}

.user-item-icon {
  font-size: 15px;
  color: #333;
}

.shortcut {
  margin-left: auto;
  font-size: 12px;
  color: #bfbfbf;
}

.user-item.danger:hover {
  background: rgba(255, 77, 79, 0.08);
}
</style>