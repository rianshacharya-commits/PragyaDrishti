import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  generateDaySensorData,
  DaySensorData,
  CAMPUS_OPTIONS,
  getKolkataDateString,
  getKolkataTimeString,
} from '../data/sensorSimulation';
import { CampusId, CampusDataProfile } from '../types';

interface SensorDataContextType {
  selectedDate: string; // YYYY-MM-DD
  setSelectedDate: (date: string) => void;
  selectedCampus: string; // Campus Name (e.g. 'North Campus')
  selectedCampusId: CampusId; // 'north' | 'south' | 'east' | 'west'
  selectedCampusProfile: CampusDataProfile;
  setSelectedCampus: (campus: CampusId | string) => void;
  isLiveDemo: boolean;
  setIsLiveDemo: (enabled: boolean) => void;
  isPaused: boolean;
  setIsPaused: (paused: boolean) => void;
  pauseTelemetry: () => void;
  resumeTelemetry: () => void;
  telemetryStatus: 'ACTIVE' | 'PAUSED';
  countdownSeconds: number;
  lastUpdatedTime: string;
  currentLocalTime: string;
  currentLocalDate: string;
  currentLocalLongDate: string;
  dayData: DaySensorData;
  triggerManualRefresh: () => void;
  triggerThreeSecondRefresh: () => void;
  isThreeSecondRefreshing: boolean;
  setIsThreeSecondRefreshing: (val: boolean) => void;
  resetDemo: () => void;
  justUpdated: boolean;
  selectedHourIndex: number; // 0 - 23 (12:00 AM to 11:00 PM for historical scrubber)
  setSelectedHourIndex: (hour: number) => void;
}

const SensorDataContext = createContext<SensorDataContextType | undefined>(undefined);

export const DEFAULT_DATE = getKolkataDateString();
const REFRESH_INTERVAL_SECONDS = 15;
const CAMPUS_STORAGE_KEY = 'campusSustain_selected_campus';

