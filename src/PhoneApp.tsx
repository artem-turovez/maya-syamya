import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { BottomNav, tabFromRoute } from './components/BottomNav'
import { IconCalendar, IconClip, IconClipboard, IconClock, IconHeart, IconInfo, IconLock, IconPencil, IconRepeat, IconSearch, IconSend, IconShare, IconSparkles, IconStar, IconTrash } from './components/Icons'
import { ARTICLES, CATEGORIES } from './data/articles'
import { BOT_QUESTIONS } from './data/bot'
import { formatTime, statusLabel } from './lib/format'
import { useAppStore, useCurrentUser, useRoute } from './store/appStore'
import type { DeviceId, Role, Route } from './types'

const pageMotion = {
  initial: { opacity: 0, x: 18 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -12 },
  transition: { duration: 0.22 },
}

export function PhoneApp({ device }: { device: DeviceId }) {
  const route = useRoute(device)
  const user = useCurrentUser(device)
  const toasts = useAppStore((s) => s.toasts)
  const bursts = useAppStore((s) => s.bursts)
  const confetti = useAppStore((s) => s.confetti)
  const dismissToast = useAppStore((s) => s.dismissToast)
  const clearBurst = useAppStore((s) => s.clearBurst)
  const clearConfetti = useAppStore((s) => s.clearConfetti)
  const showNav = Boolean(user && tabFromRoute(route.name))
  const chatMode = route.name === 'chat'
  const myBursts = bursts.filter((b) => b.userId === user?.id)
  const shell = shellClass(route, Boolean(user))

  return (
    <div className={`app-shell ${shell}`}>
      <div className="toast-wrap">
        {toasts.slice(-2).map((t) => (
          <motion.div key={t.id} className="toast" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} onAnimationComplete={() => setTimeout(() => dismissToast(t.id), 1800)}>
            {t.text}
          </motion.div>
        ))}
      </div>
      <AnimatePresence>
        {myBursts.map((b) => (
          <motion.div key={b.id} className="burst" initial={{ opacity: 0, y: 12, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} onAnimationComplete={() => setTimeout(() => clearBurst(b.id), 900)}>
            {b.amount > 0 ? `+${b.amount} баллов` : `${b.amount} баллов`}
          </motion.div>
        ))}
      </AnimatePresence>
      {confetti && <Confetti onDone={clearConfetti} />}
      <AnimatePresence mode="wait">
        <motion.div key={routeKey(route)} className={`screen ${showNav ? '' : 'no-nav'} ${chatMode ? 'chat-mode' : ''}`} {...pageMotion}>
          <Screen device={device} route={route} />
        </motion.div>
      </AnimatePresence>
      {showNav && <BottomNav device={device} active={tabFromRoute(route.name)} />}
    </div>
  )
}

function routeKey(route: Route) {
  return JSON.stringify(route)
}

function shellClass(route: Route, loggedIn: boolean) {
  if (!loggedIn || ['welcome', 'login', 'register', 'familyChoice'].includes(route.name)) return ''
  if (route.name === 'home') return 'shell-home'
  if (route.name === 'tasks') return 'shell-tasks'
  if (route.name === 'chat') return 'shell-chat'
  if (['familyTasks', 'familyTask', 'rewards', 'family', 'familyEdit', 'articles', 'articleCategory', 'articleSearch', 'article', 'chats', 'personalTasks'].includes(route.name)) return 'shell-doodle'
  return 'shell-plain'
}

function Confetti({ onDone }: { onDone: () => void }) {
  const bits = useMemo(() => Array.from({ length: 18 }, (_, i) => i), [])
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 19 }} onAnimationEnd={onDone}>
      {bits.map((i) => (
        <motion.span
          key={i}
          initial={{ y: -10, x: 20 + (i * 19) % 340, opacity: 1, rotate: 0 }}
          animate={{ y: 820, rotate: 180, opacity: 0 }}
          transition={{ duration: 1.1, delay: i * 0.03 }}
          style={{
            position: 'absolute',
            width: 8,
            height: 12,
            borderRadius: 2,
            background: ['#f08b78', '#7cbc86', '#f0c56a', '#8ec5e8'][i % 4],
          }}
        />
      ))}
    </div>
  )
}

function Screen({ device, route }: { device: DeviceId; route: Route }) {
  switch (route.name) {
    case 'welcome':
      return <Welcome device={device} />
    case 'login':
      return <Login device={device} />
    case 'register':
      return <Register device={device} />
    case 'familyChoice':
      return <FamilyChoice device={device} />
    case 'createFamily':
      return <CreateFamily device={device} />
    case 'joinFamily':
      return <JoinFamily device={device} />
    case 'home':
      return <Home device={device} />
    case 'tasks':
      return <TasksHub device={device} />
    case 'familyTasks':
      return <FamilyTasks device={device} filter={route.filter ?? 'all'} />
    case 'familyTask':
      return <FamilyTaskDetail device={device} id={route.id} />
    case 'personalTasks':
      return <PersonalTasks device={device} />
    case 'task':
      return <TaskDetail device={device} id={route.id} />
    case 'taskForm':
      return <TaskForm device={device} id={route.id} />
    case 'rewards':
      return <Rewards device={device} />
    case 'rewardForm':
      return <RewardForm device={device} id={route.id} />
    case 'family':
      return <FamilyScreen device={device} />
    case 'familyEdit':
      return <FamilyEdit device={device} />
    case 'invite':
      return <Invite device={device} />
    case 'articles':
      return <Articles device={device} />
    case 'articleCategory':
      return <ArticleCategory device={device} id={route.id} />
    case 'articleSearch':
      return <ArticleSearch device={device} />
    case 'article':
      return <ArticleView device={device} id={route.id} />
    case 'chats':
      return <Chats device={device} />
    case 'chat':
      return <ChatView device={device} id={route.id} />
    case 'profile':
      return <Profile device={device} />
    case 'memberProfile':
      return <MemberProfile device={device} userId={route.userId} />
    case 'notifications':
      return <Notifications device={device} />
    case 'achievements':
      return <Achievements device={device} />
    case 'history':
      return <History device={device} />
    case 'childProgress':
      return <ChildProgress device={device} childId={route.childId} />
    case 'settings':
      return <Settings device={device} />
    default:
      return <Home device={device} />
  }
}

function Header({ device, title, back = true }: { device: DeviceId; title: string; back?: boolean }) {
  const goBack = useAppStore((s) => s.back)
  return (
    <div className="topbar">
      {back && (
        <button className="back-btn" type="button" onClick={() => goBack(device)} aria-label="Назад">
          ‹
        </button>
      )}
      <h1 className="page-title" style={{ fontSize: 26 }}>{title}</h1>
    </div>
  )
}

function Welcome({ device }: { device: DeviceId }) {
  const push = useAppStore((s) => s.push)
  const startDemo = useAppStore((s) => s.startDemo)
  return (
    <div className="welcome">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <h1>Добро<br />пожаловать в<br />приложение<br />“Мая сям’я”!</h1>
        <p className="lead">Выберите пожалуйста<br />действие:</p>
      </motion.div>
      <div className="actions">
        <button className="btn btn-green btn-block" type="button" onClick={() => push(device, { name: 'login' })}>ВОЙТИ</button>
        <button className="btn btn-coral btn-block" type="button" onClick={() => push(device, { name: 'register' })}>ЗАРЕГИСТРИРОВАТЬСЯ</button>
      </div>
      <button className="demo-start" type="button" onClick={() => startDemo(device, 'anna')}>Начать демонстрацию</button>
      <p className="foot">Регистрация обязательна для новых пользователей.</p>
    </div>
  )
}

