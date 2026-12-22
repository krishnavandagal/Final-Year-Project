"use client";

import { useCallback, useState } from "react";
import {
  AmbulanceAvailabilityStatus,
  AmbulanceFleetRecord,
  AmbulanceFleetSummary,
  computeFleetSummary,
  EmergencyRequestRecord,
  EmergencyRequestStatus,
} from "@/domain/entities/EmergencyFleet";
import { CreateEmergencyRequestInput } from "@/domain/value-objects/EmergencyRequestValidation";

export interface InitialEmergencyOverview {
  requests: EmergencyRequestRecord[];
  fleet: AmbulanceFleetRecord[];
  summary: AmbulanceFleetSummary;
}

/**
 * Shared client state hook for PostgreSQL-backed Emergency Requests and Ambulance Fleet.
 */
export function useEmergencyFleet(initial: InitialEmergencyOverview) {
  const [requests, setRequests] = useState<EmergencyRequestRecord[]>(initial.requests);
  const [fleet, setFleet] = useState<AmbulanceFleetRecord[]>(initial.fleet);
  const [summary, setSummary] = useState<AmbulanceFleetSummary>(initial.summary);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [actionMessage, setActionMessage] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const refreshOverview = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/emergency/overview", {
        method: "GET",
        credentials: "include",
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        requests?: EmergencyRequestRecord[];
        fleet?: AmbulanceFleetRecord[];
        summary?: AmbulanceFleetSummary;
      };
      if (data.requests && data.fleet) {
        setRequests(data.requests);
        setFleet(data.fleet);
        setSummary(data.summary ?? computeFleetSummary(data.fleet));
      }
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const createRequest = useCallback(
    async (input: CreateEmergencyRequestInput) => {
      const res = await fetch("/api/emergency/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(input),
      });

      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        fieldErrors?: Record<string, string>;
        request?: EmergencyRequestRecord;
      } | null;

      if (!res.ok || !data?.success) {
        return {
          success: false as const,
          message: data?.message ?? "Unable to register ambulance request.",
          fieldErrors: data?.fieldErrors,
        };
      }

      await refreshOverview();
      setActionMessage({
        tone: "success",
        text: data.message ?? "Ambulance request registered successfully.",
      });
      return {
        success: true as const,
        message: data.message ?? "Ambulance request registered successfully.",
      };
    },
    [refreshOverview]
  );

  const assignAmbulance = useCallback(
    async (requestId: string, ambulanceId: string) => {
      setActionMessage(null);
      const res = await fetch(`/api/emergency/requests/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ action: "assign", ambulanceId }),
      });

      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!res.ok || !data?.success) {
        setActionMessage({
          tone: "error",
          text: data?.message ?? "Unable to assign ambulance.",
        });
        return false;
      }

      await refreshOverview();
      setActionMessage({
        tone: "success",
        text: data.message ?? "Ambulance assigned successfully.",
      });
      return true;
    },
    [refreshOverview]
  );

  const updateRequestStatus = useCallback(
    async (requestId: string, status: EmergencyRequestStatus) => {
      setActionMessage(null);
      const res = await fetch(`/api/emergency/requests/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ action: "status", status }),
      });

      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!res.ok || !data?.success) {
        setActionMessage({
          tone: "error",
          text: data?.message ?? "Unable to update request status.",
        });
        return false;
      }

      await refreshOverview();
      setActionMessage({
        tone: "success",
        text: data.message ?? "Request status updated.",
      });
      return true;
    },
    [refreshOverview]
  );

  const updateFleetAvailability = useCallback(
    async (
      ambulanceId: string,
      status: AmbulanceAvailabilityStatus,
      releaseAssignment = false
    ) => {
      setActionMessage(null);
      const res = await fetch(`/api/emergency/fleet/${ambulanceId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status, releaseAssignment }),
      });

      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!res.ok || !data?.success) {
        setActionMessage({
          tone: "error",
          text: data?.message ?? "Unable to update ambulance availability.",
        });
        return false;
      }

      await refreshOverview();
      setActionMessage({
        tone: "success",
        text: data.message ?? "Ambulance availability updated.",
      });
      return true;
    },
    [refreshOverview]
  );

  return {
    requests,
    fleet,
    summary,
    isRefreshing,
    actionMessage,
    clearActionMessage: () => setActionMessage(null),
    refreshOverview,
    createRequest,
    assignAmbulance,
    updateRequestStatus,
    updateFleetAvailability,
  };
}
