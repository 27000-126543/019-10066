import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow, usePullDownRefresh } from '@tarojs/taro';
import dayjs from 'dayjs';
import classnames from 'classnames';
import { MOCK_EVENTS } from '@/data/events';
import { RiskLevel, EventItem, RISK_LEVEL_LABELS } from '@/types';
import EventCard from '@/components/EventCard';
import styles from './index.module.scss';

type RiskFilter = RiskLevel | 'all';

const EventsPage: React.FC = () => {
  const [events, setEvents] = useState<EventItem[]>(MOCK_EVENTS);
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('all');
  const [marketFilter, setMarketFilter] = useState<string>('全部市场');
  const [statusFilter, setStatusFilter] = useState<string>('全部状态');

  const currentTime = dayjs().format('YYYY-MM-DD HH:mm');

  useDidShow(() => {
    console.log('[EventsPage] 页面显示，刷新事件列表');
    setEvents([...MOCK_EVENTS]);
  });

  usePullDownRefresh(() => {
    console.log('[EventsPage] 下拉刷新触发');
    setTimeout(() => {
      setEvents([...MOCK_EVENTS]);
      Taro.stopPullDownRefresh();
      Taro.showToast({ title: '刷新成功', icon: 'success', duration: 1500 });
    }, 800);
  });

  const stats = useMemo(() => {
    const s = { high: 0, medium: 0, low: 0, resolved: 0, unread: 0 };
    events.forEach(e => {
      s[e.riskLevel]++;
      if (!e.isRead) s.unread++;
    });
    return s;
  }, [events]);

  const markets = useMemo(() => {
    const set = new Set(events.map(e => e.market));
    return ['全部市场', ...Array.from(set)];
  }, [events]);

  const filteredEvents = useMemo(() => {
    return events
      .filter(e => riskFilter === 'all' || e.riskLevel === riskFilter)
      .filter(e => marketFilter === '全部市场' || e.market === marketFilter)
      .sort((a, b) => {
        const levelOrder = { high: 0, medium: 1, low: 2, resolved: 3 };
        if (levelOrder[a.riskLevel] !== levelOrder[b.riskLevel]) {
          return levelOrder[a.riskLevel] - levelOrder[b.riskLevel];
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [events, riskFilter, marketFilter]);

  const riskTabItems: { key: RiskFilter; label: string; count: number; className?: string }[] = [
    { key: 'all', label: '全部', count: events.length },
    { key: 'high', label: RISK_LEVEL_LABELS.high, count: stats.high, className: 'high' },
    { key: 'medium', label: RISK_LEVEL_LABELS.medium, count: stats.medium, className: 'medium' },
    { key: 'low', label: RISK_LEVEL_LABELS.low, count: stats.low, className: 'low' },
    { key: 'resolved', label: RISK_LEVEL_LABELS.resolved, count: stats.resolved, className: 'resolved' },
  ];

  const handleMarketClick = () => {
    Taro.showActionSheet({
      itemList: markets,
      success: (res) => {
        setMarketFilter(markets[res.tapIndex]);
      },
      fail: (err) => console.error('[EventsPage] 市场筛选失败:', err)
    });
  };

  const handleStatusClick = () => {
    const statuses = ['全部状态', '继续观察', '准备回应', '联系当地团队', '已处理'];
    Taro.showActionSheet({
      itemList: statuses,
      success: (res) => {
        setStatusFilter(statuses[res.tapIndex]);
      },
      fail: (err) => console.error('[EventsPage] 状态筛选失败:', err)
    });
  };

  useEffect(() => {
    console.log('[EventsPage] 当前筛选:', { riskFilter, marketFilter, statusFilter, '匹配事件数': filteredEvents.length });
  }, [riskFilter, marketFilter, statusFilter, filteredEvents.length]);

  return (
    <View className={styles.page}>
      <View className={styles.headerGradient}>
        <View className={styles.greetingRow}>
          <View className={styles.greetingLeft}>
            <Text className={styles.hello}>海外公共事务团队</Text>
            <Text className={styles.team}>舆情预警中心</Text>
          </View>
          <View className={styles.timeBadge}>
            <Text className={styles.timeText}>{currentTime}</Text>
          </View>
        </View>

        <View className={styles.statsGrid}>
          <View className={classnames(styles.statCard, styles.high)} onClick={() => setRiskFilter('high')}>
            {stats.unread > 0 && stats.high > 0 && <View className={styles.dot} />}
            <Text className={styles.statNum}>{stats.high}</Text>
            <Text className={styles.statLabel}>紧急</Text>
          </View>
          <View className={classnames(styles.statCard, styles.medium)} onClick={() => setRiskFilter('medium')}>
            <Text className={styles.statNum}>{stats.medium}</Text>
            <Text className={styles.statLabel}>警告</Text>
          </View>
          <View className={classnames(styles.statCard, styles.low)} onClick={() => setRiskFilter('low')}>
            <Text className={styles.statNum}>{stats.low}</Text>
            <Text className={styles.statLabel}>观察</Text>
          </View>
          <View className={classnames(styles.statCard, styles.resolved)} onClick={() => setRiskFilter('resolved')}>
            <Text className={styles.statNum}>{stats.resolved}</Text>
            <Text className={styles.statLabel}>已处理</Text>
          </View>
        </View>
      </View>

      <View className={styles.contentArea}>
        <View className={styles.filterCard}>
          <ScrollView scrollX className={styles.riskTabs} enableFlex>
            {riskTabItems.map(tab => (
              <View
                key={tab.key}
                className={classnames(styles.tabItem, riskFilter === tab.key && styles.active)}
                onClick={() => setRiskFilter(tab.key)}
              >
                {tab.label}
                <Text className={styles.count}>({tab.count})</Text>
              </View>
            ))}
          </ScrollView>

          <View className={styles.subFilters}>
            <View className={styles.filterBtn} onClick={handleMarketClick}>
              <Text className={styles.filterText}>{marketFilter}</Text>
              <Text className={styles.arrow}>▼</Text>
            </View>
            <View className={styles.filterBtn} onClick={handleStatusClick}>
              <Text className={styles.filterText}>{statusFilter}</Text>
              <Text className={styles.arrow}>▼</Text>
            </View>
          </View>
        </View>

        <View className={styles.listArea}>
          {filteredEvents.length === 0 ? (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>✓</Text>
              <Text className={styles.emptyTitle}>暂无匹配的预警事件</Text>
              <Text className={styles.emptyDesc}>尝试调整筛选条件查看其他事件</Text>
            </View>
          ) : (
            filteredEvents.map(event => (
              <EventCard key={event.id} event={event} />
            ))
          )}
        </View>
      </View>
    </View>
  );
};

export default EventsPage;
