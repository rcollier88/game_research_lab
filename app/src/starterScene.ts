import type { LibraryItem, SceneObject } from './types'

export const OBJECT_LIBRARY: LibraryItem[] = [
  {
    type: 'terrain',
    label: 'Terrain',
    color: '#4f7d57',
    defaultScale: [3, 0.2, 3],
  },
  {
    type: 'structure',
    label: 'Structure',
    color: '#8b7f6b',
    defaultScale: [2.2, 2.4, 2.2],
  },
  {
    type: 'path',
    label: 'Path',
    color: '#c7b98b',
    defaultScale: [3.2, 0.08, 1],
  },
  {
    type: 'npc',
    label: 'NPC',
    color: '#4f83a8',
    defaultScale: [1, 1, 1],
  },
  {
    type: 'light',
    label: 'Light',
    color: '#f3c24f',
    defaultScale: [1, 1, 1],
  },
  {
    type: 'portal',
    label: 'Portal',
    color: '#7c5fb0',
    defaultScale: [1.2, 1.2, 1.2],
  },
  {
    type: 'poi',
    label: 'Point',
    color: '#b95f4a',
    defaultScale: [1, 1, 1],
  },
]

export const STARTER_SCENE: SceneObject[] = [
  {
    id: 'starter-path-1',
    type: 'path',
    label: 'Main path',
    position: [0, 0, 2],
    rotation: [0, 0, 0],
    scale: [7, 0.08, 1],
  },
  {
    id: 'starter-lab-1',
    type: 'structure',
    label: 'Research bay',
    position: [-4, 0, -2],
    rotation: [0, 0, 0],
    scale: [2.6, 2.2, 2.6],
  },
  {
    id: 'starter-npc-1',
    type: 'npc',
    label: 'Guide NPC',
    position: [0, 0, -1.5],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
  },
  {
    id: 'starter-poi-1',
    type: 'poi',
    label: 'Haptic test point',
    position: [3.5, 0, -2.5],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
  },
  {
    id: 'starter-light-1',
    type: 'light',
    label: 'World light',
    position: [2, 0, 3],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
  },
  {
    id: 'starter-portal-1',
    type: 'portal',
    label: 'Exit portal',
    position: [6, 0, -4],
    rotation: [0, 0, 0],
    scale: [1.4, 1.4, 1.4],
  },
]
