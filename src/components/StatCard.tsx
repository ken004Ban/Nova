import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS } from '../theme/colors';
import { FONTS } from '../theme/typography';

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  color?: string;
}

export function StatCard({ label, value, unit, color = COLORS.accent }: StatCardProps) {
  return (
    <View style={styles.container}>
      <Text style={[styles.value, { color }]}>
        {value}
        {unit && <Text style={styles.unit}>{unit}</Text>}
      </Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surfaceRaised,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '48%',
  },
  value: {
    ...FONTS.heading2,
    marginBottom: SPACING.xs,
  },
  unit: {
    ...FONTS.bodySmall,
    color: COLORS.textSecondary,
  },
  label: {
    ...FONTS.labelSmall,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
