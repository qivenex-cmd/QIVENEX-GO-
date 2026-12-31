import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { drawing, skyLight } from './daySky'
import { createGarage, type ModelId, type Vehicle } from './garage'
import { readPicture } from './readFile'
import { orderPack, standingPerson, type PersonId } from './riders'

export interface CityFiles { models: Record<ModelId, string>; people: Record<PersonId, string>; asphalt: string }
/** Page elements that follow places in the scene. */
export interface CityLabels { shop: HTMLElement; home: HTMLElement; vehicle: HTMLElement }

/* An invented neighbourhood. +x is right and +z is towards the viewer, in metres. */
const PITCH = 30
const ROAD = 9
const BLOCKS = 9
const LANE = 2.2
/** Vehicles are drawn larger than life, so they can be followed from above. */
const BIG = 1.55
const SHOP = new THREE.Vector3(-45, 0, 20)
const HOME = new THREE.Vector3(47, 0, -70.5)
/** Where the vehicle waits, on the right-hand side of the road. */
const CORNERS: [number, number][] = [[-45, 30 + LANE], [LANE, 30 + LANE], [LANE, -30 + LANE], [30 + LANE, -30 + LANE], [30 + LANE, -60 + LANE], [47, -60 + LANE]]
const TURN = 4.5

/** The route as a smooth line that rounds each corner. */
function buildRoute() {
  const path = new THREE.CurvePath<THREE.Vector3>()
  const at = CORNERS.map(([x, z]) => new THREE.Vector3(x, 0, z))
  let from = at[0]
  for (let i = 1; i < at.length - 1; i++) {
    const into = at[i].clone().add(at[i - 1].clone().sub(at[i]).setLength(TURN))
    const out = at[i].clone().add(at[i + 1].clone().sub(at[i]).setLength(TURN))
    path.add(new THREE.LineCurve3(from, into))
    path.add(new THREE.QuadraticBezierCurve3(into, at[i], out))
    from = out
  }
  path.add(new THREE.LineCurve3(from, at.at(-1)!))
  return path
}

/** The same numbers every time, so the city never changes between visits. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Collects many copies of one shape, drawn together. */
class Copies {
  private list: { matrix: THREE.Matrix4; tint?: THREE.Color }[] = []
  private helper = new THREE.Object3D()
  add(x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, turn = 0, tint?: string) {
    this.helper.position.set(x, y, z)
    this.helper.scale.set(sx, sy, sz)
    this.helper.rotation.y = turn
    this.helper.updateMatrix()
    this.list.push({ matrix: this.helper.matrix.clone(), tint: tint ? new THREE.Color(tint) : undefined })
  }
  build(scene: THREE.Scene, geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], shadow = true) {
    const mesh = new THREE.InstancedMesh(geometry, material, this.list.length)
    this.list.forEach(({ matrix, tint }, i) => {
      mesh.setMatrixAt(i, matrix)
      if (tint) mesh.setColorAt(i, tint)
    })
    mesh.castShadow = shadow
    mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }
}

/** One floor of a painted wall, with windows. The paint colour comes from each building. */
const wall = (windows: number, door: boolean) => drawing(256, 128, (c) => {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, 256, 128)
  for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(90,70,50,${Math.random() * 0.06})`; c.fillRect(Math.random() * 256, Math.random() * 128, 2 + Math.random() * 6, 2 + Math.random() * 14) }
  c.fillStyle = 'rgba(70,50,35,0.28)'; c.fillRect(0, 122, 256, 6)
  const gap = 256 / windows
  for (let i = 0; i < windows; i++) {
    const x = gap * i + gap / 2
    if (door && i === Math.floor(windows / 2)) {
      c.fillStyle = '#5b3a24'; c.fillRect(x - 15, 40, 30, 88)
      c.fillStyle = '#7a5234'; c.fillRect(x - 11, 46, 22, 34)
      continue
    }
    c.fillStyle = '#f3efe8'; c.fillRect(x - 21, 32, 42, 52)
    const glass = c.createLinearGradient(0, 36, 0, 80)
    glass.addColorStop(0, '#8fb4c9'); glass.addColorStop(1, '#33495a')
    c.fillStyle = glass; c.fillRect(x - 17, 36, 34, 44)
    c.fillStyle = '#e9e4da'; c.fillRect(x - 1.5, 36, 3, 44); c.fillRect(x - 17, 56, 34, 2.5)
    c.fillStyle = 'rgba(40,28,20,0.35)'; c.fillRect(x - 23, 84, 46, 4)
  }
})

/** Ridged roofing sheets, a little weathered. */
const sheets = () => drawing(256, 256, (c) => {
  c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256)
  for (let x = 0; x < 256; x += 16) { c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(x, 0, 5, 256); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(x + 8, 0, 3, 256) }
  for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(120,60,25,${Math.random() * 0.13})`; c.fillRect(Math.random() * 256, Math.random() * 256, 4 + Math.random() * 14, 10 + Math.random() * 40) }
})

