export function uid(prefix = 'id') {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}-${Date.now().toString(36)}`
}

export function nowIso() {
  return new Date().toISOString()
}

export function formatTime(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso.slice(11, 16)
  return d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
}

export function formatDay(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const today = new Date()
  const same = d.toDateString() === today.toDateString()
  if (same) return 'Сегодня'
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })
}

export function statusLabel(status: string) {
  switch (status) {
    case 'new':
      return 'Новое'
    case 'in_progress':
      return 'В процессе'
    case 'pending':
      return 'На проверке'
    case 'done':
      return 'Выполнено'
    case 'revision':
      return 'На доработке'
    default:
      return status
  }
}

export function greetingName(firstName: string) {
  if (firstName === 'Артём') return 'Артём'
  return firstName
}
