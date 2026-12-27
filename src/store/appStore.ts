import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { botReply, psychReply } from '../data/bot'
import { createSeed } from '../data/seed'
import { nowIso, uid } from '../lib/format'
import type {
  Achievement,
  AppNotification,
  ChatMessage,
  ChatThread,
  DeviceId,
  Family,
  FamilyTask,
  PersonalTask,
  PointsBurst,
  PointsEntry,
  Reward,
  RewardRequest,
  Role,
  Route,
  Session,
  TaskStatus,
  ToastItem,
  User,
} from '../types'

interface AppState {
  users: User[]
  family: Family | null
  tasks: PersonalTask[]
  familyTasks: FamilyTask[]
  rewards: Reward[]
  rewardRequests: RewardRequest[]
  history: PointsEntry[]
  achievements: Achievement[]
  chats: ChatThread[]
  messages: ChatMessage[]
  notifications: AppNotification[]
  favorites: string[]
  sessions: Record<DeviceId, Session>
  toasts: ToastItem[]
  bursts: PointsBurst[]
  confetti: boolean
  dualMode: boolean
  panelHidden: boolean
  fullscreen: boolean
  activeDevice: DeviceId
  login: (device: DeviceId, login: string, password: string) => string | null
  register: (device: DeviceId, data: { firstName: string; lastName: string; login: string; password: string; role: Role }) => string | null
  logout: (device: DeviceId) => void
  startDemo: (device: DeviceId, userId?: string) => void
  switchUser: (device: DeviceId, userId: string) => void
  push: (device: DeviceId, route: Route) => void
  back: (device: DeviceId) => void
  goTab: (device: DeviceId, tab: Route) => void
  resetStack: (device: DeviceId, route?: Route) => void
  createFamily: (device: DeviceId, name: string, description: string) => string | null
  joinFamily: (device: DeviceId, code: string) => string | null
  continueWithoutFamily: (device: DeviceId) => void
  updateFamily: (name: string, description: string) => void
  addMember: (firstName: string, role: Role) => string | null
  removeMember: (userId: string) => void
  createTask: (data: Omit<PersonalTask, 'id' | 'status' | 'credited' | 'createdAt' | 'comment'>) => string | null
  updateTask: (id: string, data: Partial<PersonalTask>) => string | null
  deleteTask: (id: string) => void
  markTaskProgress: (id: string, userId: string) => string | null
  submitTask: (id: string, userId: string) => string | null
  confirmTask: (id: string, parentId: string) => string | null
  returnTask: (id: string, parentId: string, comment: string) => string | null
  toggleFamilyParticipation: (taskId: string, userId: string) => void
  createFamilyTask: (title: string, description: string) => string | null
  createReward: (data: Omit<Reward, 'id' | 'active'>) => string | null
  updateReward: (id: string, data: Partial<Reward>) => string | null
  requestReward: (rewardId: string, childId: string) => string | null
  confirmReward: (requestId: string, parentId: string) => string | null
  rejectReward: (requestId: string, parentId: string) => string | null
  sendMessage: (chatId: string, userId: string, text: string) => void
  toggleFavorite: (articleId: string) => void
  markChatRead: (chatId: string) => void
  markNotificationsRead: (userId: string) => void
  updateSettings: (userId: string, data: Partial<User>) => void
  restoreDemo: () => void
  refreshStreak: () => void
  setDualMode: (value: boolean) => void
  setPanelHidden: (value: boolean) => void
  setFullscreen: (value: boolean) => void
  setActiveDevice: (device: DeviceId) => void
  dismissToast: (id: string) => void
  clearBurst: (id: string) => void
  clearConfetti: () => void
}

const seed = createSeed()

function emptySession(): Session {
  return { userId: null, stack: [{ name: 'welcome' }] }
}

function toast(text: string): ToastItem {
  return { id: uid('toast'), text }
}

