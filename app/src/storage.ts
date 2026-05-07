import { openDB } from 'idb'
import { SCHEMA_VERSIONS } from './schema'
import type { LocalProjectRecord, LocalProjectSummary, PersistedScene } from './types'

const DB_NAME = 'simlab-research-lab'
const STORE_NAME = 'scenes'
const SCENE_KEY = 'phase-one-local-scene'
const PROJECT_PREFIX = 'project:'

async function getDatabase() {
  return openDB(DB_NAME, 1, {
    upgrade(database) {
      database.createObjectStore(STORE_NAME)
    },
  })
}

export async function saveScene(scene: PersistedScene) {
  const database = await getDatabase()
  await database.put(STORE_NAME, withSceneSchema(scene), SCENE_KEY)
}

export async function loadScene() {
  const database = await getDatabase()
  return database.get(STORE_NAME, SCENE_KEY) as Promise<PersistedScene | undefined>
}

export async function saveLocalProject(name: string, scene: PersistedScene, id = createProjectId()) {
  const database = await getDatabase()
  const project: LocalProjectRecord = {
    id,
    name: normalizeProjectName(name),
    schemaVersion: SCHEMA_VERSIONS.localProject,
    scene: withSceneSchema(scene),
    updatedAt: new Date().toISOString(),
  }

  await database.put(STORE_NAME, project, `${PROJECT_PREFIX}${id}`)
  return project
}

export async function loadLocalProject(id: string) {
  const database = await getDatabase()
  return database.get(STORE_NAME, `${PROJECT_PREFIX}${id}`) as Promise<LocalProjectRecord | undefined>
}

export async function listLocalProjects() {
  const database = await getDatabase()
  const keys = await database.getAllKeys(STORE_NAME)
  const projects = await Promise.all(
    keys
      .filter((key) => typeof key === 'string' && key.startsWith(PROJECT_PREFIX))
      .map((key) => database.get(STORE_NAME, key) as Promise<LocalProjectRecord | undefined>),
  )

  return projects
    .filter((project): project is LocalProjectRecord => Boolean(project))
    .map<LocalProjectSummary>((project) => ({
      id: project.id,
      name: project.name,
      objectCount: project.scene.objects.length,
      updatedAt: project.updatedAt,
    }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

function normalizeProjectName(name: string) {
  return name.trim().slice(0, 64) || 'Untitled project'
}

function withSceneSchema(scene: PersistedScene): PersistedScene {
  return {
    ...scene,
    schemaVersion: SCHEMA_VERSIONS.scene,
  }
}

function createProjectId() {
  if ('randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.round(Math.random() * 10000)}`
}
