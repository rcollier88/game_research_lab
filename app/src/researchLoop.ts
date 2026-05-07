import type {
  DeviceState,
  ObjectiveKey,
  ObjectiveState,
  SceneObject,
  SceneObjectType,
  SimulatedDeviceEvent,
} from './types'

type DeviceRequirement = {
  eventPresetId?: string
  key?: keyof DeviceState
  label: string
  min?: number
  value?: boolean | number
}

export type ResearchStep = {
  id: string
  objectiveKey: ObjectiveKey
  targetType: SceneObjectType
  label: string
  prompt: string
  marker: string
  completeMarker: string
  deviceRequirement?: DeviceRequirement
  successEvent: string
  lockedEvent?: string
  requires: ObjectiveKey[]
  dialogue: {
    title: string
    body: string
  }
  repeatDialogue: {
    title: string
    body: string
  }
}

export type ResearchScenario = {
  id: string
  name: string
  summaryTitle: string
  summaryLabel: string
  description: string
  steps: ResearchStep[]
}

export const RESEARCH_SCENARIOS: ResearchScenario[] = [
  {
    id: 'haptic_world_response',
    name: 'Haptic World Response',
    summaryTitle: 'Starter scenario complete',
    summaryLabel: 'haptic response pass',
    description: 'Briefing, simulated haptic activation, environmental response, and exit.',
    steps: [
      {
        id: 'guide_briefing',
        objectiveKey: 'npcMet',
        targetType: 'npc',
        label: 'Talk to guide NPC',
        prompt: 'Talk to the guide NPC',
        marker: 'Start: press E',
        completeMarker: 'Briefed',
        successEvent: 'Guide NPC briefed the research objective',
        requires: [],
        dialogue: {
          title: 'Guide NPC',
          body: 'Welcome to the sandbox. Start by activating the haptic test point so we can observe how simulated feedback changes the experience.',
        },
        repeatDialogue: {
          title: 'Guide NPC',
          body: 'Briefing is complete. Move to the haptic test point and press E to simulate a device-driven world response.',
        },
      },
      {
        id: 'haptic_activation',
        objectiveKey: 'poiObserved',
        targetType: 'poi',
        label: 'Activate haptic test point',
        prompt: 'Activate the haptic test point',
        marker: 'Haptic test: press E',
        completeMarker: 'Signal active',
        successEvent: 'Haptic test point activated environment response',
        lockedEvent: 'Talk to the guide NPC before activating the haptic test point',
        requires: ['npcMet'],
        dialogue: {
          title: 'Haptic Test Point',
          body: 'Mock haptic pulse enabled. The environment shifts to show how a simulated device signal can drive world state.',
        },
        repeatDialogue: {
          title: 'Haptic Test Point',
          body: 'The haptic response is already active. Proceed to the exit portal to complete the research pass.',
        },
      },
      {
        id: 'portal_exit',
        objectiveKey: 'portalReached',
        targetType: 'portal',
        label: 'Reach exit portal',
        prompt: 'Reach the exit portal',
        marker: 'Exit portal: press E',
        completeMarker: 'Complete',
        successEvent: 'Research loop complete',
        lockedEvent: 'Portal locked until NPC and research point are complete',
        requires: ['npcMet', 'poiObserved'],
        dialogue: {
          title: 'Research Loop Complete',
          body: 'The first loop is complete: briefing, simulated device activation, environmental response, and exit.',
        },
        repeatDialogue: {
          title: 'Research Loop Complete',
          body: 'The scenario is already complete. Review the summary and research log before resetting or exporting the scene.',
        },
      },
    ],
  },
  {
    id: 'neuro_focus_calibration',
    name: 'Neuro Focus Calibration',
    summaryTitle: 'Focus scenario complete',
    summaryLabel: 'focus calibration pass',
    description: 'Mock brainwave focus calibration with environment adaptation and exit.',
    steps: [
      {
        id: 'focus_guide',
        objectiveKey: 'npcMet',
        targetType: 'npc',
        label: 'Meet calibration guide',
        prompt: 'Meet the calibration guide',
        marker: 'Calibrate: press E',
        completeMarker: 'Calibrated',
        successEvent: 'Calibration guide started focus baseline',
        requires: [],
        dialogue: {
          title: 'Calibration Guide',
          body: 'This template explores how mock focus signals might adapt an immersive scene. Start by setting a baseline at the focus station.',
        },
        repeatDialogue: {
          title: 'Calibration Guide',
          body: 'Baseline is recorded. Move to the focus station and activate the mock signal.',
        },
      },
      {
        id: 'focus_station',
        objectiveKey: 'poiObserved',
        targetType: 'poi',
        label: 'Activate focus station',
        prompt: 'Raise mock focus to 80 or trigger Focus spike',
        marker: 'Focus station',
        completeMarker: 'Focus active',
        successEvent: 'Focus station raised mock attention signal',
        lockedEvent: 'Meet the calibration guide before activating the focus station',
        deviceRequirement: {
          eventPresetId: 'neuro_focus_spike',
          key: 'focusLevel',
          label: 'Focus signal >= 80 or Focus spike event',
          min: 80,
        },
        requires: ['npcMet'],
        dialogue: {
          title: 'Focus Station',
          body: 'Mock attention signal reached the research threshold. The same scene mechanics can now represent a brainwave-driven adaptation pass.',
        },
        repeatDialogue: {
          title: 'Focus Station',
          body: 'Focus signal is already active. Proceed to the exit portal to complete this calibration run.',
        },
      },
      {
        id: 'focus_exit',
        objectiveKey: 'portalReached',
        targetType: 'portal',
        label: 'Exit calibration run',
        prompt: 'Exit the calibration run',
        marker: 'Exit run: press E',
        completeMarker: 'Complete',
        successEvent: 'Focus calibration loop complete',
        lockedEvent: 'Complete guide and focus station steps before exiting',
        requires: ['npcMet', 'poiObserved'],
        dialogue: {
          title: 'Focus Calibration Complete',
          body: 'The calibration loop is complete: baseline, mock signal activation, environment response, and exit.',
        },
        repeatDialogue: {
          title: 'Focus Calibration Complete',
          body: 'The focus scenario is already complete. Review the summary and research log before resetting or exporting.',
        },
      },
    ],
  },
]

