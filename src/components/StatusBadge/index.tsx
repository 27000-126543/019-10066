import React from 'react';
import { View, Text } from '@tarojs/components';
import { EventStatus, EVENT_STATUS_LABELS } from '@/types';
import styles from './index.module.scss';

interface StatusBadgeProps {
  status: EventStatus;
  size?: 'sm' | 'md';
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const label = EVENT_STATUS_LABELS[status];
  return (
    <View className={`${styles.statusBadge} ${styles[status]} ${size === 'sm' ? styles.sm : ''}`}>
      <Text className={styles.text}>{label}</Text>
    </View>
  );
};

export default StatusBadge;
