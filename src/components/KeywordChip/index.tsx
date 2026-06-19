import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';

type ChipType = 'default' | 'brand' | 'product' | 'competitor' | 'executive' | 'market' | 'alert';

interface KeywordChipProps {
  text: string;
  type?: ChipType;
  size?: 'sm' | 'md';
  onClick?: () => void;
  closable?: boolean;
}

const KeywordChip: React.FC<KeywordChipProps> = ({ text, type = 'default', size = 'sm', onClick, closable }) => {
  return (
    <View
      className={`${styles.chip} ${styles[type]} ${size === 'sm' ? styles.sm : styles.md} ${onClick ? styles.clickable : ''}`}
      onClick={onClick}
    >
      <Text className={styles.text}>{text}</Text>
      {closable && <Text className={styles.closeIcon}>×</Text>}
    </View>
  );
};

export default KeywordChip;
