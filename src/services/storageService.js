import { dailyTasks, feedbackStatuses } from '../data/catalog';
import { getDateKey, getWeekKey } from '../domain/dateRules';
import { normalizeProfile } from '../domain/growthRules';

const STORAGE_KEY = 'community-growth-system-v1';

export function createInitialState() {
  const now = new Date();
  return {
    currentUserId: 'user-1',
    activeProfileId: 'user-1',
    dateKey: getDateKey(now),
    weekKey: getWeekKey(now),
    dailyTasks: createDailyTaskState(),
    feedbacks: createInitialFeedbacks(now),
    profiles: [
      createProfile({
        id: 'user-1',
        nickname: '当前用户',
        exp: 0,
        avatar: '',
        stats: {
          completedTasks: 0,
          signInStreak: 0,
          bestSignInStreak: 0,
          totalSignIns: 0,
        },
      }),
      createProfile({
        id: 'user-2',
        nickname: '林小满',
        exp: 740,
        avatar: '',
        weeklyExp: 180,
        lastActiveAt: new Date(now.getTime() - 3600000).toISOString(),
        stats: {
          completedTasks: 16,
          signInStreak: 5,
          bestSignInStreak: 8,
          totalSignIns: 18,
        },
      }),
      createProfile({
        id: 'user-3',
        nickname: '社区阿哲',
        exp: 1380,
        avatar: '',
        weeklyExp: 260,
        lastActiveAt: new Date(now.getTime() - 7200000).toISOString(),
        stats: {
          completedTasks: 28,
          signInStreak: 3,
          bestSignInStreak: 12,
          totalSignIns: 32,
        },
      }),
      createProfile({
        id: 'user-4',
        nickname: '晚风记录员',
        exp: 2320,
        avatar: '',
        weeklyExp: 90,
        lastActiveAt: new Date(now.getTime() - 10800000).toISOString(),
        stats: {
          completedTasks: 45,
          signInStreak: 1,
          bestSignInStreak: 15,
          totalSignIns: 53,
        },
      }),
    ],
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    return normalizeState(JSON.parse(raw));
  } catch (error) {
    console.warn('读取社区成长系统数据失败，已使用初始数据。', error);
    return createInitialState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearState() {
  localStorage.removeItem(STORAGE_KEY);
}

export function createDailyTaskState() {
  return dailyTasks.map((task) => ({
    id: task.id,
    progress: 0,
    claimed: false,
  }));
}

export function createProfile(payload = {}) {
  return normalizeProfile({
    id: payload.id || crypto.randomUUID(),
    nickname: payload.nickname || '新成员',
    avatar: payload.avatar || '',
    exp: Number(payload.exp || 0),
    weeklyExp: Number(payload.weeklyExp || 0),
    lastSignInDate: payload.lastSignInDate || '',
    lastActiveAt: payload.lastActiveAt || new Date().toISOString(),
    stats: {
      completedTasks: Number(payload.stats?.completedTasks || 0),
      signInStreak: Number(payload.stats?.signInStreak || 0),
      bestSignInStreak: Number(payload.stats?.bestSignInStreak || 0),
      totalSignIns: Number(payload.stats?.totalSignIns || 0),
    },
  });
}

function normalizeState(state) {
  const initialState = createInitialState();
  return {
    ...initialState,
    ...state,
    dailyTasks: normalizeDailyTasks(state.dailyTasks),
    profiles: Array.isArray(state.profiles) && state.profiles.length
      ? state.profiles.map((profile) => createProfile(profile))
      : initialState.profiles,
    feedbacks: normalizeFeedbacks(state.feedbacks),
  };
}

function normalizeDailyTasks(tasks = []) {
  return dailyTasks.map((task) => {
    const saved = tasks.find((entry) => entry.id === task.id);
    return {
      id: task.id,
      progress: Math.min(task.goal, Math.max(0, Number(saved?.progress || 0))),
      claimed: Boolean(saved?.claimed),
    };
  });
}

export function createFeedback(payload = {}) {
  const now = new Date();
  return {
    id: payload.id || crypto.randomUUID(),
    userId: payload.userId || '',
    userName: payload.userName || '匿名成员',
    categoryId: payload.categoryId || 'other',
    content: payload.content || '',
    status: payload.status || feedbackStatuses.pending.id,
    reply: payload.reply || '',
    createdAt: payload.createdAt || now.toISOString(),
    updatedAt: payload.updatedAt || now.toISOString(),
  };
}

function createInitialFeedbacks(now) {
  return [
    createFeedback({
      id: 'fb-1',
      userId: 'user-2',
      userName: '林小满',
      categoryId: 'feature',
      content: '建议增加社区成员之间的私信功能，方便大家交流互动。',
      status: feedbackStatuses.adopted.id,
      reply: '感谢您的建议！私信功能已列入下个版本的开发计划，预计两周内上线。',
      createdAt: new Date(now.getTime() - 86400000 * 5).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * 3).toISOString(),
    }),
    createFeedback({
      id: 'fb-2',
      userId: 'user-3',
      userName: '社区阿哲',
      categoryId: 'experience',
      content: '任务列表页面在手机上显示不太友好，希望能优化移动端体验。',
      status: feedbackStatuses.replied.id,
      reply: '已收到反馈，我们会在下个迭代中优化移动端布局，感谢您的反馈！',
      createdAt: new Date(now.getTime() - 86400000 * 3).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * 1).toISOString(),
    }),
    createFeedback({
      id: 'fb-3',
      userId: 'user-4',
      userName: '晚风记录员',
      categoryId: 'activity',
      content: '希望能多组织一些线下活动，增进社区成员的感情。',
      status: feedbackStatuses.pending.id,
      reply: '',
      createdAt: new Date(now.getTime() - 86400000 * 1).toISOString(),
      updatedAt: new Date(now.getTime() - 86400000 * 1).toISOString(),
    }),
  ];
}

function normalizeFeedbacks(feedbacks = []) {
  if (!Array.isArray(feedbacks)) return [];
  return feedbacks.map((fb) => {
    const normalized = createFeedback(fb);
    const validStatuses = Object.keys(feedbackStatuses);
    if (!validStatuses.includes(normalized.status)) {
      normalized.status = feedbackStatuses.pending.id;
    }
    return normalized;
  });
}
