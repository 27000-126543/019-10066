import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow, usePullDownRefresh } from '@tarojs/taro';
import dayjs from 'dayjs';
import classnames from 'classnames';
import { useAppStore } from '@/store';
import { RiskLevel, EventItem, RISK_LEVEL_LABELS, ALERT_TYPE_LABELS, AlertType, SortMode } from '@/types';
import EventCard from '@/components/EventCard';
import styles from './index.module.scss';

type RiskFilter = RiskLevel | 'all';

const SORT_MODES: { key: SortMode; label: string }[] = [
  { key: 'risk_priority', label: '风险优先' },
  { key: 'heat_desc', label: '热度↓' },
  { key: 'heat_asc', label: '热度↑' },
  { key: 'time_desc', label: '最新' },
];

const EventsPage: React.FC = () => {
  const storeEvents = useAppStore(s => s.events);
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('all');
  const [marketFilter, setMarketFilter] = useState<string>('全部市场');
  const [alertTypeFilter, setAlertTypeFilter] = useState<AlertType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('全部状态');
  const [sortMode, setSortMode] = useState<SortMode>('risk_priority');
  const [viewMode, setViewMode] = useState<'list' | 'analysis'>('list');

  const currentTime = dayjs().format('YYYY-MM-DD HH:mm');

  useDidShow(() => {
    console.log('[EventsPage] useDidShow, events count:', storeEvents.length);
  });

  usePullDownRefresh(() => {
    console.log('[EventsPage] 下拉刷新触发');
    setTimeout(() => {
      Taro.stopPullDownRefresh();
      Taro.showToast({ title: '已刷新', icon: 'success', duration: 1000 });
    }, 500);
  });

  const events = storeEvents;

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

  const alertTypes = useMemo(() => {
    const items: { key: AlertType | 'all'; label: string }[] = [
      { key: 'all', label: '全部类型' },
      { key: 'negative_surge', label: ALERT_TYPE_LABELS.negative_surge },
      { key: 'regulatory', label: ALERT_TYPE_LABELS.regulatory },
      { key: 'boycott', label: ALERT_TYPE_LABELS.boycott },
    ];
    return items;
  }, []);

  const filteredEvents = useMemo(() => {
    let list = events
      .filter(e => riskFilter === 'all' || e.riskLevel === riskFilter)
      .filter(e => marketFilter === '全部市场' || e.market === marketFilter)
      .filter(e => alertTypeFilter === 'all' || e.alertType === alertTypeFilter);

    if (statusFilter !== '全部状态') {
      const statusMap: Record<string, string> = {
        '继续观察': 'observe',
        '准备回应': 'prepare_response',
        '联系当地团队': 'contact_local',
        '已处理': 'resolved',
      };
      const st = statusMap[statusFilter];
      if (st) list = list.filter(e => e.currentStatus === st);
    }

    const sorted = [...list].sort((a, b) => {
      switch (sortMode) {
        case 'heat_desc':
          return b.heat - a.heat;
        case 'heat_asc':
          return a.heat - b.heat;
        case 'time_desc':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'risk_priority':
        default: {
          const levelOrder = { high: 0, medium: 1, low: 2, resolved: 3 };
          if (levelOrder[a.riskLevel] !== levelOrder[b.riskLevel]) {
            return levelOrder[a.riskLevel] - levelOrder[b.riskLevel];
          }
          return b.heat - a.heat;
        }
      }
    });
    return sorted;
  }, [events, riskFilter, marketFilter, alertTypeFilter, statusFilter, sortMode]);

  const heatDistribution = useMemo(() => {
    const buckets = { '80+': 0, '60-79': 0, '40-59': 0, '<40': 0 };
    events.forEach(e => {
      if (e.heat >= 80) buckets['80+']++;
      else if (e.heat >= 60) buckets['60-79']++;
      else if (e.heat >= 40) buckets['40-59']++;
      else buckets['<40']++;
    });
    return buckets;
  }, [events]);

  const marketDistribution = useMemo(() => {
    const map: Record<string, number> = {};
    events.forEach(e => {
      map[e.market] = (map[e.market] || 0) + 1;
    });
    return Object.entries(map)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [events]);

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
      success: (res) => setMarketFilter(markets[res.tapIndex]),
    });
  };

  const handleAlertTypeClick = () => {
    const labels = alertTypes.map(a => a.label);
    Taro.showActionSheet({
      itemList: labels,
      success: (res) => setAlertTypeFilter(alertTypes[res.tapIndex].key),
    });
  };

  const handleStatusClick = () => {
    const statuses = ['全部状态', '继续观察', '准备回应', '联系当地团队', '已处理'];
    Taro.showActionSheet({
      itemList: statuses,
      success: (res) => setStatusFilter(statuses[res.tapIndex]),
    });
  };

  const handleSortClick = () => {
    const labels = SORT_MODES.map(s => s.label);
    Taro.showActionSheet({
      itemList: labels,
      success: (res) => setSortMode(SORT_MODES[res.tapIndex].key),
    });
  };

  const currentSortLabel = SORT_MODES.find(s => s.key === sortMode)?.label || '风险优先';
  const currentAlertLabel = alertTypes.find(a => a.key === alertTypeFilter)?.label || '全部类型';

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
        <View className={styles.viewModeTabs}>
          <View
            className={classnames(styles.vmTab, viewMode === 'list' && styles.active)}
            onClick={() => setViewMode('list')}
          >
            <Text className={styles.vmText}>📋 事件列表</Text>
          </View>
          <View
            className={classnames(styles.vmTab, viewMode === 'analysis' && styles.active)}
            onClick={() => setViewMode('analysis')}
          >
            <Text className={styles.vmText}>📊 研判视图</Text>
          </View>
        </View>

        {viewMode === 'analysis' ? (
          <View className={styles.analysisView}>
            <View className={styles.analysisCard}>
              <Text className={styles.anTitle}>热度分布</Text>
              <View className={styles.heatBars}>
                {[
                  { key: '80+', label: '高热 ≥80', count: heatDistribution['80+'], color: '#DC2626' },
                  { key: '60-79', label: '中热 60-79', count: heatDistribution['60-79'], color: '#F59E0B' },
                  { key: '40-59', label: '低热 40-59', count: heatDistribution['40-59'], color: '#3B82F6' },
                  { key: '<40', label: '微弱 <40', count: heatDistribution['<40'], color: '#94A3B8' },
                ].map(item => (
                  <View key={item.key} className={styles.hbRow}>
                    <View className={styles.hbLabelWrap}>
                      <View className={styles.hbDot} style={{ backgroundColor: item.color }} />
                      <Text className={styles.hbLabel}>{item.label}</Text>
                    </View>
                    <View className={styles.hbBarWrap}>
                      <View
                        className={styles.hbBarFill}
                        style={{
                          width: `${events.length ? (item.count / events.length * 100) : 0}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </View>
                    <Text className={styles.hbCount}>{item.count}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View className={styles.analysisCard}>
              <Text className={styles.anTitle}>市场分布 TOP5</Text>
              {marketDistribution.map((m, idx) => (
                <View key={m.name} className={styles.mkRow}>
                  <Text className={styles.mkRank} style={{ backgroundColor: idx < 3 ? '#1E3A8A' : '#94A3B8' }}>
                    {idx + 1}
                  </Text>
                  <Text className={styles.mkName}>{m.name}</Text>
                  <View className={styles.mkBarWrap}>
                    <View
                      className={styles.mkBarFill}
                      style={{ width: `${events.length ? (m.count / events.length * 100) : 0}%` }}
                    />
                  </View>
                  <Text className={styles.mkCount}>{m.count} 件</Text>
                </View>
              ))}
            </View>

            <View className={styles.tipCard}>
              <Text className={styles.tipText}>
                💡 研判提示：当前共 {events.length} 条预警，其中高热（≥80）
                {heatDistribution['80+']} 条，建议优先处理紧急风险事件。
              </Text>
            </View>

            <View
              className={styles.switchToListBtn}
              onClick={() => setViewMode('list')}
            >
              <Text className={styles.switchText}>切换到事件列表 →</Text>
            </View>
          </View>
        ) : (
          <>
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
                <View className={styles.filterBtn} onClick={handleAlertTypeClick}>
                  <Text className={styles.filterText}>{currentAlertLabel}</Text>
                  <Text className={styles.arrow}>▼</Text>
                </View>
                <View className={styles.filterBtn} onClick={handleStatusClick}>
                  <Text className={styles.filterText}>{statusFilter}</Text>
                  <Text className={styles.arrow}>▼</Text>
                </View>
                <View className={classnames(styles.filterBtn, styles.sortBtn)} onClick={handleSortClick}>
                  <Text className={styles.filterText}>⇅ {currentSortLabel}</Text>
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
          </>
        )}
      </View>
    </View>
  );
};

export default EventsPage;
