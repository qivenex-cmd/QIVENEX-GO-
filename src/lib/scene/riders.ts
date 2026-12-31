import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { drawing } from './daySky'
import { readFile } from './readFile'
import type { ModelId } from './garage'

export type PersonId = 'rider' | 'shopper' | 'customer'
type Spot = [x: number, y: number, z: number]
interface Seat { who: PersonId; scale: number; hips: Spot; lean: number; left: Spot; right: Spot; feet: Spot; knees: number; wave?: Spot; pack?: Spot }

/** Where people sit, in metres from the middle of the vehicle. +x is ahead and +z is the side nearest the camera. The first is the driver, who never lets go to wave. */
const SEATS: Record<ModelId, Seat[]> = {
  bike: [{ who: 'rider', scale: 1.3, hips: [-0.36, 1.34, 0], lean: 0.36, left: [0.31, 1.69, -0.47], right: [0.31, 1.69, 0.47], feet: [0, 0.56, 0.32], knees: 0.55 }],
  keke: [
    { who: 'customer', scale: 0.78, hips: [0, 0.88, 0], lean: 0.14, left: [0.4, 1.12, -0.26], right: [0.4, 1.12, 0.26], feet: [0.4, 0.48, 0.13], knees: 0.15 },
    { who: 'shopper', scale: 0.78, hips: [-0.86, 0.88, 0.2], lean: 0.02, left: [-0.52, 1.16, 0.08], right: [-0.52, 1, 0.38], feet: [-0.42, 0.48, 0.11], knees: 0.05, wave: [-0.56, 1.36, 0.44], pack: [-0.5, 0.98, 0.16] },
  ],
  car: [
    { who: 'rider', scale: 0.84, hips: [-0.08, 0.56, -0.37], lean: -0.16, left: [0.4, 0.88, -0.5], right: [0.4, 0.88, -0.24], feet: [0.72, 0.36, 0.13], knees: 0.1 },
    { who: 'shopper', scale: 0.84, hips: [-0.08, 0.56, 0.37], lean: -0.16, left: [0.24, 0.86, 0.26], right: [0.24, 0.7, 0.5], feet: [0.68, 0.36, 0.12], knees: 0.05, wave: [0.1, 1.25, 0.43], pack: [0.26, 0.66, 0.34] },
  ],
}

/** A paper takeaway bag with a sticker, standing on its base. */
export function orderPack() {
  const paper = (front: boolean) => drawing(256, 320, (c) => {
    c.fillStyle = '#c69d6d'
    c.fillRect(0, 0, 256, 320)
    for (let i = 0; i < 1200; i++) { c.fillStyle = `rgba(${Math.random() < 0.5 ? '90,58,28' : '255,232,200'},0.08)`; c.fillRect(Math.random() * 256, Math.random() * 320, 1 + Math.random() * 9, 1) }
    c.fillStyle = 'rgba(80,50,22,0.3)'
    c.fillRect(0, 44, 256, 2)
    if (!front) return
    c.fillStyle = '#e8701a'; c.beginPath(); c.arc(128, 170, 66, 0, 7); c.fill()
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '700 30px Inter, Arial, sans-serif'
    c.fillText('YOUR', 128, 165); c.fillText('ORDER', 128, 197)
  })
  const front = new THREE.MeshStandardMaterial({ map: paper(true), roughness: 0.92 })
  const side = new THREE.MeshStandardMaterial({ map: paper(false), roughness: 0.92 })
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.27, 0.13), [side, side, side, side, front, front])
  bag.castShadow = bag.receiveShadow = true
  return bag
}

const [a, b, c, want, side, d] = Array.from({ length: 6 }, () => new THREE.Vector3())
const [q1, q2, q3] = Array.from({ length: 3 }, () => new THREE.Quaternion())

/** Turns a bone by a rotation given in world space. */
function turnWorld(bone: THREE.Object3D, by: THREE.Quaternion) {
  bone.parent!.getWorldQuaternion(q2)
  q3.copy(q2).invert().multiply(by).multiply(q2)
  bone.quaternion.premultiply(q3)
  bone.updateMatrixWorld(true)
}
/** Bends an arm or a leg so its end reaches a place, with the elbow or knee pointing towards `pole`. */
function reach(upper: THREE.Object3D, lower: THREE.Object3D, end: THREE.Object3D, target: THREE.Vector3, pole: THREE.Vector3) {
  upper.getWorldPosition(a); lower.getWorldPosition(b); end.getWorldPosition(c)
  const [l1, l2] = [a.distanceTo(b), b.distanceTo(c)]
  want.subVectors(target, a)
  const far = Math.min(want.length(), (l1 + l2) * 0.995)
  want.normalize()
  side.copy(pole).addScaledVector(want, -pole.dot(want)).normalize()
  const along = (l1 * l1 + far * far - l2 * l2) / (2 * far)
  const out = Math.sqrt(Math.max(0, l1 * l1 - along * along))
  d.copy(want).multiplyScalar(along).addScaledVector(side, out).normalize()
  turnWorld(upper, q1.setFromUnitVectors(b.sub(a).normalize(), d))
  lower.getWorldPosition(b); end.getWorldPosition(c)
  d.copy(a).addScaledVector(want, far).sub(b).normalize()
  turnWorld(lower, q1.setFromUnitVectors(c.sub(b).normalize(), d))
}

