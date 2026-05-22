import axiosInstance from "../../services/axiosInstance"

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Section {
  _id: string
  name: string
  isActive: boolean
}

export interface ClassItem {
  _id: string
  name: string
  sections: Section[]
  isActive: boolean
  academicSessionId: {
    _id: string
    name: string
  }
  createdAt: string
  updatedAt: string
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface GetClassesResponse {
  data: ClassItem[]
  meta: PaginationMeta
}

export interface GetClassesParams {
  page?: number
  limit?: number
  search?: string
  academicSessionId?: string
  isActive?: boolean
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface CreateClassPayload {
  name: string
  academicSessionId: string
  isActive?: boolean
}

export interface UpdateClassPayload {
  name?: string
  isActive?: boolean
  academicSessionId?: string
}

export interface CreateSectionPayload {
  name: string
  isActive?: boolean
}

export interface UpdateSectionPayload {
  name?: string
  displayOrder?: number
  isActive?: boolean
}

// ─── API ─────────────────────────────────────────────────────────────────────

export const classApi = {
  getClasses: async (params: GetClassesParams = {}): Promise<GetClassesResponse> => {
    const response = await axiosInstance.get('/classes', { params })
    return { data: response.data.data, meta: response.data.meta }
  },

  getClassById: async (classId: string): Promise<ClassItem> => {
    const response = await axiosInstance.get(`/classes/${classId}`)
    return response.data.data
  },

  createClass: async (payload: CreateClassPayload): Promise<ClassItem> => {
    const response = await axiosInstance.post('/classes', payload)
    return response.data.data
  },

  updateClass: async (classId: string, payload: UpdateClassPayload): Promise<ClassItem> => {
    const response = await axiosInstance.patch(`/classes/${classId}`, payload)
    return response.data.data
  },

  createSection: async (classId: string, payload: CreateSectionPayload): Promise<ClassItem> => {
    const response = await axiosInstance.post(`/classes/${classId}/sections`, payload)
    return response.data.data
  },

  updateSection: async (classId: string, sectionId: string, payload: UpdateSectionPayload): Promise<ClassItem> => {
    const response = await axiosInstance.patch(`/classes/${classId}/sections/${sectionId}`, payload)
    return response.data.data
  },

  deleteSection: async (classId: string, sectionId: string, deletionRemark: string): Promise<ClassItem> => {
    const response = await axiosInstance.delete(`/classes/${classId}/sections/${sectionId}`, {
      data: { deletionRemark },
    })
    return response.data.data
  },
}
