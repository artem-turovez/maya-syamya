export type Role = 'parent' | 'child'
export type TaskStatus = 'new' | 'in_progress' | 'pending' | 'done' | 'revision'
export type RewardRequestStatus = 'pending' | 'approved' | 'rejected'
export type DeviceId = 'left' | 'right'
export type TabId = 'home' | 'tasks' | 'family' | 'articles' | 'chats'

export type Route =
  | { name: 'welcome' }
  | { name: 'login' }
  | { name: 'register' }
  | { name: 'familyChoice' }
  | { name: 'createFamily' }
  | { name: 'joinFamily' }
  | { name: 'home' }
  | { name: 'tasks' }
  | { name: 'familyTasks'; filter?: 'all' | 'active' | 'done' }
  | { name: 'familyTask'; id: string }
  | { name: 'personalTasks' }
  | { name: 'task'; id: string }
  | { name: 'taskForm'; id?: string }
  | { name: 'rewards' }
  | { name: 'rewardForm'; id?: string }
  | { name: 'family' }
  | { name: 'familyEdit' }
  | { name: 'invite' }
  | { name: 'articles' }
  | { name: 'articleCategory'; id: string }
  | { name: 'articleSearch' }
  | { name: 'article'; id: string }
  | { name: 'chats' }
  | { name: 'chat'; id: string }
  | { name: 'profile' }
  | { name: 'memberProfile'; userId: string }
  | { name: 'notifications' }
  | { name: 'achievements' }
  | { name: 'history' }
  | { name: 'childProgress'; childId: string }
  | { name: 'settings' }

export interface User {
  id: string
  firstName: string
  lastName: string
  login: string
  password: string
  role: Role
  age?: number
  avatar: string
  points: number
  familyId: string | null
  notifyTasks: boolean
  notifyChat: boolean
  notifyRewards: boolean
}

export interface Family {
  id: string
  name: string
  description: string
  code: string
  memberIds: string[]
  streak: number
  lastStreakDate: string | null
  weeklyDone: number
  weeklyTotal: number
}

export interface PersonalTask {
  id: string
  title: string
  description: string
  assigneeId: string
  creatorId: string
  dueLabel: string
  dueAt: string
  points: number
  status: TaskStatus
  comment?: string
  credited: boolean
  createdAt: string
}

export interface FamilyTask {
  id: string
  title: string
  description: string
  category: string
  dueLabel: string
  icon: string
  points: number
  repeat: string
  participantIds: string[]
  doneIds: string[]
  createdAt: string
}

export interface Reward {
  id: string
  title: string
  description: string
  cost: number
  icon: string
  active: boolean
}

export interface RewardRequest {
  id: string
  rewardId: string
  childId: string
  status: RewardRequestStatus
  createdAt: string
  resolvedAt?: string
  debited: boolean
}

export interface PointsEntry {
  id: string
  userId: string
  amount: number
  reason: string
  createdAt: string
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlocked: boolean
}

export interface Article {
  id: string
  title: string
  excerpt: string
  category: string
  tag: string
  minutes: number
  icon: string
  popular: boolean
  isNew: boolean
  body: string[]
  tip: string
}

export interface ChatThread {
  id: string
  title: string
  subtitle: string
  avatar: string
  kind: 'family' | 'parent' | 'psych' | 'bot'
  unread: number
  locked?: boolean
}

export interface ChatMessage {
  id: string
  chatId: string
  authorId: string
  authorName: string
  text: string
  createdAt: string
  mine?: boolean
}

export interface AppNotification {
  id: string
  userId: string
  title: string
  text: string
  createdAt: string
  read: boolean
  route?: Route
}

export interface Session {
  userId: string | null
  stack: Route[]
}

export interface ToastItem {
  id: string
  text: string
}

export interface PointsBurst {
  id: string
  userId: string
  amount: number
}
