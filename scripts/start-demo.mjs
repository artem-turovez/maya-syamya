import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import QRCode from 'qrcode'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PORT = 4173
const LINK_FILE = path.join(root, 'phone-link.json')
const CLOUDFLARED = path.join(root, 'tools', 'cloudflared.exe')

function lanUrls() {
  const skipName = /happ|xray|vpn|virtual|vethernet|bluetooth|loopback|pseudo|hyper-v|wsl|docker/i
  const entries = []
  for (const [name, addrs] of Object.entries(os.networkInterfaces())) {
    if (!addrs) continue
    for (const addr of addrs) {
      const family = String(addr.family)
      if (!((family === 'IPv4' || family === '4') && !addr.internal)) continue
      if (addr.address.startsWith('169.254.') || addr.address.startsWith('172.19.')) continue
      const hotspot = addr.address.startsWith('192.168.137.')
      if (!hotspot && (skipName.test(name) || /local area connection\*/i.test(name))) continue
      entries.push({
        url: `http://${addr.address}:${PORT}`,
        hotspot,
        wifi: /wi-?fi|wlan|беспровод/i.test(name),
      })
    }
  }
  entries.sort((a, b) => Number(b.hotspot) - Number(a.hotspot) || Number(b.wifi) - Number(a.wifi))
  return entries.map((entry) => entry.url)
}

function writeLink(publicUrl = null) {
  const lan = lanUrls()
  const lanUrl = lan[0] ?? `http://localhost:${PORT}`
  const data = {
    lanUrl,
    lanUrls: lan,
    publicUrl,
    phoneUrl: lanUrl,
  }
  fs.writeFileSync(LINK_FILE, JSON.stringify(data, null, 2))
  return data
}

async function waitFor(url, tries = 40) {
  for (let i = 0; i < tries; i += 1) {
    try {
      const res = await fetch(url)
      if (res.ok) return true
    } catch {
      // server is still starting
    }
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  return false
}

async function ensureCloudflared() {
  if (fs.existsSync(CLOUDFLARED)) return CLOUDFLARED
  fs.mkdirSync(path.dirname(CLOUDFLARED), { recursive: true })
  const res = await fetch('https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe')
  if (!res.ok) throw new Error('Не удалось скачать cloudflared')
  fs.writeFileSync(CLOUDFLARED, Buffer.from(await res.arrayBuffer()))
  return CLOUDFLARED
}

function startPreview() {
  return spawn(process.execPath, [path.join(root, 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--host', '--port', String(PORT), '--bypass-lock'], {
    cwd: root,
    stdio: 'inherit',
  })
}

function startTunnel(bin) {
  return spawn(bin, ['tunnel', '--url', `http://127.0.0.1:${PORT}`, '--no-autoupdate'], {
    cwd: root,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
}

function watchTunnel(child, onUrl) {
  let buffer = ''
  let found = false
  const onData = (chunk) => {
    if (found) return
    buffer += chunk.toString()
    const match = buffer.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/)
    if (match) {
      found = true
      onUrl(match[0])
    }
  }
  child.stdout.on('data', onData)
  child.stderr.on('data', onData)
}

const alreadyUp = await waitFor(`http://127.0.0.1:${PORT}/`, 2)
let preview = null
if (!alreadyUp) {
  preview = startPreview()
  const ready = await waitFor(`http://127.0.0.1:${PORT}/`)
  if (!ready) {
    console.error('Не удалось запустить приложение на порту 4173.')
    process.exit(1)
  }
}

let link = writeLink(null)
console.log('\nМая сям’я запущена.')
console.log(`Компьютер: http://localhost:${PORT}/`)
console.log(`Локальная сеть: ${link.lanUrl}`)
console.log(await QRCode.toString(link.lanUrl, { type: 'terminal', small: true }))
console.log('Без интернета: подключите телефоны к той же Wi-Fi сети или к точке доступа этого компьютера и отсканируйте QR.\n')

setInterval(() => {
  const next = lanUrls()[0]
  if (next && next !== link.lanUrl) {
    link = writeLink(link.publicUrl)
    console.log(`Локальный адрес обновлён: ${link.lanUrl}`)
  }
}, 3000)

const offline = process.argv.includes('--offline')
if (!offline) {
  try {
    const bin = await ensureCloudflared()
    const tunnel = startTunnel(bin)
    watchTunnel(tunnel, async (publicUrl) => {
      link = writeLink(publicUrl)
      console.log(`\nЕсли у всех разный интернет: ${publicUrl}`)
    })
    tunnel.on('exit', (code) => {
      if (code) console.error('Публичный туннель остановился. Используйте локальный QR и общую Wi-Fi сеть.')
    })
  } catch (error) {
    console.error(String(error))
    console.log('Интернет недоступен. Используйте локальный QR.\n')
  }
}

const stop = () => {
  preview?.kill()
  process.exit(0)
}
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
