import { create } from 'zustand';
import * as Haptics from 'expo-haptics';
import {
  upsertBlockStatus,
  getDayLog,
  type BlockStatus,
  type DayLog,
} from '../db/database';
import { format } from 'date-fns';

function getTodayString(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

interface RoutineStore {
  selectedDate: string;
  dayLog: DayLog;
  expandedBlockId: string | null;
  isLoading: boolean;

  setSelectedDate: (date: string) => void;
  loadDayLog: (date: string) => Promise<void>;
  toggleBlock: (blockId: string, currentStatus: BlockStatus) => Promise<void>;
  setExpanded: (blockId: string | null) => void;
}

const nextStatus: Record<BlockStatus, BlockStatus> = {
  pending: 'completed',
  completed: 'skipped',
  skipped: 'pending',
};

export const useRoutineStore = create<RoutineStore>((set, get) => ({
  selectedDate: getTodayString(),
  dayLog: {},
  expandedBlockId: null,
  isLoading: true,

  setSelectedDate: (date: string) => {
    set({ selectedDate: date });
    get().loadDayLog(date);
  },

  loadDayLog: async (date: string) => {
    try {
      set({ isLoading: true });
      const log = await getDayLog(date);
      set({ dayLog: log, isLoading: false });
    } catch (error) {
      console.error('Failed to load day log:', error);
      set({ isLoading: false });
    }
  },

  toggleBlock: async (blockId: string, currentStatus: BlockStatus) => {
    const newStatus = nextStatus[currentStatus];
    const date = get().selectedDate;

    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // haptics not available
    }

    set((state) => ({
      dayLog: { ...state.dayLog, [blockId]: newStatus },
    }));

    try {
      await upsertBlockStatus(date, blockId, newStatus);
    } catch (error) {
      console.error('Failed to toggle block:', error);
      set((state) => ({
        dayLog: { ...state.dayLog, [blockId]: currentStatus },
      }));
    }
  },

  setExpanded: (blockId: string | null) => {
    set((state) => ({
      expandedBlockId: state.expandedBlockId === blockId ? null : blockId,
    }));
  },
}));
