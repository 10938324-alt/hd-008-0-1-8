<template>
  <section class="panel feedback-submission">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">意见建议</p>
        <h2>反馈中心</h2>
      </div>
      <span class="count-badge">我的 {{ myFeedbacks.length }}</span>
    </div>

    <div v-if="submitted" class="submit-success">
      <span class="success-icon">✓</span>
      <div>
        <strong>已收到您的反馈</strong>
        <p>感谢您的宝贵建议，运营团队会尽快处理。</p>
      </div>
    </div>

    <form v-else class="feedback-form" @submit.prevent="handleSubmit">
      <label>
        选择分类
        <div class="category-picker">
          <button
            v-for="cat in categories"
            :key="cat.id"
            type="button"
            class="category-btn"
            :class="{ active: form.categoryId === cat.id }"
            @click="form.categoryId = cat.id"
          >
            <span class="cat-icon">{{ cat.icon }}</span>
            <span>{{ cat.name }}</span>
          </button>
        </div>
      </label>

      <label>
        您的建议
        <textarea
          v-model.trim="form.content"
          placeholder="请详细描述您的想法或建议..."
          rows="5"
          maxlength="500"
        ></textarea>
        <span class="char-count">{{ (form.content || '').length }} / 500</span>
      </label>

      <button class="primary-button" type="submit" :disabled="!canSubmit">
        提交反馈
      </button>
    </form>

    <div v-if="myFeedbacks.length" class="my-feedback-list">
      <h3 class="section-title">我的反馈记录</h3>
      <div class="feedback-list">
        <div v-for="fb in myFeedbacks" :key="fb.id" class="feedback-card">
          <div class="feedback-header">
            <span class="feedback-category">
              {{ getCategoryInfo(fb.categoryId)?.icon }}
              {{ getCategoryInfo(fb.categoryId)?.name }}
            </span>
            <span
              class="status-tag"
              :style="{ background: getStatusColor(fb.status), color: '#fff' }"
            >
              {{ getStatusInfo(fb.status)?.name }}
            </span>
          </div>
          <p class="feedback-content">{{ fb.content }}</p>
          <div class="feedback-meta">
            <span>{{ formatDate(fb.createdAt) }}</span>
          </div>
          <div v-if="fb.reply" class="feedback-reply">
            <strong>运营回复：</strong>
            <p>{{ fb.reply }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';

const props = defineProps({
  categories: { type: Array, required: true },
  statuses: { type: Object, required: true },
  myFeedbacks: { type: Array, required: true },
});

const emit = defineEmits(['submit']);

const submitted = ref(false);

const form = reactive({
  categoryId: props.categories[0]?.id || 'other',
  content: '',
});

const canSubmit = computed(() => form.content && form.content.trim().length > 0);

function handleSubmit() {
  if (!canSubmit.value) return;
  emit('submit', { categoryId: form.categoryId, content: form.content });
  submitted.value = true;
  form.content = '';
  setTimeout(() => {
    submitted.value = false;
  }, 3000);
}

function getCategoryInfo(categoryId) {
  return props.categories.find((c) => c.id === categoryId);
}

function getStatusInfo(statusId) {
  return props.statuses[statusId];
}

function getStatusColor(statusId) {
  return props.statuses[statusId]?.color || '#888';
}

function formatDate(isoString) {
  const d = new Date(isoString);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
</script>

<style scoped>
.feedback-form {
  display: grid;
  gap: 14px;
}

.category-picker {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 8px;
}

.category-btn {
  display: grid;
  gap: 4px;
  justify-items: center;
  padding: 10px 8px;
  border: 1px solid #dce4df;
  border-radius: 8px;
  background: #fff;
  color: #43504d;
  font-size: 13px;
  font-weight: 700;
  transition: all 0.15s ease;
}

.category-btn:hover {
  border-color: #2d6d63;
}

.category-btn.active {
  border-color: #2d6d63;
  background: #e9f2ee;
  color: #2d6d63;
}

.cat-icon {
  font-size: 22px;
}

textarea {
  width: 100%;
  min-height: 120px;
  border: 1px solid #d5ddd8;
  border-radius: 8px;
  background: #fff;
  color: #172026;
  padding: 10px 11px;
  outline: none;
  resize: vertical;
  font: inherit;
}

textarea:focus {
  border-color: #2d6d63;
  box-shadow: 0 0 0 3px rgba(45, 109, 99, 0.14);
}

.char-count {
  justify-self: end;
  color: #8a9691;
  font-size: 12px;
  font-weight: 600;
}

.submit-success {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px;
  border: 1px solid #b7e0c8;
  border-radius: 8px;
  background: #f0faf3;
}

.success-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #27ae60;
  color: #fff;
  font-size: 22px;
  font-weight: 900;
  flex-shrink: 0;
}

.submit-success strong {
  display: block;
  color: #1e6b3a;
  font-size: 16px;
  margin-bottom: 2px;
}

.submit-success p {
  margin: 0;
  color: #4a7a58;
  font-size: 13px;
}

.section-title {
  margin: 22px 0 12px;
  font-size: 15px;
  font-weight: 800;
  color: #43504d;
}

.feedback-list {
  display: grid;
  gap: 10px;
}

.feedback-card {
  border: 1px solid #e0e7e2;
  border-radius: 8px;
  background: #fbfcfb;
  padding: 14px;
}

.feedback-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.feedback-category {
  font-size: 13px;
  font-weight: 700;
  color: #43504d;
}

.status-tag {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.feedback-content {
  margin: 0 0 8px;
  color: #172026;
  font-size: 14px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.feedback-meta {
  color: #8a9691;
  font-size: 12px;
}

.feedback-reply {
  margin-top: 12px;
  padding: 12px;
  border-radius: 6px;
  background: #eef5f8;
  border-left: 3px solid #2980b9;
}

.feedback-reply strong {
  display: block;
  margin-bottom: 4px;
  color: #205f8c;
  font-size: 13px;
}

.feedback-reply p {
  margin: 0;
  color: #34495e;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
