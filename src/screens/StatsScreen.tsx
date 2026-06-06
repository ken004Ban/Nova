import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import {
  format,
  subDays,
} from 'date-fns';
import { COLORS, SPACING, RADIUS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import {
  getCurrentStreak,
  getBestStreak,
  getCompletionRatesForRange,
  getDayLog,
} from '../db/database';
import { ROUTINE_BLOCKS } from '../data/routineBlocks';
import { StatCard } from '../components/StatCard';
import { WeeklyBarChart } from '../components/WeeklyBarChart';
import { ALL_CATEGORIES, CATEGORY_THEMES } from '../theme/categories';

function getMotivationalMessage(streak: number): string {
  if (streak === 0) return 'Start today — every expert was once a beginner.';
  if (streak <= 3) return 'Great start. Momentum is building.';
  if (streak <= 6) return "You're building a real habit now.";
  if (streak <= 13) return 'One week strong. This is becoming who you are.';
  if (streak <= 29) return 'Two weeks of discipline. Remarkable.';
  return '30+ days. You have mastered the routine.';
}

export default function StatsScreen() {
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [weeklyData, setWeeklyData] = useState<{ label: string; value: number }[]>([]);
  const [weeklyAvg, setWeeklyAvg] = useState(0);
  const [totalDaysTracked, setTotalDaysTracked] = useState(0);
  const [categoryAverages, setCategoryAverages] = useState<
    Record<string, number>
  >({});

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      const [streak, best] = await Promise.all([
        getCurrentStreak(),
        getBestStreak(),
      ]);
      setCurrentStreak(streak);
      setBestStreak(best);

      const today = new Date();
      const weekAgo = subDays(today, 6);
      const weekStart = format(weekAgo, 'yyyy-MM-dd');
      const weekEnd = format(today, 'yyyy-MM-dd');

      const weekRates = await getCompletionRatesForRange(weekStart, weekEnd);

      const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const days: { label: string; value: number }[] = [];
      let total = 0;
      let count = 0;

      const currentMonday = (() => {
        const d = new Date();
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        const monday = new Date(d.setDate(diff));
        return format(monday, 'yyyy-MM-dd');
      })();

      for (let i = 0; i < 7; i++) {
        const date = new Date(currentMonday + 'T12:00:00');
        date.setDate(date.getDate() + i);
        const dateStr = format(date, 'yyyy-MM-dd');
        const rate = weekRates[dateStr] ?? 0;
        days.push({ label: labels[i], value: rate });
        total += rate;
        count++;
      }

      setWeeklyData(days);
      setWeeklyAvg(count > 0 ? total / count : 0);

      const totalDates = Object.keys(weekRates).length;
      setTotalDaysTracked(totalDates);

      const catAverages: Record<string, number> = {};
      const last30DaysStart = format(subDays(today, 30), 'yyyy-MM-dd');
      const last30Rates = await getCompletionRatesForRange(
        last30DaysStart,
        weekEnd,
      );

      for (const cat of ALL_CATEGORIES) {
        const catBlocks = ROUTINE_BLOCKS.filter(
          (b) => b.category === cat,
        ).map((b) => b.id);
        if (catBlocks.length === 0) continue;

        let catTotal = 0;
        let catCompleted = 0;

        for (const date of Object.keys(last30Rates)) {
          try {
            const log = await getDayLog(date);
            for (const blockId of catBlocks) {
              if (log[blockId] === 'completed') catCompleted++;
              catTotal++;
            }
          } catch {
            // skip
          }
        }

        catAverages[cat] =
          catTotal > 0 ? catCompleted / catTotal : 0;
      }
      setCategoryAverages(catAverages);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.screenTitle}>Statistics</Text>

        <View style={styles.motivationalBanner}>
          <Text style={styles.motivationalText}>
            {getMotivationalMessage(currentStreak)}
          </Text>
        </View>

        <View style={styles.metricsRow}>
          <StatCard
            label="Current Streak"
            value={currentStreak}
            unit=" days"
            color={COLORS.success}
          />
          <StatCard
            label="Best Streak"
            value={bestStreak}
            unit=" days"
            color={COLORS.accent}
          />
        </View>
        <View style={styles.metricsRow}>
          <StatCard
            label="This Week"
            value={Math.round(weeklyAvg * 100)}
            unit="%"
            color={COLORS.warning}
          />
          <StatCard
            label="Total Days"
            value={totalDaysTracked}
            unit=" days"
            color={COLORS.textSecondary}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Weekly Overview</Text>
          <WeeklyBarChart data={weeklyData} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Category Breakdown (30 days)</Text>
          <View style={styles.categoryList}>
            {ALL_CATEGORIES.map((cat) => {
              const avg = categoryAverages[cat] ?? 0;
              const theme = CATEGORY_THEMES[cat];
              return (
                <View key={cat} style={styles.categoryRow}>
                  <View style={styles.categoryHeader}>
                    <View
                      style={[
                        styles.categoryDot,
                        { backgroundColor: theme.color },
                      ]}
                    />
                    <Text style={styles.categoryLabel}>{theme.label}</Text>
                  </View>
                  <View style={styles.categoryBarTrack}>
                    <View
                      style={[
                        styles.categoryBarFill,
                        {
                          width: `${avg * 100}%`,
                          backgroundColor: theme.color,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.categoryPct}>
                    {Math.round(avg * 100)}%
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.xxl,
  },
  screenTitle: {
    ...FONTS.heading1,
    color: COLORS.textPrimary,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.lg,
  },
  motivationalBanner: {
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.accentSoft,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  motivationalText: {
    ...FONTS.body,
    color: COLORS.accent,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  metricsRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  section: {
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.xl,
  },
  sectionTitle: {
    ...FONTS.heading2,
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  categoryList: {
    backgroundColor: COLORS.surfaceRaised,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 90,
    gap: SPACING.sm,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  categoryLabel: {
    ...FONTS.bodySmall,
    color: COLORS.textPrimary,
  },
  categoryBarTrack: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.surface,
    borderRadius: 4,
    overflow: 'hidden',
  },
  categoryBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  categoryPct: {
    ...FONTS.labelSmall,
    color: COLORS.textMuted,
    width: 40,
    textAlign: 'right',
  },
});
