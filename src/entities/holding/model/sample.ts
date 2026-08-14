import type { Holding } from './types'

/**
 * Illustrative only. Prices and dividends are round numbers picked to show the
 * page working, not a snapshot of the market, and definitely not a watchlist.
 */
export const sampleHoldings: Holding[] = [
  {
    id: 'sample-ptt',
    symbol: 'PTT',
    name: 'ปตท.',
    shares: 3000,
    costPerShare: 34,
    price: 32,
    dividendPerShare: 2,
    frequency: 2,
    firstPayMonth: 3,
  },
  {
    id: 'sample-advanc',
    symbol: 'ADVANC',
    name: 'แอดวานซ์ อินโฟร์ เซอร์วิส',
    shares: 400,
    costPerShare: 210,
    price: 280,
    dividendPerShare: 9.5,
    frequency: 2,
    firstPayMonth: 3,
  },
  {
    id: 'sample-scb',
    symbol: 'SCB',
    name: 'เอสซีบี เอกซ์',
    shares: 800,
    costPerShare: 105,
    price: 118,
    dividendPerShare: 10.5,
    frequency: 2,
    firstPayMonth: 4,
  },
  {
    id: 'sample-tisco',
    symbol: 'TISCO',
    name: 'ทิสโก้ไฟแนนเชียลกรุ๊ป',
    shares: 1000,
    costPerShare: 92,
    price: 98,
    dividendPerShare: 7.75,
    frequency: 1,
    firstPayMonth: 4,
  },
  {
    id: 'sample-dif',
    symbol: 'DIF',
    name: 'กองทุนโครงสร้างพื้นฐานโทรคมนาคม',
    shares: 20000,
    costPerShare: 10.5,
    price: 8.5,
    dividendPerShare: 0.9,
    frequency: 4,
    firstPayMonth: 2,
  },
]
