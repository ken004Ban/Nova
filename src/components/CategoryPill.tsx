import React from 'react';
import { Text, Pressable, StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS } from '../theme/colors';
import { FONTS } from '../theme/typography';

interface CategoryPillProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
}

export function CategoryPill({ label, isActive, onPress }: CategoryPillProps) {
  return (
    <Pressable
      style={[styles.pill, isActive && styles.pillActive]}
      onPress={onPress}
    >
      <Text style={[styles.label, isActive && styles.labelActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    backgroundColor: COLORS.surfaceRaised,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    marginRight: SPACING.sm,
  },
  pillActive: {
    backgroundColor: COLORS.accent,
  },
  label: {
    ...FONTS.labelSmall,
    color: COLORS.textSecondary,
  },
  labelActive: {
    color: COLORS.textPrimary,
  },
});
