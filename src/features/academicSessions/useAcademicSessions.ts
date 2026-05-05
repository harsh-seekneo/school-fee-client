import { useState, useEffect, useCallback } from "react";
import { academicSessionApi, type AcademicSession } from "./academicSessionApi";

interface UseAcademicSessionsReturn {
  sessions: AcademicSession[];
  activeSessionId: string | undefined;
  setActiveSessionId: (id: string) => void;
  isLoading: boolean;
  refetch: () => void; // ← NEW: modal ke baad parent refresh kar sake
}

export function useAcademicSessions(): UseAcademicSessionsReturn {
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);

  const fetchSessions = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await academicSessionApi.list({ limit: 100 });
      setSessions(data);

      // Auto-select current session
      const active = data.find((s) => s.isCurrent === true);
      if (active) {
        setActiveSessionId((prev) => prev ?? active._id); // ← preserve manual selection
      } else if (data.length > 0) {
        setActiveSessionId((prev) => prev ?? data[0]._id);
      }
    } catch {
      // silently fail
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  return {
    sessions,
    activeSessionId,
    setActiveSessionId,
    isLoading,
    refetch: fetchSessions, // ← expose karo
  };
}