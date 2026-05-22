import { useState, useEffect, useCallback } from 'react';

import {
  fetchDiscounts,
  fetchDiscountById,
  createDiscount,
  updateDiscount,
  deleteDiscount,
  applyDiscount,
} from './discount.api';

import type {
  IDiscount,
  ListDiscountsQuery,
  DiscountFiltersState,
  CreateDiscountPayload,
  UpdateDiscountPayload,
  ApplyDiscountPayload,
  PaginatedDiscountsResponse,
  ApplyDiscountResponse,
} from './discount.types';

// ─────────────────────────────────────────────────────────────────
// useDiscountList
// ─────────────────────────────────────────────────────────────────
interface UseDiscountListState {
  data: PaginatedDiscountsResponse | null;
  isLoading: boolean;
  isError: boolean;
  errorMessage: string;
}

export function useDiscountList(query: ListDiscountsQuery) {
  const [state, setState] = useState<UseDiscountListState>({
    data: null,
    isLoading: false,
    isError: false,
    errorMessage: '',
  });

  const queryKey = JSON.stringify(query);

  // refetch is stable — defined with useCallback, safe to expose
  const refetch = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, isError: false, errorMessage: '' }));

    try {
      const result = await fetchDiscounts(JSON.parse(queryKey) as ListDiscountsQuery);
      setState({ data: result, isLoading: false, isError: false, errorMessage: '' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch discounts';
      setState({ data: null, isLoading: false, isError: true, errorMessage: message });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey]);

  useEffect(() => {
    let cancelled = false;

    // ✅ Async function defined INSIDE effect — satisfies linter
    async function load() {
      setState((prev) => ({ ...prev, isLoading: true, isError: false, errorMessage: '' }));

      try {
        const result = await fetchDiscounts(JSON.parse(queryKey) as ListDiscountsQuery);
        if (!cancelled) {
          setState({ data: result, isLoading: false, isError: false, errorMessage: '' });
        }
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'Failed to fetch discounts';
          setState({ data: null, isLoading: false, isError: true, errorMessage: message });
        }
      }
    }

    load();

    // Cleanup — prevents setState on unmounted component
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey]);

  return { ...state, refetch };
}

// ─────────────────────────────────────────────────────────────────
// useDiscountDetail
// ─────────────────────────────────────────────────────────────────
interface UseDiscountDetailState {
  data: IDiscount | null;
  isLoading: boolean;
  isError: boolean;
  errorMessage: string;
}

