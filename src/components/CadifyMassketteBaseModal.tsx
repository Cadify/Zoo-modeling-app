import { Dialog, Transition } from '@headlessui/react'
import { Fragment, useMemo, useState } from 'react'
import { type InstanceProps, create } from 'react-modal-promise'

import { ActionButton } from '@src/components/ActionButton'
import { CustomIcon } from '@src/components/CustomIcon'
import type { KclManager } from '@src/lang/KclManager'

type DimensionOptions = {
  name: string
  startOffset: string
  endOffset: string
  tolerance: string
  fontSize: string
  precision: number
  presentationSide: 'front' | 'back' | 'top' | 'bottom'
}

const presentationSides = ['front', 'back', 'top', 'bottom'] as const

function getFramePlaneForPresentation(
  axis: 'X' | 'Y' | 'Z',
  side: DimensionOptions['presentationSide']
): 'XY' | 'XZ' | 'YZ' {
  switch (axis) {
    case 'X':
      return side === 'top' || side === 'bottom' ? 'XY' : 'XZ'
    case 'Y':
      return side === 'top' || side === 'bottom' ? 'XY' : 'YZ'
    case 'Z':
      return side === 'top' || side === 'bottom' ? 'XZ' : 'XY'
  }
}

type CadifyMassketteBaseModalResolve = boolean
type CadifyMassketteBaseModalReject = boolean

type CadifyMassketteBaseModalProps = InstanceProps<
  CadifyMassketteBaseModalResolve,
  CadifyMassketteBaseModalReject
> & {
  kclManager: KclManager
  axis?: 'X' | 'Y' | 'Z'
}

type ExistingBaseInfo = {
  startPlane: string
  endPlane: string
}

function detectExistingMassketteBase(
  code: string,
  axis: 'X' | 'Y' | 'Z'
): ExistingBaseInfo | undefined {
  const axisLabel = `${axis}-length`
  const axisPlane = ({ X: 'YZ', Y: 'XZ', Z: 'XY' } as const)[axis]

  const hasAxisComment = new RegExp(
    `//\\s*--\\s*Cadify\\s+${axisLabel}\\s+masskette\\s+base`,
    'i'
  ).test(code)

  const planeRegex = new RegExp(
    String.raw`^\s*([A-Za-z_]\w*)\s*=\s*offsetPlane\(\s*${axisPlane}\s*,\s*offset\s*=\s*[^\)]+\)\s*$`,
    'gm'
  )

  const planeNames: string[] = []
  let match: RegExpExecArray | null = null
  while ((match = planeRegex.exec(code)) !== null) {
    planeNames.push(match[1])
  }

  const namesSet = new Set(planeNames)
  const startPlanes = planeNames.filter((name) => name.endsWith('StartPlane'))
  for (const startPlane of startPlanes) {
    const prefix = startPlane.slice(0, -'StartPlane'.length)
    const endPlane = `${prefix}EndPlane`
    if (namesSet.has(endPlane)) {
      return { startPlane, endPlane }
    }
  }

  if (hasAxisComment) {
    // Fallback: we found a base block comment but could not match the pair,
    // still block duplicate insertion for this axis.
    return { startPlane: `${axis}StartPlane`, endPlane: `${axis}EndPlane` }
  }

  return undefined
}

