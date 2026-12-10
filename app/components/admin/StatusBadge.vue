<template>
  <span class="status-badge" :class="`status-${normalized}`">
    <span class="status-dot" aria-hidden="true" />
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import { ORDER_STATUS_LABELS, normalizeOrderStatus } from '#shared/utils/order'

const props = defineProps<{ status: string }>()

const normalized = computed(() => normalizeOrderStatus(props.status))
const label = computed(() => ORDER_STATUS_LABELS[normalized.value] || props.status)
</script>
