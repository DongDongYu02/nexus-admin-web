# Keep-Alive 调试指南

## 🎯 问题根源

动态路由的 `route.name` 必须与组件的 `defineOptions({ name })` 完全匹配！

### 静态路由（已修复）✅
- Dashboard: route.name = 'Dashboard' ✅ 组件 name = 'Dashboard'
- Workbench: route.name = 'Workbench' ✅ 组件 name = 'Workbench'

### 动态路由（已修复）✅
路由 name 现在从 component 路径自动生成：
- `system/permission/Index` → name: `SystemPermissionIndex`
- `system/user/Index` → name: `SystemUserIndex`

组件需要使用相同的 name：
```vue
defineOptions({
  name: 'SystemPermissionIndex'  // 必须与路由 name 匹配
})
```

## 📋 命名规则

## 📋 命名规则

后端配置的 `component` 字段 → 路由 name：

| 后端 component 路径 | 生成的路由 name | 组件 defineOptions name |
|---|---|---|
| `system/permission/Index` | `SystemPermissionIndex` | `SystemPermissionIndex` |
| `system/user/Index` | `SystemUserIndex` | `SystemUserIndex` |
| `dashboard/Overview` | `DashboardOverview` | `DashboardOverview` |

**转换规则**：按 `/` 分割，每部分首字母大写，然后连接。

## ✅ 测试步骤

1. 打开浏览器控制台

在控制台运行以下命令检查状态：

```javascript
// 1. 检查 cachedViews 数组
useTagsViewStore().cachedViews
// 应该包含: ['Dashboard', 'Workbench']

// 2. 检查 visitedViews
useTagsViewStore().visitedViews
// 查看每个 view 的 keepAlive 属性是否为 true

// 3. 检查当前路由
$route.name  // 应该是 'Dashboard' 或 'Workbench'
$route.meta.keepAlive  // 应该是 true
```

## 2. 观察控制台日志

切换路由时应该看到：

### 首次访问 Dashboard:
```
✅ Dashboard - onMounted (组件首次创建)
```

### 从 Dashboard 切换到 Workbench:
```
💤 Dashboard - onDeactivated (被缓存)
✅ Workbench - onMounted (组件首次创建)
```

### 从 Workbench 切回 Dashboard:
```
💤 Workbench - onDeactivated (被缓存)
🔄 Dashboard - onActivated (从缓存中激活)  ← 如果看到这个，说明缓存生效了！
```

### 如果缓存失效，会看到:
```
❌ Dashboard - onUnmounted (组件被销毁)  ← 不应该出现！
✅ Dashboard - onMounted (组件首次创建)   ← 重新创建了
```

## 3. 测试步骤

1. 访问 Dashboard，点击"Change Random"按钮，记住随机数
2. 切换到 Workbench
3. 再切回 Dashboard
4. **如果随机数没变，说明缓存生效！**
5. **如果随机数变了，说明组件被重新创建，缓存失效**

## 4. 可能的问题

### 问题1: cachedViews 是空数组
**原因**: `addCachedView` 没有被调用
**解决**: 检查 `router.afterEach` 中的 `tagsViewStore.addView(to)`

### 问题2: 组件 name 和 route.name 不匹配
**原因**: keep-alive 通过组件 name 匹配，不是路由 name
**解决**: 确保 `defineOptions({ name: 'Dashboard' })` 和路由 `name: 'Dashboard'` 一致

### 问题3: key 使用了 route.fullPath
**原因**: 每次切换路由 fullPath 都不同，导致组件重新创建
**解决**: 使用 `:key="route.name"` 而不是 `:key="route.fullPath"`

### 问题4: transition 包裹问题
**原因**: transition 和 keep-alive 的位置可能影响缓存
**解决**: keep-alive 应该在 transition 内部（已修复）

## 5. 当前配置检查

✅ AppContent.vue - 使用 `<keep-alive :include="cachedViews">`
✅ Dashboard.vue - 有 `defineOptions({ name: 'Dashboard' })`
✅ Home.vue - 有 `defineOptions({ name: 'Workbench' })`
✅ router/index.ts - meta 有 `keepAlive: true`
✅ tagsView store - 有 `addCachedView` 方法
✅ router.afterEach - 调用了 `tagsViewStore.addView(to)`

## 6. 最终验证

在浏览器控制台粘贴这段代码，一次性检查所有配置：

```javascript
const store = useTagsViewStore()
const route = $route

console.group('🔍 Keep-Alive 配置检查')
console.log('1. cachedViews:', store.cachedViews)
console.log('2. 当前路由 name:', route.name)
console.log('3. 当前路由 keepAlive:', route.meta.keepAlive)
console.log('4. 是否在缓存列表:', store.cachedViews.includes(route.name))
console.groupEnd()

if (store.cachedViews.length === 0) {
  console.error('❌ cachedViews 是空的！请访问一个有 keepAlive: true 的页面')
} else if (!store.cachedViews.includes(route.name)) {
  console.warn('⚠️ 当前页面不在缓存列表中')
} else {
  console.log('✅ 配置看起来正常！请切换路由测试')
}
```
