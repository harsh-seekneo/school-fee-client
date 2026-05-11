import axiosInstance from './axiosInstance'
import { API_ROOT_URL } from './apiConfig'

type UnknownRecord = Record<string, unknown>

export type HealthStatus = {
  status: string
  message: string
}

export type AuthUser = {
  id: string
  email: string
  role: string
  name: string
}

export type AuthPayload = {
  accessToken: string
  refreshToken: string
  user: AuthUser | null
}

export type StudentRecord = {
  _id: string
  studentId: string
  fullName: string
  dob: string
  classId: string
  className: string
  section: string
  gender: string
  lastYearBalance: number
  admissionDate: string
  academicSessionId: string
  academicSessionName: string
  parentName: string
  parentContact: string
  motherName: string
  alternateContact: string
  address: string
  feeStatus: string
  transport: string
}

export type StudentPayload = {
  fullName: string
  studentId: string
  dateOfBirth: string
  classId?: string
  section: string
  gender: string
  lastYearBalance: number
  admissionDate: string
  academicSessionId?: string
  parentName: string
  parentContact: string
  motherName?: string
  alternateContact?: string
  address: string
}

export type RoleRecord = {
  id: string
  name: string
  description: string
  status: string
}

export type UserRecord = {
  id: string
  name: string
  email: string
  role: string
  status: string
  lastLogin?: string   // ✅ ADD THIS
}

export type ClassRecord = {
  id: string
  name: string
  section: string
  academicSessionId: string
  academicSessionName: string
  status: string
}
export type SettingsRecord = {
  schoolName: string
  schoolCode: string
  contactEmail: string
  sessionTimeout: number
  autoLogout: boolean
  logo?: string
}

export type AcademicSessionRecord = {
  id: string
  name: string
  status: string
  startDate: string
  endDate: string
}
export type Role = {
  _id: string;
  name: string;
};


const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const asArray = (value: unknown): UnknownRecord[] =>
  Array.isArray(value) ? value.filter(isRecord) : []

const extractCollection = (value: unknown): UnknownRecord[] => {
  if (Array.isArray(value)) {
    return value.filter(isRecord)
  }

  if (!isRecord(value)) {
    return []
  }

  const collectionCandidates = [
    value.items,
    value.results,
    value.records,
    value.rows,
    value.data,
    isRecord(value.data) ? value.data.items : undefined,
    isRecord(value.data) ? value.data.results : undefined,
    isRecord(value.data) ? value.data.records : undefined,
    isRecord(value.payload) ? value.payload.items : undefined,
  ]

  for (const candidate of collectionCandidates) {
    const items = asArray(candidate)
    if (items.length > 0) {
      return items
    }
  }

  return []
}

const extractResource = (value: unknown): UnknownRecord | null => {
  if (isRecord(value)) {
    const directCandidates = [
      value.data,
      value.item,
      value.result,
      value.payload,
    ]

    for (const candidate of directCandidates) {
      if (isRecord(candidate)) {
        return candidate
      }
    }

    return value
  }

  return null
}

const pickString = (
  record: UnknownRecord | null | undefined,
  keys: string[],
  fallback = '',
) => {
  if (!record) {
    return fallback
  }

  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'string' && value.trim()) {
      return value.trim()
    }
  }

  return fallback
}

const pickNumber = (
  record: UnknownRecord | null | undefined,
  keys: string[],
  fallback = 0,
) => {
  if (!record) {
    return fallback
  }

  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value
    }

    if (typeof value === 'string') {
      const parsed = Number(value)
      if (Number.isFinite(parsed)) {
        return parsed
      }
    }
  }

  return fallback
}

const pickNestedRecord = (
  record: UnknownRecord | null | undefined,
  keys: string[],
) => {
  if (!record) {
    return null
  }

  for (const key of keys) {
    const value = record[key]
    if (isRecord(value)) {
      return value
    }
  }

  return null
}

const pickBooleanLabel = (
  record: UnknownRecord | null | undefined,
  keys: string[],
  trueLabel: string,
  falseLabel: string,
  fallback = '',
) => {
  if (!record) {
    return fallback
  }

  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'boolean') {
      return value ? trueLabel : falseLabel
    }
  }

  return fallback
}

