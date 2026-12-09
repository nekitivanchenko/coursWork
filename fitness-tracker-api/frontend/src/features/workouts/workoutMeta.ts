import {
  Activity,
  Bike,
  CircleDot,
  Dumbbell,
  Footprints,
  Gauge,
  HeartPulse,
  Music2,
  PersonStanding,
  Sparkles,
  StretchHorizontal,
  Swords,
  Waves,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import type { WorkoutType } from '@/types/api'

export type WorkoutTone =
  | 'rose'
  | 'volt'
  | 'violet'
  | 'fuchsia'
  | 'amber'
  | 'sky'
  | 'cyan'
  | 'orange'
  | 'emerald'
  | 'teal'
  | 'lime'
  | 'red'
  | 'pink'
  | 'neutral'

export interface WorkoutMeta {
  icon: LucideIcon
  tone: WorkoutTone
}

export const WORKOUT_META: Record<WorkoutType, WorkoutMeta> = {
  CARDIO: { icon: HeartPulse, tone: 'rose' },
  STRENGTH: { icon: Dumbbell, tone: 'volt' },
  YOGA: { icon: Sparkles, tone: 'violet' },
  PILATES: { icon: Activity, tone: 'fuchsia' },
  CROSSFIT: { icon: Zap, tone: 'amber' },
  SWIMMING: { icon: Waves, tone: 'sky' },
  CYCLING: { icon: Bike, tone: 'cyan' },
  RUNNING: { icon: Footprints, tone: 'orange' },
  WALKING: { icon: PersonStanding, tone: 'emerald' },
  STRETCHING: { icon: StretchHorizontal, tone: 'teal' },
  FUNCTIONAL: { icon: Gauge, tone: 'lime' },
  BOXING: { icon: Swords, tone: 'red' },
  DANCE: { icon: Music2, tone: 'pink' },
  OTHER: { icon: CircleDot, tone: 'neutral' },
}
