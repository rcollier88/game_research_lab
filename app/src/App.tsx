import {
  Activity,
  Brain,
  Box,
  FileDown,
  FileUp,
  Gamepad2,
  HardDriveDownload,
  HardDriveUpload,
  HeartPulse,
  MousePointer2,
  RotateCcw,
  Share2,
  Waves,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import './App.css'
import { DEVICE_EVENT_PRESETS } from './deviceSimulation'
import {
  getNextStep,
  getObjectiveRows,
  getScenario,
  isLoopComplete,
  RESEARCH_SCENARIOS,
} from './researchLoop'
import { SCHEMA_VERSIONS } from './schema'
import { OBJECT_LIBRARY } from './starterScene'
import { listLocalProjects, loadLocalProject, loadScene, saveLocalProject, saveScene } from './storage'
import { useSceneStore } from './store'
import type {
  LocalProjectSummary,
  PersistedScene,
  ResearchSessionExport,
  ResearchSharePackage,
  SceneObjectType,
} from './types'
import { WorldCanvas } from './WorldCanvas'

function App() {
  const mode = useSceneStore((state) => state.mode)
  const activeScenarioId = useSceneStore((state) => state.activeScenarioId)
  const selectedType = useSceneStore((state) => state.selectedType)
  const selectedObjectId = useSceneStore((state) => state.selectedObjectId)
  const objects = useSceneStore((state) => state.objects)
  const objectives = useSceneStore((state) => state.objectives)
  const device = useSceneStore((state) => state.device)
  const deviceEvents = useSceneStore((state) => state.deviceEvents)
  const dialogue = useSceneStore((state) => state.dialogue)
  const researchLog = useSceneStore((state) => state.researchLog)
  const lastEvent = useSceneStore((state) => state.lastEvent)
  const setMode = useSceneStore((state) => state.setMode)
  const setSelectedType = useSceneStore((state) => state.setSelectedType)
  const setActiveScenario = useSceneStore((state) => state.setActiveScenario)
  const resetScene = useSceneStore((state) => state.resetScene)
  const replaceScene = useSceneStore((state) => state.replaceScene)
  const completeStarterScenario = useSceneStore((state) => state.completeStarterScenario)
  const updateObject = useSceneStore((state) => state.updateObject)
  const setDeviceValue = useSceneStore((state) => state.setDeviceValue)
  const triggerDeviceEvent = useSceneStore((state) => state.triggerDeviceEvent)
  const selectedObject = objects.find((object) => object.id === selectedObjectId)
  const scenario = getScenario(activeScenarioId)
  const objectiveRows = getObjectiveRows(scenario, objectives)
  const completedObjectives = objectiveRows.filter((objective) => objective.done).length
  const nextPrompt = getNextStep(scenario, objectives)?.prompt ?? 'Research loop complete'
  const loopComplete = isLoopComplete(scenario, objectives)
  const showTestControls = new URLSearchParams(window.location.search).has('test')
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [projectName, setProjectName] = useState('Starter research scene')
  const [localProjects, setLocalProjects] = useState<LocalProjectSummary[]>([])
  const [selectedProjectId, setSelectedProjectId] = useState('')

  useEffect(() => {
    void listLocalProjects().then((projects) => {
      setLocalProjects(projects)
      if (projects[0]) {
        setSelectedProjectId(projects[0].id)
      }
    })
  }, [])

  async function handleSave() {
    await saveScene({ objects, savedAt: new Date().toISOString(), schemaVersion: SCHEMA_VERSIONS.scene })
    useSceneStore.getState().setLastEvent('Scene saved locally')
  }

  async function handleLoad() {
    const scene = await loadScene()
    if (scene) {
      replaceScene(scene.objects, 'Local scene loaded')
      return
    }

    useSceneStore.getState().setLastEvent('No local save found')
  }

  async function handleProjectSave() {
    const project = await saveLocalProject(projectName, {
      objects,
      savedAt: new Date().toISOString(),
      schemaVersion: SCHEMA_VERSIONS.scene,
    }, selectedProjectId || undefined)

    setProjectName(project.name)
    setSelectedProjectId(project.id)
    await refreshLocalProjects()
    useSceneStore.getState().setLastEvent(`${project.name} project saved locally`)
  }

  async function handleProjectLoad() {
    if (!selectedProjectId) {
      useSceneStore.getState().setLastEvent('Select a local project first')
      return
    }

    const project = await loadLocalProject(selectedProjectId)

    if (!project) {
      useSceneStore.getState().setLastEvent('Local project not found')
      await refreshLocalProjects()
      return
    }

    setProjectName(project.name)
    replaceScene(project.scene.objects, `${project.name} project loaded`)
  }

  async function refreshLocalProjects() {
    const projects = await listLocalProjects()
    setLocalProjects(projects)

    if (!selectedProjectId && projects[0]) {
      setSelectedProjectId(projects[0].id)
    }
  }

  function handleExport() {
    const data = JSON.stringify({
      objects,
      exportedAt: new Date().toISOString(),
      schemaVersion: SCHEMA_VERSIONS.scene,
    }, null, 2)
    downloadJson(data, 'simlab-scene.json')
    useSceneStore.getState().setLastEvent('Scene JSON exported')
  }

  function createSessionExport(): ResearchSessionExport {
    const session: ResearchSessionExport = {
      schemaVersion: SCHEMA_VERSIONS.session,
      device,
      deviceEvents,
      exportedAt: new Date().toISOString(),
      objectives,
      progress: {
        completedObjectives,
        totalObjectives: scenario.steps.length,
      },
      researchLog,
      scenario: {
        description: scenario.description,
        id: scenario.id,
        name: scenario.name,
        summaryLabel: scenario.summaryLabel,
      },
      scene: {
        objectCount: objects.length,
        objects,
      },
    }

    return session
  }

  function handleSessionExport() {
    downloadJson(JSON.stringify(createSessionExport(), null, 2), 'simlab-research-session.json')
    useSceneStore.getState().setLastEvent('Research session JSON exported')
  }

  function handleSharePackageExport() {
    const sharePackage: ResearchSharePackage = {
      schemaVersion: SCHEMA_VERSIONS.sharePackage,
      exportedAt: new Date().toISOString(),
      safety: {
        noExternalAssets: true,
        noScripts: true,
        offlineOnly: true,
      },
      scene: {
        objectCount: objects.length,
        objects,
      },
      session: createSessionExport(),
      shareMode: 'offline-json',
    }

    downloadJson(JSON.stringify(sharePackage, null, 2), 'simlab-share-package.json')
    useSceneStore.getState().setLastEvent('Offline share package exported')
  }

  async function handleImport(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    try {
      const imported = JSON.parse(await file.text()) as unknown
      const scene = validateImportedScene(imported)
      replaceScene(scene.objects, isSharePackage(imported) ? 'Offline share package imported' : 'Scene JSON imported')
    } catch {
      useSceneStore.getState().setLastEvent('Scene import failed validation')
    } finally {
      event.target.value = ''
    }
  }

  function updateSelectedScale(axis: 0 | 1 | 2, value: number) {
    if (!selectedObject) {
      return
    }

    const nextScale = [...selectedObject.scale] as [number, number, number]
    nextScale[axis] = value
    updateObject(selectedObject.id, { scale: nextScale })
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Phase 4 prototype</p>
          <h1>SimLab Research Sandbox</h1>
        </div>
        <div className="topbar-actions" aria-label="Primary controls">
          <button
            className={mode === 'edit' ? 'is-active' : ''}
            type="button"
            title="Edit mode"
            onClick={() => setMode('edit')}
          >
            <MousePointer2 size={18} />
            Edit
          </button>
          <button
            className={mode === 'play' ? 'is-active' : ''}
            type="button"
            title="Play mode"
            onClick={() => setMode('play')}
          >
            <Gamepad2 size={18} />
            Play
          </button>
          <button type="button" title="Save locally" onClick={handleSave}>
            <HardDriveUpload size={18} />
            Save
          </button>
          <button type="button" title="Load local save" onClick={handleLoad}>
            <HardDriveDownload size={18} />
            Load
          </button>
          <button type="button" title="Export scene JSON" onClick={handleExport}>
            <Box size={18} />
            Export
          </button>
          <button type="button" title="Export research session JSON" onClick={handleSessionExport}>
            <FileDown size={18} />
            Session
          </button>
          <button type="button" title="Import scene JSON" onClick={() => fileInputRef.current?.click()}>
            <FileUp size={18} />
            Import
          </button>
          <input
            ref={fileInputRef}
            accept="application/json"
            className="file-input"
            data-testid="scene-import-input"
            type="file"
            onChange={handleImport}
          />
          <button type="button" title="Reset starter scene" onClick={resetScene}>
            <RotateCcw size={18} />
            Reset
          </button>
          {showTestControls ? (
            <button type="button" onClick={completeStarterScenario}>
              Complete scenario
            </button>
          ) : null}
        </div>
      </header>

      <section className="workspace">
        <aside className="panel palette-panel" aria-label="Object palette">
          <div className="panel-heading">
            <p className="eyebrow">Object palette</p>
            <strong>{OBJECT_LIBRARY.length} primitives</strong>
          </div>
          <div className="palette-list">
            {OBJECT_LIBRARY.map((item) => (
              <button
                className={selectedType === item.type ? 'is-selected' : ''}
                key={item.type}
                type="button"
                onClick={() => setSelectedType(item.type)}
              >
                <span className="swatch" style={{ background: item.color }} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </aside>

        <section className="viewport-frame" aria-label="3D research world">
          <WorldCanvas />
          <div className="objective-hud">
            <span>{mode === 'play' ? 'Press E near marked targets' : 'Click the ground to place objects'}</span>
            <strong>{nextPrompt}</strong>
            <small>{getControlHint(mode)}</small>
          </div>
          <div className="viewport-status">
            <span>{mode === 'edit' ? 'Edit mode' : 'Play mode'}</span>
            <span>{lastEvent}</span>
          </div>
        </section>

        <aside className="panel inspector-panel" aria-label="Inspector">
          <div className="panel-heading">
            <p className="eyebrow">Progress</p>
            <strong>Overall 65%</strong>
          </div>
          <div className="progress-stack">
            <ProgressRow label="Phase 0" value={100} />
            <ProgressRow label="Phase 1" value={100} />
            <ProgressRow label="Phase 2" value={100} />
            <ProgressRow label="Phase 3" value={100} />
            <ProgressRow label="Phase 4" value={52} />
          </div>

          <div className="divider" />

          <div className="panel-heading">
            <p className="eyebrow">Local projects</p>
            <strong>{localProjects.length} saved</strong>
          </div>
          <div className="project-panel">
            <label>
              Project name
              <input
                aria-label="Project name"
                maxLength={64}
                type="text"
                value={projectName}
                onChange={(event) => setProjectName(event.target.value)}
              />
            </label>
            <div className="project-actions">
              <button type="button" onClick={handleProjectSave}>
                <HardDriveUpload size={16} />
                Save project
              </button>
              <button type="button" onClick={handleProjectLoad}>
                <HardDriveDownload size={16} />
                Load project
              </button>
            </div>
            <label>
              Saved project
              <select
                aria-label="Saved project"
                value={selectedProjectId}
                onChange={(event) => {
                  const nextId = event.target.value
                  const nextProject = localProjects.find((project) => project.id === nextId)
                  setSelectedProjectId(nextId)
                  if (nextProject) {
                    setProjectName(nextProject.name)
                  }
                }}
              >
                <option value="">No saved project selected</option>
                {localProjects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name} - {project.objectCount} objects
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="divider" />

          <div className="panel-heading">
            <p className="eyebrow">Session summary</p>
            <strong>{completedObjectives}/{scenario.steps.length} objectives</strong>
          </div>
          <div className="session-summary">
            <div>
              <span>Scenario</span>
              <strong>{scenario.name}</strong>
            </div>
            <div>
              <span>Research events</span>
              <strong>{researchLog.length}</strong>
            </div>
            <div>
              <span>Device events</span>
              <strong>{deviceEvents.length}</strong>
            </div>
            <div>
              <span>Device history</span>
              <strong>Session-only</strong>
            </div>
            <button type="button" onClick={handleSessionExport}>
              <FileDown size={16} />
              Export session
            </button>
            <button type="button" onClick={handleSharePackageExport}>
              <Share2 size={16} />
              Export package
            </button>
          </div>

          <div className="divider" />

          <div className="panel-heading">
            <p className="eyebrow">Research loop</p>
            <strong>{objectives.portalReached ? 'Complete' : 'Active'}</strong>
          </div>
          <label className="scenario-select">
            Template
            <select
              aria-label="Scenario template"
              value={activeScenarioId}
              onChange={(event) => setActiveScenario(event.target.value)}
            >
              {RESEARCH_SCENARIOS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <p className="scenario-description">{scenario.description}</p>
          <div className="objective-list">
            {objectiveRows.map((objective) => (
              <ObjectiveRow
                detail={objective.detail}
                done={objective.done}
                key={objective.id}
                label={objective.label}
              />
            ))}
          </div>

          {loopComplete ? (
            <>
              <div className="divider" />
              <div className="completion-summary">
                <p className="eyebrow">Completion summary</p>
                <strong>{scenario.summaryTitle}</strong>
                <span>
                  {scenario.steps.length} objectives cleared in the {scenario.summaryLabel} with{' '}
                  {researchLog.length} logged events. Haptic pulse is{' '}
                  {device.hapticPulse ? 'active' : 'inactive'}; focus signal is
                  {' '}
                  {device.focusLevel}.
                </span>
              </div>
            </>
          ) : null}

          <div className="divider" />

          <div className="panel-heading">
            <p className="eyebrow">Dialogue</p>
            <strong>{dialogue?.title ?? 'Standby'}</strong>
          </div>
          <p className="dialogue-copy">
            {dialogue?.body ?? 'Enter play mode and follow the marked research objective.'}
          </p>

          <div className="divider" />

          <div className="panel-heading">
            <p className="eyebrow">Device simulation</p>
            <strong>Mock inputs</strong>
          </div>
          <div className="device-panel">
            <button
              className={device.hapticPulse ? 'is-active' : ''}
              type="button"
              onClick={() => setDeviceValue('hapticPulse', !device.hapticPulse)}
            >
              <HeartPulse size={17} />
              Haptic pulse
            </button>
            <label>
              <span>
                <Brain size={15} />
                Focus {device.focusLevel}
              </span>
              <input
                max="100"
                min="0"
                type="range"
                value={device.focusLevel}
                onChange={(event) => setDeviceValue('focusLevel', Number(event.target.value))}
              />
            </label>
            <label>
              Calm {device.calmLevel}
              <input
                max="100"
                min="0"
                type="range"
                value={device.calmLevel}
                onChange={(event) => setDeviceValue('calmLevel', Number(event.target.value))}
              />
            </label>
          </div>
          <div className="device-event-panel">
            <div className="device-event-grid">
              {DEVICE_EVENT_PRESETS.map((preset) => (
                <button key={preset.id} type="button" onClick={() => triggerDeviceEvent(preset.id)}>
                  {preset.channel === 'haptic' ? <Waves size={16} /> : <Activity size={16} />}
                  <span>
                    <strong>{preset.label}</strong>
                    <small>{preset.channel}</small>
                  </span>
                </button>
              ))}
            </div>
            <div className="device-event-list">
              {deviceEvents.length ? (
                deviceEvents.map((event) => (
                  <p key={event.id}>
                    <span>{event.timestamp} - {event.channel}</span>
                    <strong>{event.label}</strong>
                    <small>{event.value}</small>
                  </p>
                ))
              ) : (
                <p className="muted">No simulated device events yet.</p>
              )}
            </div>
          </div>

          <div className="divider" />

          <div className="panel-heading">
            <p className="eyebrow">Research log</p>
            <strong>{researchLog.length} events</strong>
          </div>
          <div className="research-log">
            {researchLog.length ? (
              researchLog.map((entry) => (
                <p key={entry.id}>
                  <span>
                    {entry.timestamp} - {entry.category} - {entry.source}
                  </span>
                  <strong>{entry.message}</strong>
                  {entry.value ? <small>Value: {entry.value}</small> : null}
                  {entry.detail ? <small>{entry.detail}</small> : null}
                </p>
              ))
            ) : (
              <p className="muted">No research events yet.</p>
            )}
          </div>

          <div className="divider" />

          <div className="panel-heading">
            <p className="eyebrow">Selected object</p>
            <strong>{selectedObject?.label ?? 'None'}</strong>
          </div>
          {selectedObject ? (
            <div className="inspector-form">
              <label>
                Type
                <select
                  value={selectedObject.type}
                  onChange={(event) =>
                    updateObject(selectedObject.id, {
                      type: event.target.value as SceneObjectType,
                    })
                  }
                >
                  {OBJECT_LIBRARY.map((item) => (
                    <option key={item.type} value={item.type}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="field-grid">
                <NumberField
                  label="Width"
                  value={selectedObject.scale[0]}
                  onChange={(value) => updateSelectedScale(0, value)}
                />
                <NumberField
                  label="Height"
                  value={selectedObject.scale[1]}
                  onChange={(value) => updateSelectedScale(1, value)}
                />
                <NumberField
                  label="Depth"
                  value={selectedObject.scale[2]}
                  onChange={(value) => updateSelectedScale(2, value)}
                />
              </div>
            </div>
          ) : (
            <p className="muted">Select an object in the world to inspect it.</p>
          )}

          <div className="divider" />

          <div className="phase-notes">
            <p className="eyebrow">Phase 4 tests</p>
            <ul>
              <li>Scene JSON remains importable</li>
              <li>Session export captures research run data</li>
              <li>Share package works offline without auth</li>
            </ul>
          </div>
        </aside>
      </section>
    </main>
  )
}

function ProgressRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="progress-row">
      <div>
        <span>{label}</span>
        <strong>{value}%</strong>
      </div>
      <meter min={0} max={100} value={value} />
    </div>
  )
}

function ObjectiveRow({ detail, done, label }: { detail?: string; done: boolean; label: string }) {
  return (
    <div className={done ? 'objective-row is-complete' : 'objective-row'}>
      <span>{done ? 'Done' : 'Open'}</span>
      <div>
        <strong>{label}</strong>
        {detail ? <small>{detail}</small> : null}
      </div>
    </div>
  )
}

function getControlHint(mode: 'edit' | 'play') {
  if (mode === 'play') {
    return 'Click the world to look around. WASD moves. E interacts. Esc releases cursor.'
  }

  return 'Choose a primitive, click terrain to place it, then select an object to inspect scale.'
}

function validateImportedScene(data: unknown): PersistedScene {
  if (!isRecord(data)) {
    throw new Error('Invalid scene payload')
  }

  validateKnownSchema(data)

  const rawObjects = Array.isArray(data.objects)
    ? data.objects
    : isRecord(data.scene) && Array.isArray(data.scene.objects)
      ? data.scene.objects
      : null

  if (!rawObjects) {
    throw new Error('Invalid scene payload')
  }

  const objects = rawObjects.map((object) => {
    if (!isRecord(object)) {
      throw new Error('Invalid object')
    }

    const type = object.type
    const id = object.id
    const label = object.label

    if (
      typeof id !== 'string' ||
      typeof label !== 'string' ||
      typeof type !== 'string' ||
      !OBJECT_LIBRARY.some((item) => item.type === type)
    ) {
      throw new Error('Invalid object metadata')
    }

    return {
      id,
      type: type as SceneObjectType,
      label,
      position: validateVector(object.position),
      rotation: validateVector(object.rotation),
      scale: validateVector(object.scale),
    }
  })

  return { objects, schemaVersion: SCHEMA_VERSIONS.scene }
}

function downloadJson(data: string, filename: string) {
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function validateVector(value: unknown): [number, number, number] {
  if (
    !Array.isArray(value) ||
    value.length !== 3 ||
    value.some((entry) => typeof entry !== 'number' || !Number.isFinite(entry))
  ) {
    throw new Error('Invalid vector')
  }

  return [value[0], value[1], value[2]]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object'
}

function isSharePackage(value: unknown) {
  return isRecord(value) && value.schemaVersion === SCHEMA_VERSIONS.sharePackage
}

function validateKnownSchema(data: Record<string, unknown>) {
  const schemaVersion = data.schemaVersion

  if (
    typeof schemaVersion === 'string' &&
    schemaVersion !== SCHEMA_VERSIONS.scene &&
    schemaVersion !== SCHEMA_VERSIONS.sharePackage
  ) {
    throw new Error('Unsupported schema version')
  }
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (value: number) => void
}) {
  return (
    <label>
      {label}
      <input
        min="0.2"
        step="0.1"
        type="number"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  )
}

export default App