const toDisplayDate = (value: string) => {
  if (!value) {
    return ''
  }

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
    return value
  }

  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) {
    return value
  }

  const day = String(parsed.getDate()).padStart(2, '0')
  const month = String(parsed.getMonth() + 1).padStart(2, '0')
  const year = parsed.getFullYear()
  return `${day}/${month}/${year}`
}

const toApiDate = (value: string) => {
  if (!value) {
    return ''
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value
  }

  const dateParts = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (!dateParts) {
    return value
  }

  const [, day, month, year] = dateParts
  return `${year}-${month}-${day}`
}

const titleFromName = (value: string) => {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
}

const normalizeAuthUser = (value: unknown): AuthUser | null => {
  const record = extractResource(value)
  if (!record) {
    return null
  }

  const roleRecord = pickNestedRecord(record, ['role'])
  const name =
    pickString(record, ['name', 'fullName', 'username']) ||
    `${pickString(record, ['firstName'])} ${pickString(record, ['lastName'])}`.trim() ||
    pickString(record, ['email'])

  return {
    id: pickString(record, ['id', '_id', 'userId']),
    email: pickString(record, ['email']),
    role:
      pickString(record, ['roleName', 'role']) ||
      pickString(roleRecord, ['name', 'roleName']) ||
      'user',
    name,
  }
}

const normalizeAuthPayload = (value: unknown): AuthPayload => {
  const resource = extractResource(value)
  const dataRecord = isRecord(value) && isRecord(value.data) ? value.data : null
  const tokenRecord = pickNestedRecord(resource, ['tokens']) || pickNestedRecord(dataRecord, ['tokens'])

  const accessToken =
    pickString(resource, ['accessToken', 'access_token', 'token']) ||
    pickString(dataRecord, ['accessToken', 'access_token', 'token']) ||
    pickString(tokenRecord, ['accessToken', 'access_token'])

  const refreshToken =
    pickString(resource, ['refreshToken', 'refresh_token']) ||
    pickString(dataRecord, ['refreshToken', 'refresh_token']) ||
    pickString(tokenRecord, ['refreshToken', 'refresh_token'])

  const user =
    normalizeAuthUser(resource?.user) ||
    normalizeAuthUser(dataRecord?.user) ||
    normalizeAuthUser(resource)

  return {
    accessToken,
    refreshToken,
    user,
  }
}

const normalizeStudent = (value: unknown): StudentRecord => {
  const record = extractResource(value) || {}
  const classRecord = pickNestedRecord(record, ['class', 'classroom'])
  const academicSessionRecord = pickNestedRecord(record, [
    'academicSession',
    'session',
  ])

  return {
    _id: pickString(record, ['id', '_id', 'studentId', 'uuid']),
    studentId: pickString(record, ['studentId', 'admissionNo', 'rollNumber', 'id']),
    fullName:
      pickString(record, ['fullName', 'name', 'studentName']) ||
      `${pickString(record, ['firstName'])} ${pickString(record, ['lastName'])}`.trim(),
    dob: toDisplayDate(
      pickString(record, ['dateOfBirth', 'dob', 'birthDate']),
    ),
    classId:
      pickString(record, ['classId']) ||
      pickString(classRecord, ['id', '_id']),
    className:
      pickString(record, ['className', 'standard']) ||
      pickString(classRecord, ['name', 'title', 'standard']),
    section:
      pickString(record, ['section']) || pickString(classRecord, ['section']),
    gender: pickString(record, ['gender', 'sex']),
    lastYearBalance: pickNumber(record, [
      'lastYearBalance',
      'previousBalance',
      'openingBalance',
    ]),
    admissionDate: toDisplayDate(
      pickString(record, ['admissionDate', 'joinedOn', 'dateOfAdmission']),
    ),
    academicSessionId:
      pickString(record, ['academicSessionId', 'sessionId']) ||
      pickString(academicSessionRecord, ['id', '_id']),
    academicSessionName:
      pickString(record, ['batchYear', 'academicSessionName', 'sessionName']) ||
      pickString(academicSessionRecord, ['name', 'title']),
    parentName:
      pickString(record, ['parentName', 'guardianName', 'fatherName']) ||
      pickString(pickNestedRecord(record, ['parent', 'guardian']), [
        'name',
        'fullName',
      ]),
    parentContact:
      pickString(record, ['parentContact', 'contact', 'phone', 'mobile']) ||
      pickString(pickNestedRecord(record, ['parent', 'guardian']), [
        'phone',
        'mobile',
        'contact',
      ]),
    motherName: pickString(record, ['motherName']),
    alternateContact: pickString(record, ['alternateContact', 'secondaryPhone']),
    address:
      pickString(record, ['address', 'currentAddress']) ||
      pickString(pickNestedRecord(record, ['parent', 'guardian']), ['address']),
    feeStatus:
      pickString(record, ['feeStatus', 'paymentStatus', 'status']) ||
      (pickNumber(record, ['lastYearBalance', 'pendingAmount'], 0) > 0
        ? 'Pending'
        : 'Paid'),
    transport:
      pickString(record, ['transport', 'transportStatus', 'transportRoute']) ||
      pickBooleanLabel(record, ['usesTransport', 'transportEnabled'], 'Yes', 'No', 'No'),
  }
}