export const SensorDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedDate, setSelectedDateState] = useState<string>(DEFAULT_DATE);

  // Initialize selectedCampus from localStorage or default to 'east' (first in ascending order)
  const [selectedCampusId, setSelectedCampusIdState] = useState<CampusId>(() => {
    try {
      const saved = localStorage.getItem(CAMPUS_STORAGE_KEY);
      if (saved && ['east', 'west', 'north', 'south'].includes(saved)) {
        return saved as CampusId;
      }
    } catch (e) {
      // ignore
    }
    return (CAMPUS_OPTIONS[0]?.id as CampusId) || 'east';
  });

  const [isLiveDemo, setIsLiveDemoState] = useState<boolean>(true);
  const [isPaused, setIsPausedState] = useState<boolean>(false);
  const [countdownSeconds, setCountdownSeconds] = useState<number>(REFRESH_INTERVAL_SECONDS);
  const [liveJitterTick, setLiveJitterTick] = useState<number>(1);
  const [justUpdated, setJustUpdated] = useState<boolean>(false);
  const [selectedHourIndex, setSelectedHourIndex] = useState<number>(12); // default midday 12:00 PM
  const [lastUpdatedTime, setLastUpdatedTime] = useState<string>(() =>
    new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
  );

  // Current Local Time and Date clock running every second
  const [nowDate, setNowDate] = useState<Date>(() => new Date());

  useEffect(() => {
    const clockTimer = setInterval(() => {
      setNowDate(new Date());
    }, 1000);
    return () => clearInterval(clockTimer);
  }, []);

  const currentLocalTime = useMemo(() => {
    return nowDate.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  }, [nowDate]);

  const currentLocalDate = useMemo(() => {
    return nowDate.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }, [nowDate]);

  const currentLocalLongDate = useMemo(() => {
    return nowDate.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }, [nowDate]);

  // Selected campus profile lookup
  const selectedCampusProfile = useMemo(() => {
    return (
      CAMPUS_OPTIONS.find((c) => c.id === selectedCampusId) || CAMPUS_OPTIONS[0]
    );
  }, [selectedCampusId]);

  const selectedCampus = selectedCampusProfile.name;

  // Calculate dayData based on selected date, live jitter tick, and selected campus
  const dayData = useMemo(() => {
    return generateDaySensorData(
      selectedDate,
      isLiveDemo ? liveJitterTick : 0,
      selectedCampusId,
      lastUpdatedTime
    );
  }, [selectedDate, liveJitterTick, isLiveDemo, selectedCampusId, lastUpdatedTime]);

  // Flash update animation for 1.2s when tick updates
  const triggerUpdateFlash = useCallback(() => {
    setJustUpdated(true);
    const t = setTimeout(() => setJustUpdated(false), 1200);
    return () => clearTimeout(t);
  }, []);

  // Handle manual date selection
  const setSelectedDate = useCallback(
    (newDate: string) => {
      setSelectedDateState(newDate);
      const today = getKolkataDateString();
      const isNowToday = newDate === today;

      // PAST-DATE DATA: When any past date is selected, automatically turn off Simulated Live Data.
      if (!isNowToday) {
        setIsLiveDemoState(false);
        setIsPausedState(false);
      } else {
        setIsLiveDemoState(true);
        setIsPausedState(false);
        setCountdownSeconds(REFRESH_INTERVAL_SECONDS);
      }

      setLastUpdatedTime(
        new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
      triggerUpdateFlash();
    },
    [triggerUpdateFlash]
  );

  // Handle Campus selection (supports 'north' | 'south' | 'east' | 'west' or full name)
  const setSelectedCampus = useCallback(
    (campusInput: CampusId | string) => {
      const lower = campusInput.toLowerCase().trim();
      let resolvedId: CampusId = 'north';
      if (lower.includes('south')) resolvedId = 'south';
      else if (lower.includes('east')) resolvedId = 'east';
      else if (lower.includes('west')) resolvedId = 'west';
      else resolvedId = 'north';

      setSelectedCampusIdState(resolvedId);
      try {
        localStorage.setItem(CAMPUS_STORAGE_KEY, resolvedId);
      } catch (e) {
        // ignore
      }
      setCountdownSeconds(REFRESH_INTERVAL_SECONDS);
      triggerUpdateFlash();
    },
    [triggerUpdateFlash]
  );

  // Handle Live Demo toggle
  const setIsLiveDemo = useCallback(
    (enabled: boolean) => {
      const today = getKolkataDateString();
      if (selectedDate !== today) {
        setIsLiveDemoState(false);
        return;
      }
      setIsLiveDemoState(enabled);
      setIsPausedState(false);
      setCountdownSeconds(REFRESH_INTERVAL_SECONDS);
      if (enabled) {
        setLastUpdatedTime(
          new Date().toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
          })
        );
      }
    },
    [selectedDate]
  );

  // Handle Pause/Resume
  const setIsPaused = useCallback((paused: boolean) => {
    setIsPausedState(paused);
  }, []);

  const pauseTelemetry = useCallback(() => {
    setIsPausedState(true);
  }, []);

  const resumeTelemetry = useCallback(() => {
    setIsPausedState(false);
    setLastUpdatedTime(
      new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      })
    );
  }, []);

  const [isThreeSecondRefreshing, setIsThreeSecondRefreshing] = useState<boolean>(false);

  // Manual refresh trigger
  const triggerManualRefresh = useCallback(() => {
    const today = getKolkataDateString();
    if (selectedDate === today) {
      setLiveJitterTick((prev) => prev + 1);
    }
    setCountdownSeconds(REFRESH_INTERVAL_SECONDS);
    const nowTimeStr = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
    setLastUpdatedTime(nowTimeStr);
    triggerUpdateFlash();
  }, [triggerUpdateFlash, selectedDate]);

  // Refresh telemetry stream without delay
  const triggerThreeSecondRefresh = useCallback(() => {
    triggerManualRefresh();
  }, [triggerManualRefresh]);

  // Reset Demo to normal baseline
  const resetDemo = useCallback(() => {
    const defaultDate = getKolkataDateString();
    setSelectedDateState(defaultDate);
    setSelectedCampusIdState('north');
    try {
      localStorage.setItem(CAMPUS_STORAGE_KEY, 'north');
    } catch (e) {}
    setIsLiveDemoState(true);
    setIsPausedState(false);
    setLiveJitterTick(0);
    setCountdownSeconds(REFRESH_INTERVAL_SECONDS);
    setSelectedHourIndex(12);
    setLastUpdatedTime(
      new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      })
    );
    triggerUpdateFlash();
  }, [triggerUpdateFlash]);

  // Timer effect: 1-second interval when Live Demo is enabled and not paused and date is today
  useEffect(() => {
    const today = getKolkataDateString();
    if (!isLiveDemo || isPaused || selectedDate !== today) return;

    const timer = setInterval(() => {
      setCountdownSeconds((prev) => {
        if (prev <= 1) {
          // Trigger refresh on countdown completion (only updates today's latest reading)
          setLiveJitterTick((tick) => tick + 1);
          setLastUpdatedTime(
            new Date().toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              hour12: true,
            })
          );
          triggerUpdateFlash();
          return REFRESH_INTERVAL_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isLiveDemo, isPaused, selectedDate, triggerUpdateFlash]);

  const telemetryStatus: 'ACTIVE' | 'PAUSED' = isPaused ? 'PAUSED' : 'ACTIVE';

  return (
    <SensorDataContext.Provider
      value={{
        selectedDate,
        setSelectedDate,
        selectedCampus,
        selectedCampusId,
        selectedCampusProfile,
        setSelectedCampus,
        isLiveDemo,
        setIsLiveDemo,
        isPaused,
        setIsPaused,
        pauseTelemetry,
        resumeTelemetry,
        telemetryStatus,
        countdownSeconds,
        lastUpdatedTime,
        currentLocalTime,
        currentLocalDate,
        currentLocalLongDate,
        dayData,
        triggerManualRefresh,
        triggerThreeSecondRefresh,
        isThreeSecondRefreshing,
        setIsThreeSecondRefreshing,
        resetDemo,
        justUpdated,
        selectedHourIndex,
        setSelectedHourIndex,
      }}
    >
      {children}
    </SensorDataContext.Provider>
  );
};

export function useSensorData(): SensorDataContextType {
  const context = useContext(SensorDataContext);
  if (!context) {
    throw new Error('useSensorData must be used within a SensorDataProvider');
  }
  return context;
}