export const DEFAULT_SCENARIO_ID = RESEARCH_SCENARIOS[0].id

export function getScenario(id: string) {
  return RESEARCH_SCENARIOS.find((scenario) => scenario.id === id) ?? RESEARCH_SCENARIOS[0]
}

export function getNextStep(scenario: ResearchScenario, objectives: ObjectiveState) {
  return scenario.steps.find((step) => !objectives[step.objectiveKey]) ?? null
}

export function getStepForObject(scenario: ResearchScenario, object: SceneObject) {
  return scenario.steps.find((step) => step.targetType === object.type) ?? null
}

export function isStepUnlocked(step: ResearchStep, objectives: ObjectiveState) {
  return step.requires.every((key) => objectives[key])
}

export function getObjectiveRows(scenario: ResearchScenario, objectives: ObjectiveState) {
  return scenario.steps.map((step) => ({
    id: step.id,
    done: objectives[step.objectiveKey],
    detail: step.deviceRequirement?.label,
    label: step.label,
  }))
}

export function getDeviceQualifiedStep(
  scenario: ResearchScenario,
  objectives: ObjectiveState,
  device: DeviceState,
  deviceEvents: SimulatedDeviceEvent[],
) {
  return (
    scenario.steps.find(
      (step) =>
        step.deviceRequirement &&
        !objectives[step.objectiveKey] &&
        isStepUnlocked(step, objectives) &&
        isDeviceRequirementMet(step.deviceRequirement, device, deviceEvents),
    ) ?? null
  )
}

function isDeviceRequirementMet(
  requirement: DeviceRequirement,
  device: DeviceState,
  deviceEvents: SimulatedDeviceEvent[],
) {
  const eventMatches = requirement.eventPresetId
    ? deviceEvents.some((event) => event.presetId === requirement.eventPresetId)
    : false

  if (eventMatches) {
    return true
  }

  if (!requirement.key) {
    return false
  }

  const current = device[requirement.key]

  if (typeof requirement.value !== 'undefined') {
    return current === requirement.value
  }

  if (typeof requirement.min === 'number' && typeof current === 'number') {
    return current >= requirement.min
  }

  return false
}

export function getMarkerText(scenario: ResearchScenario, object: SceneObject, objectives: ObjectiveState) {
  const step = getStepForObject(scenario, object)

  if (!step) {
    return null
  }

  if (objectives[step.objectiveKey]) {
    return step.completeMarker
  }

  if (!isStepUnlocked(step, objectives)) {
    return null
  }

  return step.marker
}

export function isMarkerComplete(scenario: ResearchScenario, object: SceneObject, objectives: ObjectiveState) {
  const step = getStepForObject(scenario, object)
  return Boolean(step && objectives[step.objectiveKey])
}

export function isLoopComplete(scenario: ResearchScenario, objectives: ObjectiveState) {
  return scenario.steps.every((step) => objectives[step.objectiveKey])
}
