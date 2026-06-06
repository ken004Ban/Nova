import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';
import { COLORS, SPACING, RADIUS } from '../theme/colors';

interface WeeklyBarChartProps {
  data: { label: string; value: number }[];
  height?: number;
}

function getBarColor(value: number): string {
  if (value >= 0.7) return COLORS.success;
  if (value >= 0.4) return COLORS.warning;
  return COLORS.skip;
}

export function WeeklyBarChart({ data, height = 160 }: WeeklyBarChartProps) {
  const barWidth = 28;
  const barGap = 8;
  const chartWidth = data.length * (barWidth + barGap) + SPACING.lg * 2 - barGap;
  const maxBarHeight = height - 48;

  return (
    <View style={styles.container}>
      <Svg width={chartWidth} height={height}>
        {data.map((item, index) => {
          const barHeight = Math.max(item.value * maxBarHeight, 2);
          const x = SPACING.lg + index * (barWidth + barGap);
          const barY = height - 36 - barHeight;
          const labelY = height - 12;
          const valueY = barY - 6;

          return (
            <React.Fragment key={index}>
              <SvgText
                x={x + barWidth / 2}
                y={valueY + 4}
                fill={COLORS.textSecondary}
                fontSize={10}
                textAnchor="middle"
              >
                {Math.round(item.value * 100)}%
              </SvgText>
              <Rect
                x={x}
                y={barY}
                width={barWidth}
                height={barHeight}
                rx={4}
                ry={4}
                fill={getBarColor(item.value)}
              />
              <SvgText
                x={x + barWidth / 2}
                y={labelY}
                fill={COLORS.textMuted}
                fontSize={10}
                textAnchor="middle"
              >
                {item.label}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surfaceRaised,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
  },
});
