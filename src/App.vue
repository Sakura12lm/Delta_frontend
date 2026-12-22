<script setup lang="ts">
// App.vue 是「相框」：只放常驻内容（导航 / 路由出口 / 页脚）
// 页面业务代码一律去 src/views/，这里一行都不写
import { onMounted } from 'vue'
import { useUser } from '@/composables/useUser'

const { restore } = useUser()

// 页面首次加载 / 刷新时问一次后端「我还登录着吗」。
// 只调这一次：之后各页面发各自的请求，不再重复确认身份。
onMounted(() => {
  restore()
})
</script>

<template>
  <div class="app">
    <!-- ===== 顶部导航：全站常驻，滚动吸顶 ===== -->
    <header class="nav">
      <div class="nav-inner">
        <RouterLink to="/" class="brand">
          <span class="brand-mark">Δ</span>
          <span class="brand-text">三角洲装备估价</span>
        </RouterLink>

        <nav class="links">
          <RouterLink to="/" exact-active-class="active">首页</RouterLink>
          <RouterLink to="/equipment" active-class="active">装备图鉴</RouterLink>
          <RouterLink to="/loadout" active-class="active">配装台</RouterLink>
          <RouterLink to="/history" active-class="active">历史记录</RouterLink>
          <RouterLink to="/agent" active-class="active">AI 助手</RouterLink>
          <RouterLink to="/account" class="account-link" active-class="active">账户</RouterLink>
        </nav>
      </div>
    </header>


    <main class="content">
      <RouterView />
    </main>

    <footer class="footer">
      Delta Gear Gacha · Spring Cloud + Vue 3
    </footer>

  </div>
</template>

<style scoped>
/* ===== 组件级主题变量（将来统一挪到 theme.css，使用处不用动）===== */
.app {
  --c-bg: #0f1115;
  --c-panel: #171a21;
  --c-accent: #e8b339;
  --c-text: #e6e8eb;
  --c-text-dim: #9aa0a8;
  --c-border: rgba(232, 179, 57, 0.2);
}

/* ===== 根容器：占满视高，把页脚压到底部 ===== */
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--c-bg);
  color: var(--c-text);
}

/* ===== 导航 ===== */
.nav {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(23, 26, 33, 0.9);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--c-border);
}

.nav-inner {
  max-width: 1600px;
  height: 60px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--c-accent);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 1px;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  background: linear-gradient(135deg, #f0c05a, #c98f1f);
  color: #14161c;
  font-size: 19px;
  font-weight: 800;
}

.brand-text {
  white-space: nowrap;
}

.links {
  display: flex;
  gap: 6px;
  flex: 1;              /* 撑满 brand 之后的全部剩余宽度 */
  margin-left: 24px;    /* 和品牌标题拉开距离 */
}

.account-link {
  margin-left: auto;    /* 吞掉剩余空间 → 把账户顶到最右 */
}

.links a {
  padding: 8px 14px;
  border-radius: 6px;
  color: var(--c-text-dim);
  font-size: 14px;
  white-space: nowrap;/*不换行*/
  transition: color 0.2s, background 0.2s;
}

.links a:hover {
  color: var(--c-text);
  background: rgba(255, 255, 255, 0.06);
}

.links a.active {
  color: var(--c-accent);
  background: rgba(232, 179, 57, 0.12);
}

/* ===== 内容区 / 页脚 ===== */
.content {
  flex: 1;
  width: 100%;
  max-width: 1600px;
  margin: 0 auto;
  padding: 28px 24px;
}

.footer {
  padding: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  color: #5c636d;
  font-size: 12px;
  text-align: center;
}

/* ===== 小屏适配 ===== */
@media (max-width: 720px) {
  .brand-text {
    display: none;
  }

  .links a {
    padding: 8px 9px;
    font-size: 13px;
  }
}
</style>
