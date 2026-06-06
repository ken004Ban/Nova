import React from 'react';
import { Text, Pressable, StyleSheet } from 'react-native';
import { COLORS, RADIUS } from '../theme/colors';
import { FONTS } from '../theme/typography';

interface HeatmapCellProps {
  date: number;
  rate: number | null;
  isToday: boolean;
  isFuture: boolean;
  onPress?: () => void;
}

function getCellColor(rate: number | null): string {
  if (rate === null) return COLORS.surface;
  if (rate >= 0.9) return COLORS.success;
  if (rate >= 0.7) return COLORS.accent;
  if (rate >= 0.4) return COLORS.warning;
  return COLORS.skip;
}

function getCellOpacity(rate: number | null): number {
  if (rate === null) return 1;
  if (rate >= 0.9) return 1;
  if (rate >= 0.7) return 0.6;
  if (rate >= 0.4) return 0.5;
  return 0.4;
}

export function HeatmapCell({ date, rate, isToday, isFuture, onPress }: HeatmapCellProps) {
  const backgroundColor = getCellColor(rate);
  const opacity = getCellOpacity(rate);

  return (
    <Pressable
      style={[
        styles.cell,
        { backgroundColor, opacity },
        isToday && styles.cellToday,
        isFuture && styles.cellFuture,
      ]}
      onPress={isFuture ? undefined : onPress}
      disabled={isFuture}
    >
      <Text style={[styles.label, isFuture && styles.labelFuture]}>
        {date}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cell: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 2,
  },
  cellToday: {
    borderWidth: 1.5,
    borderColor: COLORS.accent,
  },
  cellFuture: {
    opacity: 0.3,
  },
  label: {
    ...FONTS.labelSmall,
    color: COLORS.textPrimary,
    fontSize: 10,
  },
  labelFuture: {
    color: COLORS.textMuted,
  },
});
