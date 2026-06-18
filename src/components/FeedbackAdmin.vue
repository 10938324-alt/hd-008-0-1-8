<template>
  <section class="panel feedback-admin">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">运营管理</p>
        <h2>反馈管理</h2>
      </div>
      <span class="count-badge">共 {{ allFeedbacks.length }} 条</span>
    </div>

    <div class="status-tabs">
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'all' }"
        @click="activeTab = 'all'"
      >
        全部 <span class="tab-count">{{ allFeedbacks.length }}</span>
      </button>
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'pending' }"
        @click="activeTab = 'pending'"
      >
        待处理 <span class="tab-count">{{ pendingFeedbacks.length }}</span>
      </button>
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'adopted' }"
        @click="activeTab = 'adopted'"
      >
        已采纳 <span class="tab-count">{{ adoptedFeedbacks.length }}</span>
      </button>
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'replied' }"
        @click="activeTab = 'replied'"
      >
        已回复 <span class="tab-count">{{ repliedFeedbacks.length }}</span>
      </button>
    </div>

    <div v-if="filteredFeedbacks.length === 0" class="empty-state">
      <span class="empty-icon">📭</span>
      <p>暂无反馈记录</p>
    </div>

    <div v-else class="admin-feedback-list">
      <div v-for="fb in filteredFeedbacks" :key="fb.id" class="admin-feedback-card">
        <div class="feedback-header">
          <div class="user-info">
            <div class="user-avatar">{{ getInitials(fb.userName) }}</div>
            <div>
              <strong class="user-name">{{ fb.userName }}</strong>
              <span class="feedback-time">{{ formatDate(fb.createdAt) }}</span>
            </div>
          </div>
          <div class="header-actions">
            <span class="feedback-category-pill">
              {{ getCategoryInfo(fb.categoryId)?.icon }}
              {{ getCategoryInfo(fb.categoryId)?.name }}
            </span>
            <div class="status-selector">
              <select
                :value="fb.status"
                @change="(e) => handleStatusChange(fb.id, e.target.value)"
              >
                <option v-for="s in statusList" :key="s.id" :value="s.id">
                  {{ s.name }}
                </option>
              </select>
            </div>
          </div>
        </div>

        <div class="feedback-body">
          <p class="feedback-content-text">{{ fb.content }}</p>
        </div>

        <div v-if="fb.reply" class="existing-reply">
          <strong>当前回复：</strong>
          <p>{{ fb.reply }}</p>
        </div>

        <div class="reply-section">
          <label>
            <textarea
              v-model="replyDrafts[fb.id]"
              placeholder="输入回复内容..."
              rows="3"
              maxlength="300"
            ></textarea>
          </label>
          <div class="reply-actions">
            <span class="char-hint">{{ (replyDrafts[fb.id] || '').length }} / 300</span>
            <button
              class="primary-button"
              :disabled="!replyDrafts[fb.id]?.trim()"
              @click="handleReply(fb.id)"
            >
              {{ fb.reply ? '更新回复' : '发送回复' }}
            </button>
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
  allFeedbacks: { type: Array, required: true },
  pendingFeedbacks: { type: Array, required: true },
  adoptedFeedbacks: { type: Array, required: true },
  repliedFeedbacks: { type: Array, required: true },
});

const emit = defineEmits(['update-status', 'reply']);

const activeTab = ref('all');
const replyDrafts = reactive({});

const statusList = computed(() => Object.values(props.statuses));

const filteredFeedbacks = computed(() => {
  switch (activeTab.value) {
    case 'pending':
      return props.pendingFeedbacks;
    case 'adopted':
      return props.adoptedFeedbacks;
    case 'replied':
      return props.repliedFeedbacks;
    default:
      return props.allFeedbacks;
  }
});

function getCategoryInfo(categoryId) {
  return props.categories.find((c) => c.id === categoryId);
}

function getInitials(name) {
  return name ? name.slice(0, 2).toUpperCase() : '??';
}