const normalizeRole = (value: unknown): RoleRecord => {
  const record = extractResource(value) || {}

  return {
    id: pickString(record, ['id', '_id', 'roleId']),
    name: pickString(record, ['name', 'roleName'], 'Unnamed Role'),
    description: pickString(record, ['description']),
    status: pickString(record, ['status'], 'Active'),
  }
}

const normalizeUser = (value: unknown): UserRecord => {
  const record = extractResource(value) || {}
  const roleRecord = pickNestedRecord(record, ['role'])

  return {
    id: pickString(record, ['id', '_id', 'userId']),

    name:
      pickString(record, ['name', 'fullName', 'username']) ||
      `${pickString(record, ['firstName'])} ${pickString(record, ['lastName'])}`.trim() ||
      pickString(record, ['email']),

    email: pickString(record, ['email']),

    role:
      pickString(record, ['roleName', 'role']) ||
      pickString(roleRecord, ['name', 'roleName']) ||
      'User',

    status:
      pickString(record, ['status']) ||
      (record.isActive === false ? 'Inactive' : 'Active'),

    // ✅ ADD THIS
lastLogin:
  pickString(record, ['lastLogin']) ||
  (record.lastLoginAt
    ? new Date(record.lastLoginAt as string).toLocaleString()
    : "—"),  }
}

const normalizeClass = (value: unknown): ClassRecord => {
  const record = extractResource(value) || {}
  const academicSessionRecord = pickNestedRecord(record, [
    'academicSession',
    'session',
  ])

  return {
    id: pickString(record, ['id', '_id', 'classId']),
    name: pickString(record, ['name', 'title', 'standard'], 'Unnamed Class'),
    section: pickString(record, ['section']),
    academicSessionId:
      pickString(record, ['academicSessionId', 'sessionId']) ||
      pickString(academicSessionRecord, ['id', '_id']),
    academicSessionName:
      pickString(record, ['academicSessionName', 'sessionName']) ||
      pickString(academicSessionRecord, ['name', 'title']),
    status: pickString(record, ['status'], 'Active'),
  }
}

const normalizeAcademicSession = (value: unknown): AcademicSessionRecord => {
  const record = extractResource(value) || {}

  return {
    id: pickString(record, ['id', '_id', 'academicSessionId']),
    name:
      pickString(record, ['name', 'title']) ||
      `${pickString(record, ['startYear'])}/${pickString(record, ['endYear'])}`.replace(
        /^\/$/,
        '',
      ) ||
      'Unnamed Session',
    status: pickString(record, ['status'], 'Active'),
    startDate: toDisplayDate(pickString(record, ['startDate'])),
    endDate: toDisplayDate(pickString(record, ['endDate'])),
  }
}

