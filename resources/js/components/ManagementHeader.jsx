import { Icon } from '@iconify/react'

export default function ManagementHeader({
    pageTitle = '',
    pageSubtitle = '',
    portalTitle = 'AgriMonitor Portal',
    onOpenSidebar,
}) {
    return (
        <>
            <div className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-green-100 bg-white/95 px-4 backdrop-blur lg:hidden">
                <button
                    type="button"
                    onClick={onOpenSidebar}
                    aria-label="Open navigation menu"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700 transition hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                    <Icon icon="mdi:menu" width="24" />
                </button>

                <img
                    src="/images/agrimonitor-logo.png"
                    alt="AgriMonitor logo"
                    className="h-10 w-10 shrink-0 object-contain"
                />

                <div className="min-w-0">
                    <p className="truncate font-semibold">
                        AgriMonitor
                    </p>

                    <p className="truncate text-xs text-gray-500">
                        {pageTitle}
                    </p>
                </div>
            </div>

            <header className="border-b border-green-100 bg-white px-4 py-5 sm:px-6 lg:px-10 lg:py-7">
                <p className="text-xs font-semibold uppercase tracking-widest text-green-700">
                    {portalTitle}
                </p>

                <h1 className="mt-1 text-2xl font-bold text-gray-800 sm:text-3xl">
                    {pageTitle}
                </h1>

                {pageSubtitle && (
                    <p className="mt-2 max-w-4xl text-sm leading-6 text-gray-500 sm:text-base">
                        {pageSubtitle}
                    </p>
                )}
            </header>
        </>
    )
}