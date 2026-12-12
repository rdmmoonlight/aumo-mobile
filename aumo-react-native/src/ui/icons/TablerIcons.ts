// Peta glyph Tabler Icons (font tabler_icons.ttf, versi 3.46.0, family outline).
// Nilai dipindahkan dari TablerIcons.kt. Satu-satunya sumber ikon Tabler.
export const TablerIcons = {
  calendar: '\uea53',
  alertTriangle: '\uea06',
  plus: '\ueb0b',
  selector: '\ueb1d',
  trash: '\ueb41',
  edit: '\uea98',
  book: '\uea39',
  chevronRight: '\uea61',
  filePlus: '\ueaa0',
  gitFork: '\ueb8f',
  layoutDashboard: '\uf02c',
  reportAnalytics: '\ueecb',
  settings: '\ueb20',
  circlePlus: '\uea69',
  eye: '\uea9a',
  lock: '\ueae2',
  calendarOff: '\uee1f',
  circleCheck: '\uea67',
  arrowLeft: '\uea19',
  scale: '\uebc2',
  buildingBank: '\uebe2',
  layoutColumns: '\uead4',
  trendingUp: '\ueb43',
  pigMoney: '\uf38c',
  chartPie: '\uea5d',
  cash: '\uea55',
  receipt: '\uedfd',
  notebook: '\ueb96',
} as const;

export type TablerIconName = keyof typeof TablerIcons;
