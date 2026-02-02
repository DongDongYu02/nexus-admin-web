<template>
  <div class="page-container h-full">
    <SearchForm v-model="searchParams" :items="items" :loading="loading" @search="onSearch" @reset="onReset">
    </SearchForm>
  </div>

</template>

<script setup lang="ts">
import SearchForm, { type SearchFieldItem } from '@/components/SearchForm.vue'
import { DatePicker, Input, Select } from 'ant-design-vue'
import { reactive, ref } from 'vue'

defineOptions({
  name: 'SystemUserIndex'
})

const { RangePicker } = DatePicker
const loading = ref(false)

const searchParams = reactive({
  roleName: '',
  roleId: '',
  status: undefined as undefined | number,
  note: '',
  createRange: undefined as any,
})


const items: SearchFieldItem[] = [
  { label: '角色名称', field: 'roleName', component: Input, componentProps: { placeholder: '请输入', allowClear: true } },
  { label: '角色ID', field: 'roleId', component: Input, componentProps: { placeholder: '请输入', allowClear: true } },
  {
    label: '状态',
    field: 'status',
    component: Select,
    componentProps: {
      placeholder: '请选择',
      allowClear: true,
      options: [
        { label: '启用', value: 1 },
        { label: '禁用', value: 0 },
      ],
    },
  },
  { label: '备注', field: 'note', component: Input, componentProps: { placeholder: '请输入', allowClear: true } },
  { label: '创建时间', field: 'createRange', component: RangePicker, componentProps: { allowClear: true } },
]

const onSearch = () => {
  // 点击“搜索”触发
  console.log('search params =>', searchParams)
  // 这里调用你的接口 getList(searchParams)
}

const onReset = () => {
  // 点击“重置”触发
  console.log('reset =>', searchParams)
  // 这里一般重新拉取列表
}

const onExport = () => console.log('export')
const onCreate = () => console.log('create')
</script>
