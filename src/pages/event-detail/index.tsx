import React, { useState, useMemo } from 'react';
import { View, Text, Textarea } from '@tarojs/components';
import Taro, { useRouter, useDidShow } from '@tarojs/taro';
import dayjs from 'dayjs';
import classnames from 'classnames';
import { useAppStore } from '@/store';
import { EventStatus, EVENT_STATUS_LABELS, RISK_LEVEL_LABELS, ALERT_TYPE_LABELS } from '@/types';
import FeedbackItem from '@/components/FeedbackItem';
import StatusBadge from '@/components/StatusBadge';
import KeywordChip from '@/components/KeywordChip';
import styles from './index.module.scss';

const STATUSES: { key: EventStatus; label: string }[] = [
  { key: 'observe', label: EVENT_STATUS_LABELS.observe },
  { key: 'prepare_response', label: EVENT_STATUS_LABELS.prepare_response },
  { key: 'contact_local', label: EVENT_STATUS_LABELS.contact_local },
  { key: 'resolved', label: EVENT_STATUS_LABELS.resolved },
];

const EventDetailPage: React.FC = () => {
  const router = useRouter();
  const events = useAppStore(s => s.events);
  const getFeedbacksForEvent = useAppStore(s => s.getFeedbacksForEvent);
  const addFeedback = useAppStore(s => s.addFeedback);
  const markEventRead = useAppStore(s => s.markEventRead);

  const eventId = router.params.id || events[0]?.id;

  const [selectedStatus, setSelectedStatus] = useState<EventStatus | ''>('');
  const [comment, setComment] = useState('');
  const [sourcesExpanded, setSourcesExpanded] = useState(false);

  const event = useMemo(() => {
    return events.find(e => e.id === eventId) || events[0];
  }, [events, eventId]);

  const feedbacks = useMemo(() => {
    return event ? getFeedbacksForEvent(event.id) : [];
  }, [event, getFeedbacksForEvent]);

  useDidShow(() => {
    if (!event) return;
    console.log('[EventDetail] 加载事件详情:', eventId, '标题:', event.title);
    if (event.currentStatus) {
      setSelectedStatus(event.currentStatus);
    }
    if (!event.isRead) {
      markEventRead(event.id);
    }
  });

  const handleSubmit = () => {
    if (!selectedStatus) {
      Taro.showToast({ title: '请选择处理状态', icon: 'none' });
      return;
    }
    if (!comment.trim()) {
      Taro.showToast({ title: '请输入处理依据', icon: 'none' });
      return;
    }
    if (!event) return;
    console.log('[EventDetail] 提交反馈:', { status: selectedStatus, comment });
    Taro.showLoading({ title: '提交中...' });
    addFeedback(event.id, selectedStatus, comment.trim());
    setTimeout(() => {
      Taro.hideLoading();
      Taro.showToast({ title: '反馈已提交', icon: 'success' });
      setComment('');
    }, 500);
  };

  const handleSourceClick = (url: string, title: string) => {
    console.log('[EventDetail] 复制源链接:', title, url);
    Taro.setClipboardData({
      data: url,
      success: () => Taro.showToast({ title: '链接已复制', icon: 'success' })
    });
  };

  if (!event) {
    return (
      <View className={styles.page} style={{ padding: 80, textAlign: 'center' }}>
        <Text style={{ fontSize: 28, color: '#94A3B8' }}>事件不存在</Text>
      </View>
    );
  }

  const heatColor = event.heat >= 80 ? 'high' : event.heat >= 60 ? 'medium' : 'low';
  const visibleSources = sourcesExpanded ? event.sourceLinks : event.sourceLinks.slice(0, 2);

  return (
    <View className={styles.page}>
      <View className={classnames(styles.riskBanner, styles[event.riskLevel])}>
        <View className={styles.bannerTop}>
          <View className={styles.pulseBadge}>
            {event.riskLevel === 'high' && <View className={styles.pulseDot} />}
            <Text className={styles.pulseText}>{RISK_LEVEL_LABELS[event.riskLevel]}事件</Text>
          </View>
          <Text className={styles.eventId}>ID: {event.id.toUpperCase()}</Text>
        </View>
        <Text className={styles.eventTitle}>{event.title}</Text>
        <View className={styles.metaRow}>
          <View className={styles.metaItem}>
            <Text className={styles.metaLabel}>始发:</Text>
            <Text className={styles.metaValue}>{event.sourcePlatform}</Text>
          </View>
          <View className={styles.metaItem}>
            <Text className={styles.metaLabel}>市场:</Text>
            <Text className={styles.metaValue}>{event.market}</Text>
          </View>
          <View className={styles.metaItem}>
            <Text className={styles.metaLabel}>类型:</Text>
            <Text className={styles.metaValue}>{ALERT_TYPE_LABELS[event.alertType]}</Text>
          </View>
          <View className={styles.metaItem}>
            <Text className={styles.metaLabel}>首发:</Text>
            <Text className={styles.metaValue}>{dayjs(event.createdAt).format('MM-DD HH:mm')}</Text>
          </View>
        </View>
      </View>

      <View className={styles.content}>
        <View className={styles.heatSection}>
          <View className={styles.heatTopRow}>
            <Text className={styles.heatLabel}>舆情热度指数</Text>
            <Text className={classnames(styles.heatNum, styles[heatColor])}>{event.heat}</Text>
          </View>
          <View className={styles.heatTrack}>
            <View
              className={classnames(styles.heatFill, styles[heatColor])}
              style={{ width: `${Math.min(100, event.heat)}%` }}
            />
          </View>
          <View className={styles.heatDetailRow}>
            <View className={styles.heatCell}>
              <Text className={styles.hNum}>{event.sourceLinks.length}</Text>
              <Text className={styles.hLabel}>原始来源</Text>
            </View>
            <View className={styles.heatCell}>
              <Text className={styles.hNum}>{event.spreadPlatforms.length}</Text>
              <Text className={styles.hLabel}>扩散平台</Text>
            </View>
            <View className={styles.heatCell}>
              <Text className={styles.hNum}>{event.feedbackCount}</Text>
              <Text className={styles.hLabel}>反馈数</Text>
            </View>
            <View className={styles.heatCell}>
              <Text className={styles.hNum}>{event.matchedKeywords.length}</Text>
              <Text className={styles.hLabel}>命中词</Text>
            </View>
          </View>
        </View>

        <View className={styles.detailCard}>
          <View className={styles.cardHead}>
            <View className={styles.headLeft}>
              <View className={classnames(styles.headIcon, styles.sp)}>→</View>
              <Text className={styles.headTitle}>扩散路径</Text>
            </View>
          </View>
          <View className={styles.platformChain}>
            <View className={styles.platNode}>
              <View className={styles.platDot} />
              <Text className={styles.platName}>{event.sourcePlatform}（首发）</Text>
            </View>
            {event.spreadPlatforms.map((p, idx) => (
              <View key={idx} className={styles.platNode}>
                <View className={styles.platDot} />
                <Text className={styles.platName}>{p}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.detailCard}>
          <View className={styles.cardHead}>
            <View className={styles.headLeft}>
              <View className={classnames(styles.headIcon, styles.kp)}>!</View>
              <Text className={styles.headTitle}>主要质疑点</Text>
            </View>
            <Text className={styles.headExtra}>共 {event.keyPoints.length} 条</Text>
          </View>
          <View className={styles.kpList}>
            {event.keyPoints.map((kp, idx) => (
              <View key={idx} className={styles.kpItem}>
                <View className={styles.kpDot}>{idx + 1}</View>
                <Text className={styles.kpText}>{kp}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.detailCard}>
          <View className={styles.cardHead}>
            <View className={styles.headLeft}>
              <View className={classnames(styles.headIcon, styles.sl)}>#</View>
              <Text className={styles.headTitle}>匹配关键词</Text>
            </View>
          </View>
          <View style={{ display: 'flex', flexWrap: 'wrap', gap: '16rpx' }}>
            {event.matchedKeywords.map((kw, idx) => (
              <KeywordChip key={idx} text={kw} size="md" type="product" />
            ))}
          </View>
        </View>

        <View className={styles.detailCard}>
          <View className={styles.cardHead}>
            <View className={styles.headLeft}>
              <View className={classnames(styles.headIcon, styles.src)}>🔗</View>
              <Text className={styles.headTitle}>原始链接摘要</Text>
            </View>
            <View className={styles.toggleBtn} onClick={() => setSourcesExpanded(!sourcesExpanded)}>
              <Text className={styles.toggleText}>
                {sourcesExpanded ? '收起' : `展开全部 (${event.sourceLinks.length})`}
              </Text>
            </View>
          </View>
          {visibleSources.map(src => (
            <View key={src.id} className={styles.sourceItem}>
              <View className={styles.srcHeader}>
                <Text className={styles.srcPlat}>{src.platform}</Text>
                <Text className={styles.srcTime}>{dayjs(src.postedAt).format('MM-DD HH:mm')}</Text>
              </View>
              <Text className={styles.srcTitle}>{src.title}</Text>
              <Text className={styles.srcSummary}>{src.summary}</Text>
              <View
                className={styles.srcUrl}
                onClick={() => handleSourceClick(src.url, src.title)}
              >
                <Text className={styles.srcUrlText}>🔗 复制链接核对</Text>
              </View>
            </View>
          ))}
          {!sourcesExpanded && event.sourceLinks.length > 2 && (
            <View className={styles.moreHintRow} onClick={() => setSourcesExpanded(true)}>
              <Text className={styles.moreHint}>
                还有 {event.sourceLinks.length - 2} 条原始链接，点击展开查看 →
              </Text>
            </View>
          )}
        </View>

        <View className={styles.detailCard}>
          <View className={styles.cardHead}>
            <View className={styles.headLeft}>
              <View className={classnames(styles.headIcon, styles.fb)}>💬</View>
              <Text className={styles.headTitle}>团队协同反馈</Text>
            </View>
            <Text className={styles.headExtra}>{feedbacks.length} 条记录</Text>
          </View>
          {feedbacks.length === 0 ? (
            <View style={{ padding: '48rpx 0', textAlign: 'center' }}>
              <Text style={{ fontSize: '28rpx', color: '#94A3B8' }}>暂无反馈记录，快来发表第一条吧</Text>
            </View>
          ) : (
            feedbacks.map(fb => (
              <FeedbackItem key={fb.id} feedback={fb} />
            ))
          )}
        </View>

      </View>

      <View className={styles.actionBar}>
        <Text className={styles.barLabel}>选择处理状态并留言说明依据</Text>
        <View className={styles.statusBtns}>
          {STATUSES.map(s => (
            <View
              key={s.key}
              className={classnames(styles.statusBtn, selectedStatus === s.key && styles.active)}
              onClick={() => setSelectedStatus(s.key)}
            >
              <Text className={styles.sbText}>{s.label}</Text>
            </View>
          ))}
        </View>
        <View className={styles.inputRow}>
          <Textarea
            className={styles.commentInput}
            value={comment}
            onInput={e => setComment(e.detail.value)}
            placeholder="请输入处理依据，如：已与法务确认，建议先发声明..."
            maxlength={200}
            autoHeight
          />
        </View>
        <View className={styles.submitBtn} onClick={handleSubmit}>
          <Text className={styles.sbText}>提交反馈</Text>
        </View>
      </View>
    </View>
  );
};

export default EventDetailPage;
