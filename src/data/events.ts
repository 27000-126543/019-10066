import { EventItem } from '@/types';

export const MOCK_EVENTS: EventItem[] = [
  {
    id: 'evt-001',
    title: '北美科技媒体质疑 X2 Pro 电池安全标准',
    riskLevel: 'high',
    alertType: 'regulatory',
    sourcePlatform: 'The Verge',
    spreadPlatforms: ['Twitter/X', 'Reddit r/technology', 'Hacker News'],
    keyPoints: [
      '第三方实验室测试发现高温环境下电池膨胀率超标 15%',
      '引用未具名供应链消息称采用了次级电芯供应商',
      'FCC 被要求启动产品合规性调查'
    ],
    sourceLinks: [
      {
        id: 'src-001',
        platform: 'The Verge',
        title: 'Exclusive: Safety concerns raised over X2 Pro battery cells',
        url: 'https://example.com/verge-x2pro-battery',
        summary: '根据独立实验室报告，X2 Pro 在 45°C 环境下连续充电 72 小时后，电芯膨胀率达到 18%，超过 UL 标准的 3% 阈值。文章采访了三位前质量工程师，他们对检测流程提出了质疑。',
        postedAt: '2026-06-19T08:23:00Z'
      },
      {
        id: 'src-002',
        platform: 'Reddit',
        title: 'Anyone else noticing X2 Pro getting warm during fast charge?',
        url: 'https://example.com/reddit-x2pro-charging',
        summary: 'Reddit r/technology 板块讨论帖，截至目前已有 2,341 条评论，多位用户分享了充电时的温度截图，部分人提到系统更新后情况有所改善。',
        postedAt: '2026-06-19T09:45:00Z'
      }
    ],
    matchedKeywords: ['X2 Pro', '电池安全', 'FCC 调查'],
    market: '北美',
    heat: 92,
    createdAt: '2026-06-19T08:23:00Z',
    updatedAt: '2026-06-19T11:30:00Z',
    currentStatus: 'prepare_response',
    feedbackCount: 5,
    isRead: false
  },
  {
    id: 'evt-002',
    title: '德国消费者组织建议暂缓购买 NovaBook Air',
    riskLevel: 'medium',
    alertType: 'boycott',
    sourcePlatform: 'Stiftung Warentest',
    spreadPlatforms: ['Twitter/X', '德国财经媒体 Handelsblatt', 'Facebook 科技群组'],
    keyPoints: [
      '键盘耐用性测试不达标，模拟 2 年使用后 12% 按键失灵',
      '建议消费者等待下一代型号或选择竞品',
      '已在德语区科技媒体引发广泛转载'
    ],
    sourceLinks: [
      {
        id: 'src-003',
        platform: 'Stiftung Warentest',
        title: 'Notebook-Test: NovaBook Air mit Schwächen',
        url: 'https://example.com/stiftung-novabook',
        summary: '德国权威产品检测机构 Stiftung Warentest 发布年度笔记本评测，NovaBook Air 键盘耐久度得分仅为 3.9/5，整体评价"有条件推荐"。',
        postedAt: '2026-06-18T14:00:00Z'
      }
    ],
    matchedKeywords: ['NovaBook Air', '德国', '消费者组织'],
    market: '欧盟',
    heat: 71,
    createdAt: '2026-06-18T14:15:00Z',
    updatedAt: '2026-06-19T07:20:00Z',
    currentStatus: 'contact_local',
    feedbackCount: 3,
    isRead: false
  },
  {
    id: 'evt-003',
    title: 'CEO 在达沃斯论坛关于 AI 监管言论遭媒体断章取义',
    riskLevel: 'high',
    alertType: 'negative_surge',
    sourcePlatform: 'Bloomberg',
    spreadPlatforms: ['LinkedIn', 'Twitter/X', 'Reuters', 'CNBC'],
    keyPoints: [
      '"AI 不应被过度监管" 被截取为 "CEO 反对 AI 监管"',
      '原发言背景为在政府与企业间寻求平衡的讨论',
      '已被多个财经媒体引用，可能影响 ESG 评级'
    ],
    sourceLinks: [
      {
        id: 'src-004',
        platform: 'Bloomberg',
        title: 'Tech CEO Says AI Regulation Risks Stifling Innovation',
        url: 'https://example.com/bloomberg-ceo-ai',
        summary: 'Bloomberg 报道引用 CEO 在达沃斯小组讨论中的发言片段，未包含完整上下文即得出"反对监管"结论。截至目前阅读量超 120 万次。',
        postedAt: '2026-06-19T06:10:00Z'
      },
      {
        id: 'src-005',
        platform: 'LinkedIn',
        title: '关于 AI 监管：完整观点与思考',
        url: 'https://example.com/linkedin-ceo-post',
        summary: 'CEO 本人在 LinkedIn 发布完整发言视频和文字稿，评论区支持与质疑并存，已有 8,000+ 条互动。',
        postedAt: '2026-06-19T09:30:00Z'
      }
    ],
    matchedKeywords: ['CEO', 'AI 监管', '达沃斯', 'ESG'],
    market: '全球',
    heat: 88,
    createdAt: '2026-06-19T06:30:00Z',
    updatedAt: '2026-06-19T10:15:00Z',
    currentStatus: 'prepare_response',
    feedbackCount: 7,
    isRead: true
  },
  {
    id: 'evt-004',
    title: '印度市场 SmartHome 应用被曝收集用户位置数据',
    riskLevel: 'medium',
    alertType: 'regulatory',
    sourcePlatform: 'The Hindu',
    spreadPlatforms: ['Twitter/X', '印度科技媒体 91mobiles'],
    keyPoints: [
      '隐私研究机构发现后台频繁上传精确 GPS 坐标',
      '违反印度 DPDP 法案关于数据最小化的条款',
      '印度数据保护委员会可能启动调查'
    ],
    sourceLinks: [
      {
        id: 'src-006',
        platform: 'The Hindu',
        title: 'SmartHome apps under scanner over data privacy',
        url: 'https://example.com/hindu-smarthome-privacy',
        summary: '报道援引 Internet Freedom Foundation 研究报告，指出包括 SmartHome 在内的 23 款应用存在过度数据收集问题。',
        postedAt: '2026-06-18T20:45:00Z'
      }
    ],
    matchedKeywords: ['SmartHome', '印度', 'DPDP', '数据隐私'],
    market: '印度',
    heat: 64,
    createdAt: '2026-06-18T21:00:00Z',
    updatedAt: '2026-06-19T05:30:00Z',
    currentStatus: 'observe',
    feedbackCount: 1,
    isRead: true
  },
  {
    id: 'evt-005',
    title: '东南亚电商平台出现大量 NovaBand 仿品',
    riskLevel: 'low',
    alertType: 'negative_surge',
    sourcePlatform: 'Lazada 用户评论',
    spreadPlatforms: ['Shopee', 'TikTok Shop 评论区'],
    keyPoints: [
      '仿品价格为正品的 1/3，外观高度相似',
      '部分用户误购后在社交平台发布差评',
      '投诉量在近 7 天环比上升 42%'
    ],
    sourceLinks: [
      {
        id: 'src-007',
        platform: 'Lazada',
        title: '假货集中链接（已整理）',
        url: 'https://example.com/lazada-fake-list',
        summary: ' Lazada 平台已识别出 37 条疑似假货链接，其中 8 条累计销量超过 1000 件。已整理清单供法务团队处理。',
        postedAt: '2026-06-17T16:00:00Z'
      }
    ],
    matchedKeywords: ['NovaBand', '仿品', '东南亚', 'Lazada'],
    market: '东南亚',
    heat: 52,
    createdAt: '2026-06-17T16:30:00Z',
    updatedAt: '2026-06-18T14:00:00Z',
    currentStatus: 'contact_local',
    feedbackCount: 2,
    isRead: true
  },
  {
    id: 'evt-006',
    title: '日本秋叶原实体店演示视频走红引发舆论反转',
    riskLevel: 'low',
    alertType: 'negative_surge',
    sourcePlatform: 'YouTube',
    spreadPlatforms: ['Twitter/X JP', '5channel', '日本 Amazon 评论区'],
    keyPoints: [
      '店员现场演示被指"操作不熟练导致功能演示失败"',
      '原视频已被账号删除但已被大量转载',
      '后续专业评测澄清后舆情已企稳'
    ],
    sourceLinks: [
      {
        id: 'src-008',
        platform: 'YouTube',
        title: 'X2 Pro 实际操作演示（官方专业评测）',
        url: 'https://example.com/youtube-x2pro-demo',
        summary: '官方合作技术博主发布 40 分钟深度评测，完整展示了所有功能，评论区对之前的失败演示普遍认为是"个案操作问题"。',
        postedAt: '2026-06-16T10:00:00Z'
      }
    ],
    matchedKeywords: ['X2 Pro', '日本', '秋叶原'],
    market: '日本',
    heat: 38,
    createdAt: '2026-06-15T09:00:00Z',
    updatedAt: '2026-06-17T18:00:00Z',
    currentStatus: 'resolved',
    feedbackCount: 4,
    isRead: true
  },
  {
    id: 'evt-007',
    title: '法国 App Store 用户集中投诉 NovaPay 扣款延迟',
    riskLevel: 'medium',
    alertType: 'boycott',
    sourcePlatform: 'Trustpilot FR',
    spreadPlatforms: ['App Store 评论', 'Twitter/X FR'],
    keyPoints: [
      '近 30 天 Trustpilot 一星评价激增 200%',
      '主要投诉点：订阅扣费提前但消费通知延迟',
      '已影响 App Store 综合评分从 4.2 降至 3.5'
    ],
    sourceLinks: [
      {
        id: 'src-009',
        platform: 'Trustpilot',
        title: '用户投诉聚合页',
        url: 'https://example.com/trustpilot-novapay',
        summary: '收集了 134 条一星投诉，其中 89 条提到扣款问题。已整理典型案例供产品团队复现。',
        postedAt: '2026-06-18T08:00:00Z'
      }
    ],
    matchedKeywords: ['NovaPay', '法国', 'App Store', '扣款'],
    market: '欧盟',
    heat: 68,
    createdAt: '2026-06-17T22:00:00Z',
    updatedAt: '2026-06-19T06:00:00Z',
    currentStatus: 'observe',
    feedbackCount: 2,
    isRead: false
  },
  {
    id: 'evt-008',
    title: '英国广告标准局受理 NovaBand 宣传措辞投诉',
    riskLevel: 'high',
    alertType: 'regulatory',
    sourcePlatform: 'ASA 公告',
    spreadPlatforms: ['The Guardian UK', 'BBC News', 'LinkedIn'],
    keyPoints: [
      '"医疗级精度" 表述被认为缺乏临床证据支持',
      'ASA 已正式立案，预计 30 日内出具裁决',
      '若败诉可能面临撤稿+合规培训要求'
    ],
    sourceLinks: [
      {
        id: 'src-010',
        platform: 'ASA',
        title: 'Case reference: A12-345678',
        url: 'https://example.com/asa-case',
        summary: '英国广告标准局公布了已受理的 12 条投诉，涉及 NovaBand 产品页面的健康监测功能宣传语。',
        postedAt: '2026-06-18T12:00:00Z'
      }
    ],
    matchedKeywords: ['NovaBand', '英国', 'ASA', '广告合规'],
    market: '欧盟',
    heat: 85,
    createdAt: '2026-06-18T12:30:00Z',
    updatedAt: '2026-06-19T09:00:00Z',
    currentStatus: 'prepare_response',
    feedbackCount: 6,
    isRead: false
  }
];

export const getEventById = (id: string): EventItem | undefined => {
  return MOCK_EVENTS.find(e => e.id === id);
};
