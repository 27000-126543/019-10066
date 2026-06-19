import React from 'react';
import { View, Text } from '@tarojs/components';
import dayjs from 'dayjs';
import { FeedbackItemData } from '@/types';
import StatusBadge from '@/components/StatusBadge';
import styles from './index.module.scss';

interface FeedbackItemProps {
  feedback: FeedbackItemData;
}

const roleColors: Record<string, string> = {
  pr: '#8B5CF6',
  legal: '#EF4444',
  business: '#10B981',
  admin: '#6366F1'
};

const FeedbackItem: React.FC<FeedbackItemProps> = ({ feedback }) => {
  const { member, status, comment, createdAt } = feedback;
  const color = roleColors[member.role] || '#6B7280';
  const timeStr = dayjs(createdAt).format('MM-DD HH:mm');

  return (
    <View className={styles.item}>
      <View className={styles.header}>
        <View className={styles.userInfo}>
          <View className={styles.avatar} style={{ backgroundColor: color }}>
            <Text className={styles.avatarText}>{member.avatarInitial}</Text>
          </View>
          <View className={styles.userMeta}>
            <Text className={styles.userName}>{member.name}</Text>
            <Text className={styles.userRole}>{member.roleLabel}</Text>
          </View>
        </View>
        <Text className={styles.timeText}>{timeStr}</Text>
      </View>
      <View className={styles.statusRow}>
        <StatusBadge status={status} size="sm" />
      </View>
      <View className={styles.commentBox}>
        <Text className={styles.commentText}>{comment}</Text>
      </View>
    </View>
  );
};

export default FeedbackItem;
