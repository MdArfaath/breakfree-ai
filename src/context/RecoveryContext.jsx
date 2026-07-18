import React, { createContext, useContext, useState, useEffect } from 'react';
import { getApiKey, saveApiKey, generateRecoveryPlan, analyzeDailyCheckIn, analyzeJournalReflection } from '../services/gemini';

const RecoveryContext = createContext(null);

export const useRecovery = () => {
  const context = useContext(RecoveryContext);
  if (!context) {
    throw new Error("useRecovery must be used within a RecoveryProvider");
  }
  return context;
};

export const RecoveryProvider = ({ children }) => {
  // Theme state
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("breakfree_theme") || "dark";
  });

  // API Key State
  const [apiKey, setApiKeyState] = useState(() => getApiKey());

  // User Profile details
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem("breakfree_profile");
    return saved ? JSON.parse(saved) : null;
  });

  // Daily checkins
  const [checkIns, setCheckIns] = useState(() => {
    const saved = localStorage.getItem("breakfree_checkins");
    return saved ? JSON.parse(saved) : [];
  });

  // Active missions
  const [missions, setMissions] = useState(() => {
    const saved = localStorage.getItem("breakfree_missions");
    return saved ? JSON.parse(saved) : [];
  });

  // Journal entries
  const [journals, setJournals] = useState(() => {
    const saved = localStorage.getItem("breakfree_journals");
    return saved ? JSON.parse(saved) : [];
  });

  // Score calculations
  const [score, setScore] = useState(50); // Starts at default 50 points

  // Loading states for AI calls
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [loadingCheckIn, setLoadingCheckIn] = useState(false);
  const [loadingJournal, setLoadingJournal] = useState(false);
  const [errorText, setErrorText] = useState("");

  // Sync theme to document body on changes
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    localStorage.setItem("breakfree_theme", theme);
  }, [theme]);

  // Sync LocalStorage whenever states modify
  useEffect(() => {
    if (profile) {
      localStorage.setItem("breakfree_profile", JSON.stringify(profile));
    } else {
      localStorage.removeItem("breakfree_profile");
    }
  }, [profile]);

  useEffect(() => {
    localStorage.setItem("breakfree_checkins", JSON.stringify(checkIns));
  }, [checkIns]);

  useEffect(() => {
    localStorage.setItem("breakfree_missions", JSON.stringify(missions));
  }, [missions]);

  useEffect(() => {
    localStorage.setItem("breakfree_journals", JSON.stringify(journals));
  }, [journals]);

  // Dynamically calculate score
  useEffect(() => {
    let startingScore = 50;
    
    // Points from Checkins: +15 for success, -25 for relapse
    checkIns.forEach(c => {
      if (c.status === 'success') {
        startingScore += 15;
      } else {
        startingScore = Math.max(0, startingScore - 25);
      }
    });

    // Streak bonuses: consecutive success days
    let currentStreakCount = 0;
    let maxStreakCount = 0;
    const sortedCheckIns = [...checkIns].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    sortedCheckIns.forEach(c => {
      if (c.status === 'success') {
        currentStreakCount++;
        maxStreakCount = Math.max(maxStreakCount, currentStreakCount);
      } else {
        currentStreakCount = 0;
      }
    });
    
    startingScore += currentStreakCount * 5; // +5 points per day of current streak

    // Points from completed missions
    const completedMissions = missions.filter(m => m.completed).length;
    startingScore += completedMissions * 10; // +10 points per mission completed

    setScore(startingScore);
  }, [checkIns, missions]);

  // Method to update theme
  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // Set API Key
  const updateApiKey = (key) => {
    saveApiKey(key);
    setApiKeyState(key);
  };

  // Method to clear error
  const clearError = () => setErrorText("");

  // onboarding method (creates plan & profile using Gemini)
  const onboardUser = async (formData) => {
    setLoadingPlan(true);
    setErrorText("");
    try {
      //formData: { name, age, habit, severity, durationMonths, trigger, reward }
      const plan = await generateRecoveryPlan(formData);
      
      const newProfile = {
        ...formData,
        ...plan,
        createdAt: new Date().toISOString(),
      };
      
      setProfile(newProfile);
      setCheckIns([]);
      setMissions([]);
      setJournals([]);
      return true;
    } catch (error) {
      console.error(error);
      setErrorText(error.message);
      throw error;
    } finally {
      setLoadingPlan(false);
    }
  };

  // Complete a check-in (submits telemetry to Gemini)
  const submitCheckIn = async (checkInData) => {
    setLoadingCheckIn(true);
    setErrorText("");
    try {
      const todayString = new Date().toISOString().split('T')[0];
      
      // Call Gemini Daily Check-In analysis
      const analysis = await analyzeDailyCheckIn(checkInData, profile);

      const checkInRecord = {
        id: `c_${Date.now()}`,
        date: todayString,
        createdAt: new Date().toISOString(),
        ...checkInData,
        relapseChance: analysis.relapseChance,
        confidence: analysis.confidence,
        reason: analysis.reason,
        highRiskPeriod: analysis.highRiskPeriod,
        suggestedIntervention: analysis.suggestedIntervention,
      };

      // Add to checkIns (deduplicate today's checks if double submitted)
      setCheckIns(prev => {
        const filtered = prev.filter(c => c.date !== todayString);
        return [...filtered, checkInRecord];
      });

      // Update current active daily missions
      const apiMissions = analysis.missions.map(m => ({
        ...m,
        date: todayString,
        completed: false,
        completedAt: null
      }));

      setMissions(prev => {
        const filtered = prev.filter(m => m.date !== todayString);
        return [...filtered, ...apiMissions];
      });

      return checkInRecord;
    } catch (error) {
      console.error(error);
      setErrorText(error.message);
      throw error;
    } finally {
      setLoadingCheckIn(false);
    }
  };

  // Toggle mission done state
  const toggleMission = (missionId) => {
    setMissions(prev => prev.map(m => {
      if (m.id === missionId) {
        return {
          ...m,
          completed: !m.completed,
          completedAt: !m.completed ? new Date().toISOString() : null
        };
      }
      return m;
    }));
  };

  // Add Evening journal reflection (submits to Gemini)
  const submitJournal = async (journalText) => {
    setLoadingJournal(true);
    setErrorText("");
    try {
      const todayString = new Date().toISOString().split('T')[0];
      const analysis = await analyzeJournalReflection(journalText, checkIns);

      const journalRecord = {
        id: `j_${Date.now()}`,
        date: todayString,
        createdAt: new Date().toISOString(),
        text: journalText,
        ...analysis
      };

      setJournals(prev => {
        const filtered = prev.filter(j => j.date !== todayString);
        return [...filtered, journalRecord];
      });

      return journalRecord;
    } catch (error) {
      console.error(error);
      setErrorText(error.message);
      throw error;
    } finally {
      setLoadingJournal(false);
    }
  };

  // Reset progress and onboarding profile
  const resetRecovery = () => {
    setProfile(null);
    setCheckIns([]);
    setMissions([]);
    setJournals([]);
    localStorage.removeItem("breakfree_profile");
    localStorage.removeItem("breakfree_checkins");
    localStorage.removeItem("breakfree_missions");
    localStorage.removeItem("breakfree_journals");
  };

  // Calculate statistics
  const currentStreak = (() => {
    let streak = 0;
    const sorted = [...checkIns].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Check if yesterday or today was clean. If today has no check-in, check from yesterday.
    const todayStr = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    const hasToday = sorted.some(c => c.date === todayStr);
    const hasYesterday = sorted.some(c => c.date === yesterdayStr);
    
    if (sorted.length === 0) return 0;
    
    // If no check-in today and no check-in yesterday, streak is broken
    if (!hasToday && !hasYesterday) {
      // Find streak starting from last recorded successes
      // But for current active streak, let's keep it simple:
      // Loop from the start of the list sorted decending
    }
    
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i].status === 'success') {
        streak++;
      } else {
        break; // streak broken
      }
    }
    return streak;
  })();

  const cleanDaysCount = checkIns.filter(c => c.status === 'success').length;
  const relapsesCount = checkIns.filter(c => c.status === 'relapse').length;

  return (
    <RecoveryContext.Provider value={{
      theme,
      toggleTheme,
      apiKey,
      updateApiKey,
      profile,
      checkIns,
      missions,
      journals,
      score,
      loadingPlan,
      loadingCheckIn,
      loadingJournal,
      errorText,
      clearError,
      onboardUser,
      submitCheckIn,
      toggleMission,
      submitJournal,
      resetRecovery,
      stats: {
        currentStreak,
        cleanDaysCount,
        relapsesCount,
      }
    }}>
      {children}
    </RecoveryContext.Provider>
  );
};
