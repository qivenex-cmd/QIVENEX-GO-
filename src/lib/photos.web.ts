/** In a browser, photos last until the page closes. The phone version keeps them. */
export const keepPhoto = async (uri: string) => uri
export const restorePhotos = (_saved: Record<string, string>): Record<string, string> => ({})
