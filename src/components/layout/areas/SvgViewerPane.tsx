import { CustomIcon } from '@src/components/CustomIcon'
import { LayoutPanel, LayoutPanelHeader } from '@src/components/layout/Panel'
import type { AreaTypeComponentProps } from '@src/lib/layout'
import { useState } from 'react'

type ViewType = 'front' | 'top' | 'right' | 'sheet'

export const SvgViewerPane = (props: AreaTypeComponentProps) => {
  const [activeView, setActiveView] = useState<ViewType>('front')

  return (
    <LayoutPanel
      title={props.layout.label}
      id={`${props.layout.id}-pane`}
      className="border-none"
    >
      <LayoutPanelHeader
        id={props.layout.id}
        icon="file"
        title={props.layout.label}
        onClose={props.onClose}
      />
      <SvgViewerPaneContents
        activeView={activeView}
        setActiveView={setActiveView}
      />
    </LayoutPanel>
  )
}

interface SvgViewerPaneContentsProps {
  activeView: ViewType
  setActiveView: (view: ViewType) => void
}

const SvgViewerPaneContents = ({
  activeView,
  setActiveView,
}: SvgViewerPaneContentsProps) => {
  const views: { id: ViewType; label: string }[] = [
    { id: 'front', label: 'Front' },
    { id: 'top', label: 'Top' },
    { id: 'right', label: 'Right' },
    { id: 'sheet', label: 'Sheet' },
  ]

  return (
    <div className="relative flex flex-col flex-1 h-full">
      {/* Tab bar */}
      <div className="flex border-b border-chalkboard-30 dark:border-chalkboard-70 bg-chalkboard-10 dark:bg-chalkboard-90">
        {views.map((view) => (
          <button
            key={view.id}
            onClick={() => setActiveView(view.id)}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              activeView === view.id
                ? 'border-b-2 border-primary text-primary dark:text-primary'
                : 'text-chalkboard-70 dark:text-chalkboard-40 hover:text-chalkboard-90 dark:hover:text-chalkboard-10'
            }`}
          >
            {view.label}
          </button>
        ))}
        <div className="flex-1" />
        <button
          title="Generate 3 views"
          className="px-3 py-2 text-sm text-chalkboard-70 dark:text-chalkboard-40 hover:text-primary dark:hover:text-primary transition-colors"
        >
          <CustomIcon name="refresh" className="w-4 h-4" />
        </button>
      </div>

      {/* View content */}
      <div className="flex-1 flex items-center justify-center bg-chalkboard-5 dark:bg-chalkboard-100 overflow-auto">
        <div className="w-full h-full flex flex-col items-center justify-center p-8">
          {activeView === 'sheet' ? (
            <>
              <CustomIcon
                name="file"
                className="w-16 h-16 text-chalkboard-30 dark:text-chalkboard-70 mb-4"
              />
              <p className="text-chalkboard-70 dark:text-chalkboard-40 text-center">
                Technical Drawing Sheet
              </p>
              <p className="text-xs text-chalkboard-50 dark:text-chalkboard-60 text-center mt-2">
                A3 landscape drawing template with grid layout
              </p>
            </>
          ) : (
            <>
              <CustomIcon
                name="file"
                className="w-16 h-16 text-chalkboard-30 dark:text-chalkboard-70 mb-4"
              />
              <p className="text-chalkboard-70 dark:text-chalkboard-40 text-center">
                {activeView === 'front' && 'Front view'}
                {activeView === 'top' && 'Top view'}
                {activeView === 'right' && 'Right view'}
              </p>
              <p className="text-xs text-chalkboard-50 dark:text-chalkboard-60 text-center mt-2">
                Click "Generate 3 views" to create snapshots
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
