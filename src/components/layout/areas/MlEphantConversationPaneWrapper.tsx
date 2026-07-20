import { Menu } from '@headlessui/react'
import { useSignals } from '@preact/signals-react/runtime'
import { CustomIcon } from '@src/components/CustomIcon'
import { LayoutPanel, LayoutPanelHeader } from '@src/components/layout/Panel'
import { HeaderMenu } from '@src/components/layout/Panel/HeaderMenu'
import { MlEphantConversationPane } from '@src/components/layout/areas/MlEphantConversationPane'
import { useModelingContext } from '@src/hooks/useModelingContext'
import { useApp, useSingletons } from '@src/lib/boot'
import { browserSaveFile } from '@src/lib/browserSaveFile'
import type { AreaTypeComponentProps } from '@src/lib/layout'
import { BillingTransition } from '@src/machines/billingMachine'
import {
  MlEphantConversationToMarkdown,
  MlEphantManagerReactContext,
} from '@src/machines/mlEphantManagerMachine'
import {
  useProjectIdToConversationId,
  useWatchForNewFileRequestsFromMlEphant,
} from '@src/machines/systemIO/hooks'
import {
  SystemIOMachineEvents,
  prepareMlEphantNewFileRequest,
} from '@src/machines/systemIO/utils'
import { IS_STAGING_OR_DEBUG } from '@src/routes/utils'
import { useEffect, useState } from 'react'
// Yea, feels bad, but literally every other pane is doing this.
// TODO: Don't use CSS module for this? More generic module?
import styles from './KclEditorMenu.module.css'

export function MlEphantConversationPaneWrapper(props: AreaTypeComponentProps) {
  const { auth } = useApp()
  const token = auth.useToken()

  return (
    <MlEphantManagerReactContext.Provider
      options={{
        input: {
          apiToken: token,
        },
      }}
    >
      <MlEphantConversationPaneInner {...props} />
    </MlEphantManagerReactContext.Provider>
  )
}

