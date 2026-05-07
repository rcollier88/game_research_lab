import { create } from 'zustand'
import { DEVICE_EVENT_PRESETS } from './deviceSimulation'
import {
  DEFAULT_SCENARIO_ID,
  getDeviceQualifiedStep,
  getScenario,
  getStepForObject,
  isStepUnlocked,
} from './researchLoop'
import { OBJECT_LIBRARY, STARTER_SCENE } from './starterScene'
import type {
  DeviceState,
  DialogueState,
  EditorMode,
  ObjectiveState,
  ResearchLogEntry,
  SceneObject,
  SceneObjectType,
  SimulatedDeviceEvent,
  Vector3Tuple,
} from './types'

const EMPTY_OBJECTIVES: ObjectiveState = {
  npcMet: false,
  poiObserved: false,
  portalReached: false,
}

const DEFAULT_DEVICE_STATE: DeviceState = {
  hapticPulse: false,
  focusLevel: 52,
  calmLevel: 48,
}

type SceneStore = {
  mode: EditorMode
  activeScenarioId: string
  objects: SceneObject[]
  objectives: ObjectiveState
  device: DeviceState
  deviceEvents: SimulatedDeviceEvent[]
  dialogue: DialogueState
  environmentActive: boolean
  researchLog: ResearchLogEntry[]
  selectedObjectId: string | null
  selectedType: SceneObjectType
  lastEvent: string
  addObject: (type: SceneObjectType, position: [number, number]) => void
  completeStarterScenario: () => void
  interactAt: (position: Vector3Tuple) => void
  replaceScene: (objects: SceneObject[], event: string) => void
  resetScene: () => void
  selectObject: (id: string | null) => void
  setActiveScenario: (id: string) => void
  setLastEvent: (event: string) => void
  setMode: (mode: EditorMode) => void
  setSelectedType: (type: SceneObjectType) => void
  setDeviceValue: (key: keyof DeviceState, value: boolean | number) => void
  triggerDeviceEvent: (presetId: string) => void
  updateObject: (id: string, updates: Partial<SceneObject>) => void
}

