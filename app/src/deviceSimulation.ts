import type { DeviceEventPreset } from './types'

export const DEVICE_EVENT_PRESETS: DeviceEventPreset[] = [
  {
    channel: 'haptic',
    detail: 'Simulates a short suit pulse when the environment responds to a research cue.',
    id: 'haptic_pulse_burst',
    label: 'Pulse burst',
    updates: { hapticPulse: true },
    value: 'pulse=burst',
  },
  {
    channel: 'haptic',
    detail: 'Simulates directional pressure for navigation or spatial awareness tests.',
    id: 'haptic_directional_pressure',
    label: 'Directional pressure',
    updates: { hapticPulse: true, calmLevel: 54 },
    value: 'direction=left, pressure=medium',
  },
  {
    channel: 'neuro',
    detail: 'Mocks a focus increase from a brain-signal device without using hardware APIs.',
    id: 'neuro_focus_spike',
    label: 'Focus spike',
    updates: { focusLevel: 86 },
    value: 'focus=86',
  },
  {
    channel: 'biometric',
    detail: 'Mocks a regulated calm signal after an immersive stimulus settles.',
    id: 'biometric_calm_recovery',
    label: 'Calm recovery',
    updates: { calmLevel: 76 },
    value: 'calm=76',
  },
]
