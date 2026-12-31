import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { softShade } from './daySky'
import { readFile } from './readFile'
import { createCrews, type Crew, type PersonId } from './riders'

export type ModelId = 'bike' | 'keke' | 'car'

/** `face` turns each model so its nose points along the road (+x). `size` is its longest side. */
const FIT: Record<ModelId, { face: number; size: number }> = {
  bike: { face: Math.PI / 2, size: 3 },
  keke: { face: -Math.PI / 2, size: 3 },
  car: { face: Math.PI, size: 4 },
}

interface Axle { x: number; y: number; r: number; sides: [number, number][] }
export interface Vehicle { group: THREE.Group; body: THREE.Group; axles: { pivot: THREE.Object3D; r: number }[]; crew?: Crew }

/**
 * The models come as a few solid pieces. This finds the round parts that touch the ground,
 * and moves everything inside them onto their own axles so the wheels can turn.
 */
function splitWheels(body: THREE.Group, group: THREE.Group): Vehicle['axles'] {
  const meshes: THREE.Mesh[] = []
  body.updateMatrixWorld(true)
  body.traverse((o) => { if (o instanceof THREE.Mesh) meshes.push(o) })
  const v = new THREE.Vector3()

  const parts = meshes.map((mesh) => {
    const geometry = mesh.geometry as THREE.BufferGeometry
    const at = geometry.getAttribute('position')
    const n = at.count
    const xyz = new Float32Array(n * 3)
    const root = new Uint32Array(n)
    const find = (i: number) => {
      while (root[i] !== i) i = root[i] = root[root[i]]
      return i
    }
    const same = new Map<number, number>()
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld).toArray(xyz, i * 3)
      // Three small whole numbers packed into one, which is far quicker to look up than text.
      const key = (Math.round(v.x * 2000) + 16384) * 1073741824 + (Math.round(v.y * 2000) + 16384) * 32768 + Math.round(v.z * 2000) + 16384
      root[i] = same.get(key) ?? i
      if (root[i] === i) same.set(key, i)
    }
    const index = geometry.index ? Array.from(geometry.index.array) : Array.from({ length: n }, (_, i) => i)
    for (let i = 0; i < index.length; i += 3) {
      root[find(index[i + 1])] = find(index[i])
      root[find(index[i + 2])] = find(index[i])
    }
    const boxes = new Map<number, THREE.Box3>()
    for (let i = 0; i < n; i++) {
      const r = find(i)
      if (!boxes.has(r)) boxes.set(r, new THREE.Box3())
      boxes.get(r)!.expandByPoint(v.fromArray(xyz, i * 3))
    }
    return { mesh, geometry, xyz, index, find, boxes }
  })

  const axles: Axle[] = []
  for (const { boxes } of parts) {
    for (const b of boxes.values()) {
      const [w, h, d] = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z]
      if (b.min.y > 0.08 || h < 0.32 || h > 1.6 || d > 0.6 || Math.abs(w - h) > h * 0.1) continue
      const x = (b.min.x + b.max.x) / 2
      const near = axles.find((a) => Math.abs(a.x - x) < 0.25)
      if (near) near.sides.push([b.min.z, b.max.z])
      else axles.push({ x, y: (b.min.y + b.max.y) / 2, r: h / 2, sides: [[b.min.z, b.max.z]] })
    }
  }

  const pivots = axles.map((a) => {
    const pivot = new THREE.Object3D()
    pivot.position.set(a.x, a.y, 0)
    group.add(pivot)
    pivot.updateMatrixWorld(true)
    return pivot
  })
  for (const { mesh, geometry, xyz, index, find, boxes } of parts) {
    // How far each loose piece reaches from each axle.
    const reach = axles.map(() => new Map<number, number>())
    for (let i = 0; i < xyz.length / 3; i++) {
      const r = find(i)
      axles.forEach((a, k) => reach[k].set(r, Math.max(reach[k].get(r) ?? 0, Math.hypot(xyz[i * 3] - a.x, xyz[i * 3 + 1] - a.y))))
    }
    const owner = (r: number) => axles.findIndex((a, k) => {
      const b = boxes.get(r)!
      return reach[k].get(r)! <= a.r * 1.04 && a.sides.some(([lo, hi]) => b.min.z >= lo - 0.06 && b.max.z <= hi + 0.06)
    })
    const owners = new Map([...boxes.keys()].map((r) => [r, owner(r)]))
    const lists: number[][] = axles.map(() => [])
    const rest: number[] = []
    for (let i = 0; i < index.length; i += 3) (lists[owners.get(find(index[i]))!] ?? rest).push(index[i], index[i + 1], index[i + 2])
    lists.forEach((list, k) => {
      if (!list.length) return
      const piece = new THREE.BufferGeometry()
      for (const name of Object.keys(geometry.attributes)) piece.setAttribute(name, geometry.getAttribute(name))
      piece.setIndex(list)
      const wheel = new THREE.Mesh(piece, mesh.material)
      wheel.applyMatrix4(mesh.matrixWorld)
      group.add(wheel)
      wheel.updateMatrixWorld(true)
      pivots[k].attach(wheel)
    })
    if (rest.length !== index.length) geometry.setIndex(rest)
  }
  return pivots.map((pivot, k) => ({ pivot, r: axles[k].r }))
}

