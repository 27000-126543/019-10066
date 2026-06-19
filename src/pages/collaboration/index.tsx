import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';
import classnames from 'classnames';
import { useAppStore } from '@/store';
import { EventStatus, EventItem, EVENT_STATUS_LABELS, RISK_LEVEL_LABELS, HandoverTodo } from '@/types';
import RiskTag from '@/components/RiskTag';
import styles from './index.module.scss';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

const roleColors: Record<string, string> = {
  pr: '#8B5CF6',
  legal: '#EF4444',
  business: '#10B981',
  admin: '#6366F1'
};

const priorityColors: Record<string, { bg: string; text: string; label: string }> = {
  urgent: { bg: '#FEE2E2', text: '#DC2626', label: '紧急' },
  high: { bg: '#FEF3C7', text: '#D97706', label: '高' },
  medium: { bg: '#DBEAFE', text: '#2563EB', label: '中' },
  low: { bg: '#E5E7EB', text: '#6B7280', label: '低' },
};

const statusColors: Record<string, { bg: string; text: string; label: string }> = {
  pending: { bg: '#FEF3C7', text: '#D97706', label: '待处理' },
  in_progress: { bg: '#DBEAFE', text: '#2563EB', label: '进行中' },
  completed: { bg: '#D1FAE5', text: '#059669', label: '已完成' },
  overdue: { bg: '#FEE2E2', text: '#DC2626', label: '已逾期' },
};

