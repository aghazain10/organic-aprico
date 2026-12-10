<template>
  <div class="admin-shell">
    <aside class="admin-sidebar">
      <NuxtLink to="/admin" class="admin-brand" aria-label="Organic Aprico admin dashboard">
        <span class="admin-brand-mark" aria-hidden="true">OA</span>
        <span class="admin-brand-copy">
          Organic Aprico
          <small>Admin</small>
        </span>
      </NuxtLink>

      <nav class="admin-side-nav" aria-label="Admin">
        <NuxtLink to="/admin" class="admin-nav-item" exact-active-class="active">
          <AdminIcon name="dashboard" :size="19" />
          Dashboard
        </NuxtLink>
        <NuxtLink to="/admin/orders" class="admin-nav-item" active-class="active">
          <AdminIcon name="orders" :size="19" />
          Orders
        </NuxtLink>
        <NuxtLink to="/admin/reports" class="admin-nav-item" active-class="active">
          <AdminIcon name="chart" :size="19" />
          Reports
        </NuxtLink>
        <NuxtLink to="/admin/settings" class="admin-nav-item" active-class="active">
          <AdminIcon name="settings" :size="19" />
          Settings
        </NuxtLink>
        <a href="/" target="_blank" rel="noopener" class="admin-nav-item">
          <AdminIcon name="store" :size="19" />
          View store
        </a>
      </nav>

      <div class="admin-sidebar-foot">
        <button type="button" class="admin-nav-item" @click="logout">
          <AdminIcon name="logout" :size="19" />
          Log out
        </button>
      </div>
    </aside>

    <div class="admin-frame">
      <header class="admin-topbar">
        <div class="admin-topbar-copy">
          <span>Organic Aprico</span>
          <strong>{{ pageTitle }}</strong>
        </div>
        <button type="button" class="admin-icon-btn" aria-label="Log out" @click="logout">
          <AdminIcon name="logout" :size="20" />
        </button>
      </header>

      <main class="admin-main">
        <slot />
      </main>
    </div>

    <nav class="admin-tabbar" aria-label="Admin">
      <NuxtLink to="/admin" class="admin-tab" exact-active-class="active">
        <AdminIcon name="dashboard" :size="21" />
        <span>Dashboard</span>
      </NuxtLink>
      <NuxtLink to="/admin/orders" class="admin-tab" active-class="active">
        <AdminIcon name="orders" :size="21" />
        <span>Orders</span>
      </NuxtLink>
      <NuxtLink to="/admin/reports" class="admin-tab" active-class="active">
        <AdminIcon name="chart" :size="21" />
        <span>Reports</span>
      </NuxtLink>
      <NuxtLink to="/admin/settings" class="admin-tab" active-class="active">
        <AdminIcon name="settings" :size="21" />
        <span>Settings</span>
      </NuxtLink>
    </nav>

    <AppToast />
  </div>
</template>

<script setup lang="ts">
import '~/assets/css/admin.css'

const router = useRouter()
const route = useRoute()

const pageTitle = computed(() => {
  if (route.path === '/admin') return 'Dashboard'
  if (route.path === '/admin/orders') return 'Orders'
  if (route.path.startsWith('/admin/orders/')) return `Order #${route.params.id}`
  if (route.path === '/admin/reports') return 'Reports'
  if (route.path === '/admin/settings') return 'Settings'
  return 'Admin'
})

let lastSessionCheck = 0

async function ensureSession() {
  // Throttle focus/visibility events; middleware already checks on navigation.
  if (Date.now() - lastSessionCheck < 5000) return
  lastSessionCheck = Date.now()

  try {
    const { authenticated } = await $fetch<{ authenticated: boolean }>('/api/admin/me')
    if (!authenticated) await router.push('/admin/login')
  } catch {
    await router.push('/admin/login')
  }
}

function onVisibilityChange() {
  if (!document.hidden) void ensureSession()
}

let sessionTimer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  window.addEventListener('focus', ensureSession)
  document.addEventListener('visibilitychange', onVisibilityChange)
  sessionTimer = setInterval(ensureSession, 10 * 60 * 1000)
  void ensureSession()
})

onBeforeUnmount(() => {
  window.removeEventListener('focus', ensureSession)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  if (sessionTimer) clearInterval(sessionTimer)
})

async function logout() {
  try {
    await $fetch('/api/admin/logout', { method: 'POST' })
  } finally {
    router.push('/admin/login')
  }
}
</script>
