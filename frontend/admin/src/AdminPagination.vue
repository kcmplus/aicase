<script setup>
import {computed} from 'vue';

const props=defineProps({
  currentPage:{type:Number,default:1},
  total:{type:Number,default:0},
  pageSize:{type:Number,default:20},
  pagerCount:{type:Number,default:7},
  disabled:{type:Boolean,default:false},
  unit:{type:String,default:'条'},
  note:{type:String,default:''},
});

const emit=defineEmits(['update:currentPage','change']);

const rangeStart=computed(()=>props.total>0?(props.currentPage-1)*props.pageSize+1:0);
const rangeEnd=computed(()=>Math.min(props.total,props.currentPage*props.pageSize));

function onPageChange(nextPage){
  emit('update:currentPage',nextPage);
  emit('change',nextPage);
}
</script>

<template>
  <footer class="admin-pagination" :class="{'is-empty':total<=0}">
    <div class="admin-pagination-summary" aria-live="polite">
      <slot name="summary">
        <span v-if="total>0">
          第 <strong class="tabular-nums">{{rangeStart}}–{{rangeEnd}}</strong> {{unit}} · 共 <strong class="tabular-nums">{{total}}</strong> {{unit}} · 每页 <span class="tabular-nums">{{pageSize}}</span> {{unit}}<template v-if="note"> · {{note}}</template>
        </span>
        <span v-else>
          共 <strong class="tabular-nums">0</strong> {{unit}}<template v-if="note"> · {{note}}</template>
        </span>
      </slot>
    </div>
    <el-pagination
      v-if="total>0"
      :current-page="currentPage"
      :page-size="pageSize"
      :total="total"
      :pager-count="pagerCount"
      :disabled="disabled"
      layout="prev, pager, next, jumper"
      background
      @update:current-page="onPageChange"
    />
  </footer>
</template>

<style scoped>
.admin-pagination-summary strong {
  color: var(--admin-ink);
  font-weight: 600;
}
.tabular-nums {
  font-variant-numeric: tabular-nums;
}
</style>
