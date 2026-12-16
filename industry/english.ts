// 与 taxonomy.ts、topics.json 的稳定键对应。是否开放英文站点由站点配置决定。
import type { CATEGORIES } from "./taxonomy.ts";

type CategoryKey = (typeof CATEGORIES)[number]["key"];

export const CATEGORY_EN: Record<CategoryKey, { label: string; feedLabel: string; section: string }> = {
  releases: { label: "Releases", feedLabel: "Game Releases", section: "Releases & updates" },
  industry: { label: "Industry", feedLabel: "Games Industry", section: "Industry news" },
  esports: { label: "Esports", feedLabel: "Esports & Community", section: "Esports & community" },
  "tools-engines": { label: "Tools & Engines", feedLabel: "Engines & Tools", section: "Engines & tools" },
  studios: { label: "Studios", feedLabel: "Studios & Business", section: "Studios & business" },
  "tech-art": { label: "Technical Art", feedLabel: "Technology & Opinion", section: "Technology & opinion" },
};

export const TAG_EN: Record<string, string> = {
  游戏发行: "Game releases", 产品更新: "Product updates", 工具引擎: "Tools & engines", 技术文章: "Technical articles",
  教程实践: "Tutorials", 大佬观点: "Expert opinion", 评测导购: "Reviews & buying guides", 电竞社区: "Esports & community",
  行业动态: "Industry news", 政策监管: "Policy & regulation", 非游戏: "Off-topic", 其他: "Other",
  主机: "Consoles", 移动: "Mobile", 独立游戏: "Indie games", "网游/MMO": "Online games & MMOs", 网游: "Online games",
  射击: "Shooters", 开放世界: "Open worlds", 电竞: "Esports", 云游戏: "Cloud gaming",
  引擎: "Game engines", 渲染: "Rendering", 多人联机: "Multiplayer", 工具链: "Toolchains",
  "发行/渠道": "Publishing & distribution", 发行渠道: "Distribution", "AI 玩法": "AI in gameplay",
};

export const TOPIC_EN: Record<string, { name: string; definition: string }> = {
  nintendo: { name: "Nintendo", definition: "Nintendo hardware, first-party games and the Switch ecosystem." },
  sony: { name: "Sony / PlayStation", definition: "PlayStation releases, studios, hardware and services." },
  microsoft: { name: "Microsoft / Xbox", definition: "Xbox, Game Pass, Microsoft studios and their games." },
  valve: { name: "Valve / Steam", definition: "Valve games, Steam policies and hardware." },
  epic: { name: "Epic Games", definition: "Epic Games Store, Fortnite and the company behind Unreal Engine." },
  unity: { name: "Unity", definition: "Engine releases, tools and changes affecting Unity developers." },
  tencent: { name: "Tencent Games", definition: "Tencent games, studios, publishing and investment." },
  netease: { name: "NetEase Games", definition: "NetEase titles, teams and publishing." },
  mihoyo: { name: "HoYoverse", definition: "HoYoverse releases, updates and live operations." },
  riot: { name: "Riot Games", definition: "Riot games, esports and community updates." },
  take2: { name: "Take-Two / Rockstar", definition: "Games, studios and publishing news from Take-Two and Rockstar." },
  ea: { name: "Electronic Arts", definition: "EA games, live services and studios." },
  ubisoft: { name: "Ubisoft", definition: "Ubisoft releases, development updates and studio news." },
  squareenix: { name: "Square Enix", definition: "Square Enix franchises, development and publishing." },
  capcom: { name: "Capcom", definition: "Capcom franchises, releases and game updates." },
  sega: { name: "SEGA", definition: "SEGA games, publishing and company news." },
  bandainamco: { name: "Bandai Namco", definition: "Bandai Namco games, adaptations and publishing." },
  krafton: { name: "Krafton", definition: "Krafton studios, games and live operations." },
  blizzard: { name: "Blizzard", definition: "Blizzard releases, live services and community events." },
  roblox: { name: "Roblox", definition: "The Roblox platform, creator tools and developer ecosystem." },
  "tools-engines": { name: "Engines & tools", definition: "Game development engines, middleware and production workflows." },
  unreal: { name: "Unreal Engine", definition: "Unreal Engine versions, rendering and development practices." },
  indie: { name: "Indie games", definition: "Independent teams, their games and development stories." },
  "pc-gaming": { name: "PC gaming", definition: "PC games, stores, hardware and performance." },
  mobile: { name: "Mobile games", definition: "Mobile releases, platforms and live operations." },
  esports: { name: "Esports", definition: "Competitive games, tournaments and teams." },
  "tech-art": { name: "Technical art", definition: "Rendering, animation, tools and art pipelines." },
  releases: { name: "Releases & updates", definition: "New games, updates, expansions and service changes." },
  "studios-business": { name: "Studios & business", definition: "Gaming companies, publishing, funding and deals." },
  reviews: { name: "Reviews & buying guides", definition: "Game reviews, hardware comparisons and buying advice." },
  opinion: { name: "Opinion & retrospectives", definition: "Interviews, analysis and development postmortems." },
  community: { name: "Community & mods", definition: "Player communities, mods and user-created content." },
  policy: { name: "Policy & regulation", definition: "Regulation, platform policies and their impact on games." },
  gdc: { name: "GDC & conferences", definition: "Talks, announcements and lessons from gaming events." },
};

export const TOPIC_GROUP_EN: Record<string, { name: string; blurb: string }> = {
  company: { name: "Companies & platforms", blurb: "Follow the studios, publishers and platforms behind the games." },
  field: { name: "Fields & genres", blurb: "Explore game genres, platforms and development technologies." },
  genre: { name: "Coverage", blurb: "Browse releases, reviews, business news and technical articles." },
};

export const RELEASE_UNIT_EN = { one: "new game", many: "new games" };
