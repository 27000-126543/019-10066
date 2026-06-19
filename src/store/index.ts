import { create } from 'zustand';
import Taro from '@tarojs/taro';
import {
  EventItem,
  KeywordItem,
  AlertConfig,
  MarketItem,
  FeedbackItemData,
  ProductGroup,
  HandoverTodo,
  EventStatus,
  TeamMember,
} from '@/types';
import { MOCK_EVENTS, getEventById } from '@/data/events';
import { MOCK_KEYWORDS, MOCK_ALERT_CONFIGS, MOCK_MARKETS } from '@/data/subscriptions';
import { MOCK_FEEDBACKS, MOCK_TEAM_MEMBERS, getFeedbacksByEventId } from '@/data/feedbacks';
import { MOCK_HANDOVER_TODOS } from '@/data/handover';

const STORAGE_KEYS = {
  events: 'op_events',
  keywords: 'op_keywords',
  productGroups: 'op_product_groups',
  alertConfigs: 'op_alert_configs',
  markets: 'op_markets',
  feedbacks: 'op_feedbacks',
  handoverTodos: 'op_handover_todos',
  currentUser: 'op_current_user',
};

const loadFromStorage = <T>(key: string, fallback: T): T => {
  try {
    const raw = Taro.getStorageSync(key);
    if (raw) return JSON.parse(raw) as T;
  } catch (e) {
    console.warn('[Store] loadFromStorage failed:', key, e);
  }
  return fallback;
};

const saveToStorage = (key: string, value: unknown) => {
  try {
    Taro.setStorageSync(key, JSON.stringify(value));
  } catch (e) {
    console.warn('[Store] saveToStorage failed:', key, e);
  }
};

const initProductGroups = (): ProductGroup[] => {
  const products = MOCK_KEYWORDS.filter(k => k.type === 'product');
  const groupMap = new Map<string, ProductGroup>();
  products.forEach(p => {
    const gid = `pg-${p.value.replace(/\s+/g, '')}`;
    if (!groupMap.has(gid)) {
      groupMap.set(gid, {
        id: gid,
        name: p.value,
        keywords: [p.id],
        enabled: p.enabled,
        createdAt: p.createdAt,
      });
    } else {
      const g = groupMap.get(gid)!;
      g.keywords.push(p.id);
    }
  });
  return Array.from(groupMap.values());
};

interface AppState {
  events: EventItem[];
  keywords: KeywordItem[];
  productGroups: ProductGroup[];
  alertConfigs: AlertConfig[];
  markets: MarketItem[];
  feedbacks: FeedbackItemData[];
  handoverTodos: HandoverTodo[];
  currentUser: TeamMember;
  teamMembers: TeamMember[];

  initStore: () => void;

  toggleKeyword: (id: string) => void;
  addKeyword: (kw: Omit<KeywordItem, 'id' | 'createdAt'>) => void;
  deleteKeyword: (id: string) => void;
  addProductAlias: (productGroupId: string, alias: string) => void;
  removeProductAlias: (productGroupId: string, kwId: string) => void;
  toggleProductGroup: (id: string) => void;

  toggleAlert: (id: string) => void;
  toggleAlertPush: (id: string) => void;
  toggleMarket: (code: string) => void;

  addFeedback: (eventId: string, status: EventStatus, comment: string) => void;
  updateEventStatus: (eventId: string, status: EventStatus) => void;
  markEventRead: (eventId: string) => void;
  getFeedbacksForEvent: (eventId: string) => FeedbackItemData[];

  updateHandoverTodo: (id: string, patch: Partial<HandoverTodo>) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  events: [],
  keywords: [],
  productGroups: [],
  alertConfigs: [],
  markets: [],
  feedbacks: [],
  handoverTodos: [],
  currentUser: MOCK_TEAM_MEMBERS[0],
  teamMembers: MOCK_TEAM_MEMBERS,

  initStore: () => {
    const events = loadFromStorage<EventItem[]>(STORAGE_KEYS.events, MOCK_EVENTS);
    const keywords = loadFromStorage<KeywordItem[]>(STORAGE_KEYS.keywords, MOCK_KEYWORDS);
    const productGroups = loadFromStorage<ProductGroup[]>(STORAGE_KEYS.productGroups, initProductGroups());
    const alertConfigs = loadFromStorage<AlertConfig[]>(STORAGE_KEYS.alertConfigs, MOCK_ALERT_CONFIGS);
    const markets = loadFromStorage<MarketItem[]>(STORAGE_KEYS.markets, MOCK_MARKETS);
    const feedbacks = loadFromStorage<FeedbackItemData[]>(STORAGE_KEYS.feedbacks, MOCK_FEEDBACKS);
    const handoverTodos = loadFromStorage<HandoverTodo[]>(STORAGE_KEYS.handoverTodos, MOCK_HANDOVER_TODOS);
    const currentUser = loadFromStorage<TeamMember>(STORAGE_KEYS.currentUser, MOCK_TEAM_MEMBERS[0]);
    set({ events, keywords, productGroups, alertConfigs, markets, feedbacks, handoverTodos, currentUser });
  },

  toggleKeyword: (id: string) => {
    set(prev => {
      const keywords = prev.keywords.map(k => k.id === id ? { ...k, enabled: !k.enabled } : k);
      saveToStorage(STORAGE_KEYS.keywords, keywords);
      return { keywords };
    });
  },