export function useDiscountDetail(discountId: string) {
  const [state, setState] = useState<UseDiscountDetailState>({
    data: null,
    isLoading: false,
    isError: false,
    errorMessage: '',
  });

  const refetch = useCallback(async () => {
    if (!discountId) return;

    setState((prev) => ({ ...prev, isLoading: true, isError: false, errorMessage: '' }));

    try {
      const result = await fetchDiscountById(discountId);
      setState({ data: result, isLoading: false, isError: false, errorMessage: '' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch discount';
      setState({ data: null, isLoading: false, isError: true, errorMessage: message });
    }
  }, [discountId]);

  useEffect(() => {
    if (!discountId) return;

    let cancelled = false;

    async function load() {
      setState((prev) => ({ ...prev, isLoading: true, isError: false, errorMessage: '' }));

      try {
        const result = await fetchDiscountById(discountId);
        if (!cancelled) {
          setState({ data: result, isLoading: false, isError: false, errorMessage: '' });
        }
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'Failed to fetch discount';
          setState({ data: null, isLoading: false, isError: true, errorMessage: message });
        }
      }
    }

    load();

    return () => { cancelled = true; };
  }, [discountId]);

  return { ...state, refetch };
}

// ─────────────────────────────────────────────────────────────────
// useCreateDiscount
// ─────────────────────────────────────────────────────────────────
interface UseMutationState<T> {
  data: T | null;
  isPending: boolean;
  isError: boolean;
  errorMessage: string;
}

export function useCreateDiscount() {
  const [state, setState] = useState<UseMutationState<IDiscount>>({
    data: null,
    isPending: false,
    isError: false,
    errorMessage: '',
  });

  // Mutations are triggered by user action — useCallback here is correct
  // No useEffect needed — these are NOT auto-running side effects
  const mutateAsync = useCallback(
    async (payload: CreateDiscountPayload): Promise<IDiscount> => {
      setState({ data: null, isPending: true, isError: false, errorMessage: '' });

      try {
        const result = await createDiscount(payload);
        setState({ data: result, isPending: false, isError: false, errorMessage: '' });
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to create discount';
        setState({ data: null, isPending: false, isError: true, errorMessage: message });
        throw err;
      }
    },
    []
  );

  return { ...state, mutateAsync };
}

// ─────────────────────────────────────────────────────────────────
// useUpdateDiscount
// ─────────────────────────────────────────────────────────────────
export function useUpdateDiscount() {
  const [state, setState] = useState<UseMutationState<IDiscount>>({
    data: null,
    isPending: false,
    isError: false,
    errorMessage: '',
  });

  const mutateAsync = useCallback(
    async (discountId: string, payload: UpdateDiscountPayload): Promise<IDiscount> => {
      setState({ data: null, isPending: true, isError: false, errorMessage: '' });

      try {
        const result = await updateDiscount(discountId, payload);
        setState({ data: result, isPending: false, isError: false, errorMessage: '' });
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update discount';
        setState({ data: null, isPending: false, isError: true, errorMessage: message });
        throw err;
      }
    },
    []
  );

  return { ...state, mutateAsync };
}

// ─────────────────────────────────────────────────────────────────
// useDeleteDiscount
// ─────────────────────────────────────────────────────────────────
export function useDeleteDiscount(onSuccess?: () => void) {
  const [state, setState] = useState<UseMutationState<null>>({
    data: null,
    isPending: false,
    isError: false,
    errorMessage: '',
  });

  const mutateAsync = useCallback(async (discountId: string, deletionRemark: string): Promise<void> => {
    setState({ data: null, isPending: true, isError: false, errorMessage: '' });

    try {
      await deleteDiscount(discountId, deletionRemark);
      setState({ data: null, isPending: false, isError: false, errorMessage: '' });
      onSuccess?.(); // ✅ success pe callback fire karo
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete discount';
      setState({ data: null, isPending: false, isError: true, errorMessage: message });
      throw err;
    }
  }, [onSuccess]); // ✅ dependency mein add karo

  return { ...state, mutateAsync };
}

// ─────────────────────────────────────────────────────────────────
// useApplyDiscount
// ─────────────────────────────────────────────────────────────────
export function useApplyDiscount() {
  const [state, setState] = useState<UseMutationState<ApplyDiscountResponse>>({
    data: null,
    isPending: false,
    isError: false,
    errorMessage: '',
  });

  const mutateAsync = useCallback(
    async (payload: ApplyDiscountPayload): Promise<ApplyDiscountResponse> => {
      setState({ data: null, isPending: true, isError: false, errorMessage: '' });

      try {
        const result = await applyDiscount(payload);
        setState({ data: result, isPending: false, isError: false, errorMessage: '' });
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to apply discount';
        setState({ data: null, isPending: false, isError: true, errorMessage: message });
        throw err;
      }
    },
    []
  );

  return { ...state, mutateAsync };
}

// ─────────────────────────────────────────────────────────────────
// useDiscountFilters
// ─────────────────────────────────────────────────────────────────
export function useDiscountFilters(academicSessionId: string) {
  const [filters, setFilters] = useState<DiscountFiltersState>({
    search: '',
    classId: '',
    discountType: '',
    targetType: '',
    status: '',
    page: 1,
    limit: 10,
  });

  const buildQuery = useCallback((): ListDiscountsQuery => {
    const query: ListDiscountsQuery = {
      page: filters.page,
      limit: filters.limit,
      academicSessionId,
    };

    if (filters.search.trim()) query.search = filters.search.trim();
    if (filters.classId) query.classId = filters.classId;
    if (filters.discountType) query.discountType = filters.discountType;
    if (filters.targetType) query.targetType = filters.targetType;
    if (filters.status) query.status = filters.status;

    return query;
  }, [filters, academicSessionId]);

  const setSearch = useCallback((value: string) => {
    setFilters((prev) => ({ ...prev, search: value, page: 1 }));
  }, []);

  const setClassId = useCallback((value: string) => {
    setFilters((prev) => ({ ...prev, classId: value, page: 1 }));
  }, []);

  const setDiscountType = useCallback(
    (value: DiscountFiltersState['discountType']) => {
      setFilters((prev) => ({ ...prev, discountType: value, page: 1 }));
    },
    []
  );

  const setTargetType = useCallback(
    (value: DiscountFiltersState['targetType']) => {
      setFilters((prev) => ({ ...prev, targetType: value, page: 1 }));
    },
    []
  );

  const setPage = useCallback((page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      search: '',
      classId: '',
      discountType: '',
      targetType: '',
      status: '',
      page: 1,
      limit: 10,
    });
  }, []);

  return {
    filters,
    buildQuery,
    setSearch,
    setClassId,
    setDiscountType,
    setTargetType,
    setPage,
    resetFilters,
  };
}
