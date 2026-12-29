/** 마지막으로 본 목록 탭 — 두 목록에 실린 글에서 방금 떠나온 쪽으로 돌아가게 한다(이 브라우저 탭 안에서만 기억). */
const KEY = 'atlas-last-list'

export function rememberList(tab: string) {
  try { sessionStorage.setItem(KEY, tab) } catch { /* 저장소가 막힌 브라우저 — 대표 목록으로 돌아간다 */ }
}
export function lastList(): string | null {
  try { return sessionStorage.getItem(KEY) } catch { return null }
}