  addKeyword: (kw) => {
    set(prev => {
      const newKw: KeywordItem = {
        ...kw,
        id: `kw-${Date.now()}`,
        createdAt: new Date().toISOString().split('T')[0],
      };
      const keywords = [...prev.keywords, newKw];
      saveToStorage(STORAGE_KEYS.keywords, keywords);
      if (kw.type === 'product' && kw.productGroupId) {
        const productGroups = prev.productGroups.map(g =>
          g.id === kw.productGroupId
            ? { ...g, keywords: [...g.keywords, newKw.id] }
            : g
        );
        saveToStorage(STORAGE_KEYS.productGroups, productGroups);
        return { keywords, productGroups };
      }
      return { keywords };
    });
  },

  deleteKeyword: (id: string) => {
    set(prev => {
      const keywords = prev.keywords.filter(k => k.id !== id);
      saveToStorage(STORAGE_KEYS.keywords, keywords);
      const productGroups = prev.productGroups.map(g => ({
        ...g,
        keywords: g.keywords.filter(kid => kid !== id),
      }));
      saveToStorage(STORAGE_KEYS.productGroups, productGroups);
      return { keywords, productGroups };
    });
  },

  addProductAlias: (productGroupId, alias) => {
    set(prev => {
      const group = prev.productGroups.find(g => g.id === productGroupId);
      if (!group) return prev;
      const newKw: KeywordItem = {
        id: `kw-${Date.now()}`,
        type: 'product',
        value: alias,
        alias: [],
        enabled: group.enabled,
        createdAt: new Date().toISOString().split('T')[0],
        productGroupId,
      };
      const keywords = [...prev.keywords, newKw];
      const productGroups = prev.productGroups.map(g =>
        g.id === productGroupId ? { ...g, keywords: [...g.keywords, newKw.id] } : g
      );
      saveToStorage(STORAGE_KEYS.keywords, keywords);
      saveToStorage(STORAGE_KEYS.productGroups, productGroups);
      return { keywords, productGroups };
    });
  },

  removeProductAlias: (productGroupId, kwId) => {
    get().deleteKeyword(kwId);
  },

  toggleProductGroup: (id: string) => {
    set(prev => {
      const group = prev.productGroups.find(g => g.id === id);
      if (!group) return prev;
      const newEnabled = !group.enabled;
      const productGroups = prev.productGroups.map(g => g.id === id ? { ...g, enabled: newEnabled } : g);
      const keywords = prev.keywords.map(k =>
        group.keywords.includes(k.id) ? { ...k, enabled: newEnabled } : k
      );
      saveToStorage(STORAGE_KEYS.productGroups, productGroups);
      saveToStorage(STORAGE_KEYS.keywords, keywords);
      return { productGroups, keywords };
    });
  },

  toggleAlert: (id: string) => {
    set(prev => {
      const alertConfigs = prev.alertConfigs.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a);
      saveToStorage(STORAGE_KEYS.alertConfigs, alertConfigs);
      return { alertConfigs };
    });
  },

  toggleAlertPush: (id: string) => {
    set(prev => {
      const alertConfigs = prev.alertConfigs.map(a => a.id === id ? { ...a, pushEnabled: !a.pushEnabled } : a);
      saveToStorage(STORAGE_KEYS.alertConfigs, alertConfigs);
      return { alertConfigs };
    });
  },

  toggleMarket: (code: string) => {
    set(prev => {
      const markets = prev.markets.map(m => m.code === code ? { ...m, enabled: !m.enabled } : m);
      saveToStorage(STORAGE_KEYS.markets, markets);
      return { markets };
    });
  },

  addFeedback: (eventId: string, status: EventStatus, comment: string) => {
    set(prev => {
      const { currentUser, teamMembers } = prev;
      const member = teamMembers.find(m => m.id === currentUser.id) || currentUser;
      const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
        observe: '继续观察',
        prepare_response: '准备回应',
        contact_local: '联系当地团队',
        resolved: '已处理',
      };
      const newFb: FeedbackItemData = {
        id: `fb-${Date.now()}`,
        eventId,
        member,
        status,
        statusLabel: EVENT_STATUS_LABELS[status],
        comment,
        createdAt: new Date().toISOString(),
      };
      const feedbacks = [newFb, ...prev.feedbacks];
      const events = prev.events.map(e =>
        e.id === eventId
          ? {
              ...e,
              currentStatus: status,
              feedbackCount: e.feedbackCount + 1,
              updatedAt: new Date().toISOString(),
              isRead: true,
            }
          : e
      );
      saveToStorage(STORAGE_KEYS.feedbacks, feedbacks);
      saveToStorage(STORAGE_KEYS.events, events);
      return { feedbacks, events };
    });
  },

  updateEventStatus: (eventId, status) => {
    set(prev => {
      const events = prev.events.map(e =>
        e.id === eventId
          ? { ...e, currentStatus: status, updatedAt: new Date().toISOString() }
          : e
      );
      saveToStorage(STORAGE_KEYS.events, events);
      return { events };
    });
  },

  markEventRead: (eventId) => {
    set(prev => {
      const events = prev.events.map(e => e.id === eventId ? { ...e, isRead: true } : e);
      saveToStorage(STORAGE_KEYS.events, events);
      return { events };
    });
  },

  getFeedbacksForEvent: (eventId) => {
    return get()
      .feedbacks
      .filter(f => f.eventId === eventId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  updateHandoverTodo: (id, patch) => {
    set(prev => {
      const handoverTodos = prev.handoverTodos.map(t =>
        t.id === id ? { ...t, ...patch } : t
      );
      saveToStorage(STORAGE_KEYS.handoverTodos, handoverTodos);
      return { handoverTodos };
    });
  },
}));
