import type { IconType } from 'react-icons'
import {
  LuBriefcase,
  LuCalculator,
  LuCoins,
  LuHourglass,
  LuLayers,
  LuPercent,
  LuReceipt,
  LuScale,
  LuSearch,
  LuTarget,
  LuTrendingUp,
} from 'react-icons/lu'
import type { RouteKey } from './routes'

export type ToolKey = Exclude<RouteKey, 'home'>
export type ToolGroupKey = 'dividend' | 'stocks' | 'plan' | 'portfolio'

/** Every tool, grouped by what someone is trying to do. Drives all menus. */
export const TOOL_GROUPS: { key: ToolGroupKey; tools: ToolKey[] }[] = [
  { key: 'dividend', tools: ['dividend', 'dca', 'tax'] },
  { key: 'stocks', tools: ['valuation', 'average', 'trade'] },
  { key: 'plan', tools: ['funds', 'fire', 'withdraw'] },
  { key: 'portfolio', tools: ['portfolio', 'rebalance'] },
]

export const TOOL_ICONS: Record<ToolKey, IconType> = {
  dividend: LuCoins,
  dca: LuTarget,
  tax: LuReceipt,
  valuation: LuSearch,
  average: LuLayers,
  trade: LuCalculator,
  funds: LuPercent,
  fire: LuTrendingUp,
  withdraw: LuHourglass,
  portfolio: LuBriefcase,
  rebalance: LuScale,
}