function Login({ device }: { device: DeviceId }) {
  const login = useAppStore((s) => s.login)
  const back = useAppStore((s) => s.back)
  const [form, setForm] = useState({ login: '', password: '' })
  const [error, setError] = useState('')
  return (
    <div className="auth-screen">
      <button className="back-btn auth-back" type="button" onClick={() => back(device)} aria-label="Назад">‹</button>
      <h1>Вход</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!form.login.trim()) return setError('Введите логин.')
          if (form.password.length < 8) return setError('Пароль должен содержать не менее 8 символов.')
          setError(login(device, form.login, form.password) ?? '')
        }}
      >
        <div className="field">
          <label>Введите логин/условное имя:</label>
          <input value={form.login} onChange={(e) => setForm({ ...form, login: e.target.value })} placeholder="Поле для ввода" />
        </div>
        <div className="field">
          <label>Введите пароль (не менее 8 символов):</label>
          <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Поле для ввода" />
        </div>
        {error && <div className="field error">{error}</div>}
        <button className="btn btn-green btn-block" type="submit" style={{ marginTop: 28 }}>ВОЙТИ</button>
      </form>
      <p className="hint" style={{ marginTop: 'auto' }}>Логин/условное имя должно состоять из латинских букв, цифр и символов . _ -. В пароле ещё можно использовать специальные знаки помимо указанных выше.</p>
    </div>
  )
}

function Register({ device }: { device: DeviceId }) {
  const register = useAppStore((s) => s.register)
  const [form, setForm] = useState({ firstName: '', lastName: '', login: '', password: '', role: 'parent' as Role })
  const [error, setError] = useState('')
  const back = useAppStore((s) => s.back)
  return (
    <div className="auth-screen">
      <button className="back-btn auth-back" type="button" onClick={() => back(device)} aria-label="Назад">‹</button>
      <h1>Регистрация</h1>
      <div className="role-pills">
        <button type="button" className={form.role === 'parent' ? 'on' : ''} onClick={() => setForm({ ...form, role: 'parent' })}>Родитель</button>
        <button type="button" className={form.role === 'child' ? 'on' : ''} onClick={() => setForm({ ...form, role: 'child' })}>Ребёнок</button>
      </div>
      {(['firstName', 'lastName', 'login', 'password'] as const).map((key) => (
        <div className="field" key={key}>
          <label>
            {key === 'firstName' && 'Введите имя:'}
            {key === 'lastName' && 'Введите фамилию:'}
            {key === 'login' && 'Введите логин/условное имя:'}
            {key === 'password' && 'Введите пароль (не менее 8 символов):'}
          </label>
          <input
            type={key === 'password' ? 'password' : 'text'}
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            placeholder="Поле для ввода"
          />
        </div>
      ))}
      {error && <div className="field error">{error}</div>}
      <button
        className="btn btn-coral btn-block"
        type="button"
        onClick={() => setError(register(device, form) ?? '')}
      >
        ЗАРЕГИСТРИРОВАТЬСЯ
      </button>
      <p className="hint" style={{ marginTop: 'auto' }}>Логин/условное имя должно состоять из латинских букв, цифр и символов . _ -. В пароле ещё можно использовать специальные знаки помимо указанных выше.</p>
    </div>
  )
}

function FamilyChoice({ device }: { device: DeviceId }) {
  const push = useAppStore((s) => s.push)
  const continueWithoutFamily = useAppStore((s) => s.continueWithoutFamily)
  const user = useCurrentUser(device)
  return (
    <div className="welcome">
      <button className="back-btn auth-back" type="button" onClick={() => useAppStore.getState().back(device)} aria-label="Назад">‹</button>
      <h1>Давайте<br />знакомиться!</h1>
      <p className="lead">Выберите пожалуйста<br />действие:</p>
      <div className="actions">
        {user?.role === 'parent' && (
          <button className="btn btn-green btn-block" type="button" onClick={() => push(device, { name: 'createFamily' })}>Создать семью</button>
        )}
        <button className="btn btn-gold btn-block" type="button" onClick={() => push(device, { name: 'joinFamily' })}>Вступить в семью</button>
        <button className="btn btn-coral btn-block" type="button" onClick={() => continueWithoutFamily(device)}>Продолжить без семьи</button>
      </div>
      <p className="foot">Семью можно добавить позже в разделе “Сям’я”.</p>
    </div>
  )
}

function CreateFamily({ device }: { device: DeviceId }) {
  const createFamily = useAppStore((s) => s.createFamily)
  const [name, setName] = useState('Сям’я Ивановых')
  const [description, setDescription] = useState('Вместе каждый день')
  const [error, setError] = useState('')
  return (
    <div>
      <Header device={device} title="Создать семью" />
      <div className="field"><label>Название семьи</label><input value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div className="field"><label>Описание</label><input value={description} onChange={(e) => setDescription(e.target.value)} /></div>
      {error && <div className="field error">{error}</div>}
      <button className="btn btn-green btn-block" type="button" onClick={() => setError(createFamily(device, name, description) ?? '')}>Создать</button>
    </div>
  )
}

function JoinFamily({ device }: { device: DeviceId }) {
  const joinFamily = useAppStore((s) => s.joinFamily)
  const [code, setCode] = useState('IVANOV')
  const [error, setError] = useState('')
  return (
    <div>
      <Header device={device} title="Вступить в семью" />
      <div className="field"><label>Код семьи</label><input value={code} onChange={(e) => setCode(e.target.value)} /></div>
      <p className="hint">Введите код, который сообщил создатель семьи.</p>
      {error && <div className="field error">{error}</div>}
      <button className="btn btn-green btn-block" type="button" onClick={() => setError(joinFamily(device, code) ?? '')}>Присоединиться</button>
    </div>
  )
}

