import { KeywordItem, AlertConfig, MarketItem } from '@/types';

export const MOCK_KEYWORDS: KeywordItem[] = [
  { id: 'kw-001', type: 'brand', value: 'NovaTech', alias: ['Nova Tech', '诺瓦科技'], enabled: true, createdAt: '2026-01-15' },
  { id: 'kw-002', type: 'product', value: 'X2 Pro', alias: ['NovaPhone X2 Pro', 'X2Pro'], enabled: true, createdAt: '2026-03-01' },
  { id: 'kw-003', type: 'product', value: 'NovaBook Air', alias: ['Notebook Air', 'NovaBook'], enabled: true, createdAt: '2026-02-20' },
  { id: 'kw-004', type: 'product', value: 'NovaBand', alias: ['Nova Band 智能手表'], enabled: true, createdAt: '2026-04-10' },
  { id: 'kw-005', type: 'product', value: 'SmartHome', alias: ['Nova Smart Home 智能家居'], enabled: true, createdAt: '2026-05-05' },
  { id: 'kw-006', type: 'product', value: 'NovaPay', alias: ['Nova Pay 支付'], enabled: true, createdAt: '2026-04-18' },
  { id: 'kw-007', type: 'executive', value: 'CEO 张明远', alias: ['Michael Zhang', '张明远'], enabled: true, createdAt: '2026-01-15' },
  { id: 'kw-008', type: 'competitor', value: 'StarLink Pro', alias: [], enabled: false, createdAt: '2026-03-10' },
  { id: 'kw-009', type: 'competitor', value: 'ZenBook Ultra', alias: [], enabled: true, createdAt: '2026-02-28' },
];

export const MOCK_ALERT_CONFIGS: AlertConfig[] = [
  {
    id: 'alert-001',
    type: 'negative_surge',
    label: '负面升温',
    description: '当相关话题在 24 小时内提及量激增 200% 以上时触发',
    enabled: true,
    pushEnabled: true
  },
  {
    id: 'alert-002',
    type: 'regulatory',
    label: '监管质疑',
    description: '涉及政府机构、监管部门、合规调查等话题时触发',
    enabled: true,
    pushEnabled: true
  },
  {
    id: 'alert-003',
    type: 'boycott',
    label: '消费者抵制',
    description: '出现呼吁抵制、退货潮、集体投诉等消费端负面舆情时触发',
    enabled: true,
    pushEnabled: false
  }
];

export const MOCK_MARKETS: MarketItem[] = [
  { code: 'NA', name: '北美（美国、加拿大）', region: '美洲', enabled: true },
  { code: 'EU', name: '欧盟（德、法、英等）', region: '欧洲', enabled: true },
  { code: 'JP', name: '日本', region: '亚太', enabled: true },
  { code: 'IN', name: '印度', region: '亚太', enabled: true },
  { code: 'SEA', name: '东南亚（新加坡、泰国等）', region: '亚太', enabled: true },
  { code: 'KR', name: '韩国', region: '亚太', enabled: false },
  { code: 'AU', name: '澳大利亚', region: '大洋洲', enabled: false },
  { code: 'BR', name: '巴西', region: '美洲', enabled: false },
  { code: 'GLOBAL', name: '全球（国际媒体）', region: '全球', enabled: true },
];

export const KEYWORD_TYPE_LABELS: Record<string, string> = {
  brand: '品牌名',
  product: '产品别名',
  competitor: '竞争对手',
  executive: '高管姓名',
  market: '重点市场'
};
