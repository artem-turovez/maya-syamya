import type { DeviceId, TabId } from '../types'
import { useAppStore } from '../store/appStore'

const ITEMS: { id: TabId; label: string; icon: string; route: { name: TabId } }[] = [
  { id: 'home', label: 'Главная', icon: '/assets/nav-home.png', route: { name: 'home' } },
  { id: 'tasks', label: 'Задания', icon: '/assets/nav-tasks.png', route: { name: 'tasks' } },
  { id: 'family', label: 'Сям’я', icon: '/assets/nav-family.png', route: { name: 'family' } },
  { id: 'articles', label: 'Статьи', icon: '/assets/nav-articles.png', route: { name: 'articles' } },
  { id: 'chats', label: 'Чаты', icon: '/assets/nav-chats.png', route: { name: 'chats' } },
]

export function tabFromRoute(name: string): TabId | null {
  if (name === 'home') return 'home'
  if (['tasks', 'familyTasks', 'personalTasks', 'taskForm', 'rewards', 'rewardForm', 'childProgress'].includes(name)) return 'tasks'
  if (['family', 'familyEdit', 'invite', 'achievements', 'memberProfile'].includes(name)) return 'family'
  if (['articles', 'articleCategory', 'articleSearch', 'article'].includes(name)) return 'articles'
  if (name === 'chats') return 'chats'
  return null
}

export function BottomNav({ device, active }: { device: DeviceId; active: TabId | null }) {
  const goTab = useAppStore((s) => s.goTab)
  return (
    <nav className="nav" aria-label="Основная навигация">
      {ITEMS.map((item) => (
        <button
          key={item.id}
          className={active === item.id ? 'active' : ''}
          onClick={() => goTab(device, item.route)}
          type="button"
        >
          <span className="nav-ico">
            <img src={item.icon} alt="" />
          </span>
          {item.label}
        </button>
      ))}
    </nav>
  )
}