export const useSceneStore = create<SceneStore>((set) => ({
  mode: 'edit',
  activeScenarioId: DEFAULT_SCENARIO_ID,
  objects: STARTER_SCENE,
  objectives: EMPTY_OBJECTIVES,
  device: DEFAULT_DEVICE_STATE,
  deviceEvents: [],
  dialogue: null,
  environmentActive: false,
  researchLog: [],
  selectedObjectId: null,
  selectedType: 'structure',
  lastEvent: 'Starter scene ready',
  addObject: (type, position) =>
    set((state) => {
      const item = OBJECT_LIBRARY.find((libraryItem) => libraryItem.type === type)
      const label = item?.label ?? 'Object'
      const object: SceneObject = {
        id: createId(type),
        type,
        label,
        position: [snap(position[0]), 0, snap(position[1])],
        rotation: [0, 0, 0],
        scale: item?.defaultScale ?? [1, 1, 1],
      }

      return {
        objects: [...state.objects, object],
        selectedObjectId: object.id,
        lastEvent: `${label} placed`,
      }
    }),
  completeStarterScenario: () =>
    set((state) => {
      const scenario = getScenario(state.activeScenarioId)
      const finalStep = scenario.steps[scenario.steps.length - 1]
      const completedObjectives = {
        npcMet: true,
        poiObserved: true,
        portalReached: true,
      }

      return {
        device: { ...state.device, hapticPulse: true, focusLevel: Math.max(state.device.focusLevel, 72) },
        deviceEvents: [
          createDeviceEvent({
            channel: 'haptic',
            detail: 'Test helper completed scenario with simulated signal state.',
            id: 'test_haptic_completion',
            label: 'Test completion signal',
            presetId: 'test_haptic_completion',
            value: 'haptic=active, focus=72',
          }),
          ...state.deviceEvents,
        ].slice(0, 6),
        dialogue: finalStep.dialogue,
        environmentActive: true,
        objectives: completedObjectives,
        researchLog: [
          ...scenario.steps
            .map((step) =>
              createLogEntry({
                category: 'objective',
                message: step.successEvent,
                source: step.targetType,
              }),
            )
            .reverse(),
          createLogEntry({
            category: 'device',
            detail: 'Test helper completed scenario with simulated signal state.',
            message: 'Mock device state applied',
            source: 'test',
            value: 'haptic=active, focus=72',
          }),
        ],
        lastEvent: finalStep.successEvent,
      }
    }),
  interactAt: (position) =>
    set((state) => {
      const nearest = findNearestInteractable(state.objects, position)

      if (!nearest) {
        return { lastEvent: 'No nearby research interaction' }
      }

      const scenario = getScenario(state.activeScenarioId)
      const step = getStepForObject(scenario, nearest)

      if (!step) {
        return { lastEvent: 'Object has no play-mode behavior yet' }
      }

      if (!isStepUnlocked(step, state.objectives)) {
        return {
          dialogue: step.lockedEvent
            ? {
                title: 'Objective locked',
                body: step.lockedEvent,
              }
            : state.dialogue,
          lastEvent: step.lockedEvent ?? 'Objective is locked',
        }
      }

      if (state.objectives[step.objectiveKey]) {
        return {
          dialogue: step.repeatDialogue,
          lastEvent: `${step.label} already complete`,
        }
      }

      if (nearest.type === 'npc') {
        return {
          objectives: { ...state.objectives, npcMet: true },
          dialogue: step.dialogue,
          researchLog: addLogEntry(state.researchLog, {
            category: 'objective',
            message: step.successEvent,
            source: nearest.type,
          }),
          lastEvent: step.successEvent,
        }
      }

      if (nearest.type === 'poi') {
        if (step.deviceRequirement) {
          return {
            dialogue: {
              title: step.dialogue.title,
              body: step.deviceRequirement.label,
            },
            lastEvent: `Device requirement pending: ${step.deviceRequirement.label}`,
          }
        }

        return {
          device: { ...state.device, hapticPulse: true, focusLevel: Math.max(state.device.focusLevel, 72) },
          environmentActive: true,
          objectives: { ...state.objectives, poiObserved: true },
          dialogue: step.dialogue,
          researchLog: addLogEntry(state.researchLog, {
            category: 'objective',
            message: step.successEvent,
            source: nearest.type,
          }),
          lastEvent: step.successEvent,
        }
      }

      if (nearest.type === 'portal') {
        return {
          objectives: { ...state.objectives, portalReached: true },
          dialogue: step.dialogue,
          researchLog: addLogEntry(state.researchLog, {
            category: 'objective',
            message: step.successEvent,
            source: nearest.type,
          }),
          lastEvent: step.successEvent,
        }
      }

      return { lastEvent: 'Object has no play-mode behavior yet' }
    }),
  replaceScene: (objects, event) =>
    set({
      objects,
      objectives: EMPTY_OBJECTIVES,
      device: DEFAULT_DEVICE_STATE,
      deviceEvents: [],
      dialogue: null,
      environmentActive: false,
      researchLog: [],
      selectedObjectId: null,
      lastEvent: event,
    }),
  resetScene: () =>
    set({
      objects: STARTER_SCENE,
      objectives: EMPTY_OBJECTIVES,
      device: DEFAULT_DEVICE_STATE,
      deviceEvents: [],
      dialogue: null,
      environmentActive: false,
      researchLog: [],
      selectedObjectId: null,
      lastEvent: 'Starter scene reset',
    }),
  selectObject: (id) =>
    set({
      selectedObjectId: id,
      lastEvent: id ? 'Object selected' : 'Selection cleared',
    }),
  setActiveScenario: (id) =>
    set({
      activeScenarioId: id,
      objectives: EMPTY_OBJECTIVES,
      device: DEFAULT_DEVICE_STATE,
      deviceEvents: [],
      dialogue: null,
      environmentActive: false,
      researchLog: [],
      lastEvent: `${getScenario(id).name} scenario loaded`,
    }),
  setLastEvent: (event) => set({ lastEvent: event }),
  setMode: (mode) =>
    set({
      mode,
      lastEvent: mode === 'play' ? 'First-person play mode active' : 'Editor active',
    }),
  setSelectedType: (type) =>
    set({
      selectedType: type,
      lastEvent: `${OBJECT_LIBRARY.find((item) => item.type === type)?.label ?? 'Object'} selected`,
    }),
  setDeviceValue: (key, value) =>
    set((state) => {
      const message =
        key === 'hapticPulse'
          ? `Haptic pulse ${value ? 'enabled' : 'disabled'}`
          : `${deviceLabel(key)} changed to ${value}`
      const nextDevice = { ...state.device, [key]: value }
      const nextLog = addLogEntry(state.researchLog, {
        category: 'device',
        detail: 'Manual mock device input changed from the inspector.',
        message,
        source: key,
        value: String(value),
      })
      const deviceCompletion = getDeviceCompletion(state, nextDevice, state.deviceEvents, nextLog)

      return {
        device: nextDevice,
        ...deviceCompletion,
        lastEvent: deviceCompletion.lastEvent ?? message,
      }
    }),
  triggerDeviceEvent: (presetId) =>
    set((state) => {
      const preset = DEVICE_EVENT_PRESETS.find((item) => item.id === presetId)

      if (!preset) {
        return { lastEvent: 'Unknown simulated device event' }
      }

      const event = createDeviceEvent(preset)
      const message = `${preset.label} simulated`
      const nextDevice = { ...state.device, ...preset.updates }
      const nextEvents = [event, ...state.deviceEvents].slice(0, 6)
      const nextLog = addLogEntry(state.researchLog, {
        category: 'device',
        detail: preset.detail,
        message,
        source: preset.channel,
        value: preset.value,
      })
      const deviceCompletion = getDeviceCompletion(state, nextDevice, nextEvents, nextLog)

      return {
        device: nextDevice,
        deviceEvents: nextEvents,
        ...deviceCompletion,
        lastEvent: deviceCompletion.lastEvent ?? message,
      }
    }),
  updateObject: (id, updates) =>
    set((state) => ({
      objects: state.objects.map((object) =>
        object.id === id ? { ...object, ...updates } : object,
      ),
      lastEvent: 'Object updated',
    })),
}))