const normalizeSettings = (value: unknown): SettingsRecord => {
  const record = extractResource(value) || {}

  return {
    schoolName: pickString(record, ['schoolName', 'name']),
    schoolCode: pickString(record, ['schoolCode', 'code']),
    contactEmail: pickString(record, ['contactEmail', 'email']),
    sessionTimeout: pickNumber(record, ['sessionTimeout'], 30),
    autoLogout:
      record.autoLogout === true ||
      record.autoLogout === 'true' ||
      false,
    logo: pickString(record, ['logo']),
  }
}

export const getSettings = async () => {
  const { data } = await axiosInstance.get('/settings')
  return normalizeSettings(data)
}

export const getHealth = async (): Promise<HealthStatus> => {
  const { data } = await axiosInstance.get(`${API_ROOT_URL}/health`)
  const record = extractResource(data)

  return {
    status: pickString(record, ['status'], 'ok'),
    message: pickString(record, ['message'], 'Backend connected'),
  }
}

export const loginRequest = async (credentials: {
  email: string
  password: string
}) => {
  const { data } = await axiosInstance.post(
    `/auth/login`,
    credentials,
    {
      withCredentials: true,
    }
  )

  const normalized = normalizeAuthPayload(data)

  // 🔥 STORE ACCESS TOKEN HERE
  if (normalized?.accessToken) {
    localStorage.setItem("accessToken", normalized.accessToken)
  }

  return normalized
}

export const refreshTokenRequest = async () => {
  const { data } = await axiosInstance.post(
    `/auth/refresh-token`,
    {}, // 🔥 empty body
    {
      withCredentials: true, // 🔥 IMPORTANT
    }
  )
  return normalizeAuthPayload(data)
}

export const logoutRequest = async () => {
  await axiosInstance.post(
    `/auth/logout`,
    {},
    {
      withCredentials: true, // 🔥 IMPORTANT
    }
  ).catch(() => undefined)
}
export const getCurrentUser = async () => {
  const { data } = await axiosInstance.get('/auth/me')
  return normalizeAuthUser(data)
}

export const listStudents = async () => {
  const { data } = await axiosInstance.get('/students')
  return extractCollection(data).map(normalizeStudent)
}

export const getStudent = async (studentId: string) => {
  const { data } = await axiosInstance.get(`/students/${studentId}`)
  return normalizeStudent(data)
}

export const createStudent = async (payload: StudentPayload) => {
  const { data } = await axiosInstance.post('/students', payload)
  return normalizeStudent(data)
}

export const updateStudent = async (studentId: string, payload: StudentPayload) => {
  const { data } = await axiosInstance.patch(`/students/${studentId}`, payload)
  return normalizeStudent(data)
}

export const listRoles = async (): Promise<any[]> => {

  const res =
    await axiosInstance.get("/roles");

  return res.data.data;
};

export const listUsers = async () => {
  const { data } = await axiosInstance.get('/users')
  return extractCollection(data).map(normalizeUser)
}
// ================= SYSTEM SETTINGS =================

export const getSystemSettings =
  async () => {

    const res =
      await axiosInstance.get(
        "/settings"
      );

    return res.data.data;
  };

export const saveSystemSettings =
  async (data: FormData) => {

    const res =
      await axiosInstance.put(
        "/settings",
        data,
        {
          headers: {
            "Content-Type":
              "multipart/form-data",
          },
        }
      );

    return res.data.data;
  };

// ================= USERS =================

export const createUser = async (payload: {
  fullName: string;
  email: string;
  password: string;
  roleId: string;
  isActive: boolean; // ✅ added
}) => {
  const { data } = await axiosInstance.post("/users", payload);

  return normalizeUser(data);
};




export const listClasses = async () => {
  const { data } = await axiosInstance.get('/classes')
  return extractCollection(data).map(normalizeClass)
}

export const listAcademicSessions = async () => {
  const { data } = await axiosInstance.get('/academic-sessions', {
    params: { status: 'ACTIVE' }
  })
  return extractCollection(data).map(normalizeAcademicSession)
}

export const getAvatarInitials = (value: string) => titleFromName(value)
export const formatCurrency = (value: number) => `Rs. ${value.toLocaleString('en-IN')}`
export const formatApiDate = toApiDate
export const formatDisplayDate = toDisplayDate 