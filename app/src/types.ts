export type EditorMode = 'edit' | 'play'

export type SceneObjectType =
  | 'terrain'
  | 'structure'
  | 'path'
  | 'npc'
  | 'light'
  | 'portal'
  | 'poi'

export type Vector3Tuple = [number, number, number]

export type LibraryItem = {
  type: SceneObjectType
  label: string
  color: string
  defaultScale: Vector3Tuple
}

export type SceneObject = {
  id: string
  type: SceneObjectType
  label: string
  position: Vector3Tuple
  rotation: Vector3Tuple
  scale: Vector3Tuple
}

export type PersistedScene = {
  objects: SceneObject[]
  schemaVersion?: 'simlab.scene.v1'
  savedAt?: string
  exportedAt?: string
}

export type LocalProjectRecord = {
  id: string
  name: string
  schemaVersion: 'simlab.local-project.v1'
  scene: PersistedScene
  updatedAt: string
}

export type LocalProjectSummary = {
  id: string
  name: string
  objectCount: number
  updatedAt: string
}

export type ObjectiveState = {
  npcMet: boolean
  poiObserved: boolean
  portalReached: boolean
}

export type DeviceState = {
  hapticPulse: boolean
  focusLevel: number
  calmLevel: number
}

export type DeviceEventChannel = 'haptic' | 'biometric' | 'neuro'

export type DeviceEventPreset = {
  channel: DeviceEventChannel
  detail: string
  id: string
  label: string
  updates: Partial<DeviceState>
  value: string
}

export type SimulatedDeviceEvent = {
  channel: DeviceEventChannel
  detail: string
  id: string
  label: string
  presetId: string
  timestamp: string
  value: string
}

export type ObjectiveKey = keyof ObjectiveState

export type DialogueState = {
  title: string
  body: string
} | null

export type ResearchLogEntry = {
  category: 'objective' | 'device' | 'system'
  detail?: string
  id: string
  message: string
  source: string
  timestamp: string
  value?: string
}

export type ResearchSessionExport = {
  schemaVersion: 'simlab.research-session.v1'
  device: DeviceState
  deviceEvents: SimulatedDeviceEvent[]
  exportedAt: string
  objectives: ObjectiveState
  progress: {
    completedObjectives: number
    totalObjectives: number
  }
  researchLog: ResearchLogEntry[]
  scenario: {
    description: string
    id: string
    name: string
    summaryLabel: string
  }
  scene: {
    objectCount: number
    objects: SceneObject[]
  }
}

export type ResearchSharePackage = {
  schemaVersion: 'simlab.share-package.v1'
  exportedAt: string
  safety: {
    noExternalAssets: true
    noScripts: true
    offlineOnly: true
  }
  scene: {
    objectCount: number
    objects: SceneObject[]
  }
  session: ResearchSessionExport
  shareMode: 'offline-json'
}
