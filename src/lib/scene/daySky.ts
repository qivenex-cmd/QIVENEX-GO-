import * as THREE from 'three'

/** A picture painted in code. */
export function drawing(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d')!)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/** Blue sky, white clouds, and trees and roofs along the horizon, wrapped round the scene. */
export function daySky(map: THREE.Texture) {
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = THREE.RepeatWrapping
  map.repeat.x = 3
  map.anisotropy = 4
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(46, 46, 30, 48, 1, true), new THREE.MeshBasicMaterial({ map, side: THREE.BackSide, fog: false, toneMapped: false }))
  dome.position.y = 9.8
  return dome
}

/** Open sky as a light source, and as something for paint and glass to mirror. Drawn in code, so it is ready at once. */
export function skyLight(renderer: THREE.WebGLRenderer) {
  const world = new THREE.Scene()
  world.background = new THREE.Color('#8a8478')
  const shades = drawing(4, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 128)
    g.addColorStop(0, '#2f7cd0'); g.addColorStop(0.45, '#8fbfe8'); g.addColorStop(0.72, '#e6eef4'); g.addColorStop(0.83, '#dfe6e6'); g.addColorStop(0.85, '#6f8f55'); g.addColorStop(1, '#8a8478')
    c.fillStyle = g; c.fillRect(0, 0, 4, 128)
  })
  const round = new THREE.Mesh(new THREE.CylinderGeometry(46, 46, 30, 24, 1, true), new THREE.MeshBasicMaterial({ map: shades, side: THREE.BackSide }))
  round.position.y = 9.8
  const roof = new THREE.Mesh(new THREE.CircleGeometry(46, 24), new THREE.MeshBasicMaterial({ color: '#2f7cd0' }))
  roof.rotation.x = Math.PI / 2
  roof.position.y = 24
  world.add(round, roof)
  const maker = new THREE.PMREMGenerator(renderer)
  const light = maker.fromScene(world, 0.02)
  maker.dispose()
  for (const part of [round, roof]) { part.geometry.dispose(); part.material.dispose() }
  shades.dispose()
  return light
}

/** A soft dark patch for the ground right under something. */
export const softShade = () => drawing(64, 64, (c) => {
  const g = c.createRadialGradient(32, 32, 4, 32, 32, 32)
  g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(0.6, 'rgba(0,0,0,0.45)'); g.addColorStop(1, 'rgba(0,0,0,0)')
  c.fillStyle = g; c.fillRect(0, 0, 64, 64)
})
