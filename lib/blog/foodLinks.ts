/**
 * 글 ↔ K-Pantry 레시피 · 재료 가이드 연결표 — 세 화면이 이 파일 하나를 같이 쓴다.
 *   글 상세        본문 아래 'Cook it at home' (레시피 · 재료)
 *   레시피 상세     'Read more' (그 레시피를 다루는 글 → 핵심 재료를 다루는 글)
 *   재료 가이드     'Read more' (그 재료를 다루는 글)
 *
 * 이름 자동 매칭은 쓰지 않는다(kimchi 가 들어간 레시피만 12개라 엉뚱한 짝이 생긴다).
 * 새 음식 글을 쓰면 여기에 한 줄 추가한다. r = 레시피 slug, i = 재료 slug, 둘 다 관련이 큰 것부터.
 * slug 오타 · 없는 글은 scripts/check-food-links.ts 가 잡는다.
 */
type FoodLink = { r?: readonly string[]; i?: readonly string[] }

export const FOOD_LINKS: Record<string, FoodLink> = {
  // ── 재료 · 장보기 ──
  'gochujang-vs-gochugaru-vs-ssamjang': { r: ['ssamjang-veggie-bowl', 'bibimbap', 'jeyuk-bokkeum'], i: ['ssamjang', 'gochujang', 'gochugaru'] },
  'gochujang-vs-gochugaru-vs-doenjang': { r: ['gochujang-jjigae', 'doenjang-bibimbap', 'doenjang-jjigae'], i: ['gochujang', 'doenjang', 'gochugaru'] },
  'gochujang-substitutes': { r: ['gochujang-jjigae', 'tteokbokki', 'jeyuk-bokkeum'], i: ['gochujang'] },
  'gochugaru-vs-chili-flakes-substitute': { r: ['homemade-kimchi', 'musaengchae', 'oi-muchim'], i: ['gochugaru'] },
  'doenjang-vs-miso-substitute': { r: ['doenjang-jjigae', 'spinach-doenjang-soup', 'mu-doenjang-guk', 'cabbage-doenjang-muchim', 'hobak-doenjang-muchim'], i: ['doenjang'] },
  'korean-soy-sauce-types': { r: ['jangjorim', 'dubu-jorim', 'gamja-jorim'], i: ['soy-sauce'] },
  'sesame-oil-vs-perilla-oil': { r: ['sigeumchi-namul', 'gaji-namul', 'bibimbap'], i: ['perilla-oil', 'sesame-oil', 'sesame-seeds'] },
  'gim-nori-miyeok-dasima-korean-seaweed': { r: ['miyeok-guk', 'gimbap'], i: ['miyeok', 'gim-seaweed-sheets'] },
  'korean-anchovy-stock-guide': { r: ['anchovy-noodle-soup', 'eomuk-tang', 'gamja-guk'], i: ['anchovy-broth'] },
  'anchovy-stock-substitutes-korean-soups': { r: ['gamja-guk', 'anchovy-noodle-soup', 'kongnamul-guk'], i: ['anchovy-broth', 'shiitake-mushroom'] },
  'what-is-perilla-leaf-substitute': { r: ['samgyeopsal', 'gamja-tang', 'dakgalbi'], i: ['lettuce-for-ssam', 'perilla-oil'] },
  'why-korean-marinades-use-asian-pear': { r: ['bulgogi', 'galbi-jjim', 'dwaeji-galbi'], i: ['beef-short-ribs', 'beef', 'pork-ribs'] },
  'how-to-buy-store-and-use-kimchi': { r: ['kimchi-fried-rice', 'kimchi-guk', 'kimchi-pancake'], i: ['kimchi'] },
  'why-old-kimchi-makes-better-kimchi-jjigae': { r: ['kimchi-jjigae', 'kimchi-stew-with-spam', 'kimchi-sundubu-jjigae', 'kimchi-guk'], i: ['kimchi', 'pork-shoulder'] },
  'baechu-vs-kkakdugi-kimchi-guide': { r: ['homemade-kimchi', 'musaengchae'], i: ['napa-cabbage', 'korean-radish', 'kimchi'] },
  'kimjang-korean-kimchi-making-season': { r: ['homemade-kimchi', 'musaengchae'], i: ['napa-cabbage', 'korean-fish-sauce', 'korean-radish'] },
  'kimchi-differs-by-region': { r: ['homemade-kimchi', 'kimchi-pajeon'], i: ['korean-fish-sauce', 'napa-cabbage'] },
  'tteokbokki-tteok-vs-tteokguk-tteok-comparison': { r: ['tteokbokki', 'tteok-ramen', 'sundae-tteokbokki'], i: ['tteokbokki-rice-cakes'] },
  'how-long-do-korean-pantry-staples-last': { i: ['gochujang', 'doenjang', 'ssamjang', 'soy-sauce'] },
  // ── 집에서 만들기 ──
  'how-to-cook-korean-rice': { r: ['kongnamul-bibimbap', 'egg-rice-bowl', 'gimbap'], i: ['rice'] },
  'korean-namul-vegetable-side-dishes': { r: ['sigeumchi-namul', 'kongnamul-muchim', 'gaji-namul', 'sukju-namul', 'doraji-namul', 'broccoli-muchim', 'japchae-namul-bowl'], i: ['spinach', 'soybean-sprouts', 'mung-bean-sprouts', 'doraji', 'eggplant'] },
  'korean-banchan-meal-prep-guide': { r: ['kongjorim', 'jangjorim', 'gamja-jorim', 'eomuk-bokkeum', 'mu-jorim', 'dubu-buchim', 'oi-muchim'], i: ['fish-cake', 'potato', 'black-soybeans', 'cucumber'] },
  'what-is-banchan-korean-side-dishes': { r: ['kongnamul-muchim', 'gyeran-mari', 'dubu-jorim', 'mu-jorim', 'kongjorim'], i: ['soybean-sprouts', 'tofu'] },
  'korean-ttukbaegi-cooking-guide': { r: ['steamed-egg', 'doenjang-sundubu-jjigae', 'kongbiji-jjigae'], i: ['kongbiji', 'soft-tofu'] },
  'easy-korean-dishes-for-beginners': { r: ['egg-rice-bowl', 'kimchi-jeon-quick', 'jeyuk-dupbap', 'tuna-mayo-rice-bowl', 'curry-rice', 'omurice', 'cabbage-doenjang-muchim'], i: ['egg', 'canned-tuna', 'korean-curry-powder'] },
  'korean-dishes-with-kimchi-rice-and-eggs': { r: ['kimchi-bokkeumbap-deluxe', 'kimchi-fried-rice', 'omurice', 'gyeran-mari'], i: ['egg', 'kimchi', 'rice', 'ketchup'] },
  'instant-ramyeon-upgrade-guide': { r: ['ramyeon-upgrade', 'kimchi-ramen', 'tteok-ramen'], i: ['korean-instant-ramen', 'american-cheese'] },
  'korean-instant-noodles-compared': { r: ['ramyeon-upgrade', 'tteok-ramen', 'kimchi-ramen'], i: ['korean-instant-ramen'] },
  'gyeran-jjim-korean-steamed-egg-guide': { r: ['steamed-egg', 'gyeran-mari'], i: ['egg'] },
  'korean-japchae-guide': { r: ['japchae', 'japchae-with-beef', 'japchae-namul-bowl'], i: ['glass-noodles', 'mushroom'] },
  'korean-mandu-dumplings-types-cooking-guide': { r: ['gunmandu'], i: ['dumpling-wrappers', 'garlic-chives'] },
  'korean-savory-pancakes-guide': { r: ['haemul-pajeon', 'kimchi-pancake', 'buchu-jeon', 'kimchi-pajeon', 'hobak-jeon', 'kimchi-jeon-quick'], i: ['flour', 'garlic-chives', 'seafood-mix', 'zucchini'] },
  'mackerel-jorim-vs-galchi-jorim': { r: ['mu-jorim', 'gamja-jorim'], i: ['korean-radish'] },
  // ── 찌개 · 국 ──
  'kimchi-jjigae-vs-doenjang-jjigae': { r: ['kimchi-jjigae', 'doenjang-jjigae', 'haemul-doenjang-jjigae'], i: ['kimchi', 'doenjang', 'tofu'] },
  'korean-guk-tang-jjigae-jeongol-explained': { r: ['sogogi-muguk', 'gamja-tang', 'altang', 'yukgaejang', 'dakgalbi-jjigae'], i: ['korean-radish', 'fish-roe', 'pork-neck-bones', 'beef-broth'] },
  'sundubu-jjigae-ordering-guide': { r: ['sundubu-jjigae', 'haemul-sundubu-jjigae', 'kimchi-sundubu-jjigae', 'doenjang-sundubu-jjigae', 'sundubu-dupbap'], i: ['soft-tofu', 'seafood-mix'] },
  'budae-jjigae-korean-army-stew-guide': { r: ['budae-jjigae', 'budae-jjigae-deluxe', 'kimchi-stew-with-spam'], i: ['spam', 'american-cheese', 'korean-instant-ramen'] },
  'haejangguk-korean-hangover-soups-guide': { r: ['haejang-guk', 'kongnamul-guk', 'yukgaejang'], i: ['soybean-sprouts', 'pork-neck-bones'] },
  'seolleongtang-seasoning-guide-ox-bone-soup': { r: ['kkori-gomtang', 'galbitang', 'sogogi-muguk'], i: ['oxtail', 'beef-broth', 'salt'] },
  'samgyetang-korean-ginseng-chicken-soup-guide': { r: ['samgyetang'], i: ['ginseng', 'whole-chicken', 'jujubes'] },
  'gukbap-and-juk-korean-comfort-food': { r: ['kongnamul-guk', 'haejang-guk', 'sogogi-muguk'], i: ['rice', 'soybean-sprouts'] },
  'miyeokguk-birthday-soup-food-superstitions': { r: ['miyeok-guk'], i: ['miyeok'] },
  // ── 고기 · 닭 ──
  'bulgogi-vs-galbi-korean-beef-guide': { r: ['bulgogi', 'galbi-jjim', 'galbitang'], i: ['beef', 'beef-short-ribs'] },
  'galbijjim-vs-western-beef-stew': { r: ['galbi-jjim', 'galbitang'], i: ['beef-short-ribs', 'jujubes', 'korean-radish'] },
  'jeju-black-pork-vs-samgyeopsal': { r: ['samgyeopsal', 'dwaeji-galbi', 'jeyuk-bokkeum'], i: ['pork-belly'] },
  'samgyeopsal-hanwoo-chadolbaegi-korean-bbq': { r: ['samgyeopsal', 'dwaeji-galbi', 'bulgogi'], i: ['pork-belly', 'ssamjang', 'lettuce-for-ssam'] },
  'korean-bbq-fried-rice-guide': { r: ['dakgalbi-bokkeumbap', 'kimchi-bokkeumbap-deluxe', 'kimchi-fried-rice'], i: ['rice', 'gim-seaweed-sheets', 'mozzarella-cheese'] },
  'how-to-eat-korean-bossam': { r: ['homemade-kimchi', 'musaengchae', 'samgyeopsal'], i: ['pork-belly', 'ssamjang', 'lettuce-for-ssam'] },
  'korean-ssambap-dining-guide': { r: ['ssamjang-veggie-bowl', 'jeyuk-bokkeum', 'doenjang-jjigae'], i: ['lettuce-for-ssam', 'ssamjang'] },
  'gyeongju-ssambap-what-is-it': { r: ['ssamjang-veggie-bowl', 'jeyuk-dupbap'], i: ['lettuce-for-ssam', 'ssamjang'] },
  'andong-jjimdak-why-soy-not-spicy': { r: ['andong-jjimdak', 'dak-bokkeum-tang', 'dakdoritang'], i: ['whole-chicken', 'glass-noodles', 'soy-sauce'] },
  'andong-hahoe-village-woryeonggyo-jjimdak': { r: ['andong-jjimdak'] },
  'chuncheon-dakgalbi-at-home': { r: ['dakgalbi', 'dakgalbi-bokkeumbap', 'dakgalbi-jjigae', 'dak-bokkeum-tang'], i: ['chicken', 'cabbage', 'tteokbokki-rice-cakes'] },
  'chuncheon-legoland-dakgalbi-street': { r: ['dakgalbi', 'dakgalbi-bokkeumbap'] },
  'nami-island-day-trip-seoul-guide': { r: ['dakgalbi'] },
  'korean-vs-american-fried-chicken': { r: ['dak-twigim', 'dak-gangjeong', 'buldak'], i: ['cornstarch', 'chicken'] },
  'chimaek-korean-fried-chicken-beer-guide': { r: ['dak-twigim', 'dak-gangjeong'], i: ['danmuji', 'chicken', 'cornstarch'] },
  'is-korean-food-spicy': { r: ['buldak', 'dakdoritang', 'ojingeo-bokkeum', 'jeyuk-bokkeum'], i: ['gochugaru', 'gochujang'] },
  'order-non-spicy-food-korea': { r: ['bulgogi', 'galbitang', 'japchae', 'steamed-egg'] },
  // ── 면 · 밥 · 분식 ──
  'busan-milmyeon-vs-naengmyeon': { r: ['mul-naengmyeon', 'bibim-naengmyeon', 'kongguksu'], i: ['naengmyeon-noodles', 'korean-mustard', 'vinegar'] },
  'kalguksu-knife-cut-noodle-soup-ordering-guide': { r: ['kalguksu', 'anchovy-noodle-soup'], i: ['wheat-noodles', 'anchovy-broth'] },
  'jajangmyeon-vs-jjamppong-korean-chinese-food': { r: ['jjajangmyeon', 'jjamppong'], i: ['chunjang', 'danmuji', 'seafood-mix', 'squid'] },
  'jeonju-bibimbap-vs-regular-bibimbap': { r: ['bibimbap', 'kongnamul-bibimbap', 'doenjang-bibimbap'], i: ['gochujang', 'soybean-sprouts', 'sesame-oil'] },
  'kimbap-ingredients-ordering-guide-korea': { r: ['gimbap', 'bibim-gimbap'], i: ['gim-seaweed-sheets', 'danmuji', 'imitation-crab', 'carrot'] },
  'what-is-tteokbokki-how-spicy': { r: ['tteokbokki', 'sundae-tteokbokki', 'twigim'], i: ['tteokbokki-rice-cakes', 'fish-cake'] },
  'order-tteokbokki-eomuk-bunsikjip-korean': { r: ['tteokbokki', 'eomuk-tang', 'twigim'], i: ['fish-cake', 'tteokbokki-rice-cakes'] },
  'ordering-korean-street-food': { r: ['tteokbokki', 'hotteok', 'twigim'], i: ['fish-cake'] },
  'sundae-differs-by-region': { r: ['soondae-bokkeum', 'sundae-tteokbokki'], i: ['sundae'] },
  'korean-winter-street-snacks-hotteok-bungeoppang': { r: ['hotteok', 'eomuk-tang'], i: ['brown-sugar', 'cinnamon', 'peanuts', 'active-dry-yeast'] },
  'myeongdong-street-food-guide': { r: ['hotteok', 'dak-gangjeong', 'tteokbokki'] },
  'hongdae-street-food-guide': { r: ['tteokbokki', 'dak-gangjeong', 'gunmandu'] },
  'gwangjang-market-guide': { r: ['gimbap', 'haemul-pajeon', 'kalguksu'], i: ['mung-bean-sprouts'] },
  'korean-convenience-store-combo-meals': { r: ['ramyeon-upgrade', 'tuna-mayo-rice-bowl', 'tteok-ramen'], i: ['mozzarella-cheese', 'korean-instant-ramen'] },
  'how-to-use-korean-convenience-store': { r: ['tuna-mayo-rice-bowl', 'ramyeon-upgrade', 'gimbap'], i: ['canned-tuna', 'mayonnaise'] },
  'hangang-ramyeon-han-river-korean': { r: ['ramyeon-upgrade', 'kimchi-ramen'], i: ['korean-instant-ramen'] },
  'cup-ramen-convenience-store-korea': { r: ['ramyeon-upgrade', 'kimchi-ramen'], i: ['korean-instant-ramen'] },
  // ── 음식 문화 · 상황 ──
  'is-korean-food-vegetarian-friendly': { r: ['kongguksu', 'dubu-buchim', 'broccoli-muchim', 'oi-naengchae'], i: ['soy-milk', 'mushroom', 'shiitake-mushroom', 'tofu'] },
  'gluten-free-korean-food-allergy-guide': { r: ['japchae', 'samgyeopsal', 'steamed-egg'], i: ['soy-sauce', 'glass-noodles', 'gochujang'] },
  'what-koreans-eat-for-breakfast': { r: ['spinach-doenjang-soup', 'egg-rice-bowl', 'gamja-guk'], i: ['egg', 'rice'] },
  'seollal-food-tteokguk-jeon-guide': { r: ['galbi-jjim', 'japchae', 'hobak-jeon', 'dubu-buchim'], i: ['beef-short-ribs'] },
  'korean-new-year-seollal-explained': { r: ['galbi-jjim', 'japchae', 'hobak-jeon'] },
  'regional-korean-food-map': { r: ['andong-jjimdak', 'dakgalbi', 'bibimbap'] },
  'why-korean-restaurants-serve-cold-water': { r: ['yukgaejang', 'kimchi-jjigae', 'mul-naengmyeon'] },
  'soju-makgeolli-cheongju-korea-guide': { r: ['haemul-pajeon', 'altang', 'ojingeo-bokkeum'], i: ['squid', 'fish-roe'] },
  'noryangjin-fish-market-guide-how-to-eat-hoe': { r: ['altang', 'haemul-doenjang-jjigae'], i: ['fish-roe', 'seafood-mix', 'squid'] },
  'k-drama-food-scenes-explained': { r: ['ramyeon-upgrade', 'jjajangmyeon', 'dak-twigim'] },
  // ── 두루 해당하는 입문 글 — 전용 글보다 뒤에 오도록 맨 아래에 둔다 ──
  'korean-pantry-first-ingredients': { r: ['bibimbap', 'kimchi-fried-rice', 'doenjang-jjigae'], i: ['soy-sauce', 'gochujang', 'doenjang', 'sesame-oil', 'garlic'] },
  'cook-korean-food-without-korean-grocery-store': { r: ['bulgogi', 'egg-rice-bowl', 'tuna-mayo-rice-bowl', 'curry-rice'], i: ['soy-sauce', 'rice', 'cabbage'] },
}