/** Loads vehicles, facing +x with turning wheels and people on board. Each one is downloaded once. */
export function createGarage(models: Record<ModelId, string>, people?: Record<PersonId, string>, driverOnly = false) {
  const loader = new GLTFLoader()
  const crewFor = people && createCrews(people, driverOnly)
  /** Darkens the ground right under a vehicle, where no light reaches. */
  const contact = softShade()
  const vehicles = new Map<ModelId, Promise<Vehicle>>()
  return (id: ModelId) => {
    const known = vehicles.get(id)
    if (known) return known
    const job = Promise.all([
      readFile(models[id]).then((data) => loader.parseAsync(data, '')),
      // A vehicle without its people is still worth showing.
      crewFor?.(id).catch(() => undefined),
    ]).then(([{ scene: model }, crew]): Vehicle => {
      model.rotation.y = FIT[id].face
      model.updateMatrixWorld(true)
      const box = new THREE.Box3().setFromObject(model, true)
      const span = box.getSize(new THREE.Vector3())
      const scale = FIT[id].size / Math.max(span.x, span.y, span.z)
      const mid = box.getCenter(new THREE.Vector3())
      model.position.sub(new THREE.Vector3(mid.x, box.min.y, mid.z)).multiplyScalar(scale)
      model.scale.multiplyScalar(scale)
      const [group, body] = [new THREE.Group(), new THREE.Group()]
      body.add(model)
      group.add(body)
      const axles = splitWheels(body, group)
      if (id === 'keke') model.traverse((part) => { if (part instanceof THREE.Mesh && part.material.name === 'Windscreens') part.material.opacity = 0.25 })
      if (id === 'car') {
        // Polished paint
        model.traverse((part) => { if (part instanceof THREE.Mesh && part.material instanceof THREE.MeshStandardMaterial) part.material.roughness *= 0.6 })
        // Clear windows, so the people inside can be seen.
        model.traverse((part) => { if (part instanceof THREE.Mesh && part.material.name === 'GLASS') part.material.opacity = 0.16 })
      }
      const width = id === 'bike' ? 1.1 : id === 'keke' ? 1.7 : 2.2
      const shade = new THREE.Mesh(new THREE.PlaneGeometry(FIT[id].size * 1.12, width * 1.25), new THREE.MeshBasicMaterial({ map: contact, transparent: true, depthWrite: false, toneMapped: false }))
      shade.rotation.x = -Math.PI / 2
      shade.position.y = 0.012
      group.add(shade)
      group.traverse((part) => { if (part instanceof THREE.Mesh && part !== shade) part.castShadow = part.receiveShadow = true })
      if (crew) body.add(crew.root)
      return { group, body, axles, crew }
    })
    // A failed download may be tried again.
    job.catch(() => vehicles.delete(id))
    vehicles.set(id, job)
    return job
  }
}
