import {
  AlertCircle,
  Download,
  File as FileIcon,
  Image as ImageIcon,
  Play,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ApiError, apiBlob, apiRequest } from '@/services/api/client'
import { useQuery } from '@/services/api/query'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/common/ToastProvider'
import { useI18n } from '@/i18n/I18nProvider'
import { cn } from '@/utils/cn'
import type { ProgressMediaResponse } from '@/types/api'
import { formatDate } from '@/utils/format'
import styles from './MediaPage.module.scss'

const IMAGE_PATTERN = /\.(jpg|jpeg|png|gif|webp)$/i
const VIDEO_PATTERN = /\.(mp4|mov|avi|webm)$/i

function formatBytes(bytes: number): string {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  )
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`
}

export function MediaPage() {
  const { t, lang } = useI18n()
  const { showToast } = useToast()

  const { data, isLoading, error, refetch, isFetching } = useQuery<
    ProgressMediaResponse[]
  >('media', () => apiRequest<ProgressMediaResponse[]>('/api/v1/media'))

  const media = useMemo(() => data ?? [], [data])

  const [urls, setUrls] = useState<Record<number, string>>({})
  const [file, setFile] = useState<File | null>(null)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [previewId, setPreviewId] = useState<number | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const urlsRef = useRef<string[]>([])

  const revokeAll = useCallback(() => {
    urlsRef.current.forEach((url) => URL.revokeObjectURL(url))
    urlsRef.current = []
  }, [])

  useEffect(() => {
    let cancelled = false
    revokeAll()
    setUrls({})

    const resolvePreviews = async () => {
      const resolved = await Promise.all(
        media.map(async (item) => {
          const isImage = IMAGE_PATTERN.test(item.fileName)
          const isVideo = VIDEO_PATTERN.test(item.fileName)
          if (!isImage && !isVideo) return null
          try {
            const blob = await apiBlob(`/api/v1/media/${item.id}/download`)
            return [item.id, URL.createObjectURL(blob)] as const
          } catch {
            return null
          }
        }),
      )

      if (cancelled) {
        resolved.forEach((entry) => {
          if (entry) URL.revokeObjectURL(entry[1])
        })
        return
      }

      const next: Record<number, string> = {}
      resolved.forEach((entry) => {
        if (!entry) return
        next[entry[0]] = entry[1]
        urlsRef.current.push(entry[1])
      })
      setUrls(next)
    }

    void resolvePreviews()

    return () => {
      cancelled = true
      revokeAll()
    }
  }, [media, revokeAll])

  useEffect(() => {
    if (previewId === null) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPreviewId(null)
    }
    window.addEventListener('keydown', onKeyDown)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previous
    }
  }, [previewId])

  const pickFile = (nextFile: File | null) => {
    setFile(nextFile)
    if (!nextFile && fileInputRef.current) fileInputRef.current.value = ''
  }

  const uploadFile = async () => {
    if (!file) {
      showToast(t('choose_file_btn'), 'error')
      return
    }
    const formData = new FormData()
    formData.append('file', file)
    setUploading(true)
    try {
      await apiRequest('/api/v1/media', { method: 'POST', body: formData })
      showToast(t('upload_success'), 'success')
      pickFile(null)
      await refetch()
    } catch (err) {
      showToast(
        err instanceof ApiError ? t('upload_error') : t('connection_error'),
        'error',
      )
    } finally {
      setUploading(false)
    }
  }

  const downloadFile = async (item: ProgressMediaResponse) => {
    try {
      const blob = await apiBlob(`/api/v1/media/${item.id}/download`)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = item.fileName
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      showToast(`${t('download_btn')}: ${item.fileName}`, 'success')
    } catch {
      showToast(t('download_error'), 'error')
    }
  }

  const deleteMedia = async (item: ProgressMediaResponse) => {
    try {
      await apiRequest(`/api/v1/media/${item.id}`, { method: 'DELETE' })
      if (previewId === item.id) setPreviewId(null)
      await refetch()
      showToast(t('delete_success'), 'success')
    } catch {
      showToast(t('delete_error'), 'error')
    }
  }

  const askDelete = (item: ProgressMediaResponse) => {
    showToast(item.fileName, 'warning', {
      title: t('delete_media_title'),
      duration: 8000,
      actions: [
        {
          label: t('confirm_yes'),
          variant: 'danger',
          onClick: () => {
            void deleteMedia(item)
          },
        },
        {
          label: t('confirm_no'),
          variant: 'secondary',
          onClick: () => {},
        },
      ],
    })
  }

  const previewItem = media.find((item) => item.id === previewId) ?? null
  const previewUrl = previewItem ? urls[previewItem.id] : undefined

  return (
    <div className={styles.page}>
      <PageHeader
        title={t('media_title')}
        subtitle={t('media_subtitle')}
        actions={
          media.length > 0 ? (
            <Badge tone="volt">
              {media.length} {t('files_count')}
            </Badge>
          ) : undefined
        }
      />

      <div
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          const dropped = event.dataTransfer.files?.[0]
          if (dropped) pickFile(dropped)
        }}
        className={cn(styles.dropzone, dragging && styles.dropzoneActive)}
      >
        <span className={styles.dropIconBadge}>
          <Upload className={styles.dropIcon} aria-hidden="true" />
        </span>
        <p className={styles.dropTitle}>{t('drop_title')}</p>
        <p className={styles.dropHint}>{t('drop_hint')}</p>

        <div className={styles.dropActions}>
          <label className={styles.fileLabel}>
            <ImageIcon className={styles.fileLabelIcon} aria-hidden="true" />
            <span>{t('choose_file_btn')}</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              className={styles.fileInput}
              onChange={(event) => pickFile(event.target.files?.[0] ?? null)}
            />
          </label>

          {file && (
            <span className={styles.selectedFile}>
              <span className={styles.selectedName}>{file.name}</span>
              <button
                type="button"
                onClick={() => pickFile(null)}
                className={styles.removeFile}
                aria-label={t('close_btn')}
              >
                <X className={styles.removeFileIcon} />
              </button>
            </span>
          )}

          <Button
            size="sm"
            disabled={!file}
            loading={uploading}
            onClick={() => {
              void uploadFile()
            }}
          >
            {uploading ? t('uploading') : t('upload_btn')}
          </Button>
        </div>
      </div>

      {error && !data ? (
        <div className={cn(styles.errorCard, 'card')}>
          <div className={styles.errorInner}>
            <span className={styles.errorIconBadge}>
              <AlertCircle className={styles.errorIcon} />
            </span>
            <div>
              <p className={styles.errorTitle}>{t('something_went_wrong')}</p>
              <p className={styles.errorText}>{t('error_load')}</p>
            </div>
            <Button
              variant="secondary"
              loading={isFetching}
              onClick={() => {
                void refetch()
              }}
            >
              {t('retry_btn')}
            </Button>
          </div>
        </div>
      ) : isLoading ? (
        <div className={styles.gallery}>
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className={styles.skeletonTile} />
          ))}
        </div>
      ) : media.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={ImageIcon}
            title={t('no_files')}
            description={t('drop_hint')}
          />
        </div>
      ) : (
        <div className={styles.gallery}>
          {media.map((item, index) => {
            const isImage = IMAGE_PATTERN.test(item.fileName)
            const isVideo = VIDEO_PATTERN.test(item.fileName)
            const url = urls[item.id]

            return (
              <article
                key={item.id}
                className={cn(styles.mediaCard, 'u-fade-up')}
                style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}
              >
                <div className={styles.mediaThumb}>
                  {isImage && url ? (
                    <button
                      type="button"
                      className={styles.openPreview}
                      onClick={() => setPreviewId(item.id)}
                      aria-label={`${t('zoom_btn')}: ${item.fileName}`}
                    >
                      <img
                        src={url}
                        alt={item.fileName}
                        loading="lazy"
                        className={styles.mediaImage}
                      />
                      <span className={styles.thumbOverlay} />
                    </button>
                  ) : isVideo && url ? (
                    <>
                      <video
                        src={url}
                        controls
                        preload="metadata"
                        className={styles.video}
                      />
                      <span className={styles.playBadge}>
                        <Play className={styles.playIcon} />
                      </span>
                    </>
                  ) : (
                    <div className={styles.fileFallback}>
                      <FileIcon className={styles.fallbackIcon} aria-hidden="true" />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => askDelete(item)}
                    className={styles.deleteButton}
                    aria-label={`${t('delete_btn')}: ${item.fileName}`}
                  >
                    <Trash2 className={styles.deleteIcon} />
                  </button>
                </div>

                <div className={styles.mediaFooter}>
                  <div className={styles.mediaBody}>
                    <p className={styles.mediaName}>{item.fileName}</p>
                    <p className={styles.mediaMeta}>
                      {formatDate(item.uploadedAt, lang)} ·{' '}
                      {formatBytes(item.fileSize)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      void downloadFile(item)
                    }}
                    className={styles.downloadButton}
                    aria-label={`${t('download_btn')}: ${item.fileName}`}
                  >
                    <Download className={styles.downloadIcon} />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {previewItem && previewUrl && (
        <div
          className={styles.lightbox}
          onClick={() => setPreviewId(null)}
          role="dialog"
          aria-modal="true"
          aria-label={previewItem.fileName}
        >
          <div className={styles.lightboxHeader}>
            <p className={styles.lightboxTitle}>{previewItem.fileName}</p>
            <button
              type="button"
              onClick={() => setPreviewId(null)}
              className={styles.lightboxClose}
              aria-label={t('close_btn')}
            >
              <X className={styles.lightboxCloseIcon} />
            </button>
          </div>

          <div
            className={styles.lightboxStage}
            onClick={(event) => event.stopPropagation()}
          >
            {VIDEO_PATTERN.test(previewItem.fileName) ? (
              <video
                src={previewUrl}
                controls
                autoPlay
                className={styles.lightboxMedia}
              />
            ) : (
              <img
                src={previewUrl}
                alt={previewItem.fileName}
                className={styles.lightboxMedia}
              />
            )}
          </div>

          <div
            className={styles.lightboxActions}
            onClick={(event) => event.stopPropagation()}
          >
            <Button
              variant="secondary"
              leftIcon={<Download className={styles.btnIcon} />}
              onClick={() => {
                void downloadFile(previewItem)
              }}
            >
              {t('download_btn')}
            </Button>
            <Button
              variant="danger"
              leftIcon={<Trash2 className={styles.btnIcon} />}
              onClick={() => askDelete(previewItem)}
            >
              {t('delete_btn')}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
