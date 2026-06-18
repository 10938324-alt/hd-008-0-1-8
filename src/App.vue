<template>
  <div class="app-shell">
    <header class="app-header">
      <div>
        <p class="eyebrow">Community Growth</p>
        <h1>社区任务与成就成长系统</h1>
        <p class="subtle">完成每日任务、连续签到、升级解锁徽章，并查看社区成员成长排名。</p>
      </div>
      <div class="stat-strip">
        <div>
          <strong>{{ totals.members }}</strong>
          <span>成员</span>
        </div>
        <div>
          <strong>{{ totals.tasks }}</strong>
          <span>每日任务</span>
        </div>
        <div>
          <strong>{{ totals.achievements }}</strong>
          <span>成就徽章</span>
        </div>
        <div>
          <strong>{{ totals.todayClaimed }}</strong>
          <span>今日领取</span>
        </div>
      </div>
    </header>

    <nav class="app-nav">
      <button
        class="nav-btn"
        :class="{ active: activeView === 'growth' }"
        @click="activeView = 'growth'"
      >
        🎯 成长中心
      </button>
      <button
        class="nav-btn"
        :class="{ active: activeView === 'feedback' }"
        @click="activeView = 'feedback'"
      >
        💬 意见建议
      </button>
    </nav>

    <main class="app-main">
      <template v-if="activeView === 'growth'">
        <section class="workspace">
          <div class="left-column">
            <ProfileEditor
              :profile="currentProfile"
              :progress="currentProgress"
              :today-signed-in="todaySignedIn"
              :sign-in-reward="signInReward"
              @update="updateProfile"
              @register="registerProfile"
              @sign-in="signIn"
              @reset="resetAll"
            />
            <TaskBoard :tasks="taskCards" @progress="addTaskProgress" @claim="claimTask" />
            <AchievementGallery
              :unlocked="unlockedAchievements"
              :locked="lockedAchievements"
              :total="achievements.length"
            />
          </div>

          <aside class="right-column">
            <MemberProfile
              :profile="activeProfile"
              :progress="activeProgress"
              :achievements="unlockedAchievements"
            />
            <LeaderboardPanel
              :weekly="weeklyLeaderboard"
              :total="totalLeaderboard"
              :active-profile-id="activeProfile.id"
              @select="selectProfile"
            />
          </aside>
        </section>
      </template>

      <template v-else>
        <section class="workspace">
          <div class="left-column">
            <FeedbackSubmission
              :categories="feedbackCategories"
              :statuses="feedbackStatuses"
              :my-feedbacks="myFeedbacks"
              @submit="submitFeedback"
            />
          </div>
          <aside class="right-column">
            <FeedbackAdmin
              :categories="feedbackCategories"
              :statuses="feedbackStatuses"
              :all-feedbacks="allFeedbacks"
              :pending-feedbacks="pendingFeedbacks"
              :adopted-feedbacks="adoptedFeedbacks"
              :replied-feedbacks="repliedFeedbacks"
              @update-status="updateFeedbackStatus"
              @reply="replyFeedback"
            />
          </aside>
        </section>
      </template>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import AchievementGallery from './components/AchievementGallery.vue';
import FeedbackAdmin from './components/FeedbackAdmin.vue';
import FeedbackSubmission from './components/FeedbackSubmission.vue';
import LeaderboardPanel from './components/LeaderboardPanel.vue';
import MemberProfile from './components/MemberProfile.vue';
import ProfileEditor from './components/ProfileEditor.vue';
import TaskBoard from './components/TaskBoard.vue';
import { useGrowthSystem } from './composables/useGrowthSystem';

const activeView = ref('growth');

const {
  achievements,
  feedbackCategories,
  feedbackStatuses,
  currentProfile,
  activeProfile,
  taskCards,
  unlockedAchievements,
  lockedAchievements,
  weeklyLeaderboard,
  totalLeaderboard,
  currentProgress,
  activeProgress,
  todaySignedIn,
  totals,
  allFeedbacks,
  myFeedbacks,
  pendingFeedbacks,
  adoptedFeedbacks,
  repliedFeedbacks,
  signInReward,
  updateProfile,
  registerProfile,
  selectProfile,
  addTaskProgress,
  claimTask,
  signIn,
  resetAll,
  submitFeedback,
  updateFeedbackStatus,
  replyFeedback,
} = useGrowthSystem();
</script>
