import React from 'react';
import { View, Text } from '@tarojs/components';
import { RiskLevel, RISK_LEVEL_LABELS } from '@/types';
import styles from './index.module.scss';

interface RiskTagProps {
  level: RiskLevel;
  size?: 'sm' | 'md';
}

const RiskTag: React.FC<RiskTagProps> = ({ level, size = 'md' }) => {
  const label = RISK_LEVEL_LABELS[level];
  return (
    <View className={`${styles.riskTag} ${styles[level]} ${size === 'sm' ? styles.sm : ''}`}>
      {level === 'high' && <View className={styles.pulseDot} />}
      <Text className={styles.text}>{label}</Text>
    </View>
  );
};

export default RiskTag;
