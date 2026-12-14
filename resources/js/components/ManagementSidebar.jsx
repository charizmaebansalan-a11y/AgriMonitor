import { Icon } from '@iconify/react'
import { Link } from '@inertiajs/react'
import { useLayoutEffect, useRef } from 'react'

export default function ManagementSidebar({
    user = {},
    role = '',
    subtitle = '',
    menuTitle = 'Main Menu',
    activePage = '',
    menuItems = [],
    storageKey = 'agrimonitor-management-sidebar-scroll',
    sidebarOpen = false,
    onClose,
}) {
    const sidebarNavRef = useRef(null)

    const initials =
        user?.name
            ?.split(' ')
            .filter(Boolean)
            .map((word) => word.charAt(0))
            .slice(0, 2)
            .join('')
            .toUpperCase() || 'US'

    const navClass = (page) =>
        `flex items-center gap-3 rounded-xl px-4 py-3 transition ${
            activePage === page
                ? 'bg-green-600 text-white shadow-md'
                : 'text-green-100 hover:bg-white/10'
        }`

    useLayoutEffect(() => {
        const nav = sidebarNavRef.current

        if (!nav) {
            return
        }

        const savedPosition = sessionStorage.getItem(storageKey)

        if (savedPosition !== null) {
            nav.scrollTop = Number(savedPosition)
        }

        const savePosition = () => {
            sessionStorage.setItem(
                storageKey,
                String(nav.scrollTop)
            )
        }

        nav.addEventListener('scroll', savePosition)

        return () => {
            savePosition()
            nav.removeEventListener('scroll', savePosition)
        }
    }, [storageKey])

    return (
        <aside
            className={`fixed inset-y-0 left-0 z-50 flex w-[280px] max-w-[85vw] flex-col overflow-hidden bg-[#064e3b] text-white shadow-2xl transition-transform duration-300 ease-in-out ${
                sidebarOpen
                    ? 'translate-x-0'
                    : '-translate-x-full'
            } lg:z-40 lg:max-w-none lg:translate-x-0 lg:shadow-none`}
        >
            <div className="relative shrink-0 border-b border-white/10 px-5 py-6 sm:px-7 sm:py-7">
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close navigation menu"
                    className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 lg:hidden"
                >
                    <Icon icon="mdi:close" width="24" />
                </button>

                <div className="flex items-center gap-3 pr-10 lg:pr-0">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center">
                        <img
                            src="/images/agrimonitor-logo.png"
                            alt="AgriMonitor logo"
                            className="h-12 w-12 object-contain drop-shadow-sm"
                        />
                    </div>

                    <div className="min-w-0">
                        <h1 className="truncate text-2xl font-bold leading-tight">
                            AgriMonitor
                        </h1>

                        <p className="truncate text-sm text-green-200">
                            {subtitle}
                        </p>
                    </div>
                </div>
            </div>

            <div className="shrink-0 px-5 py-5">
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-green-800">
                            {initials}
                        </div>

                        <div className="min-w-0">
                            <h2 className="truncate font-semibold text-white">
                                {user?.name || 'User'}
                            </h2>

                            <p className="truncate text-xs text-green-200">
                                {user?.email || ''}
                            </p>

                            <p className="mt-1 truncate text-xs text-green-300">
                                {role || user?.role || 'User'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <nav
                ref={sidebarNavRef}
                onClick={(event) => {
                    if (event.target.closest('a')) {
                        onClose?.()
                    }
                }}
                className="flex-1 min-h-0 space-y-2 overflow-y-auto px-5 [scrollbar-gutter:stable]"
            >
                <p className="mb-3 text-xs uppercase tracking-widest text-green-300">
                    {menuTitle}
                </p>

                {menuItems.map((item) => (
                    <Link
                       key={item.page}
                       href={item.href}
                       className={navClass(item.page)}
                       onClick={onClose}
                    >
                        <span className="flex h-[21px] w-[21px] shrink-0 items-center justify-center">
    <Icon
        icon={item.icon}
        width="21"
        height="21"
    />
</span>

                        <span className="min-w-0 flex-1 text-sm font-medium">
    {item.page === 'staff-accounts' ? (
        <>
            Staff Account
            <br />
            Management
        </>
    ) : (
        item.label
    )}
</span>
                    </Link>
                ))}

                <a
                    href="/account/settings"
                    className={navClass('settings')}
                >
                    <Icon
                        icon="mdi:cog-outline"
                        width="21"
                        height="21"
                        className="shrink-0"
                    />

                    <span className="text-sm font-medium">
                        Account Settings
                    </span>
                </a>
            </nav>

            <div className="shrink-0 px-5 pb-6 pt-4">
                <a
                    href="/logout"
                    onClick={onClose}
                    className="flex items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-green-100 transition hover:bg-red-50 hover:text-red-600"
                >
                    <Icon
                        icon="mdi:logout"
                        width="20"
                        height="20"
                        className="shrink-0"
                    />

                    <span className="text-sm font-medium">
                        Logout
                    </span>
                </a>
            </div>
        </aside>
    )
}