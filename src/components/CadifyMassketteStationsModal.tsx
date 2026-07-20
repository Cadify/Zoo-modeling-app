import { Dialog, Transition } from '@headlessui/react'
import { Fragment, useMemo, useState } from 'react'
import { type InstanceProps, create } from 'react-modal-promise'

import { ActionButton } from '@src/components/ActionButton'
import { CustomIcon } from '@src/components/CustomIcon'
import type { KclManager } from '@src/lang/KclManager'

type CadifyMassketteStationsModalResolve = boolean
type CadifyMassketteStationsModalReject = boolean

type CadifyMassketteStationsModalProps = InstanceProps<
  CadifyMassketteStationsModalResolve,
  CadifyMassketteStationsModalReject
> & {
  kclManager: KclManager
  axis?: 'X' | 'Y' | 'Z'
}

type ParsedPlane = {
  name: string
  plane: 'XY' | 'XZ' | 'YZ'
  offsetExpr: string
  offsetMm?: number
  position: number
}

type DetectedBase = {
  prefix: string
  startPlaneName: string
  endPlaneName: string
  startOffsetMm: number
  endOffsetMm: number
  position: number
  framePlane?: 'XY' | 'XZ' | 'YZ'
}

type CollectionData = {
  base?: DetectedBase
  planes: ParsedPlane[]
  sortedPlaneNames: string[]
}

const OFFSET_EPSILON_MM = 1e-9

function canonicalPlaneScore(plane: ParsedPlane, base?: DetectedBase): number {
  let score = 0

  // Prefer the explicit detected base boundaries when present.
  if (base) {
    if (
      plane.name === base.startPlaneName ||
      plane.name === base.endPlaneName
    ) {
      score -= 100
    }
    if (plane.name.startsWith(base.prefix) && base.prefix !== 'detected') {
      score -= 20
    }
  }

  // Prefer user-facing masskette station naming over helper aliases.
  if (/masskette/i.test(plane.name)) score -= 30

  // Plane naming conventions we want to keep when multiple names share an offset.
  if (/StartPlane$|EndPlane$|Station\d+$/i.test(plane.name)) score -= 10

  // De-prioritize dimension/helper aliases.
  if (/^dim|Dim|Bar|Edge|Helper/i.test(plane.name)) score += 25

  // Slight preference for shorter, cleaner names.
  score += Math.floor(plane.name.length / 10)

  return score
}

function parseMmLiteral(value: string): number | undefined {
  const match = value.trim().match(/^(-?\d+(?:\.\d+)?)\s*mm$/i)
  if (!match) return undefined
  return Number(match[1])
}

function parseKcl(code: string) {
  const numericVariables = new Map<string, number>()
  const variableRegex = /^\s*([A-Za-z_]\w*)\s*=\s*(-?\d+(?:\.\d+)?)\s*mm\s*$/gm
  let variableMatch: RegExpExecArray | null = null
  while ((variableMatch = variableRegex.exec(code)) !== null) {
    numericVariables.set(variableMatch[1], Number(variableMatch[2]))
  }

  const planeRegex =
    /^\s*([A-Za-z_]\w*)\s*=\s*offsetPlane\(\s*(XY|XZ|YZ)\s*,\s*offset\s*=\s*([^\)]+)\)\s*$/gm
  const planes: ParsedPlane[] = []
  let planeMatch: RegExpExecArray | null = null
  while ((planeMatch = planeRegex.exec(code)) !== null) {
    const name = planeMatch[1]
    const plane = planeMatch[2] as ParsedPlane['plane']
    const offsetExpr = planeMatch[3].trim()
    const literalMm = parseMmLiteral(offsetExpr)
    const offsetMm =
      literalMm !== undefined ? literalMm : numericVariables.get(offsetExpr)

    planes.push({
      name,
      plane,
      offsetExpr,
      offsetMm,
      position: planeMatch.index,
    })
  }

  return { planes }
}

