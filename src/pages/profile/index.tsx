import React, { useState } from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import dayjs from 'dayjs';
import { MOCK_FEEDBACKS } from '@/data/feedbacks';
import styles from './index.module.scss';

interface NotifPref {
  id: string;
  title: string;
  desc: string;
  value: boolean;
}

interface MenuItem {
  key: string;
  icon: string;
  iconClass: string;
  title: string;
  subtitle?: string;
}

const ProfilePage: React.FC = () => {
  const user = {
    name: '李雪',
    role: '公关负责人',
    avatarInitial: '雪',
    lastActive: dayjs().subtract(2, 'hour').format('YYYY-MM-DD HH:mm')
  };

  const stats = {
    handled: 32,
    feedbacks: MOCK_FEEDBACKS.filter(f => f.member.name === user.name).length + 18,
    avgResponse: '12 分钟'
  };

  const [notifPrefs, setNotifPrefs] = useState<NotifPref[]>([
    { id: 'n1', title: '紧急事件强制推送', desc: '风险等级"紧急"的事件立即推送', value: true },
    { id: 'n2', title: '声音+震动提醒', desc: '收到推送时同时触发声音与震动', value: true },
    { id: 'n3', title: '夜间免打扰', desc: '23:00 - 07:00 仅紧急事件推送', value: true },
    { id: 'n4', title: '团队协同动态', desc: '团队成员反馈更新时推送', value: false },
  ]);

  const menuItems: MenuItem[] = [
    { key: 'schedule', icon: '日', iconClass: 'blue', title: '值守排班', subtitle: '下一班：06-20 北美时区' },
    { key: 'archive', icon: '档', iconClass: 'purple', title: '历史事件归档', subtitle: '已处理 128 条事件' },
    { key: 'team', icon: '团', iconClass: 'green', title: '团队成员管理', subtitle: '6 名成员，3 个角色' },
    { key: 'keyword', icon: '词', iconClass: 'orange', title: '敏感词库导入', subtitle: '从 Excel/CSV 批量导入' },
  ];

  const menuItems2: MenuItem[] = [
    { key: 'help', icon: '?', iconClass: 'gray', title: '使用帮助与 FAQ' },
    { key: 'feedback', icon: '反', iconClass: 'gray', title: '反馈建议' },
    { key: 'about', icon: '关', iconClass: 'gray', title: '关于我们' },
  ];

  const toggleNotif = (id: string) => {
    console.log('[ProfilePage] 切换通知设置:', id);
    setNotifPrefs(prev => prev.map(n => n.id === id ? { ...n, value: !n.value } : n));
    Taro.showToast({ title: '设置已更新', icon: 'none', duration: 800 });
  };

  const handleMenuClick = (item: MenuItem) => {
    console.log('[ProfilePage] 点击菜单项:', item.key);
    Taro.showToast({ title: `${item.title}功能开发中`, icon: 'none', duration: 1200 });
  };

  return (
    <View className={styles.page}>
      <View className={styles.profileHeader}>
        <View className={styles.userCard}>
          <View className={styles.avatar}>
            <Text>{user.avatarInitial}</Text>
          </View>
          <View className={styles.userInfo}>
            <Text className={styles.userName}>{user.name}</Text>
            <View className={styles.roleTag}>
              <Text className={styles.roleText}>{user.role}</Text>
            </View>
            <Text className={styles.lastActive}>上次活跃：{user.lastActive}</Text>
          </View>
          <View className={styles.editIcon} onClick={() => Taro.showToast({ title: '编辑资料', icon: 'none' })}>
            <Text className={styles.editText}>✎</Text>
          </View>
        </View>
      </View>

      <View className={styles.statsFloatCard}>
        <Text className={styles.floatTitle}>本月工作概览</Text>
        <View className={styles.statsRow}>
          <View className={styles.statItem}>
            <Text className={classnames(styles.statNum, styles.green)}>{stats.handled}</Text>
            <Text className={styles.statLabel}>处理事件</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statNum}>{stats.feedbacks}</Text>
            <Text className={styles.statLabel}>反馈条数</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={classnames(styles.statNum, styles.orange)}>{stats.avgResponse}</Text>
            <Text className={styles.statLabel}>平均响应</Text>
          </View>
        </View>
      </View>

      <View className={styles.content}>
        {/* 通知偏好 */}
        <View className={styles.notifCard}>
          <View className={styles.cardTitleRow}>
            <View className={styles.cardTitleIcon}>🔔</View>
            <Text className={styles.cardTitle}>通知偏好设置</Text>
          </View>
          {notifPrefs.map(n => (
            <View key={n.id} className={styles.notifItem}>
              <View className={styles.notifInfo}>
                <Text className={styles.notifTitle}>{n.title}</Text>
                <Text className={styles.notifDesc}>{n.desc}</Text>
              </View>
              <View
                className={classnames(styles.switchWrap, n.value && styles.on)}
                onClick={() => toggleNotif(n.id)}
              >
                <View className={classnames(styles.switchKnob, n.value && styles.on)} />
              </View>
            </View>
          ))}
        </View>

        {/* 菜单列表1 */}
        <View className={styles.menuCard}>
          {menuItems.map(item => (
            <View key={item.key} className={styles.menuItem} onClick={() => handleMenuClick(item)}>
              <View className={classnames(styles.menuIcon, styles[item.iconClass])}>
                <Text>{item.icon}</Text>
              </View>
              <View className={styles.menuContent}>
                <Text className={styles.menuTitle}>{item.title}</Text>
                {item.subtitle && <Text className={styles.menuSubtitle}>{item.subtitle}</Text>}
              </View>
              <Text className={styles.menuArrow}>›</Text>
            </View>
          ))}
        </View>

        {/* 菜单列表2 */}
        <View className={styles.menuCard}>
          {menuItems2.map(item => (
            <View key={item.key} className={styles.menuItem} onClick={() => handleMenuClick(item)}>
              <View className={classnames(styles.menuIcon, styles[item.iconClass])}>
                <Text>{item.icon}</Text>
              </View>
              <View className={styles.menuContent}>
                <Text className={styles.menuTitle}>{item.title}</Text>
              </View>
              <Text className={styles.menuArrow}>›</Text>
            </View>
          ))}
        </View>

        {/* App 信息 */}
        <View className={styles.appInfo}>
          <Text className={styles.appName}>NovaTech 海外舆情预警</Text>
          <Text className={styles.appVersion}>版本 v1.0.0 (Build 20260619)</Text>
        </View>
      </View>
    </View>
  );
};

export default ProfilePage;
