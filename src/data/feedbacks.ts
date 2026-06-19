import { FeedbackItemData } from '@/types';

export const MOCK_TEAM_MEMBERS = [
  { id: 'm-001', name: '李雪', role: 'pr' as const, roleLabel: '公关负责人', avatarInitial: '雪' },
  { id: 'm-002', name: '王浩', role: 'legal' as const, roleLabel: '法务负责人', avatarInitial: '浩' },
  { id: 'm-003', name: '陈思雨', role: 'business' as const, roleLabel: '北美业务负责人', avatarInitial: '思' },
  { id: 'm-004', name: '张伟', role: 'business' as const, roleLabel: '欧盟业务负责人', avatarInitial: '伟' },
  { id: 'm-005', name: '林娜', role: 'pr' as const, roleLabel: '公关专员（日语）', avatarInitial: '娜' },
  { id: 'm-006', name: '陈总', role: 'admin' as const, roleLabel: '系统管理员', avatarInitial: '陈' },
];

export const MOCK_FEEDBACKS: FeedbackItemData[] = [
  {
    id: 'fb-001',
    eventId: 'evt-001',
    member: MOCK_TEAM_MEMBERS[0],
    status: 'prepare_response',
    statusLabel: '准备回应',
    comment: '质量团队已启动内部复检，预计 4 小时内出初步报告。建议同步准备 FAQ 文档，先发官方声明模板框架。',
    createdAt: '2026-06-19T09:15:00Z'
  },
  {
    id: 'fb-002',
    eventId: 'evt-001',
    member: MOCK_TEAM_MEMBERS[1],
    status: 'prepare_response',
    statusLabel: '准备回应',
    comment: 'FCC 调查传闻目前只有媒体引述，未见正式文件。法务正在与外部律师联系，确认下一步应对策略。',
    createdAt: '2026-06-19T09:45:00Z'
  },
  {
    id: 'fb-003',
    eventId: 'evt-001',
    member: MOCK_TEAM_MEMBERS[2],
    status: 'contact_local',
    statusLabel: '联系当地团队',
    comment: '已联系美国区 PR agency，他们正在监测主流媒体转载情况。若出现 NYT/WaPo 跟进报道需立即升级处理。',
    createdAt: '2026-06-19T10:30:00Z'
  },
  {
    id: 'fb-004',
    eventId: 'evt-002',
    member: MOCK_TEAM_MEMBERS[3],
    status: 'contact_local',
    statusLabel: '联系当地团队',
    comment: '已联系德国办公室与 Stiftung Warentest 沟通，了解评测详细数据。该机构在德语区公信力极高，不可忽视。',
    createdAt: '2026-06-18T16:00:00Z'
  },
  {
    id: 'fb-005',
    eventId: 'evt-002',
    member: MOCK_TEAM_MEMBERS[0],
    status: 'observe',
    statusLabel: '继续观察',
    comment: '先等德国办公室反馈，不要过早回应。评测报告中其他品牌也有类似问题，可观察舆论走向。',
    createdAt: '2026-06-18T18:30:00Z'
  },
  {
    id: 'fb-006',
    eventId: 'evt-003',
    member: MOCK_TEAM_MEMBERS[0],
    status: 'prepare_response',
    statusLabel: '准备回应',
    comment: '建议使用 CEO LinkedIn 的完整帖文作为回应基础，在 PR 渠道转发完整视频，附上逐句翻译。',
    createdAt: '2026-06-19T07:00:00Z'
  },
  {
    id: 'fb-007',
    eventId: 'evt-003',
    member: MOCK_TEAM_MEMBERS[5],
    status: 'prepare_response',
    statusLabel: '准备回应',
    comment: 'ESG 团队同步关注此事。建议 IR 部门也做好投资者问询准备，避免股价异常波动。',
    createdAt: '2026-06-19T08:00:00Z'
  },
  {
    id: 'fb-008',
    eventId: 'evt-008',
    member: MOCK_TEAM_MEMBERS[1],
    status: 'prepare_response',
    statusLabel: '准备回应',
    comment: 'ASA 程序：先有 2 周时间提交书面答辩。我已在准备法律意见书，建议联合修改产品页"医疗级"措辞。',
    createdAt: '2026-06-18T14:00:00Z'
  },
  {
    id: 'fb-009',
    eventId: 'evt-008',
    member: MOCK_TEAM_MEMBERS[3],
    status: 'contact_local',
    statusLabel: '联系当地团队',
    comment: '英国区合规已收到通知，正在准备内部审查材料。建议产品团队同步核查所有市场的宣传文案。',
    createdAt: '2026-06-18T16:30:00Z'
  },
  {
    id: 'fb-010',
    eventId: 'evt-004',
    member: MOCK_TEAM_MEMBERS[1],
    status: 'observe',
    statusLabel: '继续观察',
    comment: 'DPDP 执法案例目前不多。我先研究一下类似案例的处罚力度和应对方式再给出建议。',
    createdAt: '2026-06-19T02:00:00Z'
  }
];

export const getFeedbacksByEventId = (eventId: string): FeedbackItemData[] => {
  return MOCK_FEEDBACKS.filter(f => f.eventId === eventId).sort((a, b) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};