function Home({ device }: { device: DeviceId }) {
  const user = useCurrentUser(device)
  const family = useAppStore((s) => s.family)
  const tasks = useAppStore((s) => s.tasks)
  const familyTasks = useAppStore((s) => s.familyTasks)
  const users = useAppStore((s) => s.users)
  const push = useAppStore((s) => s.push)
  if (!user) return <Welcome device={device} />
  const children = users.filter((u) => u.role === 'child' && family?.memberIds.includes(u.id))
  const pending = tasks.filter((t) => t.status === 'pending')
  const myTasks = tasks.filter((t) => t.assigneeId === user.id)
  const hello = user.role === 'child' ? `Привет, ${user.firstName}!` : `Здравствуйте, ${user.firstName}!`
  const homeFamily = familyTasks.filter((t) => t.id.startsWith('fh'))
  const childHomeTasks = ['t2', 't3', 't4'].map((id) => myTasks.find((t) => t.id === id)).filter(Boolean)
  const homework = myTasks.find((t) => t.id === 't1') ?? myTasks.find((t) => t.status !== 'done')
  const childName = children[0]?.firstName ?? 'Артём'

  return (
    <div>
      <div className="logo-row">
        <img src="/assets/logo.png" alt="" />
        <strong>Мая сям’я</strong>
      </div>
      <div className="hero-home">
        <img className="avatar" src="/assets/avatar-default.png" alt="" />
        <div>
          <h2>{hello}{user.role === 'child' && <span className="sparkles"><IconSparkles /></span>}</h2>
          <button className="linkish" type="button" onClick={() => push(device, { name: 'profile' })}>Перейти в профиль</button>
        </div>
      </div>
      <div className="card success-card">
        <h3>Семейный успех:</h3>
        <p>Вы выполняете семейные задания уже</p>
        <div className="success-row">
          <div className="days-pill">{family?.streak ?? 0} дней</div>
          <img src="/assets/icon-calendar.png" alt="" />
        </div>
      </div>
      {user.role === 'child' ? (
        <>
          <div className="card mint-card">
            <h3>Семейные задания:</h3>
            {childHomeTasks.map((t) => t && (
              <button key={t.id} className="check-row" style={{ width: '100%', border: 0, background: 'transparent' }} type="button" onClick={() => push(device, { name: 'task', id: t.id })}>
                <span>{t.title}</span>
                <span className={`check ${t.status === 'done' ? 'on' : ''}`}>{t.status === 'done' ? '✓' : ''}</span>
              </button>
            ))}
          </div>
          <div className="card peach-card">
            <h3>Посмотреть за прогрессом ребенка:</h3>
            <div className="check-row">
              <span>{homework?.title ?? 'Сделать домашнее задание'}</span>
              <span className={`check ${homework?.status === 'done' ? 'on' : ''}`}>{homework?.status === 'done' ? '✓' : ''}</span>
            </div>
            <div className="look-row">
              <button className="btn btn-look" type="button" onClick={() => homework ? push(device, { name: 'task', id: homework.id }) : push(device, { name: 'personalTasks' })}>Посмотреть →</button>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="card mint-card">
            <h3>Семейные задания:</h3>
            {(homeFamily.length ? homeFamily : familyTasks.slice(0, 3)).map((t) => (
              <button key={t.id} className="check-row" style={{ width: '100%', border: 0, background: 'transparent' }} type="button" onClick={() => push(device, { name: 'familyTask', id: t.id })}>
                <span>{t.title}</span>
                <span className={`check ${t.participantIds.every((id) => t.doneIds.includes(id)) ? 'on' : ''}`}>{t.participantIds.every((id) => t.doneIds.includes(id)) ? '✓' : ''}</span>
              </button>
            ))}
          </div>
          <div className="card peach-card">
            <h3>Посмотреть за прогрессом ребенка:</h3>
            <p>{pending[0] ? `${childName} выполнил задание` : `${childName} выполнил задание`}</p>
            <div className="look-row">
              <button className="btn btn-look" type="button" onClick={() => pending[0] ? push(device, { name: 'task', id: pending[0].id }) : push(device, { name: 'childProgress', childId: children[0]?.id ?? 'artem' })}>Посмотреть →</button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function TasksHub({ device }: { device: DeviceId }) {
  const user = useCurrentUser(device)
  const push = useAppStore((s) => s.push)
  return (
    <div>
      <div className="logo-row"><img src="/assets/logo.png" alt="" /><strong>Мая сям’я</strong></div>
      <h1 className="page-title hub-title">Выберите тип задания:</h1>
      <button className="type-card peach" type="button" onClick={() => push(device, { name: 'familyTasks' })}>
        <img className="illust" src="/assets/illust-house.png" alt="" />
        <div><h3>Семейные<br />задания</h3><p>Общие задания<br />для всей семьи</p></div>
        <span className="go">›</span>
      </button>
      <button className="type-card sand" type="button" onClick={() => push(device, { name: 'personalTasks' })}>
        <img className="illust" src="/assets/illust-child.png" alt="" />
        <div>
          <h3>{user?.role === 'parent' ? <>Задания<br />ребенка</> : <>Мои<br />задания</>}</h3>
          <p>{user?.role === 'parent' ? <>Личные задания<br />для вашего ребенка</> : <>Личные задания<br />от родителей</>}</p>
        </div>
        <span className="go">›</span>
      </button>
      <button className="type-card gold" type="button" onClick={() => push(device, { name: 'rewards' })}>
        <img className="illust" src="/assets/illust-trophy.png" alt="" />
        <div>
          <h3>Поощрения</h3>
          <p>{user?.role === 'parent' ? <>Добавьте<br />поощрение<br />для вашего ребенка</> : <>Поощрения от<br />родителей</>}</p>
        </div>
        <span className="go">›</span>
      </button>
    </div>
  )
}

function FamilyTasks({ device, filter }: { device: DeviceId; filter: 'all' | 'active' | 'done' }) {
  const familyTasks = useAppStore((s) => s.familyTasks)
  const push = useAppStore((s) => s.push)
  const user = useCurrentUser(device)
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const createFamilyTask = useAppStore((s) => s.createFamilyTask)
  const list = familyTasks.filter((t) => !t.id.startsWith('fh')).filter((t) => {
    const done = t.participantIds.every((id) => t.doneIds.includes(id))
    if (filter === 'active') return !done
    if (filter === 'done') return done
    return true
  })
  return (
    <div>
      <Header device={device} title="Семейные задания" />
      <div className="seg">
        <button className={filter === 'all' ? 'on' : ''} type="button" onClick={() => push(device, { name: 'familyTasks', filter: 'all' })}>Все</button>
        <button className={filter === 'active' ? 'on' : ''} type="button" onClick={() => push(device, { name: 'familyTasks', filter: 'active' })}>Активные</button>
        <button className={filter === 'done' ? 'on' : ''} type="button" onClick={() => push(device, { name: 'familyTasks', filter: 'done' })}>Выполненные</button>
      </div>
      {list.length === 0 && <div className="empty">В этом списке пока нет заданий.</div>}
      {list.map((t) => {
        const done = t.participantIds.every((id) => t.doneIds.includes(id))
        return (
          <button key={t.id} className={`list-card ${done ? 'done-card' : ''}`} type="button" onClick={() => push(device, { name: 'familyTask', id: t.id })}>
            <img className="thumb" src={t.icon} alt="" />
            <div>
              <h3>{t.title}</h3>
              <div className="due"><IconClock /> {t.dueLabel}</div>
            </div>
            <span className={`check ${done ? 'on' : ''}`} style={{ marginLeft: 'auto' }}>{done ? '✓' : ''}</span>
          </button>
        )
      })}
      {user?.role === 'parent' && (
        <div className="fab">
          <button className="btn btn-green" type="button" onClick={() => setOpen(true)}>+ Добавить задание</button>
        </div>
      )}
      {open && (
        <div className="card" style={{ marginTop: 12 }}>
          <div className="field"><label>Новое семейное задание</label><input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <button className="btn btn-green btn-block" type="button" onClick={() => { createFamilyTask(title, ''); setOpen(false); setTitle('') }}>Сохранить</button>
        </div>
      )}
    </div>
  )
}

function FamilyTaskDetail({ device, id }: { device: DeviceId; id: string }) {
  const task = useAppStore((s) => s.familyTasks.find((t) => t.id === id))
  const user = useCurrentUser(device)
  const toggle = useAppStore((s) => s.toggleFamilyParticipation)
  if (!task || !user) return <div className="empty">Задание не найдено.</div>
  return (
    <div>
      <Header device={device} title="Детали задания" />
      <div className="detail-hero">
        <img src={task.icon === '/assets/task-broom.png' ? '/assets/task-broom-lg.png' : task.icon} alt="" />
        <div>
          <h2>{task.title}</h2>
          <span className="badge">{task.category}</span>
        </div>
      </div>
      <div className="card info-card">
        <div className="info-row"><span className="info-ico"><IconCalendar /></span><div><strong>Срок выполнения</strong><span>{task.dueLabel}, до 21:00</span></div></div>
        <div className="info-row"><span className="info-ico"><IconRepeat /></span><div><strong>Повторение</strong><span>{task.repeat}</span></div></div>
        <div className="info-row"><span className="info-ico"><IconStar /></span><div><strong>Награда</strong><span>+ {task.points} баллов</span></div></div>
      </div>
      <div className="card info-card" style={{ marginTop: 12 }}>
        <div className="info-row">
          <span className="info-ico"><IconClipboard /></span>
          <div>
            <strong>Описание</strong>
            <span>{task.description}</span>
          </div>
        </div>
      </div>
      <button className="btn btn-green btn-block" style={{ marginTop: 28 }} type="button" onClick={() => toggle(task.id, user.id)}>
        {task.doneIds.includes(user.id) ? 'Снять отметку' : '✓ Отметить выполненным'}
      </button>
    </div>
  )
}

function PersonalTasks({ device }: { device: DeviceId }) {
  const user = useCurrentUser(device)
  const tasks = useAppStore((s) => s.tasks)
  const users = useAppStore((s) => s.users)
  const push = useAppStore((s) => s.push)
  const list = user?.role === 'child' ? tasks.filter((t) => t.assigneeId === user.id) : tasks
  return (
    <div>
      <Header device={device} title={user?.role === 'parent' ? 'Задания ребёнка' : 'Мои задания'} />
      {list.length === 0 && <div className="empty">Заданий пока нет.</div>}
      {list.map((t) => (
        <button key={t.id} className="list-card" type="button" onClick={() => push(device, { name: 'task', id: t.id })}>
          <img className="thumb" src="/assets/illust-child.png" alt="" />
          <div>
            <h3>{t.title}</h3>
            <p>{users.find((u) => u.id === t.assigneeId)?.firstName} · {t.dueLabel} · {t.points} баллов</p>
            <span className="badge">{statusLabel(t.status)}</span>
          </div>
        </button>
      ))}
      {user?.role === 'parent' && (
        <div className="fab"><button className="btn btn-green" type="button" onClick={() => push(device, { name: 'taskForm' })}>+ Добавить задание</button></div>
      )}
    </div>
  )
}

function TaskDetail({ device, id }: { device: DeviceId; id: string }) {
  const task = useAppStore((s) => s.tasks.find((t) => t.id === id))
  const users = useAppStore((s) => s.users)
  const user = useCurrentUser(device)
  const submitTask = useAppStore((s) => s.submitTask)
  const confirmTask = useAppStore((s) => s.confirmTask)
  const returnTask = useAppStore((s) => s.returnTask)
  const deleteTask = useAppStore((s) => s.deleteTask)
  const markTaskProgress = useAppStore((s) => s.markTaskProgress)
  const push = useAppStore((s) => s.push)
  const back = useAppStore((s) => s.back)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  if (!task || !user) return <div className="empty">Задание не найдено.</div>
  const child = users.find((u) => u.id === task.assigneeId)
  return (
    <div>
      <Header device={device} title="Детали задания" />
      <div className="card">
        <h2 style={{ marginTop: 0 }}>{task.title}</h2>
        <span className="badge">{statusLabel(task.status)}</span>
        <p>Исполнитель: {child?.firstName}</p>
        <p>Срок: {task.dueLabel}</p>
        <p>Награда: + {task.points} баллов</p>
        <p>{task.description}</p>
        {task.comment && <p>Комментарий родителя: {task.comment}</p>}
      </div>
      {error && <div className="field error">{error}</div>}
      {user.role === 'child' && task.assigneeId === user.id && task.status !== 'done' && task.status !== 'pending' && (
        <>
          {task.status === 'new' && <button className="btn btn-ghost btn-block" type="button" onClick={() => markTaskProgress(task.id, user.id)}>Взять в работу</button>}
          <button className="btn btn-green btn-block" style={{ marginTop: 10 }} type="button" onClick={() => setError(submitTask(task.id, user.id) ?? '')}>✓ Выполнено</button>
        </>
      )}
      {user.role === 'parent' && task.status === 'pending' && (
        <>
          <button className="btn btn-green btn-block" type="button" onClick={() => setError(confirmTask(task.id, user.id) ?? '')}>Подтвердить выполнение</button>
          <div className="field" style={{ marginTop: 12 }}><label>Комментарий для доработки</label><textarea value={comment} onChange={(e) => setComment(e.target.value)} /></div>
          <button className="btn btn-coral btn-block" type="button" onClick={() => setError(returnTask(task.id, user.id, comment) ?? '')}>Вернуть на доработку</button>
        </>
      )}
      {user.role === 'parent' && (
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button className="btn btn-ghost" type="button" onClick={() => push(device, { name: 'taskForm', id: task.id })}>Изменить</button>
          <button className="btn btn-coral" type="button" onClick={() => { deleteTask(task.id); back(device) }}>Удалить</button>
        </div>
      )}
    </div>
  )
}

function TaskForm({ device, id }: { device: DeviceId; id?: string }) {
  const user = useCurrentUser(device)
  const users = useAppStore((s) => s.users)
  const family = useAppStore((s) => s.family)
  const existing = useAppStore((s) => s.tasks.find((t) => t.id === id))
  const createTask = useAppStore((s) => s.createTask)
  const updateTask = useAppStore((s) => s.updateTask)
  const back = useAppStore((s) => s.back)
  const children = users.filter((u) => u.role === 'child' && family?.memberIds.includes(u.id))
  const [form, setForm] = useState({
    title: existing?.title ?? 'Помочь приготовить ужин',
    description: existing?.description ?? 'Помочь родителям приготовить ужин и накрыть на стол.',
    assigneeId: existing?.assigneeId ?? children[0]?.id ?? 'artem',
    dueLabel: existing?.dueLabel ?? 'Сегодня',
    dueAt: existing?.dueAt ?? '2026-12-27',
    points: existing?.points ?? 20,
  })
  const [error, setError] = useState('')
  if (user?.role !== 'parent') return <div className="empty">Создавать задания может только родитель.</div>
  return (
    <div>
      <Header device={device} title={id ? 'Изменить задание' : 'Новое задание'} />
      <div className="field"><label>Название</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
      <div className="field"><label>Описание</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
      <div className="field">
        <label>Исполнитель</label>
        <select value={form.assigneeId} onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}>
          {children.map((c) => <option key={c.id} value={c.id}>{c.firstName}</option>)}
        </select>
      </div>
      <div className="field"><label>Срок</label><input value={form.dueLabel} onChange={(e) => setForm({ ...form, dueLabel: e.target.value })} /></div>
      <div className="field"><label>Баллы</label><input type="number" value={form.points} onChange={(e) => setForm({ ...form, points: Number(e.target.value) })} /></div>
      {error && <div className="field error">{error}</div>}
      <button
        className="btn btn-green btn-block"
        type="button"
        onClick={() => {
          const err = id
            ? updateTask(id, form)
            : createTask({ ...form, creatorId: user.id })
          if (err) setError(err)
          else back(device)
        }}
      >
        Сохранить задание
      </button>
    </div>
  )
}

function Rewards({ device }: { device: DeviceId }) {
  const user = useCurrentUser(device)
  const rewards = useAppStore((s) => s.rewards)
  const requests = useAppStore((s) => s.rewardRequests)
  const users = useAppStore((s) => s.users)
  const requestReward = useAppStore((s) => s.requestReward)
  const confirmReward = useAppStore((s) => s.confirmReward)
  const rejectReward = useAppStore((s) => s.rejectReward)
  const push = useAppStore((s) => s.push)
  const [error, setError] = useState('')
  if (!user) return null
  const pending = requests.filter((r) => r.status === 'pending')
  return (
    <div>
      <div className="logo-row"><img src="/assets/logo.png" alt="" /><strong>Мая сям’я</strong></div>
      <Header device={device} title="Поощрения" />
      {user.role === 'parent' && <p className="hint" style={{ marginTop: -8, marginBottom: 12 }}>Создавайте награды и поощряйте ребенка</p>}
      <div className="reward-banner">
        <img src="/assets/illust-trophy-week.png" alt="" />
        {user.role === 'child' ? (
          <strong>У тебя {user.points} баллов</strong>
        ) : (
          <div><div className="muted">Выдано за неделю:</div><strong>5 поощрений</strong></div>
        )}
      </div>
      {user.role === 'parent' && pending.map((req) => {
        const reward = rewards.find((r) => r.id === req.rewardId)
        const child = users.find((u) => u.id === req.childId)
        return (
          <div className="card" key={req.id} style={{ marginBottom: 12 }}>
            <strong>Запрос: {child?.firstName}</strong>
            <p>{reward?.title} · {reward?.cost} баллов</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-green btn-sm" type="button" onClick={() => setError(confirmReward(req.id, user.id) ?? '')}>Подтвердить</button>
              <button className="btn btn-coral btn-sm" type="button" onClick={() => setError(rejectReward(req.id, user.id) ?? '')}>Отклонить</button>
            </div>
          </div>
        )
      })}
      {rewards.map((r) => {
        const req = requests.find((x) => x.rewardId === r.id && x.childId === user.id && x.status === 'pending')
        const lack = user.role === 'child' ? Math.max(0, r.cost - user.points) : 0
        return (
          <div className="reward-card" key={r.id}>
            <img className="thumb" src={r.icon} alt="" />
            <div className="reward-body">
              <strong>{r.title}</strong>
              <p className="hint">{r.description}</p>
              <div className="star-cost"><IconStar /> {r.cost} баллов</div>
              {req && <div className="badge">Запрос отправлен</div>}
            </div>
            <div className="reward-side">
              {user.role === 'parent' ? (
                r.id === 'r3' ? <span className="badge">✓ Активно</span> : (
                  <button className="edit-chip" type="button" onClick={() => push(device, { name: 'rewardForm', id: r.id })}>✎ Изменить</button>
                )
              ) : lack > 0 ? (
                <span className="lack-chip">Не хватает {lack} баллов</span>
              ) : (
                <button className="get-btn" disabled={Boolean(req)} type="button" onClick={() => setError(requestReward(r.id, user.id) ?? '')}>Получить</button>
              )}
            </div>
          </div>
        )
      })}
      {error && <div className="field error">{error}</div>}
      {user.role === 'parent' && (
        <div className="fab"><button className="btn btn-green" type="button" onClick={() => push(device, { name: 'rewardForm' })}>+ Добавить поощрение</button></div>
      )}
    </div>
  )
}

function RewardForm({ device, id }: { device: DeviceId; id?: string }) {
  const existing = useAppStore((s) => s.rewards.find((r) => r.id === id))
  const createReward = useAppStore((s) => s.createReward)
  const updateReward = useAppStore((s) => s.updateReward)
  const back = useAppStore((s) => s.back)
  const [form, setForm] = useState({
    title: existing?.title ?? '',
    description: existing?.description ?? '',
    cost: existing?.cost ?? 50,
    icon: existing?.icon ?? '/assets/rew-movie.png',
  })
  const [error, setError] = useState('')
  return (
    <div>
      <Header device={device} title={id ? 'Изменить поощрение' : 'Новое поощрение'} />
      <div className="field"><label>Название</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
      <div className="field"><label>Описание</label><input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
      <div className="field"><label>Стоимость в баллах</label><input type="number" value={form.cost} onChange={(e) => setForm({ ...form, cost: Number(e.target.value) })} /></div>
      {error && <div className="field error">{error}</div>}
      <button className="btn btn-green btn-block" type="button" onClick={() => {
        const err = id ? updateReward(id, form) : createReward(form)
        if (err) setError(err)
        else back(device)
      }}>Сохранить</button>
    </div>
  )
}

function FamilyScreen({ device }: { device: DeviceId }) {
  const family = useAppStore((s) => s.family)
  const users = useAppStore((s) => s.users)
  const user = useCurrentUser(device)
  const push = useAppStore((s) => s.push)
  const achievements = useAppStore((s) => s.achievements)
  if (!family) {
    return (
      <div>
        <Header device={device} title="Сям’я" back={false} />
        <div className="empty">Семья ещё не создана.</div>
        <button className="btn btn-green btn-block" type="button" onClick={() => push(device, { name: 'familyChoice' })}>Добавить семью</button>
      </div>
    )
  }
  const members = users.filter((u) => family.memberIds.includes(u.id))
  const ordered = [...members].sort((a, b) => Number(a.role === 'parent') - Number(b.role === 'parent'))
  return (
    <div>
      <div className="logo-row"><img src="/assets/logo.png" alt="" /><strong>Мая сям’я</strong></div>
      <div className="topbar">
        <button className="back-btn" type="button" onClick={() => useAppStore.getState().back(device)} aria-label="Назад">‹</button>
        <span style={{ flex: 1 }} />
        {user?.role === 'parent' && <button className="icon-btn" type="button" onClick={() => push(device, { name: 'familyEdit' })} aria-label="Изменить"><IconPencil /></button>}
      </div>
      <div className="family-hero">
        <img src="/assets/illust-house-lg.png" alt="" />
        <h1>{family.name}</h1>
        <p>{family.description}</p>
      </div>
      <div className="card progress-card">
        <img src="/assets/icon-progress-cal.png" alt="" />
        <div className="progress-meta">
          <strong>Семейный прогресс</strong>
          <div className="hint">За эту неделю</div>
          <div className="progress-line">
            <div className="progress"><span style={{ width: `${(family.weeklyDone / family.weeklyTotal) * 100}%` }} /></div>
            <strong>{family.weeklyDone}/{family.weeklyTotal}</strong>
          </div>
        </div>
        <span className="badge">✓ {family.weeklyDone} заданий</span>
      </div>
      <div className="topbar" style={{ marginTop: 12 }}>
        <strong>Участники семьи</strong>
        {user?.role === 'parent' && <button className="invite-btn" style={{ marginLeft: 'auto' }} type="button" onClick={() => push(device, { name: 'invite' })}>+ Пригласить</button>}
      </div>
      {ordered.map((m) => (
        <button key={m.id} className="member" style={{ width: '100%', border: 0 }} type="button" onClick={() => {
          if (m.id === user?.id) push(device, { name: 'profile' })
          else if (m.role === 'child' && user?.role === 'parent') push(device, { name: 'childProgress', childId: m.id })
          else push(device, { name: 'memberProfile', userId: m.id })
        }}>
          <img src={m.avatar} alt="" />
          <div>
            <strong>{m.role === 'parent' && m.id === 'anna' ? 'Мама' : m.role === 'parent' && m.id === 'alexander' ? 'Папа' : m.firstName}</strong>
            <div className="hint">{m.role === 'parent' ? 'Родитель' : 'Ребенок'}</div>
          </div>
          {m.role === 'child' ? <span className="points-chip"><IconStar /> {m.points} баллов</span> : <span style={{ marginLeft: 'auto', fontSize: 22 }}>›</span>}
        </button>
      ))}
      <div className="topbar"><strong>Семейные достижения</strong><button className="see-all" style={{ marginLeft: 'auto', border: 0, background: 'transparent' }} type="button" onClick={() => push(device, { name: 'achievements' })}>Смотреть все ›</button></div>
      <div className="ach-row">
        {achievements.slice(0, 3).map((a) => (
          <div className="ach" key={a.id}><img src={a.icon} alt="" />{a.title}</div>
        ))}
      </div>
    </div>
  )
}

function FamilyEdit({ device }: { device: DeviceId }) {
  const family = useAppStore((s) => s.family)
  const users = useAppStore((s) => s.users)
  const updateFamily = useAppStore((s) => s.updateFamily)
  const removeMember = useAppStore((s) => s.removeMember)
  const push = useAppStore((s) => s.push)
  const back = useAppStore((s) => s.back)
  const [name, setName] = useState(family?.name ?? '')
  const [description, setDescription] = useState(family?.description ?? '')
  if (!family) return null
  return (
    <div>
      <Header device={device} title="Изменение семьи" />
      <div className="edit-top">
        <div style={{ position: 'relative' }}>
          <img src="/assets/illust-house-lg.png" alt="" />
          <button className="round-ico" type="button" style={{ position: 'absolute', right: -4, bottom: 8 }} aria-label="Изменить изображение"><IconPencil /></button>
        </div>
        <div className="edit-fields">
          <div className="field"><label>Название семьи</label><input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="field"><label>Описание (необязательно)</label><input value={description} onChange={(e) => setDescription(e.target.value)} /></div>
        </div>
      </div>
      <strong>Участники семьи</strong>
      {users.filter((u) => family.memberIds.includes(u.id)).map((m) => (
        <div className="member" key={m.id}>
          <img src={m.avatar} alt="" />
          <div><strong>{m.role === 'parent' && m.id === 'anna' ? 'Мама' : m.role === 'parent' && m.id === 'alexander' ? 'Папа' : m.firstName}</strong><div className="hint">{m.role === 'parent' ? 'Родитель' : 'Ребенок'}</div></div>
          <button className="round-ico" type="button" aria-label="Изменить"><IconPencil /></button>
          <button className="round-ico" type="button" onClick={() => removeMember(m.id)} aria-label="Удалить"><IconTrash /></button>
        </div>
      ))}
      <button className="btn btn-ghost btn-block" type="button" onClick={() => push(device, { name: 'invite' })}>+ Добавить участника</button>
      <button className="btn btn-green btn-block" style={{ marginTop: 10 }} type="button" onClick={() => { updateFamily(name, description); back(device) }}>✓ Сохранить изменения</button>
      <button className="btn btn-ghost btn-block" style={{ marginTop: 8 }} type="button" onClick={() => back(device)}>Отменить</button>
    </div>
  )
}

function Invite({ device }: { device: DeviceId }) {
  const family = useAppStore((s) => s.family)
  const addMember = useAppStore((s) => s.addMember)
  const [name, setName] = useState('')
  const [role, setRole] = useState<Role>('child')
  const [error, setError] = useState('')
  return (
    <div>
      <Header device={device} title="Пригласить" />
      <div className="card"><strong>Код семьи:</strong> {family?.code}</div>
      <div className="field"><label>Имя участника</label><input value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div className="role-pills">
        <button type="button" className={role === 'parent' ? 'on' : ''} onClick={() => setRole('parent')}>Родитель</button>
        <button type="button" className={role === 'child' ? 'on' : ''} onClick={() => setRole('child')}>Ребёнок</button>
      </div>
      {error && <div className="field error">{error}</div>}
      <button className="btn btn-green btn-block" type="button" onClick={() => setError(addMember(name, role) ?? '')}>Добавить</button>
    </div>
  )
}

function Articles({ device }: { device: DeviceId }) {
  const push = useAppStore((s) => s.push)
  const favorites = useAppStore((s) => s.favorites)
  const toggleFavorite = useAppStore((s) => s.toggleFavorite)
  const [tab, setTab] = useState<'cats' | 'all' | 'fav'>('cats')
  const list = tab === 'fav' ? ARTICLES.filter((a) => favorites.includes(a.id)) : ARTICLES
  return (
    <div>
      <div className="articles-head">
        <div>
          <h1>Статьи</h1>
          <p className="hint">Полезные материалы<br />для всей семьи</p>
        </div>
        <img src="/assets/illust-books.png" alt="" />
        <button className="icon-btn" type="button" onClick={() => push(device, { name: 'articleSearch' })} aria-label="Поиск"><IconSearch /></button>
      </div>
      <div className="seg">
        <button className={tab === 'cats' ? 'on' : ''} type="button" onClick={() => setTab('cats')}>Категории</button>
        <button className={tab === 'all' ? 'on' : ''} type="button" onClick={() => setTab('all')}>Все статьи</button>
        <button className={tab === 'fav' ? 'on' : ''} type="button" onClick={() => setTab('fav')}>Избранное</button>
      </div>
      {tab === 'cats' && (
        <>
          <div className="section-title">Категории</div>
          <div className="cats" style={{ margin: '10px 0 16px' }}>
            {CATEGORIES.map((c) => (
              <button key={c.id} className="cat" type="button" onClick={() => push(device, { name: 'articleCategory', id: c.id })}>
                <img src={c.icon} alt="" />{c.title}<span style={{ marginLeft: 'auto' }}>›</span>
              </button>
            ))}
          </div>
          <div className="topbar"><strong>Актуальные статьи</strong><button className="see-all" style={{ marginLeft: 'auto', border: 0, background: 'transparent' }} type="button" onClick={() => setTab('all')}>Смотреть все ›</button></div>
        </>
      )}
      {(tab !== 'cats' ? list : ARTICLES.slice(0, 2)).map((a) => (
        <div className="list-card" key={a.id}>
          <button type="button" onClick={() => push(device, { name: 'article', id: a.id })} style={{ display: 'flex', gap: 12, border: 0, background: 'transparent', textAlign: 'left', flex: 1 }}>
            <img className="thumb" src={a.icon} alt="" />
            <div><h3>{a.title}</h3><p style={{ display: 'flex', alignItems: 'center', gap: 4 }}><IconClock /> {a.minutes} мин чтения</p></div>
          </button>
          <button className={`heart ${favorites.includes(a.id) ? 'on' : ''}`} type="button" onClick={() => toggleFavorite(a.id)} aria-label="Избранное"><IconHeart filled={favorites.includes(a.id)} /></button>
        </div>
      ))}
      {tab === 'fav' && list.length === 0 && <div className="empty">В избранном пока пусто.</div>}
    </div>
  )
}

function ArticleCategory({ device, id }: { device: DeviceId; id: string }) {
  const cat = CATEGORIES.find((c) => c.id === id)
  const push = useAppStore((s) => s.push)
  const favorites = useAppStore((s) => s.favorites)
  const toggleFavorite = useAppStore((s) => s.toggleFavorite)
  const [tab, setTab] = useState<'all' | 'popular' | 'new'>('all')
  const list = ARTICLES.filter((a) => a.category === id).filter((a) => tab === 'popular' ? a.popular : tab === 'new' ? a.isNew : true)
  return (
    <div>
      <Header device={device} title={cat?.title ?? 'Категория'} />
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
        <img src="/assets/illust-family-read.png" alt="" style={{ width: 108 }} />
        <div><strong style={{ fontSize: 22 }}>{cat?.title}</strong><p className="hint">Полезные материалы о развитии и воспитании детей</p></div>
      </div>
      <div className="seg">
        <button className={tab === 'all' ? 'on' : ''} type="button" onClick={() => setTab('all')}>Все</button>
        <button className={tab === 'popular' ? 'on' : ''} type="button" onClick={() => setTab('popular')}>Популярные</button>
        <button className={tab === 'new' ? 'on' : ''} type="button" onClick={() => setTab('new')}>Новые</button>
      </div>
      {list.map((a) => (
        <div className="list-card" key={a.id}>
          <button type="button" onClick={() => push(device, { name: 'article', id: a.id })} style={{ display: 'flex', gap: 12, border: 0, background: 'transparent', textAlign: 'left', flex: 1 }}>
            <img className="thumb" src={a.icon} alt="" />
            <div>
              <h3>{a.title}</h3>
              <p>{a.excerpt}</p>
              <span className="badge">{a.tag}</span> <span className="hint" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><IconClock /> {a.minutes} мин</span>
            </div>
          </button>
          <button className={`heart ${favorites.includes(a.id) ? 'on' : ''}`} type="button" onClick={() => toggleFavorite(a.id)} aria-label="Избранное"><IconHeart filled={favorites.includes(a.id)} /></button>
        </div>
      ))}
    </div>
  )
}

function ArticleSearch({ device }: { device: DeviceId }) {
  const [q, setQ] = useState('Доверие')
  const push = useAppStore((s) => s.push)
  const favorites = useAppStore((s) => s.favorites)
  const toggleFavorite = useAppStore((s) => s.toggleFavorite)
  const list = ARTICLES.filter((a) => `${a.title} ${a.excerpt} ${a.tag}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <Header device={device} title="Поиск статей" />
      <div className="search">
        <IconSearch />
        <input value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="icon-btn" type="button" onClick={() => setQ('')}>×</button>
      </div>
      <p className="hint">Найдено: {list.length} статьи</p>
      {list.map((a) => (
        <div className="list-card" key={a.id}>
          <button type="button" onClick={() => push(device, { name: 'article', id: a.id })} style={{ display: 'flex', gap: 12, border: 0, background: 'transparent', textAlign: 'left', flex: 1 }}>
            <img className="thumb" src={a.icon} alt="" />
            <div><h3>{a.title}</h3><p>{a.excerpt}</p><span className="badge">{a.tag}</span></div>
          </button>
          <button className={`heart ${favorites.includes(a.id) ? 'on' : ''}`} type="button" onClick={() => toggleFavorite(a.id)} aria-label="Избранное"><IconHeart filled={favorites.includes(a.id)} /></button>
        </div>
      ))}
    </div>
  )
}

function ArticleView({ device, id }: { device: DeviceId; id: string }) {
  const article = ARTICLES.find((a) => a.id === id)
  const favorites = useAppStore((s) => s.favorites)
  const toggleFavorite = useAppStore((s) => s.toggleFavorite)
  if (!article) return <div className="empty">Статья не найдена.</div>
  return (
    <div>
      <div className="topbar">
        <Header device={device} title="Статья" />
        <button className={`heart ${favorites.includes(article.id) ? 'on' : ''}`} type="button" onClick={() => toggleFavorite(article.id)} aria-label="Избранное"><IconHeart filled={favorites.includes(article.id)} /></button>
        <button className="icon-btn" type="button" aria-label="Поделиться"><IconShare /></button>
      </div>
      <div className="article-sheet article-body">
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span className="badge">{article.tag}</span>
          <span className="hint" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><IconClock /> {article.minutes} мин</span>
        </div>
        <h2>{article.title}</h2>
        <img src={article.id === 'trust' ? '/assets/art-hero-trust.png' : article.icon} alt="" style={{ width: '100%', maxHeight: 180, objectFit: 'contain' }} />
        {article.body.slice(0, 2).map((p) => <p key={p}>{p}</p>)}
        <div className="badge" style={{ margin: '8px 0' }}>Почему доверие так важно?</div>
        {article.body.slice(2, 3).map((p) => <p key={p}>{p}</p>)}
        <div className="tip-card card"><img src="/assets/art-bulb.png" alt="" style={{ width: 42 }} /><div><strong>Совет</strong><p style={{ margin: '4px 0 0' }}>{article.tip}</p></div></div>
      </div>
    </div>
  )
}

function Chats({ device }: { device: DeviceId }) {
  const chats = useAppStore((s) => s.chats)
  const push = useAppStore((s) => s.push)
  const [q, setQ] = useState('')
  const list = chats.filter((c) => c.title.toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Чаты</h1>
          <p className="hint">Общение, поддержка<br />и ответы на важные вопросы</p>
        </div>
        <img src="/assets/illust-chats.png" alt="" style={{ width: 108 }} />
      </div>
      <div className="search"><IconSearch /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск чатов..." /></div>
      {list.filter((c) => c.kind !== 'bot').map((c) => (
        <button key={c.id} className="list-card" type="button" onClick={() => push(device, { name: 'chat', id: c.id })}>
          <img className="thumb" src={c.avatar} alt="" style={{ borderRadius: 18 }} />
          <div>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{c.title} {c.locked ? <IconLock /> : null}</h3>
            <p>{c.kind === 'psych' ? 'Анонимно • Задайте вопрос и получите поддержку' : c.subtitle}</p>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
            <span className="chat-time">{c.id === 'family' ? '10:24' : c.id === 'parent' ? 'Вчера' : 'Пн'}</span>
            {c.unread > 0 && <span className="unread">{c.unread}</span>}
          </div>
        </button>
      ))}
    </div>
  )
}

function authorAvatar(authorId: string, users: { id: string; avatar: string }[]) {
  if (authorId === 'anna') return '/assets/avatar-mama-chat.png'
  if (authorId === 'alexander') return '/assets/avatar-papa-chat.png'
  if (authorId === 'artem') return '/assets/avatar-artem.png'
  if (authorId === 'psych') return '/assets/avatar-psych.png'
  if (authorId === 'bot') return '/assets/illust-chats.png'
  return users.find((u) => u.id === authorId)?.avatar ?? '/assets/avatar-default.png'
}

function ChatView({ device, id }: { device: DeviceId; id: string }) {
  const chat = useAppStore((s) => s.chats.find((c) => c.id === id))
  const allMessages = useAppStore((s) => s.messages)
  const messages = allMessages.filter((m) => m.chatId === id)
  const users = useAppStore((s) => s.users)
  const family = useAppStore((s) => s.family)
  const user = useCurrentUser(device)
  const sendMessage = useAppStore((s) => s.sendMessage)
  const markChatRead = useAppStore((s) => s.markChatRead)
  const goBack = useAppStore((s) => s.back)
  const [text, setText] = useState('')
  useEffect(() => { markChatRead(id) }, [id, markChatRead])
  if (!chat || !user) return null
  const subtitle = chat.kind === 'family'
    ? `${family?.memberIds.length ?? 3} участника`
    : chat.kind === 'psych'
      ? 'Анонимный чат'
      : chat.subtitle
  return (
    <div className="chat-view">
      <div className="chat-head">
        <button className="back-btn" type="button" onClick={() => goBack(device)} aria-label="Назад">‹</button>
        <img src={chat.kind === 'family' ? '/assets/avatar-family-chat.png' : chat.avatar} alt="" />
        <div style={{ flex: 1 }}>
          <strong>{chat.title}</strong>
          <span>{subtitle}</span>
        </div>
        <button className="icon-btn" type="button" aria-label="О чате"><IconInfo /></button>
      </div>
      {(chat.kind === 'psych' || chat.kind === 'bot') && (
        <div className="banner">Демонстрационный чат. Ответы подготовлены заранее и не являются консультацией настоящего специалиста.</div>
      )}
      {chat.kind === 'bot' && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
          {BOT_QUESTIONS.map((q) => (
            <button key={q} className="btn btn-ghost btn-sm" type="button" onClick={() => sendMessage(chat.id, user.id, q)}>{q}</button>
          ))}
        </div>
      )}
      <div className="chat-scroll">
        <div className="chat-day">Сегодня</div>
        {messages.map((m) => {
          const mine = m.authorId === user.id || m.authorId === 'guest'
          return (
            <motion.div key={m.id} className={`msg-row ${mine ? 'mine' : ''}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              {!mine && <img className="msg-ava" src={authorAvatar(m.authorId, users)} alt="" />}
              <div className={`chat-bubble ${mine ? 'mine' : 'theirs'}`}>
                {!mine && <div style={{ color: m.authorId === 'alexander' ? '#5b8f64' : '#d07a4a', fontSize: 13 }}>{m.authorName}</div>}
                {m.text}
                <div className="chat-meta">{formatTime(m.createdAt)} {mine ? '✓✓' : ''}</div>
              </div>
            </motion.div>
          )
        })}
      </div>
      <div className="composer">
        <button className="icon-btn" type="button" aria-label="Вложение"><IconClip /></button>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Написать сообщение..." onKeyDown={(e) => { if (e.key === 'Enter') { sendMessage(chat.id, user.id, text); setText('') } }} />
        <button className="send" type="button" onClick={() => { sendMessage(chat.id, user.id, text); setText('') }} aria-label="Отправить"><IconSend /></button>
      </div>
    </div>
  )
}

