import { Html, OrbitControls, PointerLockControls, Sky } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { CuboidCollider, Physics, RigidBody } from '@react-three/rapier'
import { Suspense, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { getMarkerText, getScenario, isMarkerComplete } from './researchLoop'
import { OBJECT_LIBRARY } from './starterScene'
import { useSceneStore } from './store'
import type { SceneObject } from './types'

const PLAYER_START: [number, number, number] = [0, 1.7, 0.2]

export function WorldCanvas() {
  return (
    <Canvas camera={{ position: [8, 7, 9], fov: 55 }} gl={{ preserveDrawingBuffer: true }} shadows>
      <color attach="background" args={['#d9e6ea']} />
      <fog attach="fog" args={['#d9e6ea', 24, 52]} />
      <ambientLight intensity={0.65} />
      <directionalLight castShadow intensity={1.35} position={[6, 10, 4]} />
      <Sky distance={450000} inclination={0.48} azimuth={0.28} />
      <Suspense fallback={null}>
        <Physics gravity={[0, -9.81, 0]}>
          <WorldScene />
        </Physics>
      </Suspense>
      <CameraRig />
    </Canvas>
  )
}

function WorldScene() {
  const mode = useSceneStore((state) => state.mode)
  const selectedType = useSceneStore((state) => state.selectedType)
  const objects = useSceneStore((state) => state.objects)
  const environmentActive = useSceneStore((state) => state.environmentActive)
  const addObject = useSceneStore((state) => state.addObject)

  return (
    <>
      <RigidBody type="fixed">
        <mesh
          receiveShadow
          rotation={[-Math.PI / 2, 0, 0]}
          onPointerDown={(event) => {
            if (mode !== 'edit') {
              return
            }

            event.stopPropagation()
            addObject(selectedType, [event.point.x, event.point.z])
          }}
        >
          <planeGeometry args={[44, 44]} />
          <meshStandardMaterial
            color={environmentActive ? '#7ca6a3' : '#8fa887'}
            roughness={0.85}
          />
        </mesh>
        <CuboidCollider args={[22, 0.08, 22]} position={[0, -0.08, 0]} />
      </RigidBody>
      <gridHelper args={[44, 44, '#5d7562', '#9fb19b']} position={[0, 0.01, 0]} />
      {objects.map((object) => (
        <ResearchObject key={object.id} object={object} />
      ))}
    </>
  )
}

function ResearchObject({ object }: { object: SceneObject }) {
  const mode = useSceneStore((state) => state.mode)
  const activeScenarioId = useSceneStore((state) => state.activeScenarioId)
  const selectedObjectId = useSceneStore((state) => state.selectedObjectId)
  const objectives = useSceneStore((state) => state.objectives)
  const selectObject = useSceneStore((state) => state.selectObject)
  const setLastEvent = useSceneStore((state) => state.setLastEvent)
  const libraryItem = OBJECT_LIBRARY.find((item) => item.type === object.type)
  const color = libraryItem?.color ?? '#ffffff'
  const isSelected = selectedObjectId === object.id
  const position = objectPosition(object)
  const scenario = getScenario(activeScenarioId)

  function handlePointerDown(event: { stopPropagation: () => void }) {
    event.stopPropagation()

    if (mode === 'edit') {
      selectObject(object.id)
      return
    }

    if (object.type === 'npc') {
      setLastEvent('NPC placeholder interaction captured')
      return
    }

    if (object.type === 'portal') {
      setLastEvent('Portal trigger reached')
      return
    }

    if (object.type === 'poi') {
      setLastEvent('Point of interest observed')
    }
  }

  return (
    <RigidBody colliders="cuboid" type="fixed" position={position}>
      <group
        rotation={object.rotation}
        scale={object.scale}
        onPointerDown={handlePointerDown}
      >
        <ObjectMesh object={object} color={color} selected={isSelected} />
        {object.type === 'light' ? (
          <pointLight color="#ffd98f" distance={10} intensity={1.4} position={[0, 1.8, 0]} />
        ) : null}
        {isSelected ? (
          <Html center distanceFactor={12} position={[0, 1.8, 0]}>
            <span className="world-label">{object.label}</span>
          </Html>
        ) : null}
        {getMarkerText(scenario, object, objectives) ? (
          <Html center distanceFactor={11} position={[0, markerHeight(object), 0]}>
            <span className={isMarkerComplete(scenario, object, objectives) ? 'world-marker is-complete' : 'world-marker'}>
              {getMarkerText(scenario, object, objectives)}
            </span>
          </Html>
        ) : null}
      </group>
    </RigidBody>
  )
}

function ObjectMesh({
  object,
  color,
  selected,
}: {
  object: SceneObject
  color: string
  selected: boolean
}) {
  const materialProps = {
    color,
    emissive: selected ? '#f3c24f' : '#000000',
    emissiveIntensity: selected ? 0.16 : 0,
    roughness: 0.72,
  }

  if (object.type === 'npc') {
    return (
      <group>
        <mesh castShadow position={[0, 0.65, 0]}>
          <capsuleGeometry args={[0.28, 0.72, 8, 16]} />
          <meshStandardMaterial {...materialProps} />
        </mesh>
        <mesh castShadow position={[0, 1.3, 0]}>
          <sphereGeometry args={[0.24, 20, 20]} />
          <meshStandardMaterial color="#f1d1ad" roughness={0.55} />
        </mesh>
      </group>
    )
  }

  if (object.type === 'portal') {
    return (
      <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.62, 0.08, 16, 32]} />
        <meshStandardMaterial {...materialProps} metalness={0.2} />
      </mesh>
    )
  }

  if (object.type === 'light') {
    return (
      <mesh castShadow>
        <cylinderGeometry args={[0.18, 0.24, 1.5, 18]} />
        <meshStandardMaterial {...materialProps} />
      </mesh>
    )
  }

  if (object.type === 'poi') {
    return (
      <mesh castShadow>
        <cylinderGeometry args={[0.35, 0.45, 0.75, 6]} />
        <meshStandardMaterial {...materialProps} />
      </mesh>
    )
  }

  return (
    <mesh castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial {...materialProps} />
    </mesh>
  )
}

