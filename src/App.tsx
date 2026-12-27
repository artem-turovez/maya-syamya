import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { PhoneApp } from './PhoneApp'
import { useAppStore } from './store/appStore'
import styles from './Phone.module.css'

interface PhoneLink {
  lanUrl: string
  publicUrl: string | null
  hostedUrl?: string | null
  phoneUrl: string
}

const HOSTED_URL = 'https://artem-turovez.github.io/maya-syamya/'

const DEMO_PROFILES = [
  { id: 'anna', label: 'Взрослый', hint: 'Анна, мама' },
  { id: 'artem', label: 'Ребёнок', hint: 'Артём, 12 лет' },
]

export default function App() {
  const dualMode = useAppStore((s) => s.dualMode)
  const panelHidden = useAppStore((s) => s.panelHidden)
  const fullscreen = useAppStore((s) => s.fullscreen)
  const sessions = useAppStore((s) => s.sessions)
  const switchUser = useAppStore((s) => s.switchUser)
  const restoreDemo = useAppStore((s) => s.restoreDemo)
  const setDualMode = useAppStore((s) => s.setDualMode)
  const setPanelHidden = useAppStore((s) => s.setPanelHidden)
  const setFullscreen = useAppStore((s) => s.setFullscreen)
  const startDemo = useAppStore((s) => s.startDemo)
  const refreshStreak = useAppStore((s) => s.refreshStreak)
  const [mobile, setMobile] = useState(window.innerWidth < 860)
  const [phoneLink, setPhoneLink] = useState<PhoneLink | null>(null)
  const [qr, setQr] = useState('')
  const [qrMode, setQrMode] = useState<'hosted' | 'local' | 'public'>('hosted')
  const hostedUrl = phoneLink?.hostedUrl || HOSTED_URL
  const qrUrl = qrMode === 'hosted'
    ? hostedUrl
    : qrMode === 'public' && phoneLink?.publicUrl
      ? phoneLink.publicUrl
      : phoneLink?.lanUrl || hostedUrl

  useEffect(() => {
    const onResize = () => setMobile(window.innerWidth < 860)
    window.addEventListener('resize', onResize)
    refreshStreak()
    return () => window.removeEventListener('resize', onResize)
  }, [refreshStreak])

  useEffect(() => {
    let alive = true
    const load = async () => {
      try {
        const res = await fetch('/phone-link.json', { cache: 'no-store' })
        if (!res.ok) return
        const data = (await res.json()) as PhoneLink
        if (alive) setPhoneLink(data)
      } catch {
        // preview without phone-link plugin
      }
    }
    load()
    const timer = window.setInterval(load, 2000)
    return () => {
      alive = false
      window.clearInterval(timer)
    }
  }, [])

  useEffect(() => {
    if (!qrUrl) return
    QRCode.toDataURL(qrUrl, { width: 220, margin: 1, color: { dark: '#2b2724', light: '#fffdfb' } })
      .then(setQr)
      .catch(() => setQr(''))
  }, [qrUrl])

  const leftUser = sessions.left.userId ?? 'anna'
  const demoUser = leftUser === 'artem' ? 'artem' : 'anna'

  return (
    <div className={`stage ${mobile ? 'mobile' : ''} ${fullscreen ? 'fullscreen' : ''} ${dualMode && !mobile ? 'dual' : ''}`}>
      {dualMode && !mobile ? (
        <>
          <PhoneFrame label="Родитель" device="left" bare={false} />
          <PhoneFrame label="Ребёнок" device="right" bare={false} />
        </>
      ) : (
        <PhoneFrame label="" device="left" bare={mobile || fullscreen} />
      )}

      {!mobile && !panelHidden && (
        <aside className="demo-panel">
          <h2>Демонстрация</h2>
          <p>Панель для защиты проекта. Она не является частью мобильного приложения. Семья из трёх человек: папа, мама и Артём.</p>
          {phoneLink && (
            <div className="phone-qr">
              <strong>Открыть на телефоне</strong>
              <div className="qr-modes">
                <button className={qrMode === 'hosted' ? 'on' : ''} type="button" onClick={() => setQrMode('hosted')}>Для всех</button>
                <button className={qrMode === 'local' ? 'on' : ''} type="button" onClick={() => setQrMode('local')}>Без интернета</button>
              </div>
              <p>
                {qrMode === 'hosted'
                  ? 'Этот QR открывает опубликованное приложение. Компьютер завтра можно не держать включённым.'
                  : 'Подключите телефоны к той же Wi-Fi сети или к точке доступа этого компьютера и отсканируйте QR.'}
              </p>
              {qr && qrUrl && <img src={qr} alt="QR-код для запуска на телефоне" />}
              {qrUrl && <a href={qrUrl} target="_blank" rel="noreferrer">{qrUrl}</a>}
            </div>
          )}
          <div className="stack">
            <div className="demo-profiles">
              {DEMO_PROFILES.map((profile) => (
                <button
                  key={profile.id}
                  className={demoUser === profile.id ? 'on' : ''}
                  type="button"
                  onClick={() => switchUser('left', profile.id)}
                >
                  {profile.label}
                  <div className="hint">{profile.hint}</div>
                </button>
              ))}
            </div>
            <button className="panel-btn" type="button" onClick={() => { restoreDemo(); startDemo('left', demoUser) }}>Перезапуск демонстрации</button>
            <button className="panel-btn ghost" type="button" onClick={() => restoreDemo()}>Восстановить исходные данные</button>
            <button className="panel-btn ghost" type="button" onClick={() => setDualMode(!dualMode)}>{dualMode ? 'Одно устройство' : 'Два устройства'}</button>
            <button className="panel-btn ghost" type="button" onClick={() => setFullscreen(!fullscreen)}>{fullscreen ? 'Обычный режим' : 'Полноэкранный режим'}</button>
            <button className="panel-btn ghost" type="button" onClick={() => setPanelHidden(true)}>Скрыть панель</button>
          </div>
        </aside>
      )}
      {!mobile && panelHidden && (
        <button className="btn btn-green" type="button" onClick={() => setPanelHidden(false)} style={{ position: 'fixed', right: 16, bottom: 16 }}>
          Показать панель
        </button>
      )}
    </div>
  )
}

function PhoneFrame({ device, bare, label }: { device: 'left' | 'right'; bare: boolean; label: string }) {
  return (
    <div className="phone-wrap">
      {label && <div className="phone-label">{label}</div>}
      <div className={`phone ${styles.frame} ${bare ? 'bare' : ''}`}>
        <div className="phone-screen">
          <PhoneApp device={device} />
        </div>
      </div>
    </div>
  )
}
