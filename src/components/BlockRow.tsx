import React from 'react';
import {
  View,
  Text,
  Pressable,
  TextInput,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { COLORS, SPACING, RADIUS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import { CATEGORY_THEMES, type Category } from '../theme/categories';
import type { BlockStatus } from '../db/database';
import type { RoutineBlock } from '../data/routineBlocks';

interface BlockRowProps {
  block: RoutineBlock;
  status: BlockStatus;
  isExpanded: boolean;
  onToggle: () => void;
  onExpand: () => void;
}

function StatusBadge({ status }: { status: BlockStatus }) {
  if (status === 'pending') return null;

  const isDone = status === 'completed';
  return (
    <View
      style={[
        styles.badge,
        isDone ? styles.badgeDone : styles.badgeSkipped,
      ]}
    >
      <Text style={[styles.badgeText, isDone ? styles.badgeTextDone : styles.badgeTextSkipped]}>
        {isDone ? '✓ Done' : '— Skipped'}
      </Text>
    </View>
  );
}

export function BlockRow({ block, status, isExpanded, onToggle, onExpand }: BlockRowProps) {
  const categoryTheme = CATEGORY_THEMES[block.category];

  const scaleAnim = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleAnim.value }],
  }));

  const handleLongPress = () => {
    scaleAnim.value = withSpring(0.95, { damping: 10 }, () => {
      scaleAnim.value = withSpring(1);
    });
    onToggle();
  };

  const handlePress = () => {
    onExpand();
  };

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <View style={styles.timeColumn}>
        <Text style={styles.timeText}>{block.startTime}</Text>
        <View style={styles.timeLine} />
      </View>

      <View
        style={[
          styles.iconCircle,
          { backgroundColor: categoryTheme.softBg },
        ]}
      >
        <Ionicons
          name={block.icon as any}
          size={22}
          color={categoryTheme.color}
        />
      </View>

      <Pressable style={styles.card} onPress={handlePress} onLongPress={handleLongPress}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {block.title}
            </Text>
            <StatusBadge status={status} />
          </View>
          <Text style={styles.cardDuration}>{block.duration}</Text>
        </View>

        {isExpanded && (
          <View style={styles.expandedSection}>
            <Text style={styles.detailText}>{block.detail}</Text>
            <TextInput
              style={styles.noteInput}
              placeholder="Add a note..."
              placeholderTextColor={COLORS.textMuted}
            />
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
    paddingRight: SPACING.lg,
  },
  timeColumn: {
    width: 44,
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  timeText: {
    ...FONTS.mono,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  timeLine: {
    flex: 1,
    width: 1,
    backgroundColor: COLORS.border,
    minHeight: 20,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
    marginTop: -2,
  },
  card: {
    flex: 1,
    backgroundColor: COLORS.surfaceRaised,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
  },
  cardHeader: {
    gap: 4,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    ...FONTS.body,
    fontWeight: '500',
    color: COLORS.textPrimary,
    flex: 1,
    marginRight: SPACING.sm,
  },
  cardDuration: {
    ...FONTS.bodySmall,
    color: COLORS.textMuted,
  },
  badge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  badgeDone: {
    backgroundColor: COLORS.successSoft,
  },
  badgeSkipped: {
    backgroundColor: COLORS.skipSoft,
  },
  badgeText: {
    ...FONTS.labelSmall,
    fontSize: 10,
  },
  badgeTextDone: {
    color: COLORS.success,
  },
  badgeTextSkipped: {
    color: COLORS.skip,
  },
  expandedSection: {
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  detailText: {
    ...FONTS.bodySmall,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  noteInput: {
    ...FONTS.body,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
    marginTop: SPACING.xs,
  },
});