function CameraRig() {
  const mode = useSceneStore((state) => state.mode)

  return mode === 'play' ? <FirstPersonController /> : <OrbitControls makeDefault />
}

function FirstPersonController() {
  const keys = useRef(new Set<string>())
  const { camera } = useThree()
  const cameraRef = useRef(camera)
  const interactAt = useSceneStore((state) => state.interactAt)
  const setLastEvent = useSceneStore((state) => state.setLastEvent)

  useEffect(() => {
    cameraRef.current = camera
    cameraRef.current.position.set(...PLAYER_START)

    function handleKeyDown(event: KeyboardEvent) {
      if (event.code === 'KeyE' && !keys.current.has('KeyE')) {
        const { x, y, z } = cameraRef.current.position
        interactAt([x, y, z])
      }

      keys.current.add(event.code)
    }

    function handleKeyUp(event: KeyboardEvent) {
      keys.current.delete(event.code)
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    setLastEvent('Play mode active: WASD to move, mouse to look, E to interact')

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [camera, interactAt, setLastEvent])

  useFrame((_, delta) => {
    const activeCamera = cameraRef.current
    const forward = new THREE.Vector3()
    const right = new THREE.Vector3()
    const move = new THREE.Vector3()

    activeCamera.getWorldDirection(forward)
    forward.y = 0
    forward.normalize()
    right.crossVectors(forward, activeCamera.up).normalize()

    if (keys.current.has('KeyW') || keys.current.has('ArrowUp')) {
      move.add(forward)
    }
    if (keys.current.has('KeyS') || keys.current.has('ArrowDown')) {
      move.sub(forward)
    }
    if (keys.current.has('KeyD') || keys.current.has('ArrowRight')) {
      move.add(right)
    }
    if (keys.current.has('KeyA') || keys.current.has('ArrowLeft')) {
      move.sub(right)
    }

    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(5 * delta)
      activeCamera.position.add(move)
    }

    activeCamera.position.y = PLAYER_START[1]
    activeCamera.position.x = THREE.MathUtils.clamp(activeCamera.position.x, -21, 21)
    activeCamera.position.z = THREE.MathUtils.clamp(activeCamera.position.z, -21, 21)
  })

  return <PointerLockControls makeDefault />
}

function objectPosition(object: SceneObject): [number, number, number] {
  if (object.type === 'path' || object.type === 'terrain') {
    return [object.position[0], object.scale[1] / 2, object.position[2]]
  }

  if (object.type === 'portal') {
    return [object.position[0], 1.1, object.position[2]]
  }

  return [object.position[0], object.scale[1] / 2, object.position[2]]
}

function markerHeight(object: SceneObject) {
  if (object.type === 'npc') {
    return 1.9
  }

  if (object.type === 'portal') {
    return 1.35
  }

  return 1.25
}