/** Wraps the fingers round a handlebar or a steering wheel. */
function closeHands(model: THREE.Object3D) {
  for (const s of ['L', 'R']) for (const finger of [1, 2, 3, 4]) for (const [joint, bend] of [['', 0.75], ['1', 1.05], ['2', 0.7]] as const) {
    model.getObjectByName(`Bip01_${s}_Finger${finger}${joint}`)?.rotateZ(bend)
  }
}

export interface Crew {
  root: THREE.Group
  pose: (time: number, still: boolean) => { blinks: number; waves: number }
  /** The middle of everyone's faces, in the vehicle's own space. */
  face: THREE.Vector3
}

const UP = new THREE.Vector3(0, 1, 0)
const ACROSS = new THREE.Vector3(0, 0, 1)

function seatPerson(model: THREE.Object3D, clips: THREE.AnimationClip[], s: Seat, order: number) {
  const holder = new THREE.Group()
  model.rotation.y = Math.PI / 2
  holder.add(model)
  holder.scale.setScalar(s.scale)
  const bone = (name: string) => model.getObjectByName(`Bip01_${name}`)!
  const faces: THREE.Mesh[] = []
  model.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return
    o.castShadow = o.receiveShadow = true
    // Seated people leave the box the model was measured in.
    o.frustumCulled = false
    if (o.morphTargetDictionary) faces.push(o)
  })
  // Hands: relaxed round a grip, and open for a wave.
  const hand = (clip: string) => new Map((clips.find((x) => x.name === clip)?.tracks ?? []).filter((t) => /_(L|R)_(Hand|Finger)/.test(t.name) && t.name.endsWith('.quaternion')).map((t) => [t.name.split('.')[0], new THREE.Quaternion().fromArray(t.values, 0)]))
  const [grip, open] = [hand('hold'), hand('wave')]
  for (const [name, q] of grip) model.getObjectByName(name)?.quaternion.copy(q)
  if (!s.wave) closeHands(model)
  holder.updateMatrixWorld(true)
  model.position.sub(holder.worldToLocal(bone('Pelvis').getWorldPosition(new THREE.Vector3())))
  holder.position.set(...s.hips)
  holder.rotation.z = -s.lean

  const limbs = ['L_UpperArm', 'L_Forearm', 'R_UpperArm', 'R_Forearm', 'L_Thigh', 'L_Calf', 'R_Thigh', 'R_Calf', 'L_Foot', 'R_Foot', 'Head', 'Neck', 'Spine2'].map(bone)
  const rest = limbs.map((l) => l.quaternion.clone())
  const right = [...open].flatMap(([name, q]) => {
    const o = /_R_/.test(name) && model.getObjectByName(name)
    return o ? [{ o, from: o.quaternion.clone(), to: q }] : []
  })
  const [target, pole] = [new THREE.Vector3(), new THREE.Vector3()]
  const vec = (v: Spot) => new THREE.Vector3(...v)
  const [left, held, waveAt] = [vec(s.left), vec(s.right), vec(s.wave ?? s.right)]
  let [nextBlink, blinkAt, waveStart, lift, last] = [0, -9, 0, 0, 0]
  let [blinks, waves] = [0, 0]

  const pose = (time: number, still: boolean) => {
    const dt = Math.min(0.1, time - last)
    last = time
    // Every second wave falls inside the camera's close-up.
    if (!waveStart) waveStart = time + 3 + order * 0.7
    while (time > waveStart + 3.6) waveStart += 6.5
    const waving = !!s.wave && (still || (time > waveStart && time < waveStart + 3.6))
    if (waving && lift < 0.02) waves++
    lift = still ? Number(waving) : lift + ((waving ? 1 : 0) - lift) * Math.min(1, dt * 5.5)
    if (time > nextBlink) {
      blinkAt = time
      blinks++
      // Now and then people blink twice.
      nextBlink = time + (Math.random() < 0.2 ? 0.35 : 1.6 + Math.random() * 2.6)
    }
    const since = still ? 9 : time - blinkAt
    const lid = since < 0.08 ? since / 0.08 : since < 0.15 ? 1 : Math.max(0, 1 - (since - 0.15) / 0.17)
    for (const f of faces) {
      const put = (name: string, v: number) => { const i = f.morphTargetDictionary![name]; if (i !== undefined) f.morphTargetInfluences![i] = v }
      put('AK_09_EyeBlinkLeft', lid); put('AK_10_EyeBlinkRight', lid)
      put('AK_44_MouthSmileLeft', 0.55 + lift * 0.35); put('AK_45_MouthSmileRight', 0.55 + lift * 0.35)
    }

    limbs.forEach((l, i) => l.quaternion.copy(rest[i]))
    for (const { o, from, to } of right) o.quaternion.slerpQuaternions(from, to, lift)
    holder.updateWorldMatrix(true, true)
    const space = holder.parent!
    const go = (v: THREE.Vector3) => space.localToWorld(target.copy(v))
    turnWorld(limbs[12], q1.setFromAxisAngle(ACROSS, Math.sin(time * 1.9 + order) * 0.012))
    // Face up out of the lean, and look round towards the viewer.
    turnWorld(limbs[11], q1.setFromAxisAngle(ACROSS, s.lean * 0.8))
    turnWorld(limbs[10], q1.setFromAxisAngle(UP, -0.38 - lift * 0.42 + Math.sin(time * 0.6 + order * 2) * 0.1))

    for (const [i, z] of [[4, -1], [6, 1]] as const) {
      const v = new THREE.Vector3(s.feet[0], s.feet[1], s.hips[2] + s.feet[2] * z)
      reach(limbs[i], limbs[i + 1], bone(z < 0 ? 'L_Foot' : 'R_Foot'), go(v), pole.set(0.9, 0.7, s.knees * z))
    }
    // Feet flat again after the legs have bent.
    for (const [i, name] of [[8, 'L_Toe0'], [9, 'R_Toe0']] as const) {
      limbs[i].getWorldPosition(a); bone(name).getWorldPosition(b)
      turnWorld(limbs[i], q1.setFromUnitVectors(b.sub(a).normalize(), d.set(0.92, -0.38, i === 8 ? -0.1 : 0.1).normalize()))
    }
    reach(limbs[0], limbs[1], bone('L_Hand'), go(left), pole.set(-0.25, -0.8, -0.6))
    const swing = Math.sin((time - waveStart) * 8.5) * 0.09 * s.scale
    const at = held.clone().lerp(waveAt, lift)
    at.x += (still ? 0 : swing) * lift
    reach(limbs[2], limbs[3], bone('R_Hand'), go(at), pole.set(-0.25, -0.8, 0.6))
    return { blinks, waves }
  }
  return { holder, pose, head: bone('Head') }
}

