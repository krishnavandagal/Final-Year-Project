"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createDashboardGateway } from "@/composition/dashboardComposition";

export interface DashboardFetchState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  isEmpty: boolean;
  reload: () => Promise<void>;
}

/**
 * Reusable client hook for loading role-protected dashboard API data
 * with explicit loading, error, and empty states.
 */
export function useDashboardQuery<T>(endpoint: string): DashboardFetchState<T> {
  const gateway = useMemo(() => createDashboardGateway(), []);
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = useCallback(async () => {
    const response = await gateway.get<{
      success: boolean;
      data?: T;
      message?: string;
    }>(endpoint);

    if (!response.ok || !response.data?.success) {
      return {
        ok: false as const,
        message: response.message ?? "Unable to load dashboard data.",
      };
    }

    return {
      ok: true as const,
      data: response.data.data ?? null,
    };
  }, [endpoint, gateway]);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await fetchDashboardData();
      if (!result.ok) {
        setError(result.message);
        setData(null);
        return;
      }
      setData(result.data);
    } catch {
      setError("Network error while loading dashboard data.");
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, [fetchDashboardData]);

  useEffect(() => {
    let isMounted = true;

    fetchDashboardData()
      .then((result) => {
        if (!isMounted) return;
        if (!result.ok) {
          setError(result.message);
          setData(null);
        } else {
          setError(null);
          setData(result.data);
        }
        setIsLoading(false);
      })
      .catch(() => {
        if (!isMounted) return;
        setError("Network error while loading dashboard data.");
        setData(null);
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [fetchDashboardData]);

  const isEmpty =
    !isLoading &&
    !error &&
    (data === null || (Array.isArray(data) && data.length === 0));

  return { data, isLoading, error, isEmpty, reload };
}

/**
 * Reusable client hook for dashboard POST/PATCH/DELETE mutations.
 */
export function useDashboardMutation<TResult = unknown>(
  endpoint: string,
  method: "POST" | "PATCH" | "DELETE" = "PATCH"
) {
  const gateway = useMemo(() => createDashboardGateway(), []);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(
    async (body?: Record<string, unknown>): Promise<TResult | null> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await gateway.mutate<{ success: boolean; data?: TResult }>(
          endpoint,
          method,
          body
        );
        if (!res.ok || !res.data?.success) {
          setError(res.message ?? "Operation failed.");
          return null;
        }
        return res.data.data ?? null;
      } catch {
        setError("Network error while updating dashboard.");
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [endpoint, gateway, method]
  );

  return { execute, isSubmitting, error };
}
