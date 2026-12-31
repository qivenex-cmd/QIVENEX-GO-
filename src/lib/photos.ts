import { Directory, File, Paths } from 'expo-file-system'

const folder = () => new Directory(Paths.document, 'photos')

/** The picker leaves photos in a folder the phone may empty, so keep our own copy. */
export async function keepPhoto(uri: string): Promise<string> {
  const dir = folder()
  dir.create({ intermediates: true, idempotent: true })
  const to = new File(dir, `${Date.now()}-${Math.round(Math.random() * 1e6)}.jpg`)
  await new File(uri).copy(to)
  return to.uri
}

/** Finds saved photos again (an app update can move them) and deletes any nobody uses. */
export function restorePhotos(saved: Record<string, string>): Record<string, string> {
  try {
    const dir = folder()
    if (!dir.exists) return {}
    const files = dir.list().filter((f) => f instanceof File)
    const kept: Record<string, string> = {}
    for (const [key, uri] of Object.entries(saved)) {
      const file = files.find((f) => f.name === uri.split('/').pop())
      if (file) kept[key] = file.uri
    }
    for (const f of files) if (!Object.values(kept).includes(f.uri)) f.delete()
    return kept
  } catch {
    return {}
  }
}
