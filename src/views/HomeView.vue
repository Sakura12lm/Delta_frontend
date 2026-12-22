<script setup lang="ts">
// 首页纯静态：只做导航分流，不调后端接口
</script>

<template>
  <div class="home">
    <section class="hero">
      <p class="eyebrow">DELTA GEAR GACHA</p>
      <h1 class="title">配好一套装备，先看看值多少</h1>
      <p class="subtitle">查装备、算估价、让 AI 帮你配装。数据来自图鉴，价格实时估算。</p>
      <div class="actions">
        <RouterLink to="/loadout" class="btn primary">开始配装</RouterLink>
        <RouterLink to="/equipment" class="btn ghost">浏览图鉴</RouterLink>
      </div>
    </section>

    <section class="features">
      <RouterLink to="/equipment" class="feature">
        <span class="feature-num">01</span>
        <h2 class="feature-title">装备图鉴</h2>
        <p class="feature-desc">九类装备，按名称和属性检索</p>
      </RouterLink>
      <RouterLink to="/loadout" class="feature">
        <span class="feature-num">02</span>
        <h2 class="feature-title">配装台</h2>
        <p class="feature-desc">自由搭配，实时计算整套价格</p>
      </RouterLink>
      <RouterLink to="/agent" class="feature">
        <span class="feature-num">03</span>
        <h2 class="feature-title">AI 助手</h2>
        <p class="feature-desc">对话式推荐，帮你选出最优解</p>
      </RouterLink>
      <RouterLink to="/history" class="feature">
        <span class="feature-num">04</span>
        <h2 class="feature-title">历史记录</h2>
        <p class="feature-desc">保存每次配装，随时回看评价</p>
      </RouterLink>
    </section>

    <section class="steps">
      <h2 class="steps-title">三步上手</h2>
      <ol class="steps-list">
        <li><span class="step-num">1</span><span>在装备图鉴挑好心仪的装备</span></li>
        <li><span class="step-num">2</span><span>到配装台组合，查看估价</span></li>
        <li><span class="step-num">3</span><span>让 AI 点评，或存进历史</span></li>
      </ol>
    </section>
  </div>
</template>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.hero {
  padding: 64px 40px;
  border: 1px solid rgba(232, 179, 57, 0.2);
  border-radius: 16px;
  background: #171a21;
  text-align: center;
}

.eyebrow {
  margin-bottom: 16px;
  color: #e8b339;
  font-size: 13px;
  letter-spacing: 3px;
}

.title {
  margin-bottom: 16px;
  color: #e6e8eb;
  font-size: 32px;
}

.subtitle {
  margin-bottom: 28px;
  color: #9aa0a8;
  font-size: 15px;
}

.actions {
  display: flex;
  justify-content: center;
  gap: 12px;
}

.btn {
  padding: 12px 24px;
  border: 1px solid transparent;
  border-radius: 8px;
  font-size: 14px;
  text-decoration: none;
}

.primary {
  background: #e8b339;
  color: #14161c;
}

.ghost {
  border-color: rgba(232, 179, 57, 0.4);
  color: #e8b339;
}

.features {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.feature {
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  background: #171a21;
  text-decoration: none;
  transition: border-color 0.2s, transform 0.2s;
}

.feature:hover {
  border-color: rgba(232, 179, 57, 0.5);
  transform: translateY(-4px);
}

.feature-num {
  color: #e8b339;
  font-size: 13px;
}

.feature-title {
  margin: 12px 0 8px;
  color: #e6e8eb;
  font-size: 17px;
}

.feature-desc {
  color: #9aa0a8;
  font-size: 13px;
  line-height: 1.6;
}

.steps {
  padding: 28px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  background: #171a21;
}

.steps-title {
  margin-bottom: 20px;
  color: #e8b339;
  font-size: 18px;
}

.steps-list {
  display: flex;
  justify-content: space-around;
  list-style: none;
  color: #9aa0a8;
  font-size: 14px;
}

.steps-list li {
  display: flex;
  align-items: center;
  gap: 10px;
}

.step-num {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(232, 179, 57, 0.15);
  color: #e8b339;
}

@media (max-width: 900px) {
  .features {
    grid-template-columns: repeat(2, 1fr);
  }
  .steps-list {
    flex-direction: column;
    gap: 12px;
  }
}
</style>