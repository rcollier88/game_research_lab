import { expect, type Page, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { PNG } from 'pngjs'

test('renders the editor shell and nonblank 3D canvas', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'SimLab Research Sandbox' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Edit' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Import' })).toBeVisible()
  await expect(page.getByText('Phase 4 tests')).toBeVisible()
  await expect(page.getByText('Talk to the guide NPC')).toBeVisible()
  await expect(page.getByText('Device simulation')).toBeVisible()
  await expect(page.getByText('Session summary')).toBeVisible()
  await expect(page.getByText('Session-only')).toBeVisible()
  await expect(page.getByText('Dialogue')).toBeVisible()
  await expect(page.getByText('Research log', { exact: true })).toBeVisible()
  await expect(page.getByText('Choose a primitive, click terrain to place it')).toBeVisible()

  const canvas = page.locator('canvas')
  await expect(canvas).toBeVisible()

  await expect
    .poll(
      async () => {
        const image = PNG.sync.read(await canvas.screenshot())
        return countVariedPixels(image).variedPixels
      },
      { timeout: 5000 },
    )
    .toBeGreaterThan(0)
})

test('saves, loads, and starts the research objective loop', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByText('Scene saved locally')).toBeVisible()

  await page.getByRole('button', { name: 'Load', exact: true }).click()
  await expect(page.getByText('Local scene loaded')).toBeVisible()

  await page.getByRole('button', { name: 'Play' }).click()
  await expect(page.getByText('WASD moves. E interacts. Esc releases cursor.')).toBeVisible()
  await page.keyboard.press('KeyE')

  await expect(page.locator('.viewport-status').getByText('Guide NPC briefed the research objective')).toBeVisible()
  await expect(page.getByText('Welcome to the sandbox.')).toBeVisible()
  await expect(page.getByText('1 events')).toBeVisible()
  await expect(page.getByText('Done').first()).toBeVisible()
  await expect(page.getByText('Activate the haptic test point')).toBeVisible()
})

test('exports versioned scene JSON', async ({ page }) => {
  await page.goto('/')

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export', exact: true }).click()
  const download = await downloadPromise
  const path = await download.path()
  const scene = JSON.parse(await readFile(path!, 'utf8')) as {
    objects: unknown[]
    schemaVersion: string
  }

  expect(download.suggestedFilename()).toBe('simlab-scene.json')
  expect(scene.schemaVersion).toBe('simlab.scene.v1')
  expect(scene.objects.length).toBeGreaterThan(0)
})

test('saves and loads named local project slots', async ({ page }) => {
  await page.goto('/')

  await page.getByLabel('Project name').fill('Playwright Local Project')
  await page.getByRole('button', { name: 'Save project' }).click()
  await expect(page.locator('.viewport-status').getByText('Playwright Local Project project saved locally')).toBeVisible()
  await expect(page.getByLabel('Saved project')).toContainText('Playwright Local Project')

  await page.getByRole('button', { name: 'Reset' }).click()
  await page.getByRole('button', { name: 'Load project' }).click()
  await expect(page.locator('.viewport-status').getByText('Playwright Local Project project loaded')).toBeVisible()
})

test('shows completion summary after the full starter scenario', async ({ page }) => {
  await page.goto('/?test=1')
  await page.getByRole('button', { name: 'Complete scenario' }).click()

  await expect(page.locator('.viewport-status').getByText('Research loop complete')).toBeVisible()
  await expect(page.locator('.completion-summary').getByText('Starter scenario complete')).toBeVisible()
  await expect(page.locator('.completion-summary').getByText('3 objectives cleared')).toBeVisible()
})

test('switches scenario templates from data', async ({ page }) => {
  await page.goto('/')

  await page.getByLabel('Scenario template').selectOption('neuro_focus_calibration')
  await expect(page.getByText('Meet the calibration guide')).toBeVisible()
  await expect(page.getByText('Mock brainwave focus calibration')).toBeVisible()
  await expect(page.getByText('Neuro Focus Calibration scenario loaded')).toBeVisible()
})

test('updates mock device controls without hardware APIs', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('button', { name: 'Haptic pulse' }).click()
  await expect(page.locator('.viewport-status').getByText('Haptic pulse enabled')).toBeVisible()
  await expect(page.locator('.research-log').getByText('device - hapticPulse')).toBeVisible()

  const focus = page.getByText('Focus 52')
  await expect(focus).toBeVisible()

  await page.getByRole('slider').first().fill('80')
  await expect(page.getByText('Focus 80')).toBeVisible()
  await expect(page.locator('.research-log').getByText('Focus signal changed to 80')).toBeVisible()
  await expect(page.locator('.research-log').getByText('Value: 80')).toBeVisible()
})

test('simulates preset device events as local research data', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('button', { name: /Focus spike/ }).click()
  await expect(page.locator('.viewport-status').getByText('Focus spike simulated')).toBeVisible()
  await expect(page.getByText('Focus 86')).toBeVisible()
  await expect(page.locator('.research-log').getByText('device - neuro')).toBeVisible()
  await expect(page.locator('.research-log').getByText('Value: focus=86')).toBeVisible()

  await page.getByRole('button', { name: /Directional pressure/ }).click()
  await expect(page.locator('.viewport-status').getByText('Directional pressure simulated')).toBeVisible()
  await expect(page.getByText('Calm 54')).toBeVisible()
  await expect(page.locator('.device-event-list').getByText('direction=left, pressure=medium')).toBeVisible()
})