function snap(value: number) {
  return Math.round(value * 2) / 2
}

function createId(prefix: SceneObjectType) {
  if ('randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`
  }

  return `${prefix}-${Date.now()}-${Math.round(Math.random() * 10000)}`
}

function findNearestInteractable(objects: SceneObject[], position: Vector3Tuple) {
  const interactables = objects.filter((object) =>
    ['npc', 'poi', 'portal'].includes(object.type),
  )
  let nearest: SceneObject | null = null
  let nearestDistance = Number.POSITIVE_INFINITY

  for (const object of interactables) {
    const distance = Math.hypot(object.position[0] - position[0], object.position[2] - position[2])

    if (distance < nearestDistance) {
      nearest = object
      nearestDistance = distance
    }
  }

  return nearestDistance <= 2.4 ? nearest : null
}

function addLogEntry(
  entries: ResearchLogEntry[],
  input: Omit<ResearchLogEntry, 'id' | 'timestamp'>,
) {
  return [createLogEntry(input), ...entries].slice(0, 8)
}

function createLogEntry(input: Omit<ResearchLogEntry, 'id' | 'timestamp'>) {
  return {
    ...input,
    id: createId('poi'),
    timestamp: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
  }
}

function createDeviceEvent(input: {
  channel: SimulatedDeviceEvent['channel']
  detail: string
  id: string
  label: string
  presetId?: string
  value: string
}) {
  return {
    channel: input.channel,
    detail: input.detail,
    id: createId('poi'),
    label: input.label,
    presetId: input.presetId ?? input.id,
    timestamp: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
    value: input.value,
  }
}

function getDeviceCompletion(
  state: SceneStore,
  device: DeviceState,
  deviceEvents: SimulatedDeviceEvent[],
  researchLog: ResearchLogEntry[],
) {
  const scenario = getScenario(state.activeScenarioId)
  const step = getDeviceQualifiedStep(scenario, state.objectives, device, deviceEvents)

  if (!step) {
    return { researchLog }
  }

  return {
    dialogue: step.dialogue,
    environmentActive: step.targetType === 'poi' ? true : state.environmentActive,
    objectives: { ...state.objectives, [step.objectiveKey]: true },
    researchLog: addLogEntry(researchLog, {
      category: 'objective',
      detail: step.deviceRequirement?.label,
      message: step.successEvent,
      source: 'device-requirement',
    }),
    lastEvent: step.successEvent,
  }
}

function deviceLabel(key: keyof DeviceState) {
  if (key === 'focusLevel') {
    return 'Focus signal'
  }

  if (key === 'calmLevel') {
    return 'Calm signal'
  }

  return 'Haptic pulse'
}