function detectCollectionData(
  code: string,
  axis: 'X' | 'Y' | 'Z'
): CollectionData {
  const axisPlane = { X: 'YZ', Y: 'XZ', Z: 'XY' } as const
  const targetPlane = axisPlane[axis]
  const parsed = parseKcl(code)
  const axisPlanes = parsed.planes.filter(
    (plane) => plane.plane === targetPlane
  )
  const planeByName = new Map(axisPlanes.map((plane) => [plane.name, plane]))

  const getFramePlaneForBasePrefix = (
    prefix: string
  ): 'XY' | 'XZ' | 'YZ' | undefined => {
    const escapedPrefix = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const assignmentRegex = new RegExp(
      String.raw`^\s*${escapedPrefix}\s*=\s*gdt::distance\([\s\S]*?\)`,
      'm'
    )
    const assignmentMatch = code.match(assignmentRegex)
    if (!assignmentMatch) return undefined
    const framePlaneMatch = assignmentMatch[0].match(
      /framePlane\s*=\s*(XY|XZ|YZ)/
    )
    return framePlaneMatch?.[1] as 'XY' | 'XZ' | 'YZ' | undefined
  }

  const candidates: DetectedBase[] = axisPlanes
    .filter((plane) => plane.name.endsWith('StartPlane'))
    .map((startPlane) => {
      const prefix = startPlane.name.slice(0, -'StartPlane'.length)
      const endPlaneName = `${prefix}EndPlane`
      const endPlane = planeByName.get(endPlaneName)
      if (!endPlane) return undefined
      if (
        startPlane.offsetMm === undefined ||
        endPlane.offsetMm === undefined
      ) {
        return undefined
      }

      return {
        prefix,
        startPlaneName: startPlane.name,
        endPlaneName,
        startOffsetMm: startPlane.offsetMm,
        endOffsetMm: endPlane.offsetMm,
        position: Math.max(startPlane.position, endPlane.position),
        framePlane: getFramePlaneForBasePrefix(prefix),
      }
    })
    .filter((base): base is DetectedBase => base !== undefined)
    .sort((a, b) => {
      const aMasskette = /masskette/i.test(a.prefix)
      const bMasskette = /masskette/i.test(b.prefix)
      if (aMasskette !== bMasskette) {
        return aMasskette ? -1 : 1
      }
      return b.position - a.position
    })

  const base = candidates[0]
  const fallbackBase =
    base ??
    (() => {
      const numericPlanes = axisPlanes.filter(
        (plane): plane is ParsedPlane & { offsetMm: number } =>
          plane.offsetMm !== undefined
      )
      if (numericPlanes.length < 2) return undefined
      const sortedNumeric = [...numericPlanes].sort(
        (a, b) => a.offsetMm - b.offsetMm
      )
      const startPlane = sortedNumeric[0]
      const endPlane = sortedNumeric[sortedNumeric.length - 1]
      return {
        prefix: 'detected',
        startPlaneName: startPlane.name,
        endPlaneName: endPlane.name,
        startOffsetMm: startPlane.offsetMm,
        endOffsetMm: endPlane.offsetMm,
        position: Math.max(startPlane.position, endPlane.position),
      }
    })()

  if (!fallbackBase) {
    return { base: undefined, planes: axisPlanes, sortedPlaneNames: [] }
  }

  const minOffset = Math.min(
    fallbackBase.startOffsetMm,
    fallbackBase.endOffsetMm
  )
  const maxOffset = Math.max(
    fallbackBase.startOffsetMm,
    fallbackBase.endOffsetMm
  )
  const planesBetween = axisPlanes.filter(
    (plane) =>
      plane.offsetMm !== undefined &&
      plane.offsetMm >= minOffset &&
      plane.offsetMm <= maxOffset
  )

  const uniqueByName = new Map<string, ParsedPlane>()
  for (const plane of planesBetween) {
    uniqueByName.set(plane.name, plane)
  }

  const sorted = Array.from(uniqueByName.values()).sort((a, b) => {
    if (a.offsetMm === undefined || b.offsetMm === undefined) {
      return a.position - b.position
    }
    if (a.offsetMm === b.offsetMm) return a.position - b.position
    return a.offsetMm - b.offsetMm
  })

  // Collapse coincident planes (same offset) to avoid zero-length station segments.
  // Keep the canonical station name at a given offset.
  const dedupedByOffset: ParsedPlane[] = []
  let group: ParsedPlane[] = []

  const flushGroup = () => {
    if (group.length === 0) return
    const canonical = [...group].sort((a, b) => {
      const scoreDelta =
        canonicalPlaneScore(a, fallbackBase) -
        canonicalPlaneScore(b, fallbackBase)
      if (scoreDelta !== 0) return scoreDelta
      return a.position - b.position
    })[0]
    dedupedByOffset.push(canonical)
    group = []
  }

  for (const plane of sorted) {
    const previous = group[group.length - 1]
    if (
      previous?.offsetMm !== undefined &&
      plane.offsetMm !== undefined &&
      Math.abs(previous.offsetMm - plane.offsetMm) < OFFSET_EPSILON_MM
    ) {
      group.push(plane)
      continue
    }

    flushGroup()
    group.push(plane)
  }
  flushGroup()

  return {
    base: fallbackBase,
    planes: dedupedByOffset,
    sortedPlaneNames: dedupedByOffset.map((plane) => plane.name),
  }
}

