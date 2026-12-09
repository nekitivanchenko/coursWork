export type Role = 'ADMIN' | 'USER' | string

export interface UserResponse {
  id: number
  username: string
  email: string
  role: Role
}

export interface WorkoutResponse {
  id: number
  type: WorkoutType
  durationMinutes: number
  caloriesBurned: number
  createdAt: string
}

export interface ProgressMediaResponse {
  id: number
  userId: number
  workoutId: number | null
  fileName: string
  fileSize: number
  uploadedAt: string
  downloadUrl: string
}

export interface JwtAuthentication {
  token: string
  refreshToken?: string
}

export interface WorkoutRequest {
  type: WorkoutType
  durationMinutes: number
  caloriesBurned: number
}

export interface UserRequest {
  username: string
  email: string
  password: string
}

export type WorkoutType =
  | 'CARDIO'
  | 'STRENGTH'
  | 'YOGA'
  | 'PILATES'
  | 'CROSSFIT'
  | 'SWIMMING'
  | 'CYCLING'
  | 'RUNNING'
  | 'WALKING'
  | 'STRETCHING'
  | 'FUNCTIONAL'
  | 'BOXING'
  | 'DANCE'
  | 'OTHER'

export const WORKOUT_TYPES: WorkoutType[] = [
  'CARDIO',
  'STRENGTH',
  'YOGA',
  'PILATES',
  'CROSSFIT',
  'SWIMMING',
  'CYCLING',
  'RUNNING',
  'WALKING',
  'STRETCHING',
  'FUNCTIONAL',
  'BOXING',
  'DANCE',
  'OTHER',
]

export const WORKOUT_TYPE_LABEL_KEY: Record<WorkoutType, string> = {
  CARDIO: 'type_cardio',
  STRENGTH: 'type_strength',
  YOGA: 'type_yoga',
  PILATES: 'type_pilates',
  CROSSFIT: 'type_crossfit',
  SWIMMING: 'type_swimming',
  CYCLING: 'type_cycling',
  RUNNING: 'type_running',
  WALKING: 'type_walking',
  STRETCHING: 'type_stretching',
  FUNCTIONAL: 'type_functional',
  BOXING: 'type_boxing',
  DANCE: 'type_dance',
  OTHER: 'type_other',
}

export const WORKOUT_FILTER_LABEL_KEY: Record<'ALL' | WorkoutType, string> = {
  ALL: 'filter_all',
  ...({
    CARDIO: 'filter_cardio',
    STRENGTH: 'filter_strength',
    YOGA: 'filter_yoga',
    PILATES: 'filter_pilates',
    CROSSFIT: 'filter_crossfit',
    SWIMMING: 'filter_swimming',
    CYCLING: 'filter_cycling',
    RUNNING: 'filter_running',
    WALKING: 'filter_walking',
    STRETCHING: 'filter_stretching',
    FUNCTIONAL: 'filter_functional',
    BOXING: 'filter_boxing',
    DANCE: 'filter_dance',
    OTHER: 'filter_other',
  } satisfies Record<WorkoutType, string>),
}