const CollaborationPage: React.FC = () => {
  const events = useAppStore(s => s.events);
  const feedbacks = useAppStore(s => s.feedbacks);
  const teamMembers = useAppStore(s => s.teamMembers);
  const handoverTodos = useAppStore(s => s.handoverTodos);
  const updateHandoverTodo = useAppStore(s => s.updateHandoverTodo);

  const [todoTab, setTodoTab] = useState<'pending' | 'my' | 'all'>('pending');

  useDidShow(() => {
    console.log('[CollabPage] useDidShow, events:', events.length, 'todos:', handoverTodos.length);
  });

  const statusStats = useMemo(() => {
    const s: Record<EventStatus, number> = { observe: 0, prepare_response: 0, contact_local: 0, resolved: 0 };
    events.forEach(e => { s[e.currentStatus]++; });
    return s;
  }, [events]);

  const totalEvents = events.length;
  const segPercents = {
    observe: totalEvents ? (statusStats.observe / totalEvents * 100) : 0,
    prepare_response: totalEvents ? (statusStats.prepare_response / totalEvents * 100) : 0,
    contact_local: totalEvents ? (statusStats.contact_local / totalEvents * 100) : 0,
    resolved: totalEvents ? (statusStats.resolved / totalEvents * 100) : 0,
  };

  const todoEvents = useMemo(() => {
    return events
      .filter(e => e.riskLevel === 'high' || e.riskLevel === 'medium')
      .filter(e => e.currentStatus !== 'resolved')
      .slice(0, 5)
      .map(e => ({
        ...e,
        urgency: e.riskLevel === 'high' ? '紧急' : '待跟进'
      }));
  }, [events]);

  const recentFeedbacks = useMemo(() => {
    return [...feedbacks]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6)
      .map(fb => {
        const evt = events.find(e => e.id === fb.eventId);
        return { ...fb, eventTitle: evt?.title || '未知事件' };
      });
  }, [feedbacks, events]);

  const teamStats = useMemo(() => {
    const stats: Record<string, { count: number; lastAt: string }> = {};
    feedbacks.forEach(fb => {
      const id = fb.member.id;
      if (!stats[id]) stats[id] = { count: 0, lastAt: fb.createdAt };
      stats[id].count++;
      if (new Date(fb.createdAt) > new Date(stats[id].lastAt)) {
        stats[id].lastAt = fb.createdAt;
      }
    });
    return teamMembers.slice(0, 6).map(m => ({
      ...m,
      feedbackCount: stats[m.id]?.count || 0,
    }));
  }, [feedbacks, teamMembers]);

  const filteredTodos = useMemo(() => {
    let list = handoverTodos;
    if (todoTab === 'pending') {
      list = list.filter(t => t.status !== 'completed');
    }
    return list.sort((a, b) => {
      const order = { urgent: 0, high: 1, medium: 2, low: 3 };
      if (order[a.priority] !== order[b.priority]) return order[a.priority] - order[b.priority];
      return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
    });
  }, [handoverTodos, todoTab]);

  const unrespondedCount = handoverTodos.filter(t => t.unresponded).length;
  const overdueCount = handoverTodos.filter(t =>
    t.status !== 'completed' && new Date(t.dueAt).getTime() < Date.now()
  ).length;

  const handleEventClick = (e: EventItem) => {
    Taro.navigateTo({ url: `/pages/event-detail/index?id=${e.id}` });
  };

  const handleFeedbackEventClick = (eventId: string) => {
    Taro.navigateTo({ url: `/pages/event-detail/index?id=${eventId}` });
  };

  const handleTodoClick = (todo: HandoverTodo) => {
    console.log('[CollabPage] 点击待办:', todo.id);
    if (todo.eventId) {
      Taro.navigateTo({ url: `/pages/event-detail/index?id=${todo.eventId}` });
    }
  };

  const handleTodoStatusToggle = (todo: HandoverTodo) => {
    const next = todo.status === 'completed' ? 'pending' : 'completed';
    updateHandoverTodo(todo.id, { status: next });
    Taro.showToast({ title: next === 'completed' ? '已标记完成' : '已恢复', icon: 'success', duration: 800 });
  };

  const todoTabItems: { key: typeof todoTab; label: string; badge?: number }[] = [
    { key: 'pending', label: '待跟进', badge: handoverTodos.filter(t => t.status !== 'completed').length },
    { key: 'my', label: '值守交接', badge: handoverTodos.filter(t => t.unresponded).length },
    { key: 'all', label: '全部', badge: handoverTodos.length },
  ];

  return (
    <View className={styles.page}>
      <View className={styles.topGradient}>
        <Text className={styles.topTitle}>团队协同中心</Text>
        <Text className={styles.topSub}>跨时区对齐，快速响应每一次舆情挑战</Text>
        {(unrespondedCount > 0 || overdueCount > 0) && (
          <View className={styles.alertBar}>
            {unrespondedCount > 0 && (
              <View className={styles.alertItem}>
                <View className={styles.alertDot} />
                <Text className={styles.alertText}>{unrespondedCount} 项未响应</Text>
              </View>
            )}
            {overdueCount > 0 && (
              <View className={styles.alertItem}>
                <View className={classnames(styles.alertDot, styles.overdue)} />
                <Text className={styles.alertText}>{overdueCount} 项已逾期</Text>
              </View>
            )}
          </View>
        )}
      </View>

      <ScrollView scrollY className={styles.content}>
        <View className={styles.statusProgressCard}>
          <Text className={styles.cardTitle}>今日处理进度</Text>
          <View className={styles.progressBarRow}>
            <View className={`${styles.seg} ${styles.observe}`} style={{ width: `${segPercents.observe}%` }} />
            <View className={`${styles.seg} ${styles.prepare_response}`} style={{ width: `${segPercents.prepare_response}%` }} />
            <View className={`${styles.seg} ${styles.contact_local}`} style={{ width: `${segPercents.contact_local}%` }} />
            <View className={`${styles.seg} ${styles.resolved}`} style={{ width: `${segPercents.resolved}%` }} />
          </View>
          <View className={styles.legendRow}>
            {(['observe', 'prepare_response', 'contact_local', 'resolved'] as EventStatus[]).map(status => (
              <View key={status} className={styles.legendItem}>
                <View>
                  <View className={`${styles.legDot} ${styles[status]}`} />
                  <Text style={{ fontSize: '22rpx', color: '#94A3B8' }}>
                    {EVENT_STATUS_LABELS[status]}
                  </Text>
                </View>
                <Text className={styles.legNum}>{statusStats[status]}</Text>
                <Text className={styles.legLabel}>件</Text>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.sectionCard}>
          <View className={styles.secHeader}>
            <View className={styles.secTitleRow}>
              <View className={`${styles.secBadge} ${styles.hd}`}>📋</View>
              <Text className={styles.secTitle}>跨时区值守待办</Text>
            </View>
            <Text className={styles.secExtra}>共 {filteredTodos.length} 项</Text>
          </View>

          <View className={styles.todoTabs}>
            {todoTabItems.map(tab => (
              <View
                key={tab.key}
                className={classnames(styles.ttTab, todoTab === tab.key && styles.active)}
                onClick={() => setTodoTab(tab.key)}
              >
                <Text className={styles.ttText}>{tab.label}</Text>
                {tab.badge && tab.badge > 0 && (
                  <View className={styles.ttBadge}><Text className={styles.ttBadgeText}>{tab.badge}</Text></View>
                )}
              </View>
            ))}
          </View>

          {filteredTodos.length === 0 ? (
            <View className={styles.emptyTodo}>
              <Text className={styles.emptyIcon}>✓</Text>
              <Text className={styles.emptyText}>暂无待办事项</Text>
            </View>
          ) : (
            <View className={styles.todoList}>
              {filteredTodos.map(todo => {
                const pc = priorityColors[todo.priority];
                const sc = statusColors[todo.status];
                const isOverdue = todo.status !== 'completed' && new Date(todo.dueAt).getTime() < Date.now();
                return (
                  <View key={todo.id} className={styles.hdTodoItem}>
                    <View className={styles.hdTodoCheck} onClick={() => handleTodoStatusToggle(todo)}>
                      <View className={classnames(styles.checkBox, todo.status === 'completed' && styles.on)}>
                        {todo.status === 'completed' && <Text className={styles.checkMark}>✓</Text>}
                      </View>
                    </View>
                    <View className={styles.hdTodoContent} onClick={() => handleTodoClick(todo)}>
                      <View className={styles.hdTodoHeader}>
                        <Text className={styles.hdTodoTitle}>{todo.title}</Text>
                        <View className={styles.hdTagRow}>
                          <View className={styles.hdTag} style={{ backgroundColor: pc.bg }}>
                            <Text style={{ color: pc.text, fontSize: 20, fontWeight: 600 }}>{pc.label}</Text>
                          </View>
                          {todo.unresponded && (
                            <View className={classnames(styles.hdTag, styles.unresponded)}>
                              <Text style={{ color: '#DC2626', fontSize: 20, fontWeight: 600 }}>
                                {todo.unrespondedHours || '?'}h 未响应
                              </Text>
                            </View>
                          )}
                          {isOverdue && todo.status !== 'completed' && (
                            <View className={classnames(styles.hdTag, styles.overdueTag)}>
                              <Text style={{ color: '#DC2626', fontSize: 20, fontWeight: 600 }}>已逾期</Text>
                            </View>
                          )}
                        </View>
                      </View>
                      <Text className={styles.hdTodoDesc}>{todo.description}</Text>
                      <View className={styles.hdTodoMeta}>
                        <View
                          className={styles.hdAvatar}
                          style={{ backgroundColor: roleColors[todo.assigneeRole] || '#6B7280' }}
                        >
                          <Text style={{ color: '#fff', fontSize: 20 }}>{todo.assigneeName.charAt(0)}</Text>
                        </View>
                        <Text className={styles.hdMetaText}>{todo.assigneeName} · {todo.assigneeRoleLabel}</Text>
                        <Text className={styles.hdMetaSep}>·</Text>
                        <Text className={styles.hdMetaText}>{todo.timezone}</Text>
                        <Text className={styles.hdMetaSep}>·</Text>
                        <Text className={classnames(styles.hdMetaText, isOverdue && styles.overdue)}>
                          截止 {dayjs(todo.dueAt).format('MM-DD HH:mm')}
                        </Text>
                      </View>
                      {todo.remark && (
                        <View className={styles.hdRemark}>
                          <Text style={{ fontSize: 22, color: '#6B7280' }}>💡 {todo.remark}</Text>
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        <View className={styles.sectionCard}>
          <View className={styles.secHeader}>
            <View className={styles.secTitleRow}>
              <View className={`${styles.secBadge} ${styles.todo}`}>!</View>
              <Text className={styles.secTitle}>需要关注</Text>
            </View>
            <Text className={styles.secExtra}>共 {todoEvents.length} 件</Text>
          </View>

          {todoEvents.length === 0 ? (
            <View className={styles.emptyTodo}>
              <Text className={styles.emptyIcon}>✓</Text>
              <Text className={styles.emptyText}>暂无需要关注的事件</Text>
            </View>
          ) : (
            <View className={styles.todoList}>
              {todoEvents.map(e => (
                <View key={e.id} className={styles.todoItem} onClick={() => handleEventClick(e)}>
                  <View className={styles.todoMain}>
                    <Text className={styles.todoTitle}>{e.title}</Text>
                    <View className={styles.todoMetaRow}>
                      <RiskTag level={e.riskLevel} size="sm" />
                      <Text className={styles.metaChip}>· {e.market}</Text>
                      <Text className={styles.metaChip}>· {dayjs(e.updatedAt).fromNow()}</Text>
                      {e.riskLevel === 'high' && <View className={styles.dueTag}>需优先处理</View>}
                    </View>
                  </View>
                  <Text className={styles.todoArrow}>›</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View className={styles.sectionCard}>
          <View className={styles.secHeader}>
            <View className={styles.secTitleRow}>
              <View className={`${styles.secBadge} ${styles.feed}`}>◎</View>
              <Text className={styles.secTitle}>团队动态</Text>
            </View>
          </View>

          <View className={styles.feedTimeline}>
            {recentFeedbacks.map(fb => (
              <View key={fb.id} className={styles.tlItem}>
                <View className={styles.tlDot} />
                <View className={styles.tlHeader}>
                  <View className={styles.tlUserRow}>
                    <View
                      className={styles.tlAvatar}
                      style={{ backgroundColor: roleColors[fb.member.role] || '#6B7280' }}
                    >
                      <Text>{fb.member.avatarInitial}</Text>
                    </View>
                    <View>
                      <Text className={styles.tlUserName}>{fb.member.name}</Text>
                      <Text className={styles.tlUserRole}>· {fb.member.roleLabel}</Text>
                    </View>
                  </View>
                  <Text className={styles.tlTime}>{dayjs(fb.createdAt).format('HH:mm')}</Text>
                </View>
                <Text
                  className={styles.tlEventTitle}
                  onClick={() => handleFeedbackEventClick(fb.eventId)}
                >
                  👉 {fb.eventTitle}
                </Text>
                <Text className={styles.tlComment}>{fb.comment}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.sectionCard}>
          <View className={styles.secHeader}>
            <View className={styles.secTitleRow}>
              <View className={`${styles.secBadge} ${styles.team}`}>♥</View>
              <Text className={styles.secTitle}>团队成员</Text>
            </View>
          </View>

          <View className={styles.teamGrid}>
            {teamStats.map(m => (
              <View key={m.id} className={styles.teamMember}>
                <View
                  className={styles.memberAvatar}
                  style={{ backgroundColor: roleColors[m.role] || '#6B7280' }}
                >
                  <Text>{m.avatarInitial}</Text>
                </View>
                <Text className={styles.memberName}>{m.name}</Text>
                <Text className={styles.memberRole}>{m.roleLabel}</Text>
                <View className={styles.statRow}>
                  <Text className={styles.statNum}>{m.feedbackCount}</Text>
                  <Text className={styles.statUnit}>条反馈</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default CollaborationPage;