function memberLabel(member: { id: string; role: Role; firstName: string }) {
  if (member.role === 'parent' && member.id === 'anna') return 'Мама'
  if (member.role === 'parent' && member.id === 'alexander') return 'Папа'
  return member.firstName
}

function Profile({ device }: { device: DeviceId }) {
  const user = useCurrentUser(device)
  const family = useAppStore((s) => s.family)
  const push = useAppStore((s) => s.push)
  const logout = useAppStore((s) => s.logout)
  if (!user) return null
  return (
    <div>
      <Header device={device} title="Профиль" />
      <div className="card" style={{ textAlign: 'center' }}>
        <img className="avatar" src={user.avatar || '/assets/avatar-default.png'} alt="" style={{ margin: '0 auto 8px' }} />
        <h2>{user.firstName} {user.lastName}</h2>
        <p>{user.role === 'parent' ? 'Родитель' : `Ребёнок${user.age ? `, ${user.age} лет` : ''}`}</p>
        <p>{family?.name ?? 'Без семьи'}</p>
        {user.role === 'child' && <strong>{user.points} баллов</strong>}
      </div>
      <button className="list-card" type="button" onClick={() => push(device, { name: 'notifications' })}>Уведомления</button>
      <button className="list-card" type="button" onClick={() => push(device, { name: 'achievements' })}>Достижения</button>
      {user.role === 'child' && <button className="list-card" type="button" onClick={() => push(device, { name: 'history' })}>История баллов</button>}
      <button className="list-card" type="button" onClick={() => push(device, { name: 'settings' })}>Настройки уведомлений</button>
      <button className="btn btn-coral btn-block" type="button" onClick={() => logout(device)}>Выйти из аккаунта</button>
    </div>
  )
}