function buildKcl(axis: 'X' | 'Y' | 'Z', opts: DimensionOptions): string {
  const startOffsetName = `${opts.name}StartOffset`
  const endOffsetName = `${opts.name}EndOffset`
  const startPlaneName = `${opts.name}StartPlane`
  const endPlaneName = `${opts.name}EndPlane`
  const barName = `${opts.name}Bar`
  const bottomTag = `${opts.name}Bottom`
  const endTag = `${opts.name}End`
  const edgeName = `${opts.name}DimEdge`

  const sketchPlaneByAxis = { X: 'XZ', Y: 'YZ', Z: 'XY' } as const
  const framePlane = getFramePlaneForPresentation(axis, opts.presentationSide)
  const stationPlaneByAxis = { X: 'YZ', Y: 'XZ', Z: 'XY' } as const
  const axisLabel = `${axis}-length`

  const profileStart =
    axis === 'Z' ? `[0mm, ${startOffsetName}]` : `[${startOffsetName}, 0mm]`
  const lineEnd =
    axis === 'Z'
      ? `[0mm, ${endOffsetName} - ${startOffsetName}]`
      : `[${endOffsetName} - ${startOffsetName}, 0mm]`

  return `
// -- Cadify ${axisLabel} masskette base ----------------------------------------
${startOffsetName} = ${opts.startOffset}
${endOffsetName} = ${opts.endOffset}
${startPlaneName} = offsetPlane(${stationPlaneByAxis[axis]}, offset = ${startOffsetName})
${endPlaneName} = offsetPlane(${stationPlaneByAxis[axis]}, offset = ${endOffsetName})

${barName} = startSketchOn(${sketchPlaneByAxis[axis]})
  |> startProfile(at = ${profileStart})
  |> line(end = ${lineEnd}, tag = $${bottomTag})
  |> line(end = [0mm, 1mm])
  |> close()
  |> extrude(length = 0.1mm, tagEnd = $${endTag})
${edgeName} = getCommonEdge(faces = [${bottomTag}, ${endTag}])
${opts.name} = gdt::distance(
  edges = [${edgeName}],
  tolerance = ${opts.tolerance},
  precision = ${opts.precision},
  fontSize = ${opts.fontSize},
  framePlane = ${framePlane},
)
hide(${barName})
`
}

function StepHeader({
  step,
  total,
  title,
  subtitle,
}: {
  step: number
  total: number
  title: string
  subtitle?: string
}) {
  return (
    <div className="mb-4">
      <div className="flex items-center gap-3 mb-1">
        <span className="flex-none text-xs font-mono text-chalkboard-50">
          {step}/{total}
        </span>
        <span className="text-sm font-semibold">{title}</span>
      </div>
      {subtitle && (
        <p className="text-xs text-chalkboard-60 dark:text-chalkboard-50 ml-7">
          {subtitle}
        </p>
      )}
    </div>
  )
}

const TOTAL_STEPS = 3

