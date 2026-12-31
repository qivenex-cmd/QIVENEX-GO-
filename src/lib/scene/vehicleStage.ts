import * as THREE from 'three'
import { daySky, drawing, skyLight } from './daySky'
import { createGarage, type ModelId, type Vehicle } from './garage'
import { readPicture } from './readFile'
import type { PersonId } from './riders'

export type { ModelId }

export interface StageFiles { models: Record<ModelId, string>; people: Record<PersonId, string>; asphalt: string; asphaltNormal: string; earth: string; sky: string }

const SPEED = 7
const LENGTH = 90
/** The vehicle keeps right, so its lane is the one nearest the camera. */
const NEAR = 2.1
const FAR = -5.9

/** Rubs small holes in fresh paint, the way tyres do. */
function wear(c: CanvasRenderingContext2D, amount: number) {
  c.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < amount; i++) {
    c.globalAlpha = Math.random() * 0.8
    c.beginPath()
    c.arc(Math.random() * c.canvas.width, Math.random() * c.canvas.height, Math.random() * 2.4, 0, 7)
    c.fill()
  }
}

/** A vehicle driving along a road on a bright day. The world moves past; the camera drifts around the vehicle. */
export function createStage(canvas: HTMLCanvasElement, files: StageFiles) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap

  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog('#c9dfee', 16, 62)
  const sky = new THREE.Texture()
  scene.add(daySky(sky))
  readPicture(files.sky).then((picture) => { sky.image = picture; sky.needsUpdate = true; if (calm) draw(performance.now()) }, () => {})
  const light = skyLight(renderer)
  scene.environment = light.texture
  scene.environmentIntensity = 0.85

  const key = new THREE.DirectionalLight('#fff3de', 3.4)
  key.position.set(-3, 6, 4)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.camera.left = key.shadow.camera.bottom = -4
  key.shadow.camera.right = key.shadow.camera.top = 4
  key.shadow.normalBias = 0.03
  // Light bounced off the ground, so faces under a roof are not lost in shade.
  scene.add(key, new THREE.HemisphereLight('#dcecff', '#c8a888', 0.9))

  // --- The road -------------------------------------------------------------
  /** Textures that slide past, with how many times each repeats per metre. */
  const sliding: { map: THREE.Texture; per: number }[] = []
  const slide = (map: THREE.Texture, tile: number, across: number) => {
    map.wrapS = map.wrapT = THREE.RepeatWrapping
    map.repeat.set(LENGTH / tile, across)
    map.anisotropy = 4
    sliding.push({ map, per: 1 / tile })
    return map
  }
  const photo = (file: string, tile: number, across: number, colour = true) => {
    const map = new THREE.Texture()
    readPicture(file).then((picture) => {
      map.image = picture
      map.needsUpdate = true
      if (calm) draw(performance.now())
    }, () => {})
    if (colour) map.colorSpace = THREE.SRGBColorSpace
    return slide(map, tile, across)
  }
  const strip = (from: number, to: number, y: number, material: THREE.Material) => {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(LENGTH, to - from), material)
    plane.rotation.x = -Math.PI / 2
    plane.position.set(0, y, (from + to) / 2)
    plane.receiveShadow = true
    scene.add(plane)
  }
  const asphalt = new THREE.MeshStandardMaterial({
    map: photo(files.asphalt, 4, 2), normalMap: photo(files.asphaltNormal, 4, 2, false), normalScale: new THREE.Vector2(1.3, 1.3), color: '#b9bcc0', roughness: 0.9, envMapIntensity: 0.5,
  })
  strip(FAR, NEAR, 0, asphalt)
  // Cheaper materials away from the vehicle keep slower phones smooth.
  const earth = new THREE.MeshLambertMaterial({ map: photo(files.earth, 5, 4), color: new THREE.Color(1.9, 1.75, 1.6) })
  strip(NEAR + 0.3, NEAR + 20, 0.1, earth)
  strip(FAR - 20, FAR - 0.3, 0.1, earth)

  const paint = (map: THREE.Texture) => new THREE.MeshLambertMaterial({ map, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })
  const line = drawing(512, 32, (c) => { c.fillStyle = '#eee7da'; c.fillRect(0, 3, 512, 26); wear(c, 900) })
  const dashes = drawing(512, 32, (c) => { c.fillStyle = '#eee7da'; c.fillRect(0, 2, 230, 28); wear(c, 500) })
  strip((NEAR + FAR) / 2 - 0.08, (NEAR + FAR) / 2 + 0.08, 0.006, paint(slide(dashes, 5, 1)))
  const edge = paint(slide(line, 6, 1))
  strip(NEAR - 0.42, NEAR - 0.3, 0.006, edge)
  strip(FAR + 0.3, FAR + 0.42, 0.006, edge)

  // Kerbs painted black and white
  const blocks = drawing(256, 32, (c) => {
    c.fillStyle = '#1d1a18'; c.fillRect(0, 0, 256, 32)
    c.fillStyle = '#d9d2c6'; c.fillRect(0, 0, 128, 32)
    c.fillStyle = 'rgba(110,60,34,0.35)'
    for (let i = 0; i < 260; i++) c.fillRect(Math.random() * 256, 32 - Math.random() ** 2 * 32, 2, 2)
    c.fillStyle = '#0c0a09'; c.fillRect(126, 0, 3, 32); c.fillRect(0, 0, 2, 32)
  })
  const kerb = new THREE.MeshLambertMaterial({ map: slide(blocks, 2, 1) })
  for (const z of [NEAR + 0.15, FAR - 0.15]) {
    const stone = new THREE.Mesh(new THREE.BoxGeometry(LENGTH, 0.2, 0.3), kerb)
    stone.position.set(0, 0.1, z)
    stone.receiveShadow = true
    scene.add(stone)
  }

  // Street lamps, off in the daytime
  const GAP = 15
  const steel = new THREE.MeshLambertMaterial({ color: '#8d9499' })
  const bulb = new THREE.MeshLambertMaterial({ color: '#e9ecec' })
  const lamps = Array.from({ length: 6 }, (_, i) => {
    const lamp = new THREE.Group()
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 5.2, 8), steel)
    pole.position.y = 2.6
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.6, 6), steel)
    arm.rotation.x = Math.PI / 2
    arm.position.set(0, 5.15, 0.75)
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.5), bulb)
    head.position.set(0, 5.1, 1.5)
    lamp.add(pole, arm, head)
    lamp.position.set((i - 3) * GAP + 4, 0, FAR - 0.7)
    scene.add(lamp)
    return lamp
  })

  // --- Dust -------------------------------------------------------
  const puff = drawing(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)')
    c.fillStyle = g; c.fillRect(0, 0, 64, 64)
  })
  /** A little dust thrown up behind the back wheels. */
  const trail = Array.from({ length: 16 }, (_, i) => {
    const cloud = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: '#d9c6b2', transparent: true, depthWrite: false, opacity: 0 }))
    cloud.userData.age = i / 16
    scene.add(cloud)
    return cloud
  })

  // --- The vehicles ----------------------------------------------------------
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 90)
  /** No movement: asked for by the person, or because the device cannot keep up. */
  let calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const fetchVehicle = createGarage(files.models, files.people)

  let far = 8
  /** Pixels drawn per point. Lowered step by step on devices that fall behind. */
  let detail = Math.min(window.devicePixelRatio, 1.75)
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setPixelRatio(detail)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // Step back on narrow stages so the longest vehicle still fits.
    far = Math.max(6.4, 8.8 / camera.aspect)
    camera.updateProjectionMatrix()
    if (calm) draw(performance.now())
  }

  interface Actor { vehicle: Vehicle; from: number; to: number; born: number }
  const DRIVE = 1100
  let actors: Actor[] = []
  let current: ModelId | null = null
  let frame = 0
  let last = 0
  let slow = 0
  let speed = 0
  /** 0 shows the whole vehicle, 1 is close to the faces. */
  let close = 0
  let arrived = 0
  const [look, face] = [new THREE.Vector3(), new THREE.Vector3()]
  let dead = false

  const draw = (now: number) => {
    if (dead) return
    const gap = now - last
    if (!calm) {
      frame = requestAnimationFrame(draw)
      // 30 frames a second is smooth here and kinder to phone batteries.
      if (gap < 30) return
      // Falling behind: draw fewer pixels first. If that is not enough, settle on a still view so the page stays easy to scroll.
      slow = actors.length && gap > 60 ? slow + 1 : 0
      if (slow >= 4) {
        slow = 0
        if (detail > 0.7 && gap < 400) {
          detail *= 0.75
          resize()
        } else {
          calm = true
          cancelAnimationFrame(frame)
        }
      }
    }
    last = now
    const dt = calm ? 0 : Math.min(gap, 100) / 1000
    speed += (SPEED - speed) * Math.min(1, dt * 1.6)
    const moved = speed * dt
    for (const s of sliding) s.map.offset.x = (s.map.offset.x + moved * s.per) % 1
    for (const lamp of lamps) {
      lamp.position.x -= moved
      if (lamp.position.x < -3 * GAP) lamp.position.x += lamps.length * GAP
    }
    // Far-off land slides slowly, and the clouds with it.
    sky.offset.x += moved * 0.0004
    const lead = actors.at(-1)
    for (const cloud of trail) {
      cloud.userData.age += dt * 1.5
      if (cloud.userData.age > 1) {
        cloud.userData.age %= 1
        cloud.position.set((lead?.vehicle.group.position.x ?? 0) - 1.25, 0.1, (Math.random() - 0.5) * (current === 'bike' ? 0.2 : 1.1))
      }
      const age: number = cloud.userData.age
      cloud.position.x -= moved * 0.42
      cloud.position.y += dt * 0.28
      cloud.scale.setScalar(0.25 + age * 1.5)
      cloud.material.opacity = calm ? 0 : (1 - age) * 0.16 * Math.min(1, age * 6)
    }

    const time = now / 1000
    actors = actors.filter((a) => {
      const t = calm ? 1 : Math.min(1, (now - a.born) / DRIVE)
      const ease = a.to === 0 ? 1 - (1 - t) ** 3 : t ** 2
      const { group, body, axles } = a.vehicle
      group.position.x = a.from + (a.to - a.from) * ease
      if (!calm) {
        // Small bumps in the road, and the nose lifting as it pulls in.
        body.position.y = 0.012 + Math.sin(time * 13) * 0.006 + Math.sin(time * 7.3) * 0.007
        body.rotation.z = Math.sin(time * 5.1) * 0.004 - (a.to === 0 ? (1 - t) * 0.03 : -t * 0.03)
        for (const { pivot, r } of axles) pivot.rotation.z -= moved / r
      }
      if (t === 1 && a.to !== 0) {
        scene.remove(group)
        return false
      }
      return true
    })
    for (const { vehicle } of actors) {
      const seen = vehicle.crew?.pose(time, calm)
      if (seen && vehicle === lead?.vehicle) Object.assign(canvas.dataset, seen)
    }
    // Every so often the camera moves in on the people, then back out to the whole vehicle.
    const since = time - arrived
    const near = !calm && since > 2.4 && (since - 2.4) % 13 < 6.5
    close += ((near ? 1 : 0) - close) * Math.min(1, dt * 1.5)
    const angle = 0.72 + (calm ? 0 : Math.sin(time / 3.4) * 0.34)
    look.set(0, 0.95, 0)
    if (lead?.vehicle.crew) look.lerp(face.copy(lead.vehicle.crew.face).add(lead.vehicle.group.position), close)
    const away = far * (1 - close * 0.62)
    camera.position.set(look.x + Math.sin(angle) * away, look.y + away * (0.17 - close * 0.09), look.z + Math.cos(angle) * away)
    camera.lookAt(look)
    renderer.render(scene, camera)
    if (actors.length) canvas.dataset.state = calm ? 'still' : `moving ${detail.toFixed(2)}`
  }
  const watcher = new ResizeObserver(resize)
  watcher.observe(canvas)
  resize()
  if (!calm) frame = requestAnimationFrame(draw)

  return {
    /** The new vehicle drives in from behind while the old one pulls away ahead. */
    async show(id: ModelId) {
      canvas.dataset.state = 'loading'
      current = id
      const vehicle = await fetchVehicle(id)
      if (dead || current !== id) return vehicle.axles.length
      const now = performance.now()
      const first = actors.length === 0
      arrived = now / 1000
      actors = actors.filter((a) => a.vehicle !== vehicle)
      for (const a of actors) Object.assign(a, { from: a.vehicle.group.position.x, to: 14, born: now })
      actors.push({ vehicle, from: first ? 0 : -12, to: 0, born: now })
      scene.add(vehicle.group)
      if (calm) draw(now)
      return vehicle.axles.length
    },
    preload: (ids: ModelId[]) => ids.forEach((id) => void fetchVehicle(id).catch(() => {})),
    dispose() {
      dead = true
      cancelAnimationFrame(frame)
      watcher.disconnect()
      scene.traverse((part) => {
        if (!(part instanceof THREE.Mesh || part instanceof THREE.Sprite)) return
        part.geometry.dispose()
        for (const m of [part.material].flat()) {
          for (const value of Object.values(m)) if (value instanceof THREE.Texture) value.dispose()
          m.dispose()
        }
      })
      light.dispose()
      renderer.dispose()
    },
  }
}
