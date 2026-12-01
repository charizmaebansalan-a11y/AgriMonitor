import { Icon } from '@iconify/react'

export default function StatCard({
    title,
    value,
    subtitle = '',
    icon = 'mdi:chart-box-outline',
    colorClass = 'text-green-700',
    iconBackgroundClass = 'bg-green-50',
}) {
    return (
        <div className="rounded-3xl border border-green-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-sm text-gray-500">
                        {title}
                    </p>

                    <h2
                        className={`mt-2 break-words text-2xl font-bold sm:text-3xl ${colorClass}`}
                    >
                        {value}
                    </h2>

                    {subtitle && (
                        <p className="mt-1 text-xs leading-5 text-gray-400">
                            {subtitle}
                        </p>
                    )}
                </div>

                <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${iconBackgroundClass} ${colorClass}`}
                >
                    <Icon
                        icon={icon}
                        width="28"
                        height="28"
                    />
                </div>
            </div>
        </div>
    )
}