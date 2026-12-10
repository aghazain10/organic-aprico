<template>
  <div class="admin-order-list">
    <div v-if="loading && !orders.length" class="admin-list-state">Loading orders…</div>
    <div v-else-if="!orders.length" class="admin-list-state">No orders found.</div>
    <template v-else>
      <NuxtLink
        v-for="order in orders"
        :key="order.id"
        :to="`/admin/orders/${order.id}`"
        class="admin-order-row"
      >
        <span v-if="selectable" class="admin-order-check" @click.stop @mousedown.stop>
          <input
            v-if="isShipped(order)"
            type="checkbox"
            :checked="isSelected(order.id)"
            :aria-label="`Select order ${order.id}`"
            @click.stop
            @change="toggle(order.id, $event)"
          >
          <span v-else class="admin-order-check-spacer" aria-hidden="true" />
        </span>
        <span class="admin-avatar admin-avatar-sm" aria-hidden="true">{{ initials(order.name) }}</span>
        <span class="admin-order-row-body">
          <span class="admin-order-row-name">{{ order.name }}</span>
          <span class="admin-order-row-meta" :title="sourceLabel(order)">
            #{{ order.id }} · {{ formatDate(order.createdAt) }} · {{ order.city }} · {{ sourceLabel(order) }}
            <template v-if="order.trackingNumber"> · {{ order.trackingNumber }}</template>
          </span>
        </span>
        <span class="admin-order-row-side">
          <span class="admin-order-row-total">{{ formatPrice(order.total) }}</span>
          <span
            class="admin-order-row-profit"
            :class="{ 'is-loss': (order.profit ?? 0) < 0, 'is-muted': order.profit == null }"
            :title="order.profit == null ? 'Profit pending delivery charge' : 'Profit'"
          >
            {{ order.profit == null ? '—' : formatPrice(order.profit) }}
          </span>
          <AdminStatusBadge :status="order.status" />
        </span>
        <AdminIcon name="chevron-right" :size="18" class="admin-order-row-chevron" />
      </NuxtLink>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { AdminOrder } from '#shared/utils/order'
import { orderSourceLabel } from '#shared/utils/source'
import { formatPrice } from '~/data/products'

const props = withDefaults(defineProps<{
  orders: AdminOrder[]
  loading?: boolean
  selectable?: boolean
  selected?: number[]
}>(), {
  loading: false,
  selectable: false,
  selected: () => [],
})

const emit = defineEmits<{ 'update:selected': [ids: number[]] }>()

function isShipped(order: AdminOrder): boolean {
  return order.status === 'shipped'
}

function isSelected(id: number): boolean {
  return props.selected.includes(id)
}

function toggle(id: number, event: Event): void {
  const checked = (event.target as HTMLInputElement).checked
  const next = new Set(props.selected)
  if (checked) next.add(id)
  else next.delete(id)
  emit('update:selected', [...next])
}

function formatDate(value: string | Date): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleDateString('en-PK', { day: 'numeric', month: 'short' })
}

function sourceLabel(order: AdminOrder): string {
  return orderSourceLabel(order)
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  return (parts[0][0] + (parts[1]?.[0] ?? '')).toUpperCase()
}
</script>
