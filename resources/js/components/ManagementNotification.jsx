import { Icon } from '@iconify/react'
import { usePage } from '@inertiajs/react'
import { useEffect, useMemo, useRef, useState } from 'react'

export default function ManagementNotification() {
    const page = usePage()

    const {
        flash = {},
        errors = {},
    } = page.props

    const [visible, setVisible] = useState(false)

    const previousPageUrl = useRef(null)
    const previousMessage = useRef(null)
    const sequence = useRef(0)

    const errorMessage = useMemo(() => {
        if (flash?.error) {
            return flash.error
        }

        const errorValues = Object.values(
            errors ?? {}
        )

        if (errorValues.length === 0) {
            return null
        }

        const firstError = errorValues[0]

        if (Array.isArray(firstError)) {
            return firstError[0] ?? null
        }

        if (typeof firstError === 'string') {
            return firstError
        }

        return 'The action could not be completed. Please check the information you entered.'
    }, [
        flash?.error,
        errors,
    ])

    const notification = useMemo(() => {
        if (flash?.success) {
            return {
                type: 'success',
                title: 'Success',
                message: flash.success,
            }
        }

        if (errorMessage) {
            return {
                type: 'error',
                title: 'Action Failed',
                message: errorMessage,
            }
        }

        return null
    }, [
        flash?.success,
        errorMessage,
    ])

    useEffect(() => {
        if (!notification?.message) {
            setVisible(false)
            return
        }

        const currentPageUrl =
            page?.url ?? ''

        const currentMessage =
            `${notification.type}:${notification.message}`

        const pageChanged =
            previousPageUrl.current !== currentPageUrl

        const messageChanged =
            previousMessage.current !== currentMessage

        sequence.current += 1

        previousPageUrl.current =
            currentPageUrl

        previousMessage.current =
            currentMessage

        setVisible(false)

        const showTimer = window.setTimeout(() => {
            setVisible(true)
        }, pageChanged || messageChanged ? 20 : 40)

        const hideTimer = window.setTimeout(() => {
            setVisible(false)
        }, 5040)

        return () => {
            window.clearTimeout(showTimer)
            window.clearTimeout(hideTimer)
        }
    }, [
        page,
        notification?.type,
        notification?.message,
    ])

    if (!notification || !visible) {
        return null
    }

    const isSuccess =
        notification.type === 'success'

    return (
        <div className="pointer-events-none fixed right-4 top-4 z-[9999] w-[calc(100%-2rem)] max-w-md sm:right-6 sm:top-6">
            <div
                role="alert"
                aria-live="polite"
                className={`pointer-events-auto flex items-start gap-3 rounded-2xl border bg-white px-4 py-4 shadow-2xl sm:px-5 ${
                    isSuccess
                        ? 'border-green-200'
                        : 'border-red-200'
                }`}
            >
                <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        isSuccess
                            ? 'bg-green-50 text-green-700'
                            : 'bg-red-50 text-red-700'
                    }`}
                >
                    <Icon
                        icon={
                            isSuccess
                                ? 'mdi:check-circle-outline'
                                : 'mdi:alert-circle-outline'
                        }
                        width="23"
                        height="23"
                    />
                </div>
                <div className="min-w-0 flex-1">
                    <p
                        className={`font-semibold ${
                            isSuccess
                                ? 'text-green-800'
                                : 'text-red-700'
                        }`}
                    >
                        {notification.title}
                    </p>

                    <p className="mt-1 break-words text-sm leading-6 text-gray-600">
                        {notification.message}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setVisible(false)}
                    aria-label="Close notification"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                >
                    <Icon
                        icon="mdi:close"
                        width="19"
                        height="19"
                    />
                </button>
            </div>
        </div>
    )
}