test('uses simulated device thresholds to complete scenario objectives', async ({ page }) => {
  await page.goto('/')

  await page.getByLabel('Scenario template').selectOption('neuro_focus_calibration')
  await page.getByRole('button', { name: 'Play' }).click()
  await expect(page.locator('.viewport-status').getByText('Play mode active')).toBeVisible()
  await pressUntilVisible(page, 'Calibration guide started focus baseline')
  await expect(page.getByText('Raise mock focus to 80 or trigger Focus spike')).toBeVisible()

  await page.getByRole('button', { name: /Focus spike/ }).click()
  await expect(page.locator('.viewport-status').getByText('Focus station raised mock attention signal')).toBeVisible()
  await expect(page.locator('.research-log').getByText('device-requirement')).toBeVisible()
  await expect(page.getByText('Exit the calibration run')).toBeVisible()
})

test('exports a local research session summary', async ({ page }) => {
  await page.goto('/')

  await page.getByLabel('Scenario template').selectOption('neuro_focus_calibration')
  await page.getByRole('button', { name: /Focus spike/ }).click()
  await expect(page.locator('.session-summary')).toContainText('Device events')
  await expect(page.locator('.session-summary')).toContainText('Session-only')
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export session' }).click()
  const download = await downloadPromise
  const path = await download.path()

  expect(download.suggestedFilename()).toBe('simlab-research-session.json')
  expect(path).toBeTruthy()

  const session = JSON.parse(await readFile(path!, 'utf8')) as {
    schemaVersion: string
    device: { focusLevel: number }
    deviceEvents: Array<{ presetId: string }>
    progress: { completedObjectives: number; totalObjectives: number }
    researchLog: Array<{ source: string }>
    scenario: { id: string; name: string }
    scene: { objectCount: number }
  }

  expect(session.schemaVersion).toBe('simlab.research-session.v1')
  expect(session.scenario.id).toBe('neuro_focus_calibration')
  expect(session.scenario.name).toBe('Neuro Focus Calibration')
  expect(session.device.focusLevel).toBe(86)
  expect(session.deviceEvents[0].presetId).toBe('neuro_focus_spike')
  expect(session.progress.totalObjectives).toBe(3)
  expect(session.researchLog.some((entry) => entry.source === 'neuro')).toBe(true)
  expect(session.scene.objectCount).toBeGreaterThan(0)
  await expect(page.locator('.viewport-status').getByText('Research session JSON exported')).toBeVisible()
})

test('exports and imports an offline share package', async ({ page }) => {
  await page.goto('/')

  await page.getByLabel('Scenario template').selectOption('neuro_focus_calibration')
  await page.getByRole('button', { name: /Focus spike/ }).click()
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export package' }).click()
  const download = await downloadPromise
  const path = await download.path()

  expect(download.suggestedFilename()).toBe('simlab-share-package.json')
  expect(path).toBeTruthy()

  const packageJson = await readFile(path!, 'utf8')
  const sharePackage = JSON.parse(packageJson) as {
    safety: { noExternalAssets: boolean; noScripts: boolean; offlineOnly: boolean }
    schemaVersion: string
    scene: { objectCount: number; objects: unknown[] }
    session: { scenario: { id: string } }
    shareMode: string
  }

  expect(sharePackage.schemaVersion).toBe('simlab.share-package.v1')
  expect(sharePackage.shareMode).toBe('offline-json')
  expect(sharePackage.safety).toEqual({
    noExternalAssets: true,
    noScripts: true,
    offlineOnly: true,
  })
  expect(sharePackage.session.scenario.id).toBe('neuro_focus_calibration')
  expect(sharePackage.scene.objectCount).toBeGreaterThan(0)

  await page.getByRole('button', { name: 'Reset' }).click()
  await page.getByTestId('scene-import-input').setInputFiles({
    name: 'simlab-share-package.json',
    mimeType: 'application/json',
    buffer: Buffer.from(packageJson),
  })
  await expect(page.locator('.viewport-status').getByText('Offline share package imported')).toBeVisible()
})

test('imports validated scene JSON', async ({ page }) => {
  await page.goto('/')

  await page.getByTestId('scene-import-input').setInputFiles({
    name: 'scene.json',
    mimeType: 'application/json',
    buffer: Buffer.from(
      JSON.stringify({
        objects: [
          {
            id: 'imported-npc',
            type: 'npc',
            label: 'Imported Guide',
            position: [1, 0, 1],
            rotation: [0, 0, 0],
            scale: [1, 1, 1],
          },
        ],
      }),
    ),
  })

  await expect(page.getByText('Scene JSON imported')).toBeVisible()
})

test('rejects unsupported scene schema versions', async ({ page }) => {
  await page.goto('/')

  await page.getByTestId('scene-import-input').setInputFiles({
    name: 'future-scene.json',
    mimeType: 'application/json',
    buffer: Buffer.from(
      JSON.stringify({
        objects: [],
        schemaVersion: 'simlab.scene.v999',
      }),
    ),
  })

  await expect(page.locator('.viewport-status').getByText('Scene import failed validation')).toBeVisible()
})

function countVariedPixels(image: PNG) {
  let sampleCount = 0
  let variedPixels = 0
  const first = `${image.data[0]}-${image.data[1]}-${image.data[2]}-${image.data[3]}`

  for (let index = 0; index < image.data.length; index += 4 * 997) {
    sampleCount += 1
    const current = `${image.data[index]}-${image.data[index + 1]}-${image.data[index + 2]}-${image.data[index + 3]}`

    if (current !== first) {
      variedPixels += 1
    }
  }

  return { sampleCount, variedPixels }
}

async function pressUntilVisible(page: Page, text: string) {
  const target = page.locator('.viewport-status').getByText(text)

  for (let attempt = 0; attempt < 4; attempt += 1) {
    await page.keyboard.press('KeyE')

    if (await target.isVisible()) {
      return
    }

    await page.waitForTimeout(150)
  }

  await expect(target).toBeVisible()
}