function CadifyMassketteBaseModalInner({
  isOpen,
  onResolve,
  onReject,
  kclManager,
  axis = 'X',
}: CadifyMassketteBaseModalProps) {
  const [step, setStep] = useState(1)
  const [opts, setOpts] = useState<DimensionOptions>({
    name: `dim${axis}Length`,
    startOffset: '0mm',
    endOffset: '100mm',
    tolerance: '1mm',
    fontSize: '10mm',
    precision: 0,
    presentationSide: 'front',
  })

  const startPlaneName = `${opts.name}StartPlane`
  const endPlaneName = `${opts.name}EndPlane`
  const existingBase = useMemo(() => {
    return detectExistingMassketteBase(kclManager.code ?? '', axis)
  }, [axis, kclManager.code])
  const baseAlreadyExists = existingBase !== undefined
  const inputClass =
    'rounded border border-chalkboard-30 dark:border-chalkboard-70 bg-transparent px-2 py-1 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-primary'
  const labelClass =
    'text-xs font-medium text-chalkboard-70 dark:text-chalkboard-40'

  const canProceed = useMemo(() => {
    if (baseAlreadyExists) {
      return false
    }

    switch (step) {
      case 1:
        return opts.startOffset.trim().length > 0
      case 2:
        return opts.endOffset.trim().length > 0
      case 3:
        return (
          opts.name.trim().length > 0 &&
          opts.tolerance.trim().length > 0 &&
          opts.fontSize.trim().length > 0
        )
      default:
        return false
    }
  }, [baseAlreadyExists, opts, step])

  const handleInsert = () => {
    if (baseAlreadyExists) {
      return
    }
    const snippet = buildKcl(axis, opts)
    kclManager.updateCodeEditor((kclManager.code ?? '') + snippet)
    onResolve(true)
  }

  const stepContent = () => {
    switch (step) {
      case 1:
        return (
          <>
            <StepHeader
              step={1}
              total={TOTAL_STEPS}
              title="Start plane"
              subtitle={`Create the first ${axis}-direction station plane for the masskette base.`}
            />
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label
                  className={labelClass}
                  htmlFor="cadify-masskette-start-offset"
                >
                  Start offset
                </label>
                <input
                  id="cadify-masskette-start-offset"
                  type="text"
                  className={inputClass}
                  value={opts.startOffset}
                  onChange={(e) =>
                    setOpts((current) => ({
                      ...current,
                      startOffset: e.target.value,
                    }))
                  }
                  autoFocus
                />
              </div>
              <p className="text-xs text-chalkboard-50">
                This will create{' '}
                <span className="font-mono">{startPlaneName}</span>.
              </p>
            </div>
          </>
        )
      case 2:
        return (
          <>
            <StepHeader
              step={2}
              total={TOTAL_STEPS}
              title="End plane"
              subtitle={`Create the second ${axis}-direction station plane that closes the base span.`}
            />
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label
                  className={labelClass}
                  htmlFor="cadify-masskette-end-offset"
                >
                  End offset
                </label>
                <input
                  id="cadify-masskette-end-offset"
                  type="text"
                  className={inputClass}
                  value={opts.endOffset}
                  onChange={(e) =>
                    setOpts((current) => ({
                      ...current,
                      endOffset: e.target.value,
                    }))
                  }
                  autoFocus
                />
              </div>
              <p className="text-xs text-chalkboard-50">
                This will create{' '}
                <span className="font-mono">{endPlaneName}</span>.
              </p>
            </div>
          </>
        )
      case 3:
        return (
          <>
            <StepHeader
              step={3}
              total={TOTAL_STEPS}
              title="Dimension options"
              subtitle="Name the dimension and set the annotation defaults."
            />
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className={labelClass} htmlFor="cadify-masskette-name">
                    Variable name
                  </label>
                  <input
                    id="cadify-masskette-name"
                    type="text"
                    className={inputClass}
                    value={opts.name}
                    onChange={(e) =>
                      setOpts((current) => ({
                        ...current,
                        name: e.target.value,
                      }))
                    }
                    autoFocus
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label
                    className={labelClass}
                    htmlFor="cadify-masskette-tolerance"
                  >
                    Tolerance
                  </label>
                  <input
                    id="cadify-masskette-tolerance"
                    type="text"
                    className={inputClass}
                    value={opts.tolerance}
                    onChange={(e) =>
                      setOpts((current) => ({
                        ...current,
                        tolerance: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label
                    className={labelClass}
                    htmlFor="cadify-masskette-fontsize"
                  >
                    Font size
                  </label>
                  <input
                    id="cadify-masskette-fontsize"
                    type="text"
                    className={inputClass}
                    value={opts.fontSize}
                    onChange={(e) =>
                      setOpts((current) => ({
                        ...current,
                        fontSize: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label
                    className={labelClass}
                    htmlFor="cadify-masskette-presentation-side"
                  >
                    Presentation side
                  </label>
                  <select
                    id="cadify-masskette-presentation-side"
                    className={inputClass}
                    value={opts.presentationSide}
                    onChange={(e) =>
                      setOpts((current) => ({
                        ...current,
                        presentationSide: e.target
                          .value as DimensionOptions['presentationSide'],
                      }))
                    }
                  >
                    {presentationSides.map((side) => (
                      <option key={side} value={side}>
                        {side.charAt(0).toUpperCase() + side.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label
                    className={labelClass}
                    htmlFor="cadify-masskette-precision"
                  >
                    Precision
                  </label>
                  <input
                    id="cadify-masskette-precision"
                    type="number"
                    min={0}
                    max={6}
                    className={inputClass}
                    value={opts.precision}
                    onChange={(e) =>
                      setOpts((current) => ({
                        ...current,
                        precision: Number(e.target.value),
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1" />
              </div>
              <div className="mt-1 rounded border border-chalkboard-20 dark:border-chalkboard-80 bg-chalkboard-20/40 dark:bg-chalkboard-80/40 p-3">
                <p className="text-xs font-medium text-chalkboard-60 dark:text-chalkboard-40 mb-1.5">
                  Preview
                </p>
                <pre className="text-xs font-mono text-chalkboard-80 dark:text-chalkboard-30 whitespace-pre-wrap overflow-x-auto leading-relaxed">
                  {`${opts.name}StartPlane = offsetPlane(${{ X: 'YZ', Y: 'XZ', Z: 'XY' }[axis]}, offset = ${opts.name}StartOffset)\n`}
                  {`${opts.name}EndPlane = offsetPlane(${{ X: 'YZ', Y: 'XZ', Z: 'XY' }[axis]}, offset = ${opts.name}EndOffset)\n`}
                  {`${opts.name} = gdt::distance(...)\n`}
                  {`presentationSide = ${opts.presentationSide}\n`}
                  {`framePlane = ${getFramePlaneForPresentation(axis, opts.presentationSide)}\n`}
                  {`start = ${opts.startOffset}, end = ${opts.endOffset}`}
                </pre>
              </div>
            </div>
          </>
        )
      default:
        return null
    }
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
                      {`Create ${axis}-Length Masskette Base`}
                    </Dialog.Title>
                  </div>
                  <ActionButton
                    Element="button"
                    onClick={() => onReject(false)}
                    iconStart={{ icon: 'close' }}
                    className="!p-1"
                  />
                </div>

                <div className="flex h-1">
                  {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
                    <div
                      key={i}
                      className={`flex-1 transition-colors ${i < step ? 'bg-primary' : 'bg-chalkboard-20 dark:bg-chalkboard-80'}`}
                    />
                  ))}
                </div>

                <div className="px-4 py-5 overflow-y-auto max-h-[60vh]">
                  {baseAlreadyExists && (
                    <div className="mb-4 rounded border border-primary/40 bg-primary/10 px-3 py-2">
                      <p className="text-xs font-medium text-primary">
                        {`The ${axis}-length masskette base is already installed.`}
                      </p>
                      <p className="text-xs text-chalkboard-70 dark:text-chalkboard-40 mt-1">
                        {`Existing pair: ${existingBase.startPlane} and ${existingBase.endPlane}.`}
                      </p>
                    </div>
                  )}
                  {stepContent()}
                </div>

                <div className="flex justify-between items-center px-4 py-3 border-t border-chalkboard-30 dark:border-chalkboard-70">
                  <ActionButton
                    Element="button"
                    onClick={() => {
                      if (step === 1) onReject(false)
                      else setStep((current) => current - 1)
                    }}
                  >
                    {step === 1 ? 'Cancel' : 'Back'}
                  </ActionButton>
                  {step < TOTAL_STEPS ? (
                    <ActionButton
                      Element="button"
                      disabled={!canProceed}
                      onClick={() => setStep((current) => current + 1)}
                      iconStart={{ icon: 'arrowRight' }}
                    >
                      {baseAlreadyExists ? 'Base already installed' : 'Next'}
                    </ActionButton>
                  ) : (
                    <ActionButton
                      Element="button"
                      disabled={!canProceed}
                      onClick={handleInsert}
                      iconStart={{ icon: 'checkmark' }}
                    >
                      {baseAlreadyExists
                        ? 'Base already installed'
                        : 'Insert base'}
                    </ActionButton>
                  )}
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}

export const showCadifyMassketteBaseModal = create<
  CadifyMassketteBaseModalProps,
  CadifyMassketteBaseModalResolve,
  CadifyMassketteBaseModalReject
>(CadifyMassketteBaseModalInner)
