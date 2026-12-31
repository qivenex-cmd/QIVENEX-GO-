// Starts the app server, then builds each version one at a time, so nobody meets a blank screen.
import { spawn } from 'node:child_process'
import http from 'node:http'

const HOST = 'http://localhost:8081'
const server = spawn(process.execPath, ['node_modules/expo/bin/cli', 'start', '--lan', '--port', '8081', ...process.argv.slice(2)], { stdio: 'inherit' })
server.on('exit', (code) => process.exit(code ?? 0))

/** Waits as long as a first build needs. */
const get = (url, headers = {}) => new Promise((done, fail) => {
  http.get(url, { headers, agent: false }, (res) => {
    const parts = []
    res.on('data', (d) => parts.push(d))
    res.on('end', () => (res.statusCode === 200 ? done(Buffer.concat(parts).toString()) : fail(new Error(`${res.statusCode} from ${url.slice(0, 120)}`))))
    res.on('error', fail)
  }).on('error', fail)
})
const pageScript = (page) => HOST + /src="([^"]+\.bundle[^"]*)"/.exec(page)[1].replaceAll('&amp;', '&')
const phone = (platform) => async () => {
  const reply = await get(HOST, { 'expo-platform': platform, accept: 'application/expo+json' })
  await get(JSON.parse(/\{[\s\S]*\}/.exec(reply)[0]).launchAsset.url)
}
const view = (file) => async () => get(pageScript(await get(`${HOST}/_expo/@dom/${file.split('/').pop()}?file=./src/components/${file}`)))
const jobs = [
  ['Browser', async () => get(pageScript(await get(HOST)))],
  ['Android', phone('android')],
  ['iPhone', phone('ios')],
  ['3D map', view('orders/Map3D.tsx')],
  ['3D vehicles', view('vehicles/Vehicle3D.tsx')],
]

for (;;) {
  if (await get(`${HOST}/status`).then(() => true, () => false)) break
  await new Promise((r) => setTimeout(r, 1000))
}
let failed = 0
for (const [name, job] of jobs) {
  const from = Date.now()
  await job().then(
    () => console.log(`[ready] ${name}, ${Math.round((Date.now() - from) / 1000)}s`),
    (e) => { failed++; console.log(`[problem] ${name}: ${e.message}`) },
  )
}
console.log(failed ? 'Some versions did not build. See the lines marked [problem].' : 'Everything is built. Scan the QR code now.')