/** Loads the people for each vehicle. Someone who rides in two vehicles is downloaded once. */
export function createCrews(files: Record<PersonId, string>, driverOnly = false) {
  const loader = new GLTFLoader()
  const known = new Map<PersonId, ReturnType<GLTFLoader['parseAsync']>>()
  return async (id: ModelId): Promise<Crew> => {
    const root = new THREE.Group()
    const seats = driverOnly ? SEATS[id].slice(0, 1) : SEATS[id]
    const seated = await Promise.all(seats.map(async (s, i) => {
      if (!known.has(s.who)) known.set(s.who, readFile(files[s.who]).then((data) => loader.parseAsync(data, '')))
      const { scene, animations } = await known.get(s.who)!
      return seatPerson(clone(scene), animations, s, i)
    }))
    for (const p of seated) root.add(p.holder)
    for (const s of seats) if (s.pack) {
      const pack = orderPack()
      pack.position.set(s.pack[0], s.pack[1] + 0.13, s.pack[2])
      pack.rotation.y = 0.35
      root.add(pack)
    }
    const face = new THREE.Vector3()
    root.updateMatrixWorld(true)
    for (const p of seated) face.add(root.worldToLocal(p.head.getWorldPosition(new THREE.Vector3())))
    face.divideScalar(seated.length)
    return {
      root, face,
      pose: (time, still) => seated.reduce((n, p) => {
        const r = p.pose(time, still)
        return { blinks: n.blinks + r.blinks, waves: n.waves + r.waves }
      }, { blinks: 0, waves: 0 }),
    }
  }
}

/** Someone standing and waiting, facing +z with their feet at zero, who can be asked to wave. */
export async function standingPerson(file: string) {
  const { scene: root, animations } = await new GLTFLoader().parseAsync(await readFile(file), '')
  root.traverse((o) => { if (o instanceof THREE.Mesh) o.frustumCulled = false })
  const mixer = new THREE.AnimationMixer(root)
  const [idle, wave] = ['hold', 'wave'].map((name) => mixer.clipAction(animations.find((x) => x.name === name)!))
  idle.play()
  let waving = false
  return {
    root,
    update(seconds: number, wantsWave: boolean) {
      if (wantsWave !== waving) {
        waving = wantsWave
        const [from, to] = waving ? [idle, wave] : [wave, idle]
        to.reset().play()
        from.crossFadeTo(to, 0.4, false)
      }
      mixer.update(seconds)
    },
  }
}
