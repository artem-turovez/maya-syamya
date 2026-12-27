import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const PORT = 4173
const LINK_FILE = path.resolve('phone-link.json')

function lanUrls(port: number) {
  const skipName = /happ|xray|vpn|virtual|vethernet|bluetooth|loopback|pseudo|hyper-v|wsl|docker/i
  const entries: { url: string; hotspot: boolean; wifi: boolean }[] = []
  for (const [name, addrs] of Object.entries(os.networkInterfaces())) {
    if (!addrs) continue
    for (const addr of addrs) {
      const family = String(addr.family)
      if (!((family === 'IPv4' || family === '4') && !addr.internal)) continue
      if (addr.address.startsWith('169.254.') || addr.address.startsWith('172.19.')) continue
      const hotspot = addr.address.startsWith('192.168.137.')
      if (!hotspot && (skipName.test(name) || /local area connection\*/i.test(name))) continue
      entries.push({
        url: `http://${addr.address}:${port}`,
        hotspot,
        wifi: /wi-?fi|wlan|беспровод/i.test(name),
      })
    }
  }
  entries.sort((a, b) => Number(b.hotspot) - Number(a.hotspot) || Number(b.wifi) - Number(a.wifi))
  return entries.map((entry) => entry.url)
}

function readPhoneLink() {
  const lan = lanUrls(PORT)
  const lanUrl = lan[0] ?? `http://localhost:${PORT}`
  let publicUrl: string | null = null
  try {
    if (fs.existsSync(LINK_FILE)) {
      const saved = JSON.parse(fs.readFileSync(LINK_FILE, 'utf8')) as { publicUrl?: string | null }
      publicUrl = saved.publicUrl || null
    }
  } catch {
    publicUrl = null
  }
  return {
    lanUrl,
    lanUrls: lan,
    publicUrl,
    hostedUrl: 'https://artem-turovez.github.io/maya-syamya/',
    phoneUrl: 'https://artem-turovez.github.io/maya-syamya/',
  }
}

function phoneLinkPlugin(): Plugin {
  const serve = (server: { middlewares: { use: (path: string, fn: (req: unknown, res: { setHeader: (k: string, v: string) => void; end: (b: string) => void }) => void) => void } }) => {
    server.middlewares.use('/phone-link.json', (_req, res) => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.setHeader('Cache-Control', 'no-store')
      res.end(JSON.stringify(readPhoneLink()))
    })
  }
  return {
    name: 'phone-link',
    configureServer: serve,
    configurePreviewServer: serve,
  }
}

export default defineConfig({
  plugins: [react(), phoneLinkPlugin()],
  server: {
    host: true,
    port: 5173,
    allowedHosts: true,
  },
  preview: {
    host: true,
    port: PORT,
    allowedHosts: true,
  },
})
