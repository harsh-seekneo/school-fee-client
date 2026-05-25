// src/features/feeStructure/feeStructure.types.ts

export type FeeStructureAssignMode = 'CLASS' | 'STUDENT'

export type FeeStructureComponentItem = {
  _id?: string
  feeComponentId: string
  componentName: string
  amount: number
  displayOrder?: number
  isOptional: boolean
}

export type FeeStructureSection = {
  _id?: string
  name: string
  displayOrder?: number
  components: FeeStructureComponentItem[]
}

export type FeeStructureListItem = {
  _id: string
  name: string
  code: string
  classId: { _id: string; name: string }
  className: string
  academicSessionId: { name: string }
  academicSessionName: { name: string }
  totalAmount: number
  status: string
  sections: FeeStructureSection[]
  createdAt: string
  updatedAt: string
  components: FeeStructureComponentItem[]
}

export type StudentSelectionPayload =
  | {
      mode: "IDS";
      studentIds: string[];
      filters?: {
        search: string;
        classId: string;
        transport: string;
        gender: string;
        batch: string;
        admissionYear: string;
      };
    }
  | {
      mode: "FILTER";
      filters: {
        search: string;
        classId: string;
        transport: string;
        gender: string;
        batch: string;
        admissionYear: string;
      };
      excludedStudentIds: string[];
      selectedCount: number;
    };

export type SavedStudentSelectionPayload =
  | StudentSelectionPayload
  | {
      mode: "FILTER";
      filters: {
        search?: string;
        classId?: string;
        transport?: string;
        gender?: string;
        batch?: string;
        admissionYear?: string;
      };
      excludedStudentIds?: (string | { _id: string })[];
      selectedCount?: number;
    };


export type metaType = {
    page: number
    limit: number
    totalItems: number
    totalPages: number
  }

export type FeeStructureListResponse = {
  items: FeeStructureListItem[]
  meta: metaType
}

export type FeeStructureDetails = {
  _id: string
  name: string
  code: string
  academicSessionId: string | { _id: string }
  applicabilityType: FeeStructureAssignMode
  classId: string | { _id: string; name: string }
  studentIds?: (string | { _id: string })[]
  frequency: string
  installmentAllowed: boolean
  installmentCount: number
  dueDate?: string
  status: string
  totalAmount: number
  notes?: string
  components: FeeStructureComponentDetail[]
  selectedStudentIds?: string[]
  studentSelection?: SavedStudentSelectionPayload | null
}

export type FeeStructureListQuery = {
  search: string
  academicSessionId: string | 'ALL'
  status: string
  page: number
  limit: number
  sortBy: string
  sortOrder: string
}

export type FeeStructureFormComponentSelection = {
  feeComponentId: string
  componentName: string
  amount: number
  isOptional: boolean
}

export type FeeStructureSectionFormData = {
  name: string
  components: FeeStructureFormComponentSelection[]
}

// Form values — jo React Hook Form use karta hai
export type FeeStructureBuilderFormValues = {
  applicabilityType: FeeStructureAssignMode
  classId: string
  frequency: string
  installmentAllowed: boolean
  installmentCount: number
  dueDate?: string
  status: string
  sections: FeeStructureSectionFormData[]
  notes?: string
  studentSelection?: StudentSelectionPayload
}

export type FeeStructureComponentDetail = {
  _id: string
  feeComponentId: string
  componentName: string
  amount: number
  isOptional: boolean
  displayOrder: number
}

export type FeeStructureComponentPayload = {
  feeComponentId: string
  amount: number
  isOptional?: boolean
  displayOrder?: number
}

// Jo backend ko bhejte hain
export type FeeStructureBuilderPayload = {
  applicabilityType: FeeStructureAssignMode
  classId?: string
  studentSelection?: StudentSelectionPayload
  frequency: string
  installmentAllowed: boolean
  installmentCount: number
  dueDate?: string
  status: string
  components: FeeStructureComponentPayload[]
  notes?: string
}
