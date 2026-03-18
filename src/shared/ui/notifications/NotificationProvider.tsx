import { useEffect, useMemo, useState } from 'react'
import type { PropsWithChildren } from 'react'
import {
  APP_NOTIFICATION_EVENT_NAME,
  type AppNotificationEventDetail,
  type AppNotificationType,
} from './notificationEvents'

interface NotificationItem {
  id: number
  type: AppNotificationType
  message: string
}

const DEFAULT_DISMISS_MS = 3500
const ERROR_DISMISS_MS = 5200

export function NotificationProvider({ children }: PropsWithChildren) {
  const [items, setItems] = useState<NotificationItem[]>([])

  const addNotification = useMemo(
    () => (type: AppNotificationType, message: string) => {
      const id = Date.now() + Math.floor(Math.random() * 1000)
      setItems((previousItems) => [...previousItems, { id, type, message }])

      const timeoutMs = type === 'error' ? ERROR_DISMISS_MS : DEFAULT_DISMISS_MS
      window.setTimeout(() => {
        setItems((previousItems) => previousItems.filter((item) => item.id !== id))
      }, timeoutMs)
    },
    [],
  )

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    const handler = (event: Event) => {
      const customEvent = event as CustomEvent<AppNotificationEventDetail>
      const detail = customEvent.detail
      if (!detail || typeof detail.message !== 'string') {
        return
      }

      addNotification(detail.type, detail.message)
    }

    window.addEventListener(APP_NOTIFICATION_EVENT_NAME, handler as EventListener)
    return () => {
      window.removeEventListener(APP_NOTIFICATION_EVENT_NAME, handler as EventListener)
    }
  }, [addNotification])

  return (
    <>
      {children}
      <div className="app-toast-stack" aria-live="polite" aria-atomic="false">
        {items.map((item) => (
          <article key={item.id} className={`app-toast app-toast-${item.type}`}>
            <p>{item.message}</p>
            <button
              type="button"
              className="app-toast-dismiss"
              onClick={() =>
                setItems((previousItems) => previousItems.filter((entry) => entry.id !== item.id))
              }
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </article>
        ))}
      </div>
    </>
  )
}
