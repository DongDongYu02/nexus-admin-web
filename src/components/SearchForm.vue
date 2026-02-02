<template>
    <div class="bg-white p-4 rounded-sm">
        <a-form ref="formRef" class="search-form" :model="innerModel" :layout="layout" :colon="colon"
            :label-align="labelAlign" :label-col="mergedLabelCol" :wrapper-col="mergedWrapperCol">
            <a-row :gutter="gutter">
                <!-- 字段区 -->
                <template v-for="item in displayItems" :key="item.field">
                    <a-col :span="fieldSpan">
                        <a-form-item :label="item.label" :name="item.field" v-bind="item.formItemProps">
                            <slot :name="`field-${item.field}`" :model="innerModel" :item="item">
                                <component :is="item.component" class="w-full" v-bind="item.componentProps"
                                    v-model:[resolveModelProp(item)]="innerModel[item.field]" />
                            </slot>
                        </a-form-item>
                    </a-col>
                </template>

                <!-- 操作区：永远靠最后一列（收起时：同一行最右；展开时：最后一行最右） -->
                <a-col :span="fieldSpan" :offset="actionOffset">
                    <a-form-item label=" " class="action-item">
                        <div class="actions">
                            <slot name="extraActions" :model="innerModel" />

                            <a-button @click="onReset">重置</a-button>
                            <a-button type="primary" :loading="loading" @click="onSearch">搜索</a-button>

                            <a v-if="showToggle" class="toggle" @click="toggleExpand">
                                {{ expanded ? '收起' : '展开' }}
                                <component :is="expanded ? UpOutlined : DownOutlined" />
                            </a>
                        </div>
                    </a-form-item>
                </a-col>
            </a-row>
        </a-form>
    </div>
</template>

<script setup lang="ts">
import { DownOutlined, UpOutlined } from '@ant-design/icons-vue'
import { Grid, type FormInstance } from 'ant-design-vue'
import { computed, reactive, ref, watch } from 'vue'

export interface SearchFieldItem {
    label: string
    field: string
    component: any
    /** v-model 的 prop 名：默认 value；Switch/Checkbox 用 checked */
    modelProp?: string
    componentProps?: Record<string, any>
    formItemProps?: Record<string, any>
}

interface Props {
    modelValue: Record<string, any>
    items: SearchFieldItem[]
    loading?: boolean
    /** 默认是否展开 */
    defaultExpanded?: boolean

    layout?: 'horizontal' | 'vertical' | 'inline'
    colon?: boolean
    labelAlign?: 'left' | 'right'
    labelWidth?: number

    gutter?: [number, number]
}
const formRef = ref<FormInstance>()

const props = withDefaults(defineProps<Props>(), {
    loading: false,
    defaultExpanded: true,
    layout: 'horizontal',
    colon: false,
    labelAlign: 'right',
    labelWidth: 72,
    gutter: () => [24, 12],
})

const emit = defineEmits<{
    (e: 'update:modelValue', v: Record<string, any>): void
    (e: 'search', v: Record<string, any>): void
    (e: 'reset', v: Record<string, any>): void
}>()

/** v-model 动态参数：默认 value */
const resolveModelProp = (item: SearchFieldItem) => item.modelProp || 'value'

const innerModel = reactive<Record<string, any>>({ ...props.modelValue })

watch(
    () => props.modelValue,
    (v) => Object.assign(innerModel, v),
    { deep: true }
)

watch(
    innerModel,
    () => emit('update:modelValue', { ...innerModel }),
    { deep: true }
)

const screens = Grid.useBreakpoint()

/** 基础列数：lg=3, md=2, sm/xs=1 */
const baseCols = computed(() => {
    if (screens.value.lg) return 3
    if (screens.value.md) return 2
    return 1
})

const expanded = ref(props.defaultExpanded)

/**
 * ✅ 是否需要让按钮和字段“同一行”
 * - 手机端(1列)不强行同一行
 * - 收起状态：一定同一行（你截图就是这个）
 * - 展开状态：只有当“所有字段本来就只占一行”才同一行
 */
const needInlineActions = computed(() => {
    const c = baseCols.value
    if (c <= 1) return false
    if (!expanded.value) return true
    return props.items.length <= c
})

/** ✅ 布局列数：需要同一行时额外 +1 列给按钮 */
const layoutCols = computed(() => (needInlineActions.value ? baseCols.value + 1 : baseCols.value))

/** 每列 span（24 / layoutCols） */
const fieldSpan = computed(() => Math.floor(24 / layoutCols.value))

/** 收起：只显示“第一行能放下的字段数”（用 baseCols，而不是 layoutCols） */
const displayItems = computed(() => {
    if (expanded.value) return props.items
    return props.items.slice(0, baseCols.value)
})

/** 是否显示 展开/收起 */
const showToggle = computed(() => props.items.length > baseCols.value)

/**
 * 操作区 offset：让它永远落在“最后一列”
 * 使用 layoutCols 计算（因为收起时我们可能 +1 列）
 */
const actionOffset = computed(() => {
    const c = layoutCols.value
    const span = fieldSpan.value
    const r = displayItems.value.length % c
    return (c - 1 - r) * span
})

const mergedLabelCol = computed(() => ({
    style: { width: `${props.labelWidth}px` },
}))

const mergedWrapperCol = computed(() => ({
    style: { flex: 1 },
}))

const onSearch = () => emit('search', { ...innerModel })

const onReset = () => {
    formRef.value?.resetFields()
    Object.keys(innerModel).forEach((k) => (innerModel[k] = undefined))
    emit('reset', { ...innerModel })
}

const toggleExpand = () => (expanded.value = !expanded.value)
</script>

<style scoped>
.search-container {
    background: #fff;
    padding: 16px;
    border-radius: 6px;
}

.search-form :deep(.ant-form-item) {
    margin-bottom: 0;
}

.w-full {
    width: 100%;
}

.action-item :deep(.ant-form-item-control-input) {
    min-height: 32px;
}

.action-item :deep(.ant-form-item-label) {
    width: 0 !important;
    padding: 0 !important;
}

.action-item :deep(.ant-form-item-control) {
    margin-left: 0 !important;
}

.actions {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 8px;
    width: 100%;
    flex-wrap: nowrap;
}

.toggle {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    user-select: none;
    white-space: nowrap;
}
</style>
