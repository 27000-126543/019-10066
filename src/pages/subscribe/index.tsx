import React, { useState, useMemo } from 'react';
import { View, Text, Switch } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import { KEYWORD_TYPE_LABELS } from '@/data/subscriptions';
import { useAppStore } from '@/store';
import styles from './index.module.scss';

const keywordOrder = ['brand', 'product', 'competitor', 'executive'] as const;

const SubscribePage: React.FC = () => {
  const keywords = useAppStore(s => s.keywords);
  const productGroups = useAppStore(s => s.productGroups);
  const alertConfigs = useAppStore(s => s.alertConfigs);
  const markets = useAppStore(s => s.markets);
  const toggleKeyword = useAppStore(s => s.toggleKeyword);
  const addKeyword = useAppStore(s => s.addKeyword);
  const deleteKeyword = useAppStore(s => s.deleteKeyword);
  const toggleAlert = useAppStore(s => s.toggleAlert);
  const toggleAlertPush = useAppStore(s => s.toggleAlertPush);
  const toggleMarket = useAppStore(s => s.toggleMarket);
  const addProductAlias = useAppStore(s => s.addProductAlias);
  const removeProductAlias = useAppStore(s => s.removeProductAlias);
  const toggleProductGroup = useAppStore(s => s.toggleProductGroup);

  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

  useDidShow(() => {
    console.log('[SubscribePage] useDidShow, keywords count:', keywords.length);
  });

  const summary = useMemo(() => {
    const enabledKws = keywords.filter(k => k.enabled).length;
    const enabledMkts = markets.filter(m => m.enabled).length;
    const pushCount = alertConfigs.filter(a => a.enabled && a.pushEnabled).length;
    return { enabledKws, enabledMkts, pushCount, totalKws: keywords.length };
  }, [keywords, markets, alertConfigs]);

  const nonProductKeywords = useMemo(() => {
    const groups: Record<string, typeof keywords> = {};
    keywordOrder.forEach(t => { if (t !== 'product') groups[t] = []; });
    keywords.forEach(kw => {
      if (kw.type !== 'product' && groups[kw.type]) groups[kw.type].push(kw);
    });
    return groups;
  }, [keywords]);

  const groupedMarkets = useMemo(() => {
    const groups: Record<string, typeof markets> = {};
    markets.forEach(m => {
      if (!groups[m.region]) groups[m.region] = [];
      groups[m.region].push(m);
    });
    return groups;
  }, [markets]);

  const toggleGroupExpand = (gid: string) => {
    setExpandedGroups(prev => {
      const next = new Set(prev);
      if (next.has(gid)) next.delete(gid); else next.add(gid);
      return next;
    });
  };

  const handleAddKeyword = () => {
    const types = keywordOrder.map(t => KEYWORD_TYPE_LABELS[t]);
    Taro.showActionSheet({
      itemList: types,
      success: (res) => {
        const selectedType = keywordOrder[res.tapIndex];
        if (selectedType === 'product') {
          const pgNames = productGroups.map(g => g.name);
          Taro.showActionSheet({
            itemList: [...pgNames, '✨ 新建产品组'],
            success: (pgRes) => {
              const isNew = pgRes.tapIndex === pgNames.length;
              const prompt = isNew ? '输入新产品名称' : `为"${productGroups[pgRes.tapIndex].name}"添加别名`;
              Taro.showModal({
                title: prompt,
                editable: true,
                placeholderText: isNew ? '例如：NovaWatch' : '例如：X2Pro 手机',
                confirmText: '添加',
                success: (mRes) => {
                  if (mRes.confirm && mRes.content && mRes.content.trim()) {
                    const val = mRes.content.trim();
                    if (isNew) {
                      addKeyword({
                        type: 'product',
                        value: val,
                        alias: [],
                        enabled: true,
                      });
                    } else {
                      const gid = productGroups[pgRes.tapIndex].id;
                      addProductAlias(gid, val);
                    }
                    Taro.showToast({ title: '添加成功', icon: 'success', duration: 1000 });
                  }
                }
              });
            },
            fail: () => {}
          });
        } else {
          Taro.showModal({
            title: `添加${KEYWORD_TYPE_LABELS[selectedType]}`,
            editable: true,
            placeholderText: '请输入关键词',
            confirmText: '添加',
            success: (mRes) => {
              if (mRes.confirm && mRes.content && mRes.content.trim()) {
                addKeyword({
                  type: selectedType,
                  value: mRes.content.trim(),
                  alias: [],
                  enabled: true,
                });
                Taro.showToast({ title: '添加成功', icon: 'success', duration: 1000 });
              }
            }
          });
        }
      }
    });
  };

  const handleDeleteKeyword = (id: string, value: string) => {
    Taro.showModal({
      title: '删除关键词',
      content: `确定要删除"${value}"吗？`,
      confirmText: '删除',
      confirmColor: '#DC2626',
      success: (res) => {
        if (res.confirm) {
          deleteKeyword(id);
          Taro.showToast({ title: '已删除', icon: 'success', duration: 1000 });
        }
      }
    });
  };

  const handleAddAliasToGroup = (gid: string, gname: string) => {
    Taro.showModal({
      title: `为"${gname}"添加别名`,
      editable: true,
      placeholderText: '例如：X2Pro 旗舰版',
      confirmText: '添加',
      success: (mRes) => {
        if (mRes.confirm && mRes.content && mRes.content.trim()) {
          addProductAlias(gid, mRes.content.trim());
          Taro.showToast({ title: '别名已添加', icon: 'success', duration: 1000 });
        }
      }
    });
  };

  return (
    <View className={styles.page}>
      <View className={styles.summaryBanner}>
        <Text className={styles.bannerTitle}>预警订阅配置</Text>
        <Text className={styles.bannerSub}>精准配置监控范围，规则自动保存到本地</Text>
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
        <View className={styles.sectionCard}>
          <View className={styles.cardHeader}>
            <View className={styles.cardTitleRow}>
              <View className={classnames(styles.titleIcon, styles.kw)}>#</View>
              <Text className={styles.cardTitle}>产品别名组</Text>
            </View>
            <View className={styles.addBtn} onClick={handleAddKeyword}>
              <Text className={styles.addText}>+ 添加</Text>
            </View>
          </View>

          {productGroups.length === 0 ? (
            <View style={{ padding: 40, textAlign: 'center' }}>
              <Text style={{ fontSize: 26, color: '#94A3B8' }}>暂无产品，点击右上角添加</Text>
            </View>
          ) : (
            productGroups.map(group => {
              const aliasKws = keywords.filter(k => group.keywords.includes(k.id));
              const isExpanded = expandedGroups.has(group.id);
              const enabledCount = aliasKws.filter(k => k.enabled).length;
              return (
                <View key={group.id} className={styles.productGroupCard}>
                  <View className={styles.pgHeader} onClick={() => toggleGroupExpand(group.id)}>
                    <View className={styles.pgLeft}>
                      <View className={styles.pgCaret}>{isExpanded ? '▼' : '▶'}</View>
                      <View className={styles.pgInfo}>
                        <Text className={styles.pgName}>{group.name}</Text>
                        <Text className={styles.pgCount}>
                          共 {aliasKws.length} 个别名 · 启用 {enabledCount}
                        </Text>
                      </View>
                    </View>
                    <View className={styles.pgRight}>
                      <Switch
                        checked={group.enabled}
                        onChange={() => toggleProductGroup(group.id)}
                        color="#1E3A8A"
                      />
                    </View>
                  </View>

                  {isExpanded && (
                    <View className={styles.pgBody}>
                      {aliasKws.length === 0 ? (
                        <View style={{ padding: '20rpx 0', textAlign: 'center' }}>
                          <Text style={{ fontSize: 24, color: '#94A3B8' }}>该产品暂无别名</Text>
                        </View>
                      ) : (
                        aliasKws.map(kw => (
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
                            <View
                              className={styles.delBtn}
                              onClick={() => handleDeleteKeyword(kw.id, kw.value)}
                            >
                              <Text className={styles.delText}>×</Text>
                            </View>
                          </View>
                        ))
                      )}
                      <View
                        className={styles.addAliasBtn}
                        onClick={() => handleAddAliasToGroup(group.id, group.name)}
                      >
                        <Text className={styles.addAliasText}>+ 为该产品添加别名</Text>
                      </View>
                    </View>
                  )}
                </View>
              );
            })
          )}
        </View>

        <View className={styles.sectionCard}>
          <View className={styles.cardHeader}>
            <View className={styles.cardTitleRow}>
              <View className={classnames(styles.titleIcon, styles.kw)}>#</View>
              <Text className={styles.cardTitle}>品牌/竞品/高管词库</Text>
            </View>
          </View>

          {(['brand', 'competitor', 'executive'] as const).map(type => {
            const list = nonProductKeywords[type];
            if (!list || list.length === 0) return null;
            return (
              <View key={type} className={styles.kwCategoryGroup}>
                <View className={styles.catHeader}>
                  <Text className={styles.catName}>{KEYWORD_TYPE_LABELS[type]}</Text>
                  <Text className={styles.catCount}>
                    共 {list.length} 个，启用 {list.filter(k => k.enabled).length} 个
                  </Text>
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
                      <View className={styles.delBtn} onClick={() => handleDeleteKeyword(kw.id, kw.value)}>
                        <Text className={styles.delText}>×</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            );
          })}
        </View>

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
