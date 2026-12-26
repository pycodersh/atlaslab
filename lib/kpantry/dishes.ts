export interface Dish {
  id: string
  slug: string
  name_en: string
  name_ko: string | null
  description: string | null
  category: string
  cooking_time_min: number | null
  difficulty: string | null
  hero_image_url: string | null
  is_popular: boolean | null
}

/**
 * 외국인에게 익숙한 순서 — 레시피 목록(/kpantry/en/recipes) 인기순의 맨 앞. 조회수 같은 숫자 컬럼이 없어 직접 정한다.
 * 슬러그가 DB 에서 사라지면 그 자리만 빠진다.
 */
const FAMILIAR = [
  'kimchi-jjigae', 'bibimbap', 'bulgogi', 'tteokbokki',
  'japchae', 'gimbap', 'kimchi-fried-rice', 'samgyeopsal',
  'dak-gangjeong', 'jjajangmyeon', 'sundubu-jjigae', 'haemul-pajeon',
]

/** 'Popular Korean dishes' 묶음에 들어가는 수 — 2 · 3 · 4열 어디서나 줄이 꽉 찬다 */
export const FAMILIAR_COUNT = FAMILIAR.length

/** 익숙한 순 → is_popular → 이름순 */
export function orderDishes(dishes: Dish[]): Dish[] {
  const rank = (d: Dish) => {
    const i = FAMILIAR.indexOf(d.slug)
    return i >= 0 ? i : FAMILIAR.length + (d.is_popular ? 0 : 1)
  }
  return [...dishes].sort((a, b) => rank(a) - rank(b) || a.name_en.localeCompare(b.name_en))
}
