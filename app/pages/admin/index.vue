<template>
  <div>
    <div class="admin-page-head">
      <div>
        <h1>Dashboard</h1>
        <p class="admin-page-sub">Today's orders, delivery queue and realised profit.</p>
      </div>
      <NuxtLink to="/admin/orders" class="btn btn-ghost">View all orders</NuxtLink>
    </div>

    <div v-if="stats" class="admin-stats admin-stats-8">
      <AdminStatCard label="Pending" :value="String(stats.pendingOrders)" hint="Needs confirmation" icon="clock" />
      <AdminStatCard label="Confirmed" :value="String(stats.confirmedOrders)" hint="Ready to ship" icon="check" />
      <AdminStatCard label="Shipped" :value="String(stats.shippedOrders)" hint="With Postex" icon="truck" />
      <AdminStatCard label="Delivered" :value="String(stats.deliveredOrders)" hint="Profit realised" icon="package" />
      <AdminStatCard label="Revenue" :value="formatPrice(stats.totalRevenue)" hint="Booked, excl. cancelled" icon="payment" />
      <AdminStatCard label="Delivered profit" :value="formatPrice(stats.deliveredProfit)" hint="After product + delivery cost" icon="dashboard" />
      <AdminStatCard label="Delivery cost pending" :value="String(stats.pendingDeliveryCosts)" hint="Shipped/delivered without extra COD" icon="truck" />
      <AdminStatCard label="Orders today" :value="String(stats.ordersToday)" hint="Pakistan time" icon="calendar" />
    </div>

    <div v-if="stats && stats.estimatedCostOrders > 0" class="admin-inline-note">
      {{ stats.estimatedCostOrders }} order{{ stats.estimatedCostOrders === 1 ? '' : 's' }} use the 20% placeholder product cost.
      <NuxtLink to="/admin/settings" class="text-link">Enter exact costs</NuxtLink>
    </div>

    <div class="admin-dashboard-grid">
      <section class="admin-card">
        <div class="admin-card-head">
          <div>
            <h2>Needs attention</h2>
            <p class="admin-card-sub">The shortest path through today's work.</p>
          </div>
        </div>
        <div class="admin-attention-list">
          <NuxtLink to="/admin/orders?status=pending" class="admin-attention-item">
            <span>
              <strong>{{ stats?.pendingOrders ?? 0 }} pending</strong>
              <small>Confirm on WhatsApp or call</small>
            </span>
            <AdminIcon name="chevron-right" :size="18" />
          </NuxtLink>
          <NuxtLink to="/admin/orders?status=confirmed" class="admin-attention-item">
            <span>
              <strong>{{ stats?.confirmedOrders ?? 0 }} confirmed</strong>
              <small>Pack and hand to Postex</small>
            </span>
            <AdminIcon name="chevron-right" :size="18" />
          </NuxtLink>
          <NuxtLink to="/admin/orders?filter=missing_delivery" class="admin-attention-item">
            <span>
              <strong>{{ stats?.pendingDeliveryCosts ?? 0 }} missing delivery cost</strong>
              <small>Profit is incomplete until entered</small>
            </span>
            <AdminIcon name="chevron-right" :size="18" />
          </NuxtLink>
        </div>
      </section>

      <section class="admin-card admin-list-card">
        <div class="admin-card-head admin-list-head">
          <h2>Recent orders</h2>
          <NuxtLink to="/admin/orders" class="text-link">See all</NuxtLink>
        </div>
        <AdminOrdersTable :orders="recentOrders" />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AdminOrder } from '#shared/utils/order'
import { formatPrice } from '~/data/products'

definePageMeta({ layout: 'admin' })

interface Stats {
  totalOrders: number
  pendingOrders: number
  confirmedOrders: number
  shippedOrders: number
  deliveredOrders: number
  cancelledOrders: number
  totalRevenue: number
  deliveredRevenue: number
  deliveredProfit: number
  pendingDeliveryCosts: number
  ordersToday: number
  ordersThisWeek: number
  estimatedCostOrders: number
}

const { data: stats } = await useFetch<Stats>('/api/admin/stats', { server: false })
const { data: recent } = await useFetch<{ orders: AdminOrder[] }>('/api/admin/orders', {
  server: false,
  query: { page: 1 },
})

const recentOrders = computed(() => recent.value?.orders ?? [])

useSeoMeta({
  title: 'Admin Dashboard | Organic Aprico',
  robots: 'noindex, nofollow',
})
</script>
