import { useState, useEffect } from 'react';

import {
  fetchStudents,
  fetchClasses,
  fetchCurrentAcademicSession,
  type FetchStudentsQuery,
} from './discount.api';

import type { IStudent, IClass, IAcademicSession } from './models';

// ─────────────────────────────────────────────────────────────────
// useCurrentSession
// ─────────────────────────────────────────────────────────────────
interface UseCurrentSessionState {
  session: IAcademicSession | null;
  isLoading: boolean;
  isError: boolean;
}

export function useCurrentSession() {
  const [state, setState] = useState<UseCurrentSessionState>({
    session: null,
    isLoading: false,
    isError: false,
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setState({ session: null, isLoading: true, isError: false });

      try {
        const session = await fetchCurrentAcademicSession();
        if (!cancelled) {
          setState({ session, isLoading: false, isError: false });
        }
      } catch {
        if (!cancelled) {
          setState({ session: null, isLoading: false, isError: true });
        }
      }
    }

    load();

    return () => { cancelled = true; };
  }, []);

  return state;
}

// ─────────────────────────────────────────────────────────────────
// useClassList
// ─────────────────────────────────────────────────────────────────
interface UseClassListState {
  classes: IClass[];
  isLoading: boolean;
  isError: boolean;
}

export function useClassList(academicSessionId: string) {
  const [state, setState] = useState<UseClassListState>({
    classes: [],
    isLoading: false,
    isError: false,
  });

  useEffect(() => {
    // Guard — don't run until we have a real session ID
    if (!academicSessionId || academicSessionId.trim() === '') return;

    let cancelled = false;

    async function load() {
      setState({ classes: [], isLoading: true, isError: false });

      try {
        const classes = await fetchClasses(academicSessionId);
        if (!cancelled) {
          setState({ classes, isLoading: false, isError: false });
        }
      } catch {
        if (!cancelled) {
          setState({ classes: [], isLoading: false, isError: true });
        }
      }
    }

    load();

    return () => { cancelled = true; };
  }, [academicSessionId]);

  return state;
}

// ─────────────────────────────────────────────────────────────────
// useStudentList
// ─────────────────────────────────────────────────────────────────
interface UseStudentListState {
  students: IStudent[];
  isLoading: boolean;
  isError: boolean;
}

export function useStudentList(query: FetchStudentsQuery) {
  const [state, setState] = useState<UseStudentListState>({
    students: [],
    isLoading: false,
    isError: false,
  });

  // Stable key — only re-fetch when query actually changes
  const queryKey = JSON.stringify(query);

  useEffect(() => {
    // Guard — don't run until session ID is available
    if (!query.academicSessionId || query.academicSessionId.trim() === '') return;

    let cancelled = false;

    async function load() {
      setState((prev) => ({ ...prev, isLoading: true, isError: false }));

      try {
        const result = await fetchStudents(
          JSON.parse(queryKey) as FetchStudentsQuery
        );
        if (!cancelled) {
          setState({ students: result.items, isLoading: false, isError: false });
        }
      } catch {
        if (!cancelled) {
          setState({ students: [], isLoading: false, isError: true });
        }
      }
    }

    load();

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey]);

  return state;
}