/** Fine speckles, for grass, bare earth and leaves. Their colour comes from each patch or tree. */
const speckle = (size: number, deep: number) => {
  const map = drawing(256, 256, (c) => {
    c.fillStyle = '#e4e4e4'; c.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(${Math.random() < 0.5 ? '70,60,40' : '255,255,240'},0.09)`; c.beginPath(); c.ellipse(Math.random() * 256, Math.random() * 256, 12 + Math.random() * 34, 9 + Math.random() * 24, Math.random() * 3, 0, 7); c.fill() }
    for (let i = 0; i < 5200; i++) { c.fillStyle = Math.random() < 0.55 ? `rgba(20,30,10,${Math.random() * deep})` : `rgba(255,255,225,${Math.random() * deep})`; c.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * size, 1 + Math.random() * size) }
  })
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  return map
}

const PAINTS = ['#efe3cc', '#e8cfa8', '#f3ede2', '#d9b48c', '#cfd8d6', '#e5c3ac', '#c9d3b8', '#eed9a4']
const ROOFS = ['#a4472f', '#8a3b2a', '#5d6f7c', '#3f6a58', '#b0683c', '#8f9699']
const GRASS = ['#7f9b52', '#8ca35c', '#c79a6b', '#bb8d62', '#749049']
const LEAVES = ['#5a8f43', '#6c9f4b', '#4c8040', '#82ab55']

/** Everything that stands still. Shadows are worked out once, so a whole city stays light to draw. */
function buildCity(scene: THREE.Scene, picture: (file: string, repeat: number) => THREE.Texture, files: CityFiles) {
  const random = seeded(11)
  const pick = <T,>(list: T[]) => list[Math.floor(random() * list.length)]
  const flat = (map?: THREE.Texture, color = '#fff') => new THREE.MeshLambertMaterial({ map: map ?? null, color })
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)
  const half = (BLOCKS - 1) / 2
  const isRoute = (x: number, z: number, room: number) => CORNERS.slice(1).some(([bx, bz], i) => {
    const [ax, az] = CORNERS[i]
    return x > Math.min(ax, bx) - room && x < Math.max(ax, bx) + room && z > Math.min(az, bz) - room && z < Math.max(az, bz) + room
  })

  const road = new THREE.Mesh(new THREE.PlaneGeometry(720, 720), flat(picture(files.asphalt, 60)))
  // The photo is dark, so it is lifted to a sunlit grey.
  road.material.color.setRGB(1.45, 1.43, 1.42)
  road.rotation.x = -Math.PI / 2
  road.receiveShadow = true
  scene.add(road)

  const [paving, lawns, walls1, walls2, walls3, hips, flats, tanks, trunks, leaves, dashes, stripes, poles, arms] = Array.from({ length: 14 }, () => new Copies())
  const tree = (x: number, z: number, size: number) => {
    const tint = pick(LEAVES)
    trunks.add(x, 0.2, z, size * 0.16, size * 0.9, size * 0.16)
    leaves.add(x, size * 1.35, z, size * 0.82, size * 0.74, size * 0.82, random() * 6, tint)
    leaves.add(x + size * 0.42, size * 1.1, z + size * 0.25, size * 0.55, size * 0.48, size * 0.55, random() * 6, tint)
    leaves.add(x - size * 0.4, size * 1.2, z - size * 0.2, size * 0.5, size * 0.46, size * 0.5, random() * 6, tint)
  }

  for (let i = -half - 1; i <= half; i++) for (let j = -half - 1; j <= half; j++) {
    const [cx, cz] = [(i + 0.5) * PITCH, (j + 0.5) * PITCH]
    const size = PITCH - ROAD
    paving.add(cx, 0, cz, size, 0.22, size)
    lawns.add(cx, 0.2, cz, size - 3.4, 0.06, size - 3.4, 0, pick(GRASS))
    for (const [ox, oz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const [x, z] = [cx + ox * 4.4 + (random() - 0.5) * 0.7, cz + oz * 4.4 + (random() - 0.5) * 0.7]
      if ([SHOP, HOME].some((p) => Math.hypot(p.x - x, p.z - z) < 10.5)) continue
      if (random() < 0.12) { tree(x, z, 2 + random()); continue }
      // Low houses beside the route, so nothing hides the vehicle.
      const floors = isRoute(x, z, 11) ? 1 : 1 + Math.floor(random() ** 1.5 * 3)
      const [w, d, h] = [5.4 + random() * 1.8, 5 + random() * 1.8, floors * 2.7]
      ;[walls1, walls2, walls3][floors - 1].add(x, 0.2, z, w, h, d, 0, pick(PAINTS))
      if (random() < 0.62) hips.add(x, h + 0.2, z, (w + 1) / Math.SQRT2, 1.2 + random() * 0.6, (d + 1) / Math.SQRT2, 0, pick(ROOFS))
      else {
        flats.add(x, h + 0.2, z, w + 0.35, 0.4, d + 0.35)
        if (random() < 0.7) tanks.add(x + w * 0.24, h + 0.6, z - d * 0.22, 0.7, 1.3, 0.7, 0, random() < 0.6 ? '#23282c' : '#2f6ea8')
      }
    }
    for (const side of [-1, 1]) for (const along of [-6.5, 1.5, 7.5]) {
      if (random() < 0.45) continue
      const [x, z] = [cx + along, cz + side * (size / 2 - 1)]
      // Nothing tall on the near kerb of the route.
      if (side === -1 && isRoute(x, z, 6)) continue
      if ([SHOP, HOME].some((p) => Math.abs(p.x - x) < 6 && Math.abs(p.z - z) < 11)) continue
      tree(x, z, 1.5 + random() * 0.8)
    }
    poles.add(cx - size / 2 + 0.6, 0.2, cz - size / 2 + 0.6, 0.12, 5, 0.12)
    arms.add(cx - size / 2 - 0.3, 5.1, cz - size / 2 + 0.6, 1.9, 0.09, 0.14)
  }
  for (let i = -half - 1; i <= half + 1; i++) for (let k = -half * PITCH - PITCH; k <= half * PITCH + PITCH; k += 3) {
    const from = ((k % PITCH) + PITCH) % PITCH
    if (from < 7.5 || from > PITCH - 7.5) continue
    dashes.add(k, 0.012, i * PITCH, 1.5, 0.004, 0.16)
    dashes.add(i * PITCH, 0.012, k, 0.16, 0.004, 1.5)
  }
  // Zebra crossings where the route turns
  for (const [x, z] of [[0, 1], [0, -1], [1, -1], [1, -2]]) for (let k = -3; k <= 3; k++) {
    stripes.add(x * PITCH + k * 1.15, 0.012, z * PITCH + 5.6, 0.55, 0.004, 1.7)
    stripes.add(x * PITCH + k * 1.15, 0.012, z * PITCH - 5.6, 0.55, 0.004, 1.7)
    stripes.add(x * PITCH + 5.6, 0.012, z * PITCH + k * 1.15, 1.7, 0.004, 0.55)
    stripes.add(x * PITCH - 5.6, 0.012, z * PITCH + k * 1.15, 1.7, 0.004, 0.55)
  }

  const roofTop = flat(undefined, '#b9b2a6')
  const facade = (floors: number) => {
    const map = wall(3, floors === 1)
    map.wrapS = map.wrapT = THREE.RepeatWrapping
    map.repeat.set(1, floors)
    const m = flat(map)
    return [m, m, roofTop, roofTop, m, m]
  }
  const paint = flat(undefined, '#ded8cc')
  paving.build(scene, box, flat(undefined, '#b5aa9b'), false)
  lawns.build(scene, box, flat(speckle(3, 0.3)), false)
  ;[walls1, walls2, walls3].forEach((w, i) => w.build(scene, box, facade(i + 1)))
  const pyramid = new THREE.ConeGeometry(1, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0)
  const tin = sheets()
  tin.wrapS = tin.wrapT = THREE.RepeatWrapping
  tin.repeat.set(4, 1)
  const roofing = new THREE.MeshLambertMaterial({ map: tin, flatShading: true })
  hips.build(scene, pyramid, roofing)
  flats.build(scene, box, flat(undefined, '#c9c1b4'))
  tanks.build(scene, new THREE.CylinderGeometry(1, 1, 1, 14).translate(0, 0.5, 0), flat())
  trunks.build(scene, new THREE.CylinderGeometry(0.7, 1, 1, 6).translate(0, 0.5, 0), flat(undefined, '#6b4c33'))
  // Rough balls read as leaves from above.
  const ball = new THREE.IcosahedronGeometry(1, 2)
  ball.deleteAttribute('normal')
  const blob = mergeVertices(ball)
  const p = blob.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const n = 0.88 + 0.2 * Math.abs(Math.sin(p.getX(i) * 9.1 + p.getY(i) * 7.7) * Math.cos(p.getZ(i) * 8.3 + p.getY(i) * 3.1))
    p.setXYZ(i, p.getX(i) * n, p.getY(i) * n, p.getZ(i) * n)
  }
  blob.computeVertexNormals()
  leaves.build(scene, blob, flat(speckle(9, 0.55)))
  dashes.build(scene, box, paint, false)
  stripes.build(scene, box, paint, false)
  poles.build(scene, box, flat(undefined, '#7f868a'))
  arms.build(scene, box, flat(undefined, '#7f868a'), false)

  const piece = (group: THREE.Group, material: THREE.Material | THREE.Material[], x: number, y: number, z: number, w: number, h: number, d: number, geometry: THREE.BufferGeometry = box) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
    return mesh
  }
  /** Where the food comes from: a lit shopfront with a striped awning. */
  const shop = new THREE.Group()
  const front = drawing(512, 256, (c) => {
    c.fillStyle = '#f4e6cf'; c.fillRect(0, 0, 512, 256)
    const glow = c.createLinearGradient(0, 90, 0, 250)
    glow.addColorStop(0, '#ffd48a'); glow.addColorStop(1, '#d98a3c')
    for (const [x, w] of [[24, 180], [308, 180]]) { c.fillStyle = '#3a2416'; c.fillRect(x - 6, 92, w + 12, 134); c.fillStyle = glow; c.fillRect(x, 98, w, 122); c.fillStyle = '#3a2416'; c.fillRect(x + w / 2 - 3, 98, 6, 122) }
    c.fillStyle = '#3a2416'; c.fillRect(216, 92, 80, 164); c.fillStyle = '#ffdf9f'; c.fillRect(224, 100, 64, 150)
  })
  const cream = flat(undefined, '#efdcbf')
  piece(shop, [cream, cream, roofTop, roofTop, flat(front), cream], 0, 0.2, 0, 11, 4.8, 7)
  piece(shop, flat(undefined, '#e8dcc8'), 0, 5, 0, 11.5, 0.5, 7.5)
  const canopy = drawing(256, 32, (c) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#fff6ea' : '#ef6f16'; c.fillRect(i * 16, 0, 16, 32) } })
  piece(shop, flat(canopy), 0, 3.35, 4.3, 10.6, 0.16, 2.2).rotation.x = 0.32
  for (const x of [-3.2, -1.4]) piece(shop, flat(undefined, '#e9e2d6'), x, 0.2, 5, 0.9, 0.75, 0.9)
  piece(shop, flat(undefined, '#c9ced0'), 3, 5.4, -1.4, 1.5, 1, 1.5)
  shop.position.copy(SHOP)
  scene.add(shop)
  /** The customer's house, with a porch and a path to the road. */
  const home = new THREE.Group()
  const face = drawing(512, 256, (c) => {
    c.fillStyle = '#fbf3e6'; c.fillRect(0, 0, 512, 256)
    for (const x of [70, 370]) { c.fillStyle = '#fff'; c.fillRect(x - 6, 70, 84, 96); c.fillStyle = '#4c6879'; c.fillRect(x, 76, 72, 84); c.fillStyle = '#fff'; c.fillRect(x + 34, 76, 4, 84) }
    c.fillStyle = '#7a3f1d'; c.fillRect(216, 72, 80, 184); c.fillStyle = '#935027'; c.fillRect(226, 84, 60, 70); c.fillStyle = '#e9b65a'; c.fillRect(280, 168, 8, 12)
  })
  const white = flat(undefined, '#f6ecdc')
  piece(home, [white, white, roofTop, roofTop, flat(face), white], 0, 0.2, 0, 9.4, 3.6, 7)
  const red = new THREE.MeshLambertMaterial({ map: tin, color: '#b4472c', flatShading: true })
  piece(home, red, 0, 3.8, 0, 7.7, 2.3, 6, pyramid)
  piece(home, red, 0, 2.95, 4.3, 3.6, 0.18, 2)
  for (const x of [-1.6, 1.6]) piece(home, white, x, 0.2, 5, 0.2, 2.8, 0.2)
  piece(home, flat(undefined, '#cbbfad'), 0, 0.2, 5.6, 2.4, 0.12, 4.2)
  home.position.copy(HOME)
  scene.add(home)
  tree(HOME.x - 7, HOME.z + 3, 2.3)
}

const ribbonShader = {
  vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  // Bright ahead with light running along it, pale where the order has already been.
  fragmentShader: `varying vec2 u; uniform float ride; uniform float reveal; uniform float time; uniform float metres;
    void main(){
      if (u.x > reveal) discard;
      float edge = smoothstep(0.0, 0.16, u.y) * smoothstep(1.0, 0.84, u.y);
      float core = smoothstep(0.14, 0.24, u.y) * smoothstep(0.86, 0.76, u.y);
      float flow = pow(0.5 + 0.5 * sin((u.x * metres - time * 9.0) * 0.42), 6.0);
      vec3 ahead = mix(vec3(1.0, 0.94, 0.86), mix(vec3(0.96, 0.42, 0.05), vec3(1.0, 0.76, 0.36), flow), core);
      float left = step(ride, u.x);
      gl_FragColor = vec4(mix(vec3(1.0), ahead, left), edge * mix(0.42, 0.96, left));
    }`,
}

/** A flat band that follows the route just above the road. */
function buildRibbon(path: THREE.CurvePath<THREE.Vector3>) {
  const points = path.getSpacedPoints(420)
  const [place, uv, index]: number[][] = [[], [], []]
  points.forEach((p, i) => {
    const ahead = points[Math.min(i + 1, points.length - 1)].clone().sub(points[Math.max(i - 1, 0)]).normalize()
    for (const s of [-1, 1]) {
      place.push(p.x - ahead.z * s * 0.85, 0.05, p.z + ahead.x * s * 0.85)
      uv.push(i / (points.length - 1), (s + 1) / 2)
    }
    if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2)
  })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(place, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geometry.setIndex(index)
  const material = new THREE.ShaderMaterial({ ...ribbonShader, uniforms: { ride: { value: 0 }, reveal: { value: 1 }, time: { value: 0 }, metres: { value: path.getLength() } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })
  return { mesh: new THREE.Mesh(geometry, material), uniforms: material.uniforms }
}

const ease = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c) }
/** Seconds for each part of the repeating story: look over the city, collect, ride, hand over, rest. */
const STORY = { look: 1.8, collect: 1.2, ride: 12, give: 1.3, rest: 4 }
const STORY_LENGTH = Object.values(STORY).reduce((a, b) => a + b, 0)

/**
 * A small city seen from above, with an order travelling from the shop to the customer.
 * With `story` it plays the whole delivery over and over. Otherwise it follows `setRide`.
 */
export function createCityMap(canvas: HTMLCanvasElement, files: CityFiles, vehicleId: ModelId, labels: CityLabels, story: boolean, onReady: () => void) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = false

  const scene = new THREE.Scene()
  const haze = new THREE.Color('#d8dcda')
  scene.background = haze
  const fog = new THREE.Fog(haze, 60, 160)
  scene.fog = fog
  const light = skyLight(renderer)
  scene.environment = light.texture
  scene.environmentIntensity = 0.7
  // Late afternoon sun, with long soft shadows.
  const sun = new THREE.DirectionalLight('#ffe0b0', 3.3)
  sun.position.set(-58, 74, 34)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -95, right: 95, top: 95, bottom: -95, near: 1, far: 260 })
  sun.shadow.normalBias = 0.12
  scene.add(sun, new THREE.HemisphereLight('#e3e9ee', '#b98f68', 1.2))

  const picture = (file: string, repeat: number) => {
    const map = new THREE.Texture()
    map.colorSpace = THREE.SRGBColorSpace
    map.wrapS = map.wrapT = THREE.RepeatWrapping
    map.repeat.set(repeat, repeat)
    map.anisotropy = 4
    readPicture(file).then((image) => { map.image = image; map.needsUpdate = true; if (calm) draw(performance.now()) }, () => {})
    return map
  }
  buildCity(scene, picture, files)
  renderer.shadowMap.needsUpdate = true

  const path = buildRoute()
  const metres = path.getLength()
  const ribbon = buildRibbon(path)
  scene.add(ribbon.mesh)

  /** Rings on the road under the vehicle, like the dot on a phone map. */
  const ring = drawing(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 18, 64, 64, 62)
    g.addColorStop(0, 'rgba(255,140,30,0.6)'); g.addColorStop(0.72, 'rgba(255,140,30,0.28)'); g.addColorStop(0.9, 'rgba(255,170,80,0.85)'); g.addColorStop(1, 'rgba(255,170,80,0)')
    c.fillStyle = g; c.fillRect(0, 0, 128, 128)
  })
  const rings = [0, 0.5].map(() => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ring, transparent: true, depthWrite: false, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }))
    mesh.rotation.x = -Math.PI / 2
    mesh.position.y = 0.06
    scene.add(mesh)
    return mesh
  })
  const pack = orderPack()
  pack.scale.setScalar(6)
  pack.castShadow = false
  pack.visible = false
  scene.add(pack)

  let calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let dead = false
  let running = true
  let vehicle: Vehicle | null = null
  let person: Awaited<ReturnType<typeof standingPerson>> | null = null
  const traffic: { mesh: THREE.Object3D; from: THREE.Vector3; step: THREE.Vector3; at: number; speed: number }[] = []

  const garage = createGarage(files.models, files.people, true)
  garage(vehicleId).then((v) => {
    if (dead) return
    vehicle = v
    v.group.scale.setScalar(BIG)
    v.group.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = false })
    scene.add(v.group)
    // Hands on the bars. Blinks are too small to see from up here, so once is enough.
    v.crew?.pose(0, true)
    // Drawn once even while hidden, so it is already prepared when the page opens.
    if (calm || !running) draw(performance.now())
    onReady()
    // Extras arrive after the order itself is on screen.
    standingPerson(files.people.shopper).then((someone) => {
      if (dead) return
      person = someone
      someone.root.scale.setScalar(1.75)
      someone.root.position.set(HOME.x + 3.9, 0.24, HOME.z + 6.6)
      scene.add(someone.root)
      if (calm) draw(performance.now())
    }).catch(() => {})
    createGarage(files.models)('car').then(({ group }) => {
      if (dead) return
      const lanes: [number, number, number, number][] = [[-150, 60 + LANE, 1, 0], [150, 60 - LANE, -1, 0], [60 + LANE, 150, 0, -1], [60 - LANE, -150, 0, 1], [-60 + LANE, 150, 0, -1], [-150, -90 + LANE, 1, 0], [150, -90 - LANE, -1, 0]]
      const tints = ['#ffffff', '#c23b2e', '#3c6fa8', '#e2b13c', '#6b7378', '#2f3437', '#d9d4c9']
      lanes.forEach(([x, z, dx, dz], i) => {
        const mesh = group.clone(true)
        mesh.scale.setScalar(1.25)
        mesh.rotation.y = Math.atan2(-dz, dx)
        mesh.traverse((o) => {
          if (!(o instanceof THREE.Mesh)) return
          o.castShadow = false
          if (o.material instanceof THREE.MeshStandardMaterial && /body/i.test(o.material.name)) { o.material = o.material.clone(); o.material.color.set(tints[i]) }
        })
        traffic.push({ mesh, from: new THREE.Vector3(x, 0, z), step: new THREE.Vector3(dx, 0, dz), at: ((i * 97) % 300), speed: 8 + (i % 3) * 1.6 })
        scene.add(mesh)
      })
      if (calm) draw(performance.now())
    }).catch(() => {})
  }, () => {})

  const camera = new THREE.PerspectiveCamera(36, 1, 1, 700)
  let detail = Math.min(window.devicePixelRatio, 1.75)
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setPixelRatio(detail)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    if (calm) draw(performance.now())
  }

  /** How far along the order is: where it should be, and where it is drawn. */
  let [target, shown] = [0, 0]
  let [clock, last, frame, slow] = [0, 0, 0, 0]
  /** When the order reached the door, on this scene's clock. */
  let arrived = -99
  /** 0 sees the whole trip and 1 is close to the vehicle. */
  let close = story ? 0 : 1
  const [at, ahead, look, spot] = Array.from({ length: 4 }, () => new THREE.Vector3())
  look.set(0, 0, -14)
  let heading = 0
  const [shopSign, homeSign] = [SHOP.clone().setY(8), HOME.clone().setY(8.6)]
  const [counter, door] = [new THREE.Vector3(SHOP.x, 2.4, SHOP.z + 4), new THREE.Vector3(HOME.x + 1.2, 1.8, HOME.z + 5.6)]

  const pinTo = (label: HTMLElement, place: THREE.Vector3, visible: boolean) => {
    spot.copy(place).project(camera)
    const inside = visible && spot.z < 1 && Math.abs(spot.x) < 1.05 && Math.abs(spot.y) < 1.02
    label.style.opacity = inside ? '1' : '0'
    if (inside) label.style.transform = `translate(-50%, -100%) translate(${((spot.x + 1) / 2) * canvas.clientWidth}px, ${((1 - spot.y) / 2) * canvas.clientHeight}px)`
  }
  /** The order hops between a building and the vehicle. */
  const hop = (from: THREE.Vector3, to: THREE.Vector3, t: number) => {
    pack.visible = t > 0 && t < 1
    if (!pack.visible) return
    const e = ease(t)
    pack.position.lerpVectors(from, to, e)
    pack.position.y += Math.sin(e * Math.PI) * 4.2
    pack.rotation.y = e * Math.PI * 2 + 0.3
    pack.scale.setScalar(6 * Math.min(1, t * 6, (1 - t) * 6))
  }

  const draw = (now: number) => {
    if (dead) return
    const gap = now - last
    if (!calm && running) {
      frame = requestAnimationFrame(draw)
      if (gap < 30) return
      // Falling behind: draw fewer pixels first, then settle on still pictures.
      slow = vehicle && gap > 70 ? slow + 1 : 0
      if (slow >= 5) {
        slow = 0
        if (detail > 0.7 && gap < 500) { detail *= 0.75; resize() } else { calm = true; cancelAnimationFrame(frame) }
      }
    }
    last = now
    const dt = calm ? 0 : Math.min(gap, 100) / 1000
    if (vehicle) clock += dt

    let near = 1
    pack.visible = false
    let handed = 0
    const before = shown
    if (story) {
      let t = calm ? STORY.look + STORY.collect + STORY.ride * 0.45 : clock % STORY_LENGTH
      const part = (length: number) => { const p = Math.min(1, Math.max(0, t / length)); t -= length; return p }
      const [looked, collected, rode, given, rested] = [part(STORY.look), part(STORY.collect), part(STORY.ride), part(STORY.give), part(STORY.rest)]
      shown = ease(rode) * 0.35 + rode * 0.65
      ribbon.uniforms.reveal.value = rode > 0 ? 1 : ease((looked + collected * 0.4) / 1.2)
      near = looked < 0.7 || rested > 0.72 ? 0 : 1
      path.getPointAt(shown, at)
      if (looked === 1 && rode === 0) hop(counter, spot.copy(at).setY(2.4).clone(), collected)
      if (rode === 1) hop(spot.copy(at).setY(2.4).clone(), door, given)
      handed = given === 1 ? 1 : 0
      const minutes = Math.ceil((1 - shown) * 9)
      const text = given === 1 ? 'Delivered' : rode === 1 ? 'Here' : collected < 1 ? 'Collecting' : `${minutes} min`
      if (labels.vehicle.textContent !== text) labels.vehicle.textContent = text
      canvas.dataset.story = text
    } else {
      const step = target - shown
      shown = calm ? target : shown + step * Math.min(1, dt * 2.4)
      if (Math.abs(target - shown) < 0.0008) shown = target
      if (target === 1 && shown > 0.995 && arrived < 0) arrived = clock
      if (target < 1) arrived = -99
      path.getPointAt(shown, at)
      const since = clock - arrived
      if (arrived >= 0 && since < STORY.give && !calm) hop(spot.copy(at).setY(2.4).clone(), door, since / STORY.give)
      handed = arrived >= 0 && since >= STORY.give ? 1 : 0
      near = 1
    }
    const moved = Math.max(0, shown - before) * metres
    ribbon.uniforms.ride.value = shown
    ribbon.uniforms.time.value = calm ? 0 : clock

    if (vehicle) {
      path.getTangentAt(Math.min(0.9999, shown), ahead)
      const want = Math.atan2(-ahead.z, ahead.x)
      const turn = Math.atan2(Math.sin(want - heading), Math.cos(want - heading))
      heading = shown < before || calm ? want : heading + turn * Math.min(1, dt * 9)
      vehicle.group.position.copy(at)
      vehicle.group.rotation.y = heading
      // Two wheels lean into a bend.
      vehicle.body.rotation.x = vehicleId === 'bike' && moved > 0.01 ? -turn * 0.35 : 0
      vehicle.body.position.y = moved > 0.01 ? Math.sin(clock * 15) * 0.012 : 0
      for (const { pivot, r } of vehicle.axles) pivot.rotation.z -= moved / (r * BIG)
    }
    person?.update(dt, handed === 1)
    canvas.dataset.handed = String(handed)
    for (const t of traffic) {
      t.at = (t.at + t.speed * dt) % 300
      t.mesh.position.copy(t.from).addScaledVector(t.step, t.at)
    }
    rings.forEach((r, i) => {
      const age = calm ? 0.6 : (clock * 0.55 + i * 0.5) % 1
      r.position.set(at.x, 0.06, at.z)
      r.scale.setScalar(4.5 + age * 7)
      r.material.opacity = (1 - age) * 0.9
    })

    // The camera glides after the order, slowly drifting round it.
    close += (near - close) * (calm ? 1 : Math.min(1, dt * 1.5))
    const k = ease(close)
    const wide = 1 / Math.min(1.35, camera.aspect)
    const away = (124 - 84 * k) * Math.max(0.78, wide * 0.92)
    const drift = calm ? 0.12 : Math.sin(clock * 0.17) * 0.24 * k + 0.1
    const tilt = 0.98 - k * 0.12
    spot.copy(at).addScaledVector(ahead, 3 * k)
    if (shown > 0.93) spot.lerp(HOME, ease((shown - 0.93) / 0.07) * 0.5)
    spot.lerp(ahead.set(0, 0, -16), 1 - k)
    look.lerp(spot, calm ? 1 : Math.min(1, dt * 3.4))
    camera.position.set(look.x + Math.sin(drift) * Math.cos(tilt) * away, Math.sin(tilt) * away, look.z + Math.cos(drift) * Math.cos(tilt) * away)
    camera.lookAt(look)
    fog.near = away * 1.12
    fog.far = away * 2.1
    renderer.render(scene, camera)

    camera.updateMatrixWorld()
    pinTo(labels.shop, shopSign, true)
    pinTo(labels.home, homeSign, true)
    pinTo(labels.vehicle, ahead.copy(at).setY(vehicleId === 'bike' ? 6 : 5.4), story && k > 0.5)
    if (vehicle) canvas.dataset.state = calm ? 'still' : `moving ${detail.toFixed(2)}`
    canvas.dataset.ride = shown.toFixed(3)
  }

  const watcher = new ResizeObserver(resize)
  watcher.observe(canvas)
  resize()
  if (!calm) frame = requestAnimationFrame(draw)
  let placed = false

  return {
    setRide(ride: number) {
      target = Math.min(1, Math.max(0, ride))
      // The first place is simply where the order already is.
      if (!placed) shown = target
      placed = true
      if (calm) draw(performance.now())
    },
    /** Stops drawing while nobody can see the map. */
    run(on: boolean) {
      if (on === running) return
      running = on
      cancelAnimationFrame(frame)
      if (on && !calm) { last = performance.now(); frame = requestAnimationFrame(draw) }
    },
    dispose() {
      dead = true
      cancelAnimationFrame(frame)
      watcher.disconnect()
      scene.traverse((part) => {
        if (!(part instanceof THREE.Mesh)) return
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
