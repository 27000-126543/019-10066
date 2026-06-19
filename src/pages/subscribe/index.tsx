import React, { useState, useMemo } from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { MOCK_KEYWORDS, MOCK_ALERT_CONFIGS, MOCK_MARKETS, KEYWORD_TYPE_LABELS } from '@/data/subscriptions';
import { KeywordItem, AlertConfig, MarketItem } from '@/types';
import styles from './index.module.scss';

const keywordOrder: KeywordItem['type'][] = ['brand', 'product', 'competitor', 'executive'];

const SubscribePage: React.FC = () => {
  const [keywords, setKeywords] = useState<KeywordItem[]>(MOCK_KEYWORDS);
  const [alertConfigs, setAlertConfigs] = useState<AlertConfig[]>(MOCK_ALERT_CONFIGS);
  const [markets, setMarkets] = useState<MarketItem[]>(MOCK_MARKETS);

  const summary = useMemo(() => {
    const enabledKws = keywords.filter(k => k.enabled).length;
    const enabledMkts = markets.filter(m => m.enabled).length;
    const pushCount = alertConfigs.filter(a => a.enabled && a.pushEnabled).length;
    return { enabledKws, enabledMkts, pushCount, totalKws: keywords.length };
  }, [keywords, markets, alertConfigs]);

  const groupedKeywords = useMemo(() => {
    const groups: Record<string, KeywordItem[]> = {};
    keywordOrder.forEach(type => { groups[type] = []; });
    keywords.forEach(kw => {
      if (groups[kw.type]) groups[kw.type].push(kw);
    });
    return groups;
  }, [keywords]);

  const groupedMarkets = useMemo(() => {
    const groups: Record<string, MarketItem[]> = {};
    markets.forEach(m => {
      if (!groups[m.region]) groups[m.region] = [];
      groups[m.region].push(m);
    });
    return groups;
  }, [markets]);

  const toggleKeyword = (id: string) => {
    console.log('[SubscribePage] 切换关键词状态:', id);
    setKeywords(prev => prev.map(k => k.id === id ? { ...k, enabled: !k.enabled } : k));
    Taro.showToast({ title: '已更新', icon: 'none', duration: 800 });
  };

  const deleteKeyword = (id: string, value: string) => {
    Taro.showModal({
      title: '删除关键词',
      content: `确定要删除"${value}"吗？`,
      confirmText: '删除',
      confirmColor: '#DC2626',
      success: (res) => {
        if (res.confirm) {
          console.log('[SubscribePage] 删除关键词:', id);
          setKeywords(prev => prev.filter(k => k.id !== id));
          Taro.showToast({ title: '已删除', icon: 'success', duration: 1000 });
        }
      }
    });
  };

  const handleAddKeyword = () => {
    const types = keywordOrder.map(t => KEYWORD_TYPE_LABELS[t]);
    Taro.showActionSheet({
      itemList: types,
      success: (res) => {
        const selectedType = keywordOrder[res.tapIndex];
        Taro.showModal({
          title: `添加${KEYWORD_TYPE_LABELS[selectedType]}`,
          editable: true,
          placeholderText: '请输入关键词',
          confirmText: '添加',
          success: (mRes) => {
            if (mRes.confirm && mRes.content && mRes.content.trim()) {
              const val = mRes.content.trim();
              console.log('[SubscribePage] 新增关键词:', { type: selectedType, value: val });
              setKeywords(prev => [
                ...prev,
                {
                  id: `kw-${Date.now()}`,
                  type: selectedType,
                  value: val,
                  alias: [],
                  enabled: true,
                  createdAt: new Date().toISOString().split('T')[0]
                }
              ]);
              Taro.showToast({ title: '添加成功', icon: 'success', duration: 1000 });
            }
          }
        });
      },
      fail: (err) => console.error('[SubscribePage] 添加失败:', err)
    });
  };

  const toggleAlert = (id: string) => {
    console.log('[SubscribePage] 切换提醒类型:', id);
    setAlertConfigs(prev => prev.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a));
  };

  const toggleAlertPush = (id: string) => {
    console.log('[SubscribePage] 切换推送:', id);
    setAlertConfigs(prev => prev.map(a => a.id === id ? { ...a, pushEnabled: !a.pushEnabled } : a));
    Taro.showToast({ title: '推送设置已更新', icon: 'none', duration: 800 });
  };

  const toggleMarket = (code: string) => {
    console.log('[SubscribePage] 切换市场:', code);
    setMarkets(prev => prev.map(m => m.code === code ? { ...m, enabled: !m.enabled } : m));
  };

  return (
    <View className={styles.page}>
      <View className={styles.summaryBanner}>
        <Text className={styles.bannerTitle}>预警订阅配置</Text>
        <Text className={styles.bannerSub}>精准配置监控范围，不错过每一条重要信号</Text>
        <View className={styles.summaryRow}>
          <View className={styles.summaryItem}>
            <Text className={styles.sNum}>{summary.enabledKws}</Text>
            <Text className={styles.sLabel}>关键词启用</Text>
          </View>
          <View className={styles.summaryItem}>
            <Text className={styles.sNum}>{summary.totalKws}</Text>
            <Text className={styles.sLabel}>关键词总数</Text>
          </View>
          <View className={styles.summaryItem}>
            <Text className={styles.sNum}>{summary.enabledMkts}</Text>
            <Text className={styles.sLabel}>监控市场</Text>
          </View>
        </View>
      </View>

      <View className={styles.content}>
        {/* 关键词管理 */}
        <View className={styles.sectionCard}>
          <View className={styles.cardHeader}>
            <View className={styles.cardTitleRow}>
              <View className={classnames(styles.titleIcon, styles.kw)}>#</View>
              <Text className={styles.cardTitle}>关键词库</Text>
            </View>
            <View className={styles.addBtn} onClick={handleAddKeyword}>
              <Text className={styles.addText}>+ 添加</Text>
            </View>
          </View>

          {keywordOrder.map(type => {
            const list = groupedKeywords[type];
            if (!list || list.length === 0) return null;
            return (
              <View key={type} className={styles.kwCategoryGroup}>
                <View className={styles.catHeader}>
                  <Text className={styles.catName}>{KEYWORD_TYPE_LABELS[type]}</Text>
                  <Text className={styles.catCount}>共 {list.length} 个，启用 {list.filter(k => k.enabled).length} 个</Text>
                </View>
                <View className={styles.kwList}>
                  {list.map(kw => (
                    <View
                      key={kw.id}
                      className={classnames(styles.kwItem, !kw.enabled && styles.disabled)}
                    >
                      <Text className={styles.kwValue}>{kw.value}</Text>
                      <View
                        className={classnames(styles.switchWrap, kw.enabled && styles.on)}
                        onClick={() => toggleKeyword(kw.id)}
                      >
                        <View className={classnames(styles.switchKnob, kw.enabled && styles.on)} />
                      </View>
                      <View className={styles.delBtn} onClick={() => deleteKeyword(kw.id, kw.value)}>
                        <Text className={styles.delText}>×</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            );
          })}
        </View>

        {/* 提醒类型 */}
        <View className={styles.sectionCard}>
          <View className={styles.cardHeader}>
            <View className={styles.cardTitleRow}>
              <View className={classnames(styles.titleIcon, styles.alert)}>!</View>
              <Text className={styles.cardTitle}>提醒类型</Text>
            </View>
          </View>

          {alertConfigs.map(alert => (
            <View key={alert.id} className={styles.alertItem}>
              <View className={styles.alertInfo}>
                <View className={styles.alertTitleRow}>
                  <View className={classnames(styles.alertBadge, styles[alert.type])} />
                  <Text className={styles.alertTitle}>{alert.label}</Text>
                </View>
                <Text className={styles.alertDesc}>{alert.description}</Text>
              </View>
              <View className={styles.alertControls}>
                <View
                  className={classnames(styles.pushTag, !alert.pushEnabled && styles.off)}
                  onClick={() => toggleAlertPush(alert.id)}
                >
                  <Text className={styles.pushText}>{alert.pushEnabled ? '推送' : '免打扰'}</Text>
                </View>
                <View
                  className={classnames(styles.switchWrap, alert.enabled && styles.on)}
                  onClick={() => toggleAlert(alert.id)}
                >
                  <View className={classnames(styles.switchKnob, alert.enabled && styles.on)} />
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* 重点市场 */}
        <View className={styles.sectionCard}>
          <View className={styles.cardHeader}>
            <View className={styles.cardTitleRow}>
              <View className={classnames(styles.titleIcon, styles.mk)}>◎</View>
              <Text className={styles.cardTitle}>重点市场</Text>
            </View>
          </View>

          {Object.entries(groupedMarkets).map(([region, list]) => (
            <View key={region} className={styles.marketGroup}>
              <Text className={styles.regionLabel}>{region}</Text>
              <View className={styles.marketList}>
                {list.map(m => (
                  <View
                    key={m.code}
                    className={classnames(styles.marketItem, m.enabled && styles.on)}
                    onClick={() => toggleMarket(m.code)}
                  >
                    <View className={classnames(styles.checkBox, m.enabled && styles.on)}>
                      {m.enabled && <Text className={styles.checkMark}>✓</Text>}
                    </View>
                    <Text className={styles.marketName}>{m.name}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

export default SubscribePage;