function MemberProfile({ device, userId }: { device: DeviceId; userId: string }) {
  const member = useAppStore((s) => s.users.find((u) => u.id === userId))
  const family = useAppStore((s) => s.family)
  if (!member) return <div className="empty">Участник не найден.</div>
  return (
    <div>
      <Header device={device} title="Профиль" />
      <div className="card" style={{ textAlign: 'center' }}>
        <img className="avatar" src={member.avatar || '/assets/avatar-default.png'} alt="" style={{ margin: '0 auto 8px' }} />
        <h2>{member.firstName} {member.lastName}</h2>
        <p>{member.role === 'parent' ? `${memberLabel(member)} · Родитель` : `Ребёнок${member.age ? `, ${member.age} лет` : ''}`}</p>
        <p>{family?.name ?? 'Без семьи'}</p>
        {member.role === 'child' && <strong>{member.points} баллов</strong>}
      </div>
    </div>
  )
}

function Notifications({ device }: { device: DeviceId }) {
  const user = useCurrentUser(device)
  const notifications = useAppStore((s) => s.notifications)
  const mark = useAppStore((s) => s.markNotificationsRead)
  const push = useAppStore((s) => s.push)
  if (!user) return null
  const list = notifications.filter((n) => n.userId === user.id)
  return (
    <div>
      <Header device={device} title="Уведомления" />
      <button className="btn btn-ghost btn-block" type="button" onClick={() => mark(user.id)}>Отметить все прочитанными</button>
      {list.length === 0 && <div className="empty">Новых уведомлений нет.</div>}
      {list.map((n) => (
        <button key={n.id} className="list-card" type="button" onClick={() => n.route && push(device, n.route)}>
          <div><h3>{n.title}</h3><p>{n.text}</p></div>
        </button>
      ))}
    </div>
  )
}

