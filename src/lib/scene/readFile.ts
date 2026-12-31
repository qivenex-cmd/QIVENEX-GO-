/**
 * Reads a bundled model or picture. In an installed app these are files on the phone, which
 * `fetch` (and so three's own loaders) refuses to open. XMLHttpRequest opens both kinds.
 */
export function readFile(address: string): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('GET', address)
    request.responseType = 'arraybuffer'
    request.onload = () => {
      const data = request.response as ArrayBuffer | null
      // Files on the phone report status 0 even when they open.
      if ((request.status === 200 || request.status === 0) && data?.byteLength) resolve(data)
      else reject(new Error(`Could not read ${address}`))
    }
    request.onerror = () => reject(new Error(`Could not read ${address}`))
    request.send()
  })
}

/** Reads a bundled picture, ready to paint onto a surface. */
export async function readPicture(address: string): Promise<HTMLImageElement> {
  const link = URL.createObjectURL(new Blob([await readFile(address)]))
  try {
    const picture = new Image()
    picture.src = link
    await picture.decode()
    return picture
  } finally {
    URL.revokeObjectURL(link)
  }
}