function buildCollectionKcl(
  axis: 'X' | 'Y' | 'Z',
  name: string,
  data: CollectionData
): string {
  const sketchPlaneByAxis = { X: 'XZ', Y: 'YZ', Z: 'XY' } as const
  const framePlaneByAxis = { X: 'XZ', Y: 'YZ', Z: 'XY' } as const
  const framePlane = data.base?.framePlane ?? framePlaneByAxis[axis]

  const dimensionBlocks = data.planes
    .slice(0, -1)
    .map((leftPlane, index) => {
      const rightPlane = data.planes[index + 1]
      if (
        leftPlane.offsetMm === undefined ||
        rightPlane.offsetMm === undefined
      ) {
        return ''
      }

      const segmentIndex = String(index + 1).padStart(2, '0')
      const dimensionName = `${name}Seg${segmentIndex}`
      const barName = `${dimensionName}Bar`
      const bottomTag = `${dimensionName}Bottom`
      const endTag = `${dimensionName}End`
      const edgeName = `${dimensionName}DimEdge`

      const leftOffsetMm = leftPlane.offsetMm
      const spanMm = rightPlane.offsetMm - leftPlane.offsetMm
      if (Math.abs(spanMm) < OFFSET_EPSILON_MM) {
        return ''
      }
      const profileStart =
        axis === 'Z' ? `[0mm, ${leftOffsetMm}mm]` : `[${leftOffsetMm}mm, 0mm]`
      const lineEnd = axis === 'Z' ? `[0mm, ${spanMm}mm]` : `[${spanMm}mm, 0mm]`

      return `
// ${dimensionName}: ${leftPlane.name} -> ${rightPlane.name}
${barName} = startSketchOn(${sketchPlaneByAxis[axis]})
  |> startProfile(at = ${profileStart})
  |> line(end = ${lineEnd}, tag = $${bottomTag})
  |> line(end = [0mm, 1mm])
  |> close()
  |> extrude(length = 0.1mm, tagEnd = $${endTag})
${edgeName} = getCommonEdge(faces = [${bottomTag}, ${endTag}])
${dimensionName} = gdt::distance(
  edges = [${edgeName}],
  tolerance = 1mm,
  precision = 0,
  fontSize = 10mm,
  framePlane = ${framePlane},
)
hide(${barName})
`
    })
    .filter(Boolean)
    .join('\n')

  return `
// -- Cadify ${axis}-direction masskette segment dimensions ---------------------
${dimensionBlocks}
`
}

