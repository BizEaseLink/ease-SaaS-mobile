import { createRouter, createWebHistory } from 'vue-router'
import { setUnauthorizedHandler, getToken } from '@/api/request'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue')
  },
  {
    path: '/',
    redirect: '/home'
  },
  {
    path: '/home',
    name: 'home',
    component: () => import('@/views/HomeView.vue')
  },
  {
    path: '/list/:key',
    name: 'basicDataList',
    component: () => import('@/views/BasicDataListView.vue')
  },
  {
    path: '/receipt-entry',
    name: 'receiptEntry',
    component: () => import('@/views/ReceiptEntryView.vue')
  },
  {
    path: '/production-entry',
    name: 'productionEntry',
    component: () => import('@/views/ProductionEntryView.vue')
  },
  {
    path: '/production-labor',
    name: 'productionLabor',
    component: () => import('@/views/ProductionLaborView.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

setUnauthorizedHandler(() => {
  const userStore = useUserStore()
  userStore.logout()
  router.replace('/login')
})

router.beforeEach((to) => {
  if (to.path !== '/login' && !getToken()) {
    return { path: '/login', replace: true }
  }
})

export default router