function formatDate(isoString) {
  const d = new Date(isoString);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function handleStatusChange(feedbackId, status) {
  emit('update-status', feedbackId, status);
}

function handleReply(feedbackId) {
  const reply = replyDrafts[feedbackId];
  if (!reply?.trim()) return;
  emit('reply', feedbackId, reply);
  replyDrafts[feedbackId] = '';
}
</script>

<style scoped>
.status-tabs {
  display: flex;
  gap: 6px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border: 1px solid #cbd8d2;
  border-radius: 999px;
  background: #fff;
  color: #46524f;
  font-size: 13px;
  font-weight: 700;
  transition: all 0.15s ease;
}

.tab-btn:hover {
  border-color: #2d6d63;
}

.tab-btn.active {
  border-color: #2d6d63;
  background: #2d6d63;
  color: #fff;
}

.tab-count {
  padding: 1px 7px;
  border-radius: 999px;
  background: rgba(45, 109, 99, 0.12);
  font-size: 12px;
  font-weight: 800;
}

.tab-btn.active .tab-count {
  background: rgba(255, 255, 255, 0.2);
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #8a9691;
}

.empty-icon {
  display: block;
  font-size: 42px;
  margin-bottom: 10px;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.admin-feedback-list {
  display: grid;
  gap: 14px;
}

.admin-feedback-card {
  border: 1px solid #e0e7e2;
  border-radius: 8px;
  background: #fff;
  padding: 16px;
}

.feedback-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 8px;
  background: #eef5f0;
  color: #2d6d63;
  font-size: 14px;
  font-weight: 900;
}

.user-name {
  display: block;
  font-size: 14px;
  color: #172026;
  margin-bottom: 2px;
}

.feedback-time {
  color: #8a9691;
  font-size: 12px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.feedback-category-pill {
  padding: 5px 10px;
  border-radius: 999px;
  background: #eef5f0;
  color: #2d6259;
  font-size: 12px;
  font-weight: 700;
}

.status-selector select {
  padding: 6px 10px;
  border: 1px solid #cbd8d2;
  border-radius: 6px;
  background: #fff;
  color: #43504d;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  outline: none;
}

.status-selector select:focus {
  border-color: #2d6d63;
  box-shadow: 0 0 0 3px rgba(45, 109, 99, 0.14);
}

.feedback-body {
  margin-bottom: 12px;
}

.feedback-content-text {
  margin: 0;
  color: #172026;
  font-size: 14px;
  line-height: 1.7;
  white-space: pre-wrap;
  word-break: break-word;
}

.existing-reply {
  margin-bottom: 12px;
  padding: 12px;
  border-radius: 6px;
  background: #eef5f8;
  border-left: 3px solid #2980b9;
}

.existing-reply strong {
  display: block;
  margin-bottom: 4px;
  color: #205f8c;
  font-size: 13px;
}

.existing-reply p {
  margin: 0;
  color: #34495e;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.reply-section {
  border-top: 1px solid #eef2f0;
  padding-top: 12px;
  display: grid;
  gap: 8px;
}

.reply-section label {
  display: block;
}

.reply-section textarea {
  width: 100%;
  min-height: 72px;
  border: 1px solid #d5ddd8;
  border-radius: 8px;
  background: #fbfcfb;
  color: #172026;
  padding: 10px 11px;
  outline: none;
  resize: vertical;
  font: inherit;
}

.reply-section textarea:focus {
  border-color: #2d6d63;
  box-shadow: 0 0 0 3px rgba(45, 109, 99, 0.14);
}

.reply-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.char-hint {
  color: #8a9691;
  font-size: 12px;
  font-weight: 600;
}

.reply-actions .primary-button {
  min-height: 36px;
  padding: 8px 16px;
  font-size: 13px;
}

@media (max-width: 680px) {
  .feedback-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .header-actions {
    width: 100%;
  }
}
</style>
