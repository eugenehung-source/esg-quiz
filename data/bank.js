const load = (loader, name) =>
  loader()
    .then((m) => m.default ?? [])
    .catch((e) => {
      console.warn(`題庫檔載入失敗：${name}`, e)
      return []
    })

const parts = await Promise.all([
  load(() => import('./questions-1.js'), 'questions-1.js'),
  load(() => import('./questions-2.js'), 'questions-2.js'),
])

export const BANK = parts.flat().sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
