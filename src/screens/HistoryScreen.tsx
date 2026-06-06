import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  subMonths,
  addMonths,
  isSameDay,
  isFuture,
  startOfWeek,
  endOfWeek,
} from 'date-fns';
import { COLORS, SPACING, RADIUS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import {
  getCompletionRatesForRange,
  getDayLog,
} from '../db/database';
import { ROUTINE_BLOCKS } from '../data/routineBlocks';
import { useRoutineStore } from '../store/routineStore';
import { HeatmapCell } from '../components/HeatmapCell';
import { ALL_CATEGORIES, CATEGORY_THEMES, type Category } from '../theme/categories';
import type { BlockStatus, DayLog as DayLogType } from '../db/database';

const WEEKDAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function HistoryScreen() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [rates, setRates] = useState<Record<string, number>>({});
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [selectedDayLog, setSelectedDayLog] = useState<DayLogType | null>(null);

  const setSelectedDate = useRoutineStore((s) => s.setSelectedDate);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  useEffect(() => {
    const startStr = format(calStart, 'yyyy-MM-dd');
    const endStr = format(calEnd, 'yyyy-MM-dd');
    getCompletionRatesForRange(startStr, endStr).then(setRates).catch(console.error);
  }, [currentMonth]);

  const handlePrevMonth = useCallback(() => {
    setCurrentMonth((m) => subMonths(m, 1));
    setSelectedDay(null);
    setSelectedDayLog(null);
  }, []);

  const handleNextMonth = useCallback(() => {
    setCurrentMonth((m) => addMonths(m, 1));
    setSelectedDay(null);
    setSelectedDayLog(null);
  }, []);

  const handleDayPress = useCallback(
    async (date: Date) => {
      const dateStr = format(date, 'yyyy-MM-dd');
      if (isFuture(date)) return;

      setSelectedDay(dateStr);
      try {
        const log = await getDayLog(dateStr);
        setSelectedDayLog(log);
      } catch (error) {
        console.error('Failed to load day log:', error);
      }
    },
    [],
  );

  const handleViewDay = useCallback(() => {
    if (selectedDay) {
      setSelectedDate(selectedDay);
    }
  }, [selectedDay, setSelectedDate]);

  const today = new Date();
  const todayStr = format(today, 'yyyy-MM-dd');

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.monthHeader}>
          <Pressable onPress={handlePrevMonth} style={styles.chevron}>
            <Text style={styles.chevronText}>{'<'}</Text>
          </Pressable>
          <Text style={styles.monthTitle}>
            {format(currentMonth, 'MMMM yyyy')}
          </Text>
          <Pressable onPress={handleNextMonth} style={styles.chevron}>
            <Text style={styles.chevronText}>{'>'}</Text>
          </Pressable>
        </View>

        <View style={styles.heatmap}>
          <View style={styles.weekdayRow}>
            {WEEKDAY_HEADERS.map((day) => (
              <View key={day} style={styles.weekdayCell}>
                <Text style={styles.weekdayText}>{day}</Text>
              </View>
            ))}
          </View>

          <View style={styles.calendarGrid}>
            {days.map((day, index) => {
              const dateStr = format(day, 'yyyy-MM-dd');
              const rate = rates[dateStr] ?? null;
              const isTodayDay = dateStr === todayStr;
              const isFutureDay = isFuture(day);

              // Only show days from current month with color
              const isCurrentMonth =
                day.getMonth() === currentMonth.getMonth();

              return (
                <View key={index} style={styles.cellWrapper}>
                  {isCurrentMonth && (
                    <HeatmapCell
                      date={day.getDate()}
                      rate={rate}
                      isToday={isTodayDay}
                      isFuture={isFutureDay}
                      onPress={() => handleDayPress(day)}
                    />
                  )}
                </View>
              );
            })}
          </View>
        </View>

        {selectedDay && selectedDayLog && (
          <View style={styles.dayDetail}>
            <View style={styles.dayDetailHeader}>
              <Text style={styles.dayDetailDate}>
                {format(new Date(selectedDay + 'T12:00:00'), 'EEEE, d MMM yyyy')}
              </Text>
              <Pressable onPress={handleViewDay} style={styles.viewDayButton}>
                <Text style={styles.viewDayText}>View Day</Text>
              </Pressable>
            </View>

            <View style={styles.categoryBreakdown}>
              {ALL_CATEGORIES.map((cat) => {
                const catBlocks = ROUTINE_BLOCKS.filter(
                  (b) => b.category === cat,
                );
                const catCompleted = catBlocks.filter(
                  (b) => selectedDayLog[b.id] === 'completed',
                ).length;
                const catTotal = catBlocks.length;
                const pct = catTotal > 0 ? catCompleted / catTotal : 0;

                if (catTotal === 0) return null;

                return (
                  <View key={cat} style={styles.categoryRow}>
                    <View
                      style={[
                        styles.categoryDot,
                        { backgroundColor: CATEGORY_THEMES[cat].color },
                      ]}
                    />
                    <Text style={styles.categoryLabel}>
                      {CATEGORY_THEMES[cat].label}
                    </Text>
                    <View style={styles.categoryBarTrack}>
                      <View
                        style={[
                          styles.categoryBarFill,
                          {
                            width: `${pct * 100}%`,
                            backgroundColor: CATEGORY_THEMES[cat].color,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.categoryPct}>
                      {Math.round(pct * 100)}%
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}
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
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.lg,
  },
  chevron: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronText: {
    ...FONTS.heading2,
    color: COLORS.accent,
    fontSize: 22,
  },
  monthTitle: {
    ...FONTS.heading2,
    color: COLORS.textPrimary,
  },
  heatmap: {
    paddingHorizontal: SPACING.lg,
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: SPACING.xs,
  },
  weekdayCell: {
    width: 40,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdayText: {
    ...FONTS.labelSmall,
    color: COLORS.textMuted,
    fontSize: 10,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cellWrapper: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayDetail: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.xl,
    backgroundColor: COLORS.surfaceRaised,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
  },
  dayDetailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  dayDetailDate: {
    ...FONTS.body,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  viewDayButton: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  viewDayText: {
    ...FONTS.labelSmall,
    color: COLORS.textPrimary,
  },
  categoryBreakdown: {
    gap: SPACING.sm,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  categoryLabel: {
    ...FONTS.bodySmall,
    color: COLORS.textSecondary,
    width: 70,
  },
  categoryBarTrack: {
    flex: 1,
    height: 6,
    backgroundColor: COLORS.surface,
    borderRadius: 3,
    overflow: 'hidden',
  },
  categoryBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  categoryPct: {
    ...FONTS.labelSmall,
    color: COLORS.textMuted,
    width: 36,
    textAlign: 'right',
  },
});