function CadifyMassketteStationsModalInner({
  isOpen,
  onResolve,
  onReject,
  kclManager,
  axis = 'X',
}: CadifyMassketteStationsModalProps) {
  const [name, setName] = useState(`masskette${axis}`)

  const collectionData = useMemo(() => {
    return detectCollectionData(kclManager.code ?? '', axis)
  }, [axis, kclManager.code])

  const stationsAlreadyInstalled = useMemo(() => {
    const axisDirection = `${axis}-direction`
    const axisLabel = `${axis}-length`
    return new RegExp(
      `//\\s*--\\s*Cadify\\s+(${axisDirection}\\s+masskette\\s+segment\\s+dimensions|${axisLabel}\\s+masskette\\s+segment\\s+dimensions)`,
      'i'
    ).test(kclManager.code ?? '')
  }, [axis, kclManager.code])

  const hasDetectedBase = collectionData.base !== undefined
  const hasStations = collectionData.sortedPlaneNames.length >= 2
  const inputClass =
    'rounded border border-chalkboard-30 dark:border-chalkboard-70 bg-transparent px-2 py-1 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-primary'
  const labelClass =
    'text-xs font-medium text-chalkboard-70 dark:text-chalkboard-40'

  const canInsert =
    name.trim().length > 0 &&
    hasDetectedBase &&
    hasStations &&
    !stationsAlreadyInstalled

  const handleInsert = () => {
    const snippet = buildCollectionKcl(axis, name.trim(), collectionData)
    kclManager.updateCodeEditor((kclManager.code ?? '') + snippet)
    onResolve(true)
  }

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-40"
        onClose={() => onReject(false)}
      >
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-chalkboard-110/50 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto p-4 pt-[8vh]">
          <div className="flex min-h-full items-start justify-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 scale-95 translate-y-2"
              enterTo="opacity-100 scale-100 translate-y-0"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 scale-100 translate-y-0"
              leaveTo="opacity-0 scale-95 translate-y-2"
            >
              <Dialog.Panel className="relative w-full max-w-lg rounded bg-chalkboard-10 dark:bg-chalkboard-100 border border-chalkboard-30 dark:border-chalkboard-70 shadow-xl overflow-hidden flex flex-col">
                <div className="flex items-center justify-between px-4 py-3 border-b border-chalkboard-30 dark:border-chalkboard-70">
                  <div className="flex items-center gap-2">
                    <CustomIcon name="dimension" className="w-5 h-5" />
                    <Dialog.Title className="text-base font-semibold">
                      {`Collect ${axis}-Direction Masskette Stations`}
                    </Dialog.Title>
                  </div>
                  <ActionButton
                    Element="button"
                    onClick={() => onReject(false)}
                    iconStart={{ icon: 'close' }}
                    className="!p-1"
                  />
                </div>
                <div className="px-4 py-5 overflow-y-auto max-h-[60vh]">
                  <div className="flex flex-col gap-4">
                    <div className="rounded border border-chalkboard-20 dark:border-chalkboard-80 bg-chalkboard-20/40 dark:bg-chalkboard-80/40 p-3">
                      <p className="text-xs font-medium text-chalkboard-60 dark:text-chalkboard-40 mb-1.5">
                        Concept
                      </p>
                      <p className="text-xs text-chalkboard-80 dark:text-chalkboard-30 leading-relaxed">
                        This tool now collects existing {axis}-direction planes
                        between the detected base start/end planes. It does not
                        create new planes, and uses the frame plane from the
                        selected {axis}-length base.
                      </p>
                    </div>

                    {stationsAlreadyInstalled && (
                      <div className="rounded border border-primary/40 bg-primary/10 px-3 py-2">
                        <p className="text-xs font-medium text-primary">
                          {`The ${axis}-direction masskette stations are already installed.`}
                        </p>
                      </div>
                    )}

                    <div className="flex flex-col gap-1">
                      <label
                        className={labelClass}
                        htmlFor="cadify-masskette-stations-name"
                      >
                        Output list prefix
                      </label>
                      <input
                        id="cadify-masskette-stations-name"
                        type="text"
                        className={inputClass}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        autoFocus
                      />
                    </div>

                    <div className="rounded border border-chalkboard-20 dark:border-chalkboard-80 bg-chalkboard-20/40 dark:bg-chalkboard-80/40 p-3">
                      <p className="text-xs font-medium text-chalkboard-60 dark:text-chalkboard-40 mb-1.5">
                        Detected base span
                      </p>
                      {collectionData.base ? (
                        <pre className="text-xs font-mono text-chalkboard-80 dark:text-chalkboard-30 whitespace-pre-wrap overflow-x-auto leading-relaxed">
                          {`${collectionData.base.startPlaneName} (${collectionData.base.startOffsetMm}mm)`}
                          {'\n'}
                          {`${collectionData.base.endPlaneName} (${collectionData.base.endOffsetMm}mm)`}
                          {'\n'}
                          {`framePlane: ${collectionData.base.framePlane ?? ({ X: 'XZ', Y: 'YZ', Z: 'XY' } as const)[axis]}`}
                        </pre>
                      ) : (
                        <p className="text-xs text-destroy-70 dark:text-destroy-30 leading-relaxed">
                          Could not detect base start/end planes for {axis}.
                          Create the {axis}-length masskette base first.
                        </p>
                      )}
                    </div>

                    <div className="rounded border border-chalkboard-20 dark:border-chalkboard-80 bg-chalkboard-20/40 dark:bg-chalkboard-80/40 p-3">
                      <p className="text-xs font-medium text-chalkboard-60 dark:text-chalkboard-40 mb-1.5">
                        Collected station names
                      </p>
                      {collectionData.sortedPlaneNames.length > 0 ? (
                        <pre className="text-xs font-mono text-chalkboard-80 dark:text-chalkboard-30 whitespace-pre-wrap overflow-x-auto leading-relaxed">
                          {collectionData.sortedPlaneNames.join('\n')}
                        </pre>
                      ) : (
                        <p className="text-xs text-chalkboard-70 dark:text-chalkboard-40 leading-relaxed">
                          No station planes detected in the selected base span.
                        </p>
                      )}
                    </div>

                    <div className="rounded border border-chalkboard-20 dark:border-chalkboard-80 bg-chalkboard-20/40 dark:bg-chalkboard-80/40 p-3">
                      <p className="text-xs font-medium text-chalkboard-60 dark:text-chalkboard-40 mb-1.5">
                        Planned dimensions
                      </p>
                      {collectionData.sortedPlaneNames.length >= 2 ? (
                        <pre className="text-xs font-mono text-chalkboard-80 dark:text-chalkboard-30 whitespace-pre-wrap overflow-x-auto leading-relaxed">
                          {collectionData.sortedPlaneNames
                            .slice(0, -1)
                            .map(
                              (planeName, index) =>
                                `${name}Seg${String(index + 1).padStart(2, '0')}: ${planeName} -> ${collectionData.sortedPlaneNames[index + 1]}`
                            )
                            .join('\n')}
                        </pre>
                      ) : (
                        <p className="text-xs text-chalkboard-70 dark:text-chalkboard-40 leading-relaxed">
                          At least two collected planes are required to create
                          segment dimensions.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center px-4 py-3 border-t border-chalkboard-30 dark:border-chalkboard-70">
                  <ActionButton
                    Element="button"
                    onClick={() => onReject(false)}
                  >
                    Cancel
                  </ActionButton>
                  <ActionButton
                    Element="button"
                    disabled={!canInsert}
                    onClick={handleInsert}
                    iconStart={{ icon: 'checkmark' }}
                  >
                    {stationsAlreadyInstalled
                      ? 'Stations already installed'
                      : 'Insert masskette dimensions'}
                  </ActionButton>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}

export const showCadifyMassketteStationsModal = create<
  CadifyMassketteStationsModalProps,
  CadifyMassketteStationsModalResolve,
  CadifyMassketteStationsModalReject
>(CadifyMassketteStationsModalInner)