function Achievements({ device }: { device: DeviceId }) {
  const achievements = useAppStore((s) => s.achievements)
  return (
    <div>
      <Header device={device} title="Достижения" />
      <div className="ach-row">
        {achievements.map((a) => (
          <div className="ach" key={a.id} style={{ opacity: a.unlocked ? 1 : 0.45 }}>
            <img src={a.icon} alt="" />
            {a.title}
          </div>
        ))}
      </div>
    </div>
  )
}

function History({ device }: { device: DeviceId }) {
  const user = useCurrentUser(device)
  const history = useAppStore((s) => s.history)
  if (!user) return null
  const list = history.filter((h) => h.userId === user.id)
  return (
    <div>
      <Header device={device} title="История баллов" />
      {list.length === 0 && <div className="empty">Операций пока нет.</div>}
      {list.map((h) => (
        <div className="card" key={h.id}>
          <strong>{h.amount > 0 ? `+${h.amount}` : h.amount} баллов</strong>
          <p>{h.reason}</p>
        </div>
      ))}
    </div>
  )
}

function ChildProgress({ device, childId }: { device: DeviceId; childId: string }) {
  const child = useAppStore((s) => s.users.find((u) => u.id === childId))
  const allTasks = useAppStore((s) => s.tasks)
  const tasks = allTasks.filter((t) => t.assigneeId === childId)
  const push = useAppStore((s) => s.push)
  if (!child) return <div className="empty">Ребёнок не найден.</div>
  const done = tasks.filter((t) => t.status === 'done').length
  return (
    <div>
      <Header device={device} title="Прогресс ребёнка" />
      <div className="card">
        <h2>{child.firstName}</h2>
        <p>Баланс: {child.points} баллов</p>
        <p>Выполнено {done} из {tasks.length}</p>
        <div className="progress"><span style={{ width: `${tasks.length ? (done / tasks.length) * 100 : 0}%` }} /></div>
      </div>
      {tasks.map((t) => (
        <button key={t.id} className="list-card" type="button" onClick={() => push(device, { name: 'task', id: t.id })}>
          <div><h3>{t.title}</h3><p>{statusLabel(t.status)} · {t.points} баллов</p></div>
        </button>
      ))}
    </div>
  )
}

function Settings({ device }: { device: DeviceId }) {
  const user = useCurrentUser(device)
  const updateSettings = useAppStore((s) => s.updateSettings)
  if (!user) return null
  return (
    <div>
      <Header device={device} title="Настройки" />
      <label className="check-row"><span>Уведомления о заданиях</span><input type="checkbox" checked={user.notifyTasks} onChange={(e) => updateSettings(user.id, { notifyTasks: e.target.checked })} /></label>
      <label className="check-row"><span>Уведомления чата</span><input type="checkbox" checked={user.notifyChat} onChange={(e) => updateSettings(user.id, { notifyChat: e.target.checked })} /></label>
      <label className="check-row"><span>Уведомления о поощрениях</span><input type="checkbox" checked={user.notifyRewards} onChange={(e) => updateSettings(user.id, { notifyRewards: e.target.checked })} /></label>
    </div>
  )
}
