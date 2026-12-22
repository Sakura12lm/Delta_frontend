import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        { path: '/',          name: 'home',      component: () => import('@/views/HomeView.vue') },
        { path: '/equipment', name: 'equipment', component: () => import('@/views/Equipment.vue') },
        { path: '/loadout',   name: 'loadout',   component: () => import('@/views/Loadout.vue') },
        { path: '/agent',     name: 'agent',     component: () => import('@/views/Agent.vue') },
        { path: '/history', name: 'history', component: () => import('@/views/HistoryView.vue') },
        { path: '/account', name: 'account', component: () => import('@/views/AccountView.vue') }
    ],
})

export default router