import React, { useCallback, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { format } from 'date-fns';
import { FlashList } from '@shopify/flash-list';
import { COLORS, SPACING, RADIUS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import { ROUTINE_BLOCKS } from '../data/routineBlocks';
import { useRoutineStore } from '../store/routineStore';
import { CircularProgress } from '../components/CircularProgress';
import { CategoryPill } from '../components/CategoryPill';
import { BlockRow } from '../components/BlockRow';
import { ALL_CATEGORIES, CATEGORY_THEMES, type Category } from '../theme/categories';
import type { BlockStatus } from '../db/database';

type BlockWithStatus = {
  id: string;
  phase: string;
  startTime: string;
  duration: string;
  title: string;
  category: Category;
  icon: string;
  detail: string;
  status: BlockStatus;
};

type PhaseSection = {
  phase: string;
  data: BlockWithStatus[];
};

function groupByPhase(blocks: BlockWithStatus[]): PhaseSection[] {
  const phaseOrder = [
    'Early Morning',
    'Morning',
    'Midday',
    'Afternoon',
    'Evening',
    'Wind-down',
  ];
  const grouped = new Map<string, BlockWithStatus[]>();

  for (const block of blocks) {
    const list = grouped.get(block.phase) || [];
    list.push(block);
    grouped.set(block.phase, list);
  }

  return phaseOrder
    .filter((p) => grouped.has(p))
    .map((phase) => ({ phase, data: grouped.get(phase)! }));
}

export default function TodayScreen() {
  const {
    selectedDate,
    dayLog,
    expandedBlockId,
    isLoading,
    toggleBlock,
    setExpanded,
  } = useRoutineStore();

  const [activeCategory, setActiveCategory] = React.useState<string | null>(null);

  const today = new Date(selectedDate + 'T12:00:00');
  const formattedDate = format(today, 'EEEE, d MMM');
  const dayOfRoutine = Math.ceil(
    (today.getTime() - new Date(today.getFullYear(), 0, 1).getTime()) /
      (1000 * 60 * 60 * 24),
  );

  const filteredBlocks = useMemo(() => {
    let blocks = ROUTINE_BLOCKS.map((b) => ({
      ...b,
      status: dayLog[b.id] || ('pending' as BlockStatus),
    }));

    if (activeCategory) {
      blocks = blocks.filter((b) => b.category === activeCategory);
    }

    return blocks;
  }, [activeCategory, dayLog]);

  const sections = useMemo(() => groupByPhase(filteredBlocks), [filteredBlocks]);

  const completedCount = useMemo(
    () => Object.values(dayLog).filter((s) => s === 'completed').length,
    [dayLog],
  );
  const skippedCount = useMemo(
    () => Object.values(dayLog).filter((s) => s === 'skipped').length,
    [dayLog],
  );
  const pendingCount = useMemo(
    () => Object.values(dayLog).filter((s) => s === 'pending').length,
    [dayLog],
  );
  const progress = completedCount / ROUTINE_BLOCKS.length;

  const handleToggle = useCallback(
    (blockId: string) => {
      toggleBlock(blockId, dayLog[blockId]);
    },
    [toggleBlock, dayLog],
  );

  const handleExpand = useCallback(
    (blockId: string) => {
      setExpanded(expandedBlockId === blockId ? null : blockId);
    },
    [setExpanded, expandedBlockId],
  );

  const totalBlocks = filteredBlocks.length;
  const flatBlocks = filteredBlocks;

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerTextCol}>
            <Text style={styles.dateText}>{formattedDate}</Text>
            <Text style={styles.subtitleText}>
              Day {dayOfRoutine} of your routine
            </Text>
          </View>
          <Pressable
            onPress={() => {}}
            style={styles.progressRing}
          >
            <CircularProgress progress={progress} size={80} strokeWidth={6} />
            <View style={styles.progressOverlay}>
              <Text style={styles.progressText}>
                {Math.round(progress * 100)}
              </Text>
              <Text style={styles.progressSubtext}>%</Text>
            </View>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterRow}
          contentContainerStyle={styles.filterContent}
        >
          <CategoryPill
            label="All"
            isActive={activeCategory === null}
            onPress={() => setActiveCategory(null)}
          />
          {ALL_CATEGORIES.map((cat) => (
            <CategoryPill
              key={cat}
              label={CATEGORY_THEMES[cat].label}
              isActive={activeCategory === cat}
              onPress={() => setActiveCategory(cat)}
            />
          ))}
        </ScrollView>

        <View style={styles.timeline}>
          {sections.map((section) => (
            <View key={section.phase}>
              <Text style={styles.phaseHeader}>{section.phase}</Text>
              {section.data.map((block) => (
                <BlockRow
                  key={block.id}
                  block={block}
                  status={block.status}
                  isExpanded={expandedBlockId === block.id}
                  onToggle={() => handleToggle(block.id)}
                  onExpand={() => handleExpand(block.id)}
                />
              ))}
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.summaryBar}>
        <Text style={styles.summaryText}>
          {completedCount} done · {skippedCount} skipped · {pendingCount} remaining
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    ...FONTS.body,
    color: COLORS.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.lg,
  },
  headerTextCol: {
    flex: 1,
  },
  dateText: {
    ...FONTS.heading1,
    color: COLORS.textPrimary,
  },
  subtitleText: {
    ...FONTS.bodySmall,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  progressRing: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressOverlay: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  progressText: {
    ...FONTS.heading2,
    color: COLORS.textPrimary,
    fontSize: 18,
  },
  progressSubtext: {
    ...FONTS.bodySmall,
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  filterRow: {
    maxHeight: 44,
    marginBottom: SPACING.sm,
  },
  filterContent: {
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
  },
  timeline: {
    paddingHorizontal: SPACING.sm,
    paddingTop: SPACING.md,
  },
  phaseHeader: {
    ...FONTS.heading2,
    color: COLORS.accent,
    fontSize: 16,
    marginLeft: SPACING.lg,
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  summaryBar: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 0.5,
    borderTopColor: COLORS.border,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
  },
  summaryText: {
    ...FONTS.bodySmall,
    color: COLORS.textSecondary,
  },
});
