export type RiskLevel = 'high' | 'medium' | 'low' | 'resolved';

export type AlertType = 'negative_surge' | 'regulatory' | 'boycott' | 'all';

export type TeamRole = 'pr' | 'legal' | 'business' | 'admin';

export type EventStatus = 'observe' | 'prepare_response' | 'contact_local' | 'resolved';

export interface SourceLink {
  id: string;
  platform: string;
  title: string;
  url: string;
  summary: string;
  postedAt: string;
}

export interface EventItem {
  id: string;
  title: string;
  riskLevel: RiskLevel;
  alertType: AlertType;
  sourcePlatform: string;
  spreadPlatforms: string[];
  keyPoints: string[];
  sourceLinks: SourceLink[];
  matchedKeywords: string[];
  market: string;
  heat: number;
  createdAt: string;
  updatedAt: string;
  currentStatus: EventStatus;
  feedbackCount: number;
  isRead: boolean;
}

export interface KeywordItem {
  id: string;
  type: 'brand' | 'product' | 'competitor' | 'executive' | 'market';
  value: string;
  alias?: string[];
  enabled: boolean;
  createdAt: string;
  productGroupId?: string;
}

export interface ProductGroup {
  id: string;
  name: string;
  keywords: string[];
  enabled: boolean;
  createdAt: string;
}

export interface HandoverTodo {
  id: string;
  eventId?: string;
  eventTitle?: string;
  title: string;
  description: string;
  assigneeId: string;
  assigneeName: string;
  assigneeRole: string;
  assigneeRoleLabel: string;
  timezone: string;
  dueAt: string;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  priority: 'urgent' | 'high' | 'medium' | 'low';
  unresponded?: boolean;
  unrespondedHours?: number;
  createdAt: string;
  createdBy: string;
  remark?: string;
}

export type SortMode = 'heat_desc' | 'heat_asc' | 'time_desc' | 'risk_priority';

export interface AlertConfig {
  id: string;
  type: AlertType;
  label: string;
  description: string;
  enabled: boolean;
  pushEnabled: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  role: TeamRole;
  roleLabel: string;
  avatarInitial: string;
}

export interface FeedbackItemData {
  id: string;
  eventId: string;
  member: TeamMember;
  status: EventStatus;
  statusLabel: string;
  comment: string;
  createdAt: string;
}

export interface MarketItem {
  code: string;
  name: string;
  region: string;
  enabled: boolean;
}

export type EventStatusLabelMap = Record<EventStatus, string>;
export type RiskLevelLabelMap = Record<RiskLevel, string>;
export type AlertTypeLabelMap = Record<AlertType, string>;

export const EVENT_STATUS_LABELS: EventStatusLabelMap = {
  observe: '继续观察',
  prepare_response: '准备回应',
  contact_local: '联系当地团队',
  resolved: '已处理'
};

export const RISK_LEVEL_LABELS: RiskLevelLabelMap = {
  high: '紧急',
  medium: '警告',
  low: '观察',
  resolved: '已处理'
};

export const ALERT_TYPE_LABELS: AlertTypeLabelMap = {
  negative_surge: '负面升温',
  regulatory: '监管质疑',
  boycott: '消费者抵制',
  all: '全部类型'
};

export const TEAM_ROLE_LABELS: Record<TeamRole, string> = {
  pr: '公关负责人',
  legal: '法务负责人',
  business: '业务负责人',
  admin: '系统管理员'
};