function MlEphantConversationPaneInner(props: AreaTypeComponentProps) {
  useSignals()
  const [activeTab, setActiveTab] = useState<'conversation' | 'cadify'>(
    'conversation'
  )
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false)
  const [companyImageDataUrl, setCompanyImageDataUrl] = useState('')
  const [imageSelectionError, setImageSelectionError] = useState('')
  const [scaleDenominator, setScaleDenominator] = useState<
    '1' | '2' | '5' | '10' | '20'
  >('1')
  type CadifyFormData = {
    website: string
    emailAddress: string
    productId: string
    documentNumber: string
    format: string
    customerName: string
    productName: string
    drawingName: string
    sheetName: string
  }
  const [cadifyFormData, setCadifyFormData] = useState<CadifyFormData>({
    website: '',
    emailAddress: '',
    productId: '',
    documentNumber: '',
    format: '',
    customerName: '',
    productName: '',
    drawingName: '',
    sheetName: '',
  })

  const updateCadifyFormData = <K extends keyof CadifyFormData>(
    field: K,
    value: CadifyFormData[K]
  ) => {
    setCadifyFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleCadifyUpdateClick = () => {
    const updateTimestamp = new Date().toLocaleDateString()

    const textboxValueById: Record<string, string> = {
      textbox_email_address_value: cadifyFormData.emailAddress,
      textbox_timestamp_value: updateTimestamp,
      textbox_product_id_value: cadifyFormData.productId,
      textbox_document_number_value: cadifyFormData.documentNumber,
      textbox_format_value: cadifyFormData.format,
      textbox_website_value: cadifyFormData.website,
      textbox_scale_value: `1/${scaleDenominator}`,
      textbox_customer_value: cadifyFormData.customerName,
      textbox_product_value: cadifyFormData.productName,
      textbox_drawing_value: cadifyFormData.drawingName,
      textbox_sheet_value: cadifyFormData.sheetName,
    }

    Object.entries(textboxValueById).forEach(([textboxId, value]) => {
      const textboxText = document.querySelector(
        `[data-cadify-field="${textboxId}"]`
      ) as SVGTSpanElement | null

      if (textboxText) {
        textboxText.textContent = value
      }
    })

    const companyImageElement = document.querySelector(
      '[data-cadify-field="textbox_company_name_image"]'
    ) as SVGImageElement | null

    if (companyImageElement) {
      companyImageElement.setAttribute('href', companyImageDataUrl)
    }
  }

  const handleCompanyImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]

    if (!selectedFile) return

    const maxFileSizeBytes = 5 * 1024 * 1024
    if (selectedFile.size > maxFileSizeBytes) {
      setImageSelectionError('Image size must be 5MB or less.')
      e.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setCompanyImageDataUrl(String(reader.result || ''))
      setImageSelectionError('')
      setIsImageDialogOpen(false)
    }
    reader.readAsDataURL(selectedFile)
  }

  const app = useApp()
  const { auth, billing, settings, project, systemIOActor } = app
  const { kclManager } = useSingletons()
  const settingsValues = settings.useSettings()
  const user = auth.useUser()
  const token = auth.useToken()
  const {
    context: contextModeling,
    send: sendModeling,
    theProject,
  } = useModelingContext()
  const loaderFile = project?.executingFileEntry.value
  const mlEphantManagerActor = MlEphantManagerReactContext.useActorRef()

  useEffect(() => {
    if (!IS_STAGING_OR_DEBUG) return

    app.debug.mlEphantManagerActor = mlEphantManagerActor

    return () => {
      if (app.debug.mlEphantManagerActor === mlEphantManagerActor) {
        delete app.debug.mlEphantManagerActor
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Only run on mount
  }, [])

  useWatchForNewFileRequestsFromMlEphant(
    mlEphantManagerActor,
    kclManager.engineCommandManager,
    (requestProps) => {
      const payload = prepareMlEphantNewFileRequest(requestProps)

      if (payload) {
        kclManager.mlEphantManagerMachineBulkManipulatingFileSystem = true
        systemIOActor.send({
          type: SystemIOMachineEvents.bulkCreateAndDeleteKCLFilesAndNavigateToFile,
          data: {
            files: payload.files,
            filesToDelete: payload.filesToDelete,
            override: true,
            requestedProjectName: payload.requestedProjectName,
            requestedFileNameWithExtension:
              payload.requestedFileNameWithExtension ?? '',
          },
        })
      }
    }
  )

  // Save the conversation id for the project id if necessary.
  useProjectIdToConversationId(
    mlEphantManagerActor,
    systemIOActor,
    settingsValues
  )

  // During the makethon, this was set to the following:
  // !isPlaywright() &&
  // !location.pathname.includes(String(PATHS.ONBOARDING)) &&
  // !billingContext.isOrg
  const showMakeathonAnnouncement = false

  return (
    <LayoutPanel
      title={props.layout.label}
      id={`${props.layout.id}-pane`}
      className="border-none"
    >
      <LayoutPanelHeader
        id={props.layout.id}
        icon="sparkles"
        title="Zookeeper"
        onClose={props.onClose}
        Menu={MlEphantConversationMenu}
      />
      <div className="min-h-0 flex flex-col overflow-hidden">
        {/* Tab bar */}
        <div className="relative z-20 flex border-b border-chalkboard-30 dark:border-chalkboard-70 bg-chalkboard-10 dark:bg-chalkboard-90">
          <button
            onClick={() => setActiveTab('conversation')}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'conversation'
                ? 'border-b-2 border-primary text-primary dark:text-primary'
                : 'text-chalkboard-70 dark:text-chalkboard-40 hover:text-chalkboard-90 dark:hover:text-chalkboard-10'
            }`}
          >
            Conversation
          </button>
          <button
            onClick={() => setActiveTab('cadify')}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'cadify'
                ? 'border-b-2 border-primary text-primary dark:text-primary'
                : 'text-chalkboard-70 dark:text-chalkboard-40 hover:text-chalkboard-90 dark:hover:text-chalkboard-10'
            }`}
          >
            Cadify Drawing
          </button>
        </div>

        {/* Content area */}
        <div className="flex-1 min-h-0 overflow-hidden">
          {activeTab === 'conversation' ? (
            <div className="h-full min-h-0">
              <MlEphantConversationPane
                {...{
                  mlEphantManagerActor: mlEphantManagerActor,
                  systemIOActor,
                  kclManager,
                  contextModeling,
                  sendModeling,
                  sendBillingUpdate: () => {
                    billing.send({
                      type: BillingTransition.Update,
                      apiToken: token,
                    })
                  },
                  sendBillingUsageStarted: () => {
                    billing.send({
                      type: BillingTransition.UsageStarted,
                    })
                  },
                  sendBillingUsageEnded: () => {
                    billing.send({
                      type: BillingTransition.UsageEnded,
                    })
                  },
                  theProject: theProject.current,
                  loaderFile,
                  settings: settingsValues,
                  user,
                  showMakeathonAnnouncement,
                  onMlCopilotModeChange: (mode) => {
                    settings.actor.send({
                      type: 'set.app.zookeeperMode',
                      data: { level: 'project', value: mode },
                    })
                  },
                }}
              />
            </div>
          ) : (
            <div className="w-full h-full flex flex-col bg-chalkboard-5 dark:bg-chalkboard-100 overflow-auto p-6">
              <div className="flex gap-6 h-full">
                <div className="w-full flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-chalkboard-90 dark:text-chalkboard-10 mb-6">
                    Drawing Information
                  </h3>

                  <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                    <div>
                      <button
                        type="button"
                        onClick={() => setIsImageDialogOpen(true)}
                        className="w-full px-3 py-2 border border-chalkboard-30 dark:border-chalkboard-70 rounded bg-white dark:bg-chalkboard-90 text-chalkboard-90 dark:text-chalkboard-10 text-left"
                      >
                        {companyImageDataUrl
                          ? 'Change company image'
                          : 'Select company image'}
                      </button>
                      {imageSelectionError && (
                        <p className="mt-2 text-xs text-destroy-80">
                          {imageSelectionError}
                        </p>
                      )}
                      {isImageDialogOpen && (
                        <dialog
                          open
                          className="w-full max-w-md p-4 rounded border border-chalkboard-30 dark:border-chalkboard-70 bg-chalkboard-5 dark:bg-chalkboard-100"
                        >
                          <form method="dialog" className="space-y-3">
                            <p className="text-sm font-medium text-chalkboard-90 dark:text-chalkboard-10">
                              Select company image
                            </p>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleCompanyImageSelect}
                              className="w-full text-sm text-chalkboard-80 dark:text-chalkboard-20"
                            />
                            <p className="text-xs text-chalkboard-60 dark:text-chalkboard-40">
                              Maximum file size: 5MB
                            </p>
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() => setIsImageDialogOpen(false)}
                                className="px-3 py-1.5 rounded border border-chalkboard-30 dark:border-chalkboard-70"
                              >
                                Close
                              </button>
                            </div>
                          </form>
                        </dialog>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-chalkboard-70 dark:text-chalkboard-40 mb-1">
                        Website
                      </label>
                      <input
                        type="text"
                        value={cadifyFormData.website}
                        onChange={(e) =>
                          updateCadifyFormData('website', e.target.value)
                        }
                        className="w-full px-3 py-2 border border-chalkboard-30 dark:border-chalkboard-70 rounded bg-white dark:bg-chalkboard-90 text-chalkboard-90 dark:text-chalkboard-10"
                        placeholder="Enter website"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-chalkboard-70 dark:text-chalkboard-40 mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={cadifyFormData.emailAddress}
                        onChange={(e) =>
                          updateCadifyFormData('emailAddress', e.target.value)
                        }
                        className="w-full px-3 py-2 border border-chalkboard-30 dark:border-chalkboard-70 rounded bg-white dark:bg-chalkboard-90 text-chalkboard-90 dark:text-chalkboard-10"
                        placeholder="Enter email address"
                      />
                    </div>

                    <div>
                      <span className="block text-sm font-medium text-chalkboard-70 dark:text-chalkboard-40 mb-1">
                        Scale
                      </span>
                      <div className="flex flex-wrap gap-3">
                        {(['1', '2', '5', '10', '20'] as const).map((value) => (
                          <label
                            key={value}
                            className="inline-flex items-center gap-1.5 text-sm text-chalkboard-80 dark:text-chalkboard-20"
                          >
                            <input
                              type="radio"
                              name="cadify-scale"
                              value={value}
                              checked={scaleDenominator === value}
                              onChange={() => setScaleDenominator(value)}
                            />
                            {value}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-chalkboard-70 dark:text-chalkboard-40 mb-1">
                        Product ID
                      </label>
                      <input
                        type="text"
                        value={cadifyFormData.productId}
                        onChange={(e) =>
                          updateCadifyFormData('productId', e.target.value)
                        }
                        className="w-full px-3 py-2 border border-chalkboard-30 dark:border-chalkboard-70 rounded bg-white dark:bg-chalkboard-90 text-chalkboard-90 dark:text-chalkboard-10"
                        placeholder="Enter product ID"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-chalkboard-70 dark:text-chalkboard-40 mb-1">
                        Document Nbr
                      </label>
                      <input
                        type="text"
                        value={cadifyFormData.documentNumber}
                        onChange={(e) =>
                          updateCadifyFormData('documentNumber', e.target.value)
                        }
                        className="w-full px-3 py-2 border border-chalkboard-30 dark:border-chalkboard-70 rounded bg-white dark:bg-chalkboard-90 text-chalkboard-90 dark:text-chalkboard-10"
                        placeholder="Enter document number"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-chalkboard-70 dark:text-chalkboard-40 mb-1">
                        Format
                      </label>
                      <input
                        type="text"
                        value={cadifyFormData.format}
                        onChange={(e) =>
                          updateCadifyFormData('format', e.target.value)
                        }
                        className="w-full px-3 py-2 border border-chalkboard-30 dark:border-chalkboard-70 rounded bg-white dark:bg-chalkboard-90 text-chalkboard-90 dark:text-chalkboard-10"
                        placeholder="Enter format"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-chalkboard-70 dark:text-chalkboard-40 mb-1">
                        Customer name
                      </label>
                      <input
                        type="text"
                        value={cadifyFormData.customerName}
                        onChange={(e) =>
                          updateCadifyFormData('customerName', e.target.value)
                        }
                        className="w-full px-3 py-2 border border-chalkboard-30 dark:border-chalkboard-70 rounded bg-white dark:bg-chalkboard-90 text-chalkboard-90 dark:text-chalkboard-10"
                        placeholder="Enter customer name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-chalkboard-70 dark:text-chalkboard-40 mb-1">
                        Product name
                      </label>
                      <input
                        type="text"
                        value={cadifyFormData.productName}
                        onChange={(e) =>
                          updateCadifyFormData('productName', e.target.value)
                        }
                        className="w-full px-3 py-2 border border-chalkboard-30 dark:border-chalkboard-70 rounded bg-white dark:bg-chalkboard-90 text-chalkboard-90 dark:text-chalkboard-10"
                        placeholder="Enter product name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-chalkboard-70 dark:text-chalkboard-40 mb-1">
                        Drawing name
                      </label>
                      <input
                        type="text"
                        value={cadifyFormData.drawingName}
                        onChange={(e) =>
                          updateCadifyFormData('drawingName', e.target.value)
                        }
                        className="w-full px-3 py-2 border border-chalkboard-30 dark:border-chalkboard-70 rounded bg-white dark:bg-chalkboard-90 text-chalkboard-90 dark:text-chalkboard-10"
                        placeholder="Enter drawing name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-chalkboard-70 dark:text-chalkboard-40 mb-1">
                        Sheet name
                      </label>
                      <input
                        type="text"
                        value={cadifyFormData.sheetName}
                        onChange={(e) =>
                          updateCadifyFormData('sheetName', e.target.value)
                        }
                        className="w-full px-3 py-2 border border-chalkboard-30 dark:border-chalkboard-70 rounded bg-white dark:bg-chalkboard-90 text-chalkboard-90 dark:text-chalkboard-10"
                        placeholder="Enter sheet name"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleCadifyUpdateClick}
                      className="flex-1 px-4 py-2 bg-chalkboard-70 dark:bg-chalkboard-40 text-chalkboard-10 dark:text-chalkboard-100 rounded font-medium hover:opacity-90 transition-opacity"
                    >
                      Update
                    </button>
                    <button
                      type="button"
                      className="flex-1 px-4 py-2 bg-primary text-chalkboard-10 rounded font-medium hover:opacity-90 transition-opacity"
                    >
                      Generate
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </LayoutPanel>
  )
}

export const MlEphantConversationMenu = () => {
  const mlEphantManagerActor = MlEphantManagerReactContext.useActorRef()

  return (
    <HeaderMenu>
      <Menu.Item>
        <button
          type="button"
          onClick={() => {
            const context = mlEphantManagerActor.getSnapshot().context
            const md = MlEphantConversationToMarkdown(context.conversation)
            const blob = new Blob([new TextEncoder().encode(md)], {
              type: 'text/markdown',
            })
            void browserSaveFile(
              blob,
              `${context.conversationId ?? new Date().toISOString()}.md`,
              ''
            )
          }}
          className={styles.button}
        >
          <span>Export conversation</span>
        </button>
      </Menu.Item>
    </HeaderMenu>
  )
}
