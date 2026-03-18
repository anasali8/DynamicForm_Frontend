export type AppNotificationType = 'success' | 'error' | 'info'

export interface AppNotificationEventDetail {
  type: AppNotificationType
  message: string
}

export const APP_NOTIFICATION_EVENT_NAME = 'app:notify'

export function dispatchAppNotification(detail: AppNotificationEventDetail) {
  if (typeof window === 'undefined') {
    return
  }

  window.dispatchEvent(new CustomEvent<AppNotificationEventDetail>(APP_NOTIFICATION_EVENT_NAME, { detail }))
}

export function notifySuccess(message: string) {
  dispatchAppNotification({ type: 'success', message })
}

export function notifyError(message: string) {
  dispatchAppNotification({ type: 'error', message })
}

export function notifyInfo(message: string) {
  dispatchAppNotification({ type: 'info', message })
}