/** 거의 모든 레시피에 들어가는 양념 · 채소 — 이것만으로 레시피와 글을 엮을 때는 맨 뒤로 민다 */
const STAPLES = new Set(['soy-sauce', 'sesame-oil', 'sesame-seeds', 'garlic', 'sugar', 'salt', 'gochugaru', 'rice', 'egg', 'onion', 'green-onion', 'carrot'])

/** 딱 맞는 글이 없는 재료 · 레시피에만 내는 기본 글 */
const DEFAULT_ARTICLES = ['korean-pantry-first-ingredients', 'cook-korean-food-without-korean-grocery-store']

/** 관련이 큰 순서 — 그 항목을 앞에 적은 글, 같으면 이 파일에 먼저 나온 글(전용 글이 위, 여행 · 문화 글이 아래) */
function rank(kind: 'r' | 'i', slug: string): string[] {
  return Object.entries(FOOD_LINKS)
    .flatMap(([article, links]) => {
      const list = links[kind] ?? []
      const at = list.indexOf(slug)
      return at < 0 ? [] : [{ article, at }]
    })
    .sort((a, b) => a.at - b.at)
    .map(x => x.article)
}

export function articlesForIngredient(slug: string): string[] {
  const hits = rank('i', slug)
  return hits.length ? hits : DEFAULT_ARTICLES
}

/** 레시피를 직접 다루는 글이 먼저, 모자라면 핵심 재료를 다루는 글로 채운다 */
export function articlesForRecipe(slug: string, essentialIngredients: readonly string[], limit = 3): string[] {
  const direct = rank('r', slug)
  const byIngredient = [...essentialIngredients]
    .sort((a, b) => Number(STAPLES.has(a)) - Number(STAPLES.has(b)))
    .flatMap(i => rank('i', i).slice(0, 1))
  return [...new Set([...direct, ...byIngredient, ...DEFAULT_ARTICLES])].slice(0, limit)
}
