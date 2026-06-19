import React from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';
import { EventItem, ALERT_TYPE_LABELS } from '@/types';
import RiskTag from '@/components/RiskTag';
import StatusBadge from '@/components/StatusBadge';
import KeywordChip from '@/components/KeywordChip';
import styles from './index.module.scss';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

interface EventCardProps {
  event: EventItem;
  showDetail?: boolean;
}

const EventCard: React.FC<EventCardProps> = ({ event, showDetail = true }) => {
  const handleClick = () => {
    console.log('[EventCard] 点击事件卡片:', event.id);
    Taro.navigateTo({
      url: `/pages/event-detail/index?id=${event.id}`
    });
  };

  const timeAgo = dayjs(event.createdAt).fromNow();
  const heatWidth = Math.min(100, Math.max(10, event.heat));
  const heatColor = event.heat >= 80 ? 'high' : event.heat >= 60 ? 'medium' : 'low';

  return (
    <View
      className={`${styles.card} ${!event.isRead ? styles.unread : ''}`}
      onClick={handleClick}
    >
      <View className={styles.cardHeader}>
        <View className={styles.headerLeft}>
          <RiskTag level={event.riskLevel} />
          <View className={styles.alertType}>
            <Text className={styles.alertTypeText}>
              {ALERT_TYPE_LABELS[event.alertType]}
            </Text>
          </View>
        </View>
        <View className={styles.headerRight}>
          <Text className={styles.timeText}>{timeAgo}</Text>
        </View>
      </View>

      <Text className={styles.title}>{event.title}</Text>

      {showDetail && (
        <>
          <View className={styles.metaRow}>
            <View className={styles.metaItem}>
              <Text className={styles.metaLabel}>始发平台:</Text>
              <Text className={styles.metaValue}>{event.sourcePlatform}</Text>
            </View>
            <View className={styles.metaItem}>
              <Text className={styles.metaLabel}>市场:</Text>
              <Text className={styles.metaValue}>{event.market}</Text>
            </View>
          </View>

          <View className={styles.section}>
            <View className={styles.sectionLabelRow}>
              <Text className={styles.sectionLabel}>扩散至</Text>
              <Text className={styles.sectionCount}>{event.spreadPlatforms.length} 个平台</Text>
            </View>
            <ScrollView scrollX className={styles.platformsScroll} enableFlex>
              <View className={styles.platformsWrap}>
                {event.spreadPlatforms.map((p, idx) => (
                  <Text key={idx} className={styles.platformTag}>{p}</Text>
                ))}
              </View>
            </ScrollView>
          </View>

          <View className={styles.section}>
            <Text className={styles.sectionLabel}>主要质疑点</Text>
            {event.keyPoints.slice(0, 2).map((point, idx) => (
              <View key={idx} className={styles.keyPoint}>
                <View className={styles.keyPointDot} />
                <Text className={styles.keyPointText}>{point}</Text>
              </View>
            ))}
            {event.keyPoints.length > 2 && (
              <Text className={styles.moreHint}>还有 {event.keyPoints.length - 2} 条...点击查看</Text>
            )}
          </View>

          <View className={styles.heatSection}>
            <View className={styles.heatLabelRow}>
              <Text className={styles.heatLabel}>舆情热度</Text>
              <Text className={`${styles.heatValue} ${styles[heatColor]}`}>{event.heat}</Text>
            </View>
            <View className={styles.heatTrack}>
              <View
                className={`${styles.heatBar} ${styles[heatColor]}`}
                style={{ width: `${heatWidth}%` }}
              />
            </View>
          </View>
        </>
      )}

      <View className={styles.keywordsRow}>
        {event.matchedKeywords.slice(0, 4).map((kw, idx) => (
          <KeywordChip key={idx} text={kw} size="sm" type="product" />
        ))}
        {event.matchedKeywords.length > 4 && (
          <KeywordChip text={`+${event.matchedKeywords.length - 4}`} size="sm" />
        )}
      </View>

      <View className={styles.cardFooter}>
        <StatusBadge status={event.currentStatus} size="sm" />
        <View className={styles.footerRight}>
          <View className={styles.commentBadge}>
            <Text className={styles.commentCount}>{event.feedbackCount}</Text>
            <Text className={styles.commentLabel}>条反馈</Text>
          </View>
          <Text className={styles.arrowText}>查看详情 ›</Text>
        </View>
      </View>
    </View>
  );
};

export default EventCard;