function notify(
  notifications: AppNotification[],
  userId: string,
  title: string,
  text: string,
  route?: Route,
): AppNotification[] {
  return [
    {
      id: uid('n'),
      userId,
      title,
      text,
      createdAt: nowIso(),
      read: false,
      route,
    },
    ...notifications,
  ]
}

function parentsOf(users: User[], family: Family | null) {
  if (!family) return users.filter((u) => u.role === 'parent')
  return users.filter((u) => family.memberIds.includes(u.id) && u.role === 'parent')
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...seed,
      sessions: { left: emptySession(), right: emptySession() },
      toasts: [],
      bursts: [],
      confetti: false,
      dualMode: false,
      panelHidden: false,
      fullscreen: false,
      activeDevice: 'left',

      login: (device, login, password) => {
        const user = get().users.find((u) => u.login.toLowerCase() === login.trim().toLowerCase())
        if (!user) return 'Пользователь с таким логином не найден.'
        if (user.password !== password) return 'Неверный пароль.'
        const next: Route = user.familyId ? { name: 'home' } : { name: 'familyChoice' }
        set((s) => ({
          sessions: { ...s.sessions, [device]: { userId: user.id, stack: [next] } },
          toasts: [...s.toasts, toast(`Здравствуйте, ${user.firstName}!`)],
        }))
        return null
      },

      register: (device, data) => {
        const firstName = data.firstName.trim()
        const lastName = data.lastName.trim()
        const login = data.login.trim()
        if (firstName.length < 2) return 'Введите имя.'
        if (lastName.length < 2) return 'Введите фамилию.'
        if (!/^[A-Za-z0-9._-]{3,}$/.test(login)) return 'Логин должен состоять из латинских букв, цифр и символов . _ -'
        if (data.password.length < 8) return 'Пароль должен содержать не менее 8 символов.'
        if (get().users.some((u) => u.login.toLowerCase() === login.toLowerCase())) return 'Такой логин уже занят.'
        const user: User = {
          id: uid('user'),
          firstName,
          lastName,
          login,
          password: data.password,
          role: data.role,
          avatar: data.role === 'parent' ? '/assets/avatar-mama.png' : '/assets/avatar-artem.png',
          points: 0,
          familyId: null,
          notifyTasks: true,
          notifyChat: true,
          notifyRewards: true,
        }
        set((s) => ({
          users: [...s.users, user],
          sessions: { ...s.sessions, [device]: { userId: user.id, stack: [{ name: 'familyChoice' }] } },
          toasts: [...s.toasts, toast('Регистрация прошла успешно.')],
        }))
        return null
      },

      logout: (device) => {
        set((s) => ({
          sessions: { ...s.sessions, [device]: emptySession() },
        }))
      },

      startDemo: (device, userId = 'anna') => {
        set((s) => ({
          sessions: { ...s.sessions, [device]: { userId, stack: [{ name: 'home' }] } },
        }))
      },

      switchUser: (device, userId) => {
        set((s) => ({
          sessions: { ...s.sessions, [device]: { userId, stack: [{ name: 'home' }] } },
          activeDevice: device,
        }))
      },

      push: (device, route) => {
        set((s) => ({
          sessions: {
            ...s.sessions,
            [device]: { ...s.sessions[device], stack: [...s.sessions[device].stack, route] },
          },
        }))
      },

      back: (device) => {
        set((s) => {
          const stack = s.sessions[device].stack
          if (stack.length <= 1) return s
          return {
            sessions: {
              ...s.sessions,
              [device]: { ...s.sessions[device], stack: stack.slice(0, -1) },
            },
          }
        })
      },

      goTab: (device, tab) => {
        set((s) => ({
          sessions: { ...s.sessions, [device]: { ...s.sessions[device], stack: [tab] } },
        }))
      },

      resetStack: (device, route = { name: 'home' }) => {
        set((s) => ({
          sessions: { ...s.sessions, [device]: { ...s.sessions[device], stack: [route] } },
        }))
      },

      createFamily: (device, name, description) => {
        const session = get().sessions[device]
        const user = get().users.find((u) => u.id === session.userId)
        if (!user) return 'Сначала войдите в аккаунт.'
        if (user.role !== 'parent') return 'Создать семью может родитель.'
        if (name.trim().length < 3) return 'Введите название семьи.'
        const family: Family = {
          id: uid('family'),
          name: name.trim(),
          description: description.trim() || 'Вместе каждый день',
          code: Math.random().toString(36).slice(2, 8).toUpperCase(),
          memberIds: [user.id],
          streak: 0,
          lastStreakDate: null,
          weeklyDone: 0,
          weeklyTotal: 7,
        }
        set((s) => ({
          family,
          users: s.users.map((u) => (u.id === user.id ? { ...u, familyId: family.id } : u)),
          sessions: { ...s.sessions, [device]: { userId: user.id, stack: [{ name: 'home' }] } },
          toasts: [...s.toasts, toast('Семейный аккаунт создан.')],
        }))
        return null
      },

      joinFamily: (device, code) => {
        const session = get().sessions[device]
        const user = get().users.find((u) => u.id === session.userId)
        const family = get().family
        if (!user) return 'Сначала войдите в аккаунт.'
        if (!family) return 'Семья не найдена.'
        if (family.code.toLowerCase() !== code.trim().toLowerCase()) return 'Неверный код семьи.'
        set((s) => ({
          family: s.family
            ? { ...s.family, memberIds: s.family.memberIds.includes(user.id) ? s.family.memberIds : [...s.family.memberIds, user.id] }
            : s.family,
          users: s.users.map((u) => (u.id === user.id ? { ...u, familyId: family.id } : u)),
          sessions: { ...s.sessions, [device]: { userId: user.id, stack: [{ name: 'home' }] } },
          toasts: [...s.toasts, toast('Вы присоединились к семье.')],
        }))
        return null
      },

      continueWithoutFamily: (device) => {
        set((s) => ({
          sessions: { ...s.sessions, [device]: { ...s.sessions[device], stack: [{ name: 'home' }] } },
        }))
      },

      updateFamily: (name, description) => {
        if (!get().family) return
        set((s) => ({
          family: s.family ? { ...s.family, name: name.trim() || s.family.name, description: description.trim() } : s.family,
          toasts: [...s.toasts, toast('Изменения семьи сохранены.')],
        }))
      },

      addMember: (firstName, role) => {
        const family = get().family
        if (!family) return 'Сначала создайте семью.'
        if (firstName.trim().length < 2) return 'Введите имя участника.'
        const user: User = {
          id: uid('user'),
          firstName: firstName.trim(),
          lastName: family.name.replace('Сям’я ', ''),
          login: uid('login'),
          password: 'demo1234',
          role,
          avatar: role === 'parent' ? '/assets/avatar-mama.png' : '/assets/avatar-artem.png',
          points: 0,
          familyId: family.id,
          notifyTasks: true,
          notifyChat: true,
          notifyRewards: true,
        }
        set((s) => ({
          users: [...s.users, user],
          family: s.family ? { ...s.family, memberIds: [...s.family.memberIds, user.id] } : s.family,
          toasts: [...s.toasts, toast('Участник добавлен в семью.')],
        }))
        return null
      },

      removeMember: (userId) => {
        set((s) => ({
          family: s.family ? { ...s.family, memberIds: s.family.memberIds.filter((id) => id !== userId) } : s.family,
          users: s.users.map((u) => (u.id === userId ? { ...u, familyId: null } : u)),
        }))
      },

      createTask: (data) => {
        if (!data.title.trim()) return 'Введите название задания.'
        if (!data.description.trim()) return 'Введите описание задания.'
        if (!data.assigneeId) return 'Выберите исполнителя.'
        if (data.points < 1 || data.points > 500) return 'Укажите награду от 1 до 500 баллов.'
        const task: PersonalTask = {
          ...data,
          id: uid('task'),
          title: data.title.trim(),
          description: data.description.trim(),
          status: 'new',
          credited: false,
          createdAt: nowIso(),
        }
        set((s) => {
          let notifications = notify(
            s.notifications,
            task.assigneeId,
            'Новое задание',
            `Вам назначено задание «${task.title}» на ${task.points} баллов.`,
            { name: 'task', id: task.id },
          )
          return {
            tasks: [task, ...s.tasks],
            notifications,
            toasts: [...s.toasts, toast('Задание сохранено.')],
          }
        })
        return null
      },

      updateTask: (id, data) => {
        const task = get().tasks.find((t) => t.id === id)
        if (!task) return 'Задание не найдено.'
        if (data.title !== undefined && !data.title.trim()) return 'Введите название задания.'
        if (data.points !== undefined && (data.points < 1 || data.points > 500)) return 'Укажите награду от 1 до 500 баллов.'
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...data } : t)),
          toasts: [...s.toasts, toast('Задание обновлено.')],
        }))
        return null
      },

      deleteTask: (id) => {
        set((s) => ({
          tasks: s.tasks.filter((t) => t.id !== id),
          toasts: [...s.toasts, toast('Задание удалено.')],
        }))
      },

      markTaskProgress: (id, userId) => {
        const task = get().tasks.find((t) => t.id === id)
        if (!task) return 'Задание не найдено.'
        if (task.assigneeId !== userId) return 'Это задание назначено другому участнику.'
        if (task.status === 'done' || task.status === 'pending') return 'Задание уже отправлено.'
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, status: 'in_progress' as TaskStatus } : t)),
        }))
        return null
      },

      submitTask: (id, userId) => {
        const task = get().tasks.find((t) => t.id === id)
        const user = get().users.find((u) => u.id === userId)
        if (!task || !user) return 'Задание не найдено.'
        if (user.role !== 'child' || task.assigneeId !== userId) return 'Отметить выполнение может только исполнитель.'
        if (task.status === 'pending' || task.status === 'done') return 'Задание уже отправлено на проверку.'
        set((s) => {
          let notifications = s.notifications
          parentsOf(s.users, s.family).forEach((p) => {
            notifications = notify(
              notifications,
              p.id,
              'Нужно подтверждение',
              `${user.firstName} отметил задание «${task.title}» как выполненное.`,
              { name: 'task', id: task.id },
            )
          })
          return {
            tasks: s.tasks.map((t) => (t.id === id ? { ...t, status: 'pending' as TaskStatus } : t)),
            notifications,
            toasts: [...s.toasts, toast('Задание отправлено на проверку.')],
          }
        })
        return null
      },

      confirmTask: (id, parentId) => {
        const parent = get().users.find((u) => u.id === parentId)
        const task = get().tasks.find((t) => t.id === id)
        if (!parent || parent.role !== 'parent') return 'Подтверждать задания может только родитель.'
        if (!task) return 'Задание не найдено.'
        if (task.status !== 'pending') return 'Задание ещё не отправлено на проверку.'
        if (task.credited) return 'Баллы за это задание уже начислены.'
        const child = get().users.find((u) => u.id === task.assigneeId)
        if (!child) return 'Исполнитель не найден.'
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, status: 'done' as TaskStatus, credited: true } : t)),
          users: s.users.map((u) => (u.id === child.id ? { ...u, points: u.points + task.points } : u)),
          history: [
            {
              id: uid('h'),
              userId: child.id,
              amount: task.points,
              reason: `Задание «${task.title}»`,
              createdAt: nowIso(),
            },
            ...s.history,
          ],
          family: s.family ? { ...s.family, weeklyDone: Math.min(s.family.weeklyTotal, s.family.weeklyDone + 1) } : s.family,
          notifications: notify(
            s.notifications,
            child.id,
            'Задание подтверждено',
            `Вам начислено ${task.points} баллов за «${task.title}».`,
            { name: 'task', id: task.id },
          ),
          bursts: [...s.bursts, { id: uid('burst'), userId: child.id, amount: task.points }],
          toasts: [...s.toasts, toast(`Начислено ${task.points} баллов.`)],
          confetti: true,
        }))
        return null
      },

      returnTask: (id, parentId, comment) => {
        const parent = get().users.find((u) => u.id === parentId)
        const task = get().tasks.find((t) => t.id === id)
        if (!parent || parent.role !== 'parent') return 'Вернуть задание может только родитель.'
        if (!task) return 'Задание не найдено.'
        if (!comment.trim()) return 'Напишите комментарий для доработки.'
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, status: 'revision' as TaskStatus, comment: comment.trim() } : t)),
          notifications: notify(
            s.notifications,
            task.assigneeId,
            'Задание на доработке',
            comment.trim(),
            { name: 'task', id: task.id },
          ),
          toasts: [...s.toasts, toast('Задание возвращено на доработку.')],
        }))
        return null
      },

      toggleFamilyParticipation: (taskId, userId) => {
        const task = get().familyTasks.find((t) => t.id === taskId)
        if (!task) return
        const done = task.doneIds.includes(userId)
        set((s) => {
          const familyTasks = s.familyTasks.map((t) =>
            t.id === taskId
              ? { ...t, doneIds: done ? t.doneIds.filter((id) => id !== userId) : [...t.doneIds, userId] }
              : t,
          )
          const updated = familyTasks.find((t) => t.id === taskId)!
          const allDone = updated.participantIds.every((id) => updated.doneIds.includes(id))
          let family = s.family
          let achievements = s.achievements
          let confetti = s.confetti
          if (allDone && family) {
            const today = '2026-12-27'
            if (family.lastStreakDate !== today) {
              family = { ...family, streak: family.streak + 1, lastStreakDate: today, weeklyDone: Math.min(family.weeklyTotal, family.weeklyDone + 1) }
              if (family.streak >= 7) {
                achievements = achievements.map((a) => (a.id === 'a1' ? { ...a, unlocked: true } : a))
                confetti = true
              }
            }
          }
          return {
            familyTasks,
            family,
            achievements,
            confetti,
            toasts: [...s.toasts, toast(done ? 'Участие снято.' : 'Участие отмечено.')],
          }
        })
      },

      createFamilyTask: (title, description) => {
        if (!title.trim()) return 'Введите название задания.'
        const family = get().family
        const task: FamilyTask = {
          id: uid('ft'),
          title: title.trim(),
          description: description.trim() || 'Совместное семейное задание.',
          category: 'Семья',
          dueLabel: 'Сегодня',
          icon: '/assets/task-walk.png',
          points: 10,
          repeat: 'Без повтора',
          participantIds: family?.memberIds ?? [],
          doneIds: [],
          createdAt: nowIso(),
        }
        set((s) => ({
          familyTasks: [task, ...s.familyTasks],
          toasts: [...s.toasts, toast('Семейное задание добавлено.')],
        }))
        return null
      },

      createReward: (data) => {
        if (!data.title.trim()) return 'Введите название поощрения.'
        if (data.cost < 1) return 'Стоимость должна быть больше нуля.'
        const reward: Reward = { ...data, id: uid('rew'), title: data.title.trim(), active: true }
        set((s) => ({
          rewards: [reward, ...s.rewards],
          toasts: [...s.toasts, toast('Поощрение добавлено.')],
        }))
        return null
      },

      updateReward: (id, data) => {
        if (data.cost !== undefined && data.cost < 1) return 'Стоимость должна быть больше нуля.'
        set((s) => ({
          rewards: s.rewards.map((r) => (r.id === id ? { ...r, ...data } : r)),
          toasts: [...s.toasts, toast('Поощрение обновлено.')],
        }))
        return null
      },

      requestReward: (rewardId, childId) => {
        const child = get().users.find((u) => u.id === childId)
        const reward = get().rewards.find((r) => r.id === rewardId)
        if (!child || child.role !== 'child') return 'Запросить поощрение может ребёнок.'
        if (!reward) return 'Поощрение не найдено.'
        if (child.points < reward.cost) return `Не хватает ${reward.cost - child.points} баллов.`
        const exists = get().rewardRequests.find((r) => r.rewardId === rewardId && r.childId === childId && r.status === 'pending')
        if (exists) return 'Запрос уже отправлен и ожидает решения родителя.'
        const request: RewardRequest = {
          id: uid('rr'),
          rewardId,
          childId,
          status: 'pending',
          createdAt: nowIso(),
          debited: false,
        }
        set((s) => {
          let notifications = s.notifications
          parentsOf(s.users, s.family).forEach((p) => {
            notifications = notify(
              notifications,
              p.id,
              'Запрос на поощрение',
              `${child.firstName} хочет получить «${reward.title}» за ${reward.cost} баллов.`,
              { name: 'rewards' },
            )
          })
          return {
            rewardRequests: [request, ...s.rewardRequests],
            notifications,
            toasts: [...s.toasts, toast('Запрос отправлен родителю.')],
          }
        })
        return null
      },

      confirmReward: (requestId, parentId) => {
        const parent = get().users.find((u) => u.id === parentId)
        const request = get().rewardRequests.find((r) => r.id === requestId)
        if (!parent || parent.role !== 'parent') return 'Подтверждать поощрения может только родитель.'
        if (!request || request.status !== 'pending') return 'Запрос уже обработан.'
        if (request.debited) return 'Баллы уже списаны.'
        const child = get().users.find((u) => u.id === request.childId)
        const reward = get().rewards.find((r) => r.id === request.rewardId)
        if (!child || !reward) return 'Данные не найдены.'
        if (child.points < reward.cost) return 'Недостаточно баллов для списания.'
        set((s) => ({
          rewardRequests: s.rewardRequests.map((r) =>
            r.id === requestId ? { ...r, status: 'approved', resolvedAt: nowIso(), debited: true } : r,
          ),
          users: s.users.map((u) => (u.id === child.id ? { ...u, points: u.points - reward.cost } : u)),
          history: [
            {
              id: uid('h'),
              userId: child.id,
              amount: -reward.cost,
              reason: `Поощрение «${reward.title}»`,
              createdAt: nowIso(),
            },
            ...s.history,
          ],
          notifications: notify(
            s.notifications,
            child.id,
            'Поощрение подтверждено',
            `Родитель подтвердил «${reward.title}». Списано ${reward.cost} баллов.`,
            { name: 'rewards' },
          ),
          bursts: [...s.bursts, { id: uid('burst'), userId: child.id, amount: -reward.cost }],
          toasts: [...s.toasts, toast('Поощрение подтверждено, баллы списаны.')],
        }))
        return null
      },

      rejectReward: (requestId, parentId) => {
        const parent = get().users.find((u) => u.id === parentId)
        const request = get().rewardRequests.find((r) => r.id === requestId)
        if (!parent || parent.role !== 'parent') return 'Отклонять запросы может только родитель.'
        if (!request || request.status !== 'pending') return 'Запрос уже обработан.'
        set((s) => ({
          rewardRequests: s.rewardRequests.map((r) =>
            r.id === requestId ? { ...r, status: 'rejected', resolvedAt: nowIso() } : r,
          ),
          notifications: notify(
            s.notifications,
            request.childId,
            'Запрос отклонён',
            'Родитель пока не подтвердил это поощрение. Баллы сохранены.',
            { name: 'rewards' },
          ),
          toasts: [...s.toasts, toast('Запрос отклонён, баллы не списаны.')],
        }))
        return null
      },

      sendMessage: (chatId, userId, text) => {
        const clean = text.trim()
        if (!clean) return
        const user = get().users.find((u) => u.id === userId)
        const chat = get().chats.find((c) => c.id === chatId)
        if (!user || !chat) return
        const message: ChatMessage = {
          id: uid('m'),
          chatId,
          authorId: user.id,
          authorName: user.role === 'parent' ? (user.firstName === 'Анна' ? 'Мама' : user.firstName === 'Александр' ? 'Папа' : user.firstName) : user.firstName,
          text: clean,
          createdAt: nowIso(),
        }
        set((s) => ({ messages: [...s.messages, message] }))
        if (chat.kind === 'bot' || chat.kind === 'psych') {
          const replyText = chat.kind === 'bot' ? botReply(clean) : psychReply(clean)
          window.setTimeout(() => {
            const reply: ChatMessage = {
              id: uid('m'),
              chatId,
              authorId: chat.kind,
              authorName: chat.kind === 'bot' ? 'Помощник' : 'Демо-сценарий',
              text: replyText,
              createdAt: nowIso(),
            }
            set((s) => ({
              messages: [...s.messages, reply],
              chats: s.chats.map((c) => (c.id === chatId ? { ...c, unread: c.unread + 1 } : c)),
            }))
          }, 450)
        }
      },

      toggleFavorite: (articleId) => {
        set((s) => ({
          favorites: s.favorites.includes(articleId)
            ? s.favorites.filter((id) => id !== articleId)
            : [...s.favorites, articleId],
        }))
      },

      markChatRead: (chatId) => {
        const chat = get().chats.find((c) => c.id === chatId)
        if (!chat || chat.unread === 0) return
        set((s) => ({
          chats: s.chats.map((c) => (c.id === chatId ? { ...c, unread: 0 } : c)),
        }))
      },

      markNotificationsRead: (userId) => {
        set((s) => ({
          notifications: s.notifications.map((n) => (n.userId === userId ? { ...n, read: true } : n)),
        }))
      },

      updateSettings: (userId, data) => {
        set((s) => ({
          users: s.users.map((u) => (u.id === userId ? { ...u, ...data } : u)),
        }))
      },

      restoreDemo: () => {
        const fresh = createSeed()
        if (fresh.family) fresh.family = { ...fresh.family, lastStreakDate: '2026-12-27', streak: 20 }
        set({
          ...fresh,
          sessions: {
            left: { userId: 'anna', stack: [{ name: 'home' }] },
            right: { userId: 'artem', stack: [{ name: 'home' }] },
          },
          toasts: [toast('Демонстрационные данные восстановлены.')],
          bursts: [],
          confetti: false,
        })
      },

      refreshStreak: () => {
        const family = get().family
        if (!family?.lastStreakDate) return
        const today = '2026-12-27'
        const diff = Math.round((Date.parse(today) - Date.parse(family.lastStreakDate)) / 86400000)
        if (diff > 1) {
          set({ family: { ...family, streak: 0 } })
        }
      },

      setDualMode: (value) => {
        set((s) => ({
          dualMode: value,
          sessions: value
            ? {
                left: { userId: 'anna', stack: [{ name: 'home' }] },
                right: { userId: 'artem', stack: [{ name: 'home' }] },
              }
            : s.sessions,
        }))
      },

      setPanelHidden: (value) => set({ panelHidden: value }),
      setFullscreen: (value) => set({ fullscreen: value }),
      setActiveDevice: (device) => set({ activeDevice: device }),
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
      clearBurst: (id) => set((s) => ({ bursts: s.bursts.filter((b) => b.id !== id) })),
      clearConfetti: () => set({ confetti: false }),
    }),
    {
      name: 'maya-syamya-v3',
      partialize: (s) => ({
        users: s.users,
        family: s.family,
        tasks: s.tasks,
        familyTasks: s.familyTasks,
        rewards: s.rewards,
        rewardRequests: s.rewardRequests,
        history: s.history,
        achievements: s.achievements,
        chats: s.chats,
        messages: s.messages,
        notifications: s.notifications,
        favorites: s.favorites,
        sessions: s.sessions,
        dualMode: s.dualMode,
      }),
    },
  ),
)

export function useCurrentUser(device: DeviceId) {
  return useAppStore((s) => s.users.find((u) => u.id === s.sessions[device].userId) ?? null)
}

export function useRoute(device: DeviceId) {
  return useAppStore((s) => s.sessions[device].stack[s.sessions[device].stack.length - 1] ?? { name: 'welcome' })
}
