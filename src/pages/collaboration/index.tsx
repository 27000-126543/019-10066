import React, { useMemo } from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';
import { MOCK_EVENTS, getEventById } from '@/data/events';
import { MOCK_FEEDBACKS, MOCK_TEAM_MEMBERS } from '@/data/feedbacks';
import { EventStatus, EventItem, EVENT_STATUS_LABELS, RISK_LEVEL_LABELS } from '@/types';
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

const CollaborationPage: React.FC = () => {
  const events = MOCK_EVENTS;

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
    return [...MOCK_FEEDBACKS]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6)
      .map(fb => {
        const evt = getEventById(fb.eventId);
        return { ...fb, eventTitle: evt?.title || '未知事件' };
      });
  }, []);

  const teamStats = useMemo(() => {
    const stats: Record<string, { count: number; lastAt: string }> = {};
    MOCK_FEEDBACKS.forEach(fb => {
      const id = fb.member.id;
      if (!stats[id]) stats[id] = { count: 0, lastAt: fb.createdAt };
      stats[id].count++;
      if (new Date(fb.createdAt) > new Date(stats[id].lastAt)) {
        stats[id].lastAt = fb.createdAt;
      }
    });
    return MOCK_TEAM_MEMBERS.slice(0, 6).map(m => ({
      ...m,
      feedbackCount: stats[m.id]?.count || 0,
    }));
  }, []);

  const handleEventClick = (e: EventItem) => {
    console.log('[CollabPage] 点击待办事件:', e.id);
    Taro.navigateTo({ url: `/pages/event-detail/index?id=${e.id}` });
  };

  const handleFeedbackEventClick = (eventId: string) => {
    console.log('[CollabPage] 点击动态关联事件:', eventId);
    Taro.navigateTo({ url: `/pages/event-detail/index?id=${eventId}` });
  };

  return (
    <View className={styles.page}>
      <View className={styles.topGradient}>
        <Text className={styles.topTitle}>团队协同中心</Text>
        <Text className={styles.topSub}>跨时区对齐，快速响应每一次舆情挑战</Text>
      </View>

      <View className={styles.content}>
        {/* 处理进度概览 */}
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

        {/* 待处理事件 */}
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

        {/* 团队动态时间线 */}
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

          <View className={styles.moreBtn}>
            <Text className={styles.moreText}>查看全部动态 →</Text>
          </View>
        </View>

        {/* 团队成员活跃情况 */}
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
      </View>
    </View>
  );
};

export default CollaborationPage;
