// src/features/academicSessions/academicSessionApi.ts
import axiosInstance from "../../services/axiosInstance";

export interface AcademicSession {
  _id: string;
  name: string;
  isCurrent: boolean;
  startDate?: string;
  endDate?: string;
}

export interface CreateAcademicSessionPayload {
  name: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
}

export interface UpdateAcademicSessionPayload {
  name?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
}

export const academicSessionApi = {
  list: async (params?: { limit?: number; page?: number }) => {
    const res = await axiosInstance.get("/academic-sessions", {
      params: { limit: 100, ...params },
    });
    return res.data.data as AcademicSession[];
  },

  getById: async (id: string) => {
    const res = await axiosInstance.get(`/academic-sessions/${id}`);
    return res.data.data as AcademicSession;
  },

  create: async (payload: CreateAcademicSessionPayload) => {
    const res = await axiosInstance.post("/academic-sessions", payload);
    return res.data.data as AcademicSession;
  },

  update: async (id: string, payload: UpdateAcademicSessionPayload) => {
    const res = await axiosInstance.patch(`/academic-sessions/${id}`, payload);
    return res.data.data as AcademicSession;
  },

  setAsCurrent: async (id: string) => {
    const res = await axiosInstance.patch(`/academic-sessions/${id}`, {
      isCurrent: true,
    });
    return res.data.data as AcademicSession;
  },
};