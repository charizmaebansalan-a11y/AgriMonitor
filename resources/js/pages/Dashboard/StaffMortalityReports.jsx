import { Icon } from '@iconify/react'
import { useLayoutEffect, useRef, useState } from 'react'

export default function StaffMortalityReports({ staff, records }) {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const statusStyle = (status) => {
        if (status === 'Validated') return 'bg-green-50 text-green-700 border-green-100'
        if (status === 'Rejected') return 'bg-red-50 text-red-700 border-red-100'
        return 'bg-amber-50 text-amber-700 border-amber-100'
    }

      const activePage = 'mortality'

const navClass = (page) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl transition ${
        activePage === page
            ? 'bg-green-600 text-white shadow-md'
            : 'text-green-100 hover:bg-white/10'
    }`

const sidebarNavRef = useRef(null)

useLayoutEffect(() => {
    const nav = sidebarNavRef.current

    if (!nav) {
        return
    }

    const storageKey = 'agrimonitor-staff-sidebar-scroll'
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
}, [])

    return (
        <div className="flex min-h-screen overflow-x-hidden bg-[#f6faf6] text-gray-800">
    {sidebarOpen && (
        <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
        />
    )}

    <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[280px] max-w-[85vw] flex-col overflow-hidden bg-[#064e3b] text-white shadow-2xl transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:z-40 lg:max-w-none lg:translate-x-0 lg:shadow-none`}
    >
    <div className="relative shrink-0 border-b border-white/10 px-5 py-6 sm:px-7 sm:py-7">
    <button
        type="button"
        onClick={() => setSidebarOpen(false)}
        aria-label="Close navigation menu"
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 lg:hidden"
    >
        <Icon icon="mdi:close" width="24" />
    </button>

    <div className="flex items-center gap-3 pr-10 lg:pr-0">
            <div className="w-12 h-12 shrink-0 flex items-center justify-center">
    <img
        src="/images/agrimonitor-logo.png"
        alt="AgriMonitor logo"
        className="w-12 h-12 object-contain drop-shadow-sm"
    />
</div>

            <div>
                <h1 className="text-2xl font-bold leading-tight">
                    AgriMonitor
                </h1>

                <p className="text-green-200 text-sm">
                    Crop Production
                </p>
            </div>
        </div>
    </div>

    <div className="shrink-0 px-5 py-5">
        <div className="bg-white/10 rounded-2xl p-4 border border-white/10">
            <div className="flex items-center gap-3">
                <div className="w-12 h-12 shrink-0 rounded-full bg-green-100 text-green-800 flex items-center justify-center font-bold">
                    {staff.initials}
                </div>

                <div className="min-w-0">
                    <h2 className="font-semibold text-white truncate">
                        {staff.name}
                    </h2>

                    <p className="text-green-200 text-xs truncate">
                        {staff.email}
                    </p>

                    <p className="text-green-300 text-xs mt-1">
                        {staff.role}
                    </p>
                </div>
            </div>
        </div>
    </div>

    <nav
    ref={sidebarNavRef}
    className="flex-1 min-h-0 px-5 space-y-2 overflow-y-auto"
>
        <p className="text-xs tracking-widest text-green-300 uppercase mb-3">
            Staff Menu
        </p>

        <a
            href="/staff/dashboard"
            onClick={() => setSidebarOpen(false)}
            className={navClass('dashboard')}
        >
            <Icon
                icon="mdi:view-dashboard-outline"
                width="21"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                Dashboard
            </span>
        </a>

        <a
            href="/staff/tasks"
            onClick={() => setSidebarOpen(false)}
            className={navClass('tasks')}
        >
            <Icon
                icon="mdi:clipboard-text-outline"
                width="21"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                My Tasks
            </span>
        </a>

        <a
            href="/staff/production-entries"
            onClick={() => setSidebarOpen(false)}
            className={navClass('production')}
        >
            <Icon
                icon="mdi:file-document-edit-outline"
                width="21"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                Production Entries
            </span>
        </a>

        <a
            href="/staff/harvest-records"
            onClick={() => setSidebarOpen(false)}
            className={navClass('harvest')}
        >
            <Icon
                icon="mdi:basket-outline"
                width="21"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                Harvest Records
            </span>
        </a>

        <a
            href="/staff/mortality-reports"
            onClick={() => setSidebarOpen(false)}
            className={navClass('mortality')}
        >
            <Icon
                icon="mdi:alert-decagram-outline"
                width="21"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                Mortality Records
            </span>
        </a>

        <a
            href="/account/settings"
            onClick={() => setSidebarOpen(false)}
            className={navClass('settings')}
        >
            <Icon
                icon="mdi:cog-outline"
                width="21"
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
            onClick={() => setSidebarOpen(false)}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-red-50 hover:text-red-600 transition text-green-100"
        >
            <Icon icon="mdi:logout" width="20" />

            <span className="text-sm font-medium">
                Logout
            </span>
        </a>
    </div>
</aside>

<main className="min-h-screen min-w-0 flex-1 lg:ml-[280px]">
    <div className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-green-100 bg-white/95 px-4 backdrop-blur lg:hidden">
        <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-800 transition hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-green-500"
        >
            <Icon icon="mdi:menu" width="25" />
        </button>

        <img
            src="/images/agrimonitor-logo.png"
            alt="AgriMonitor logo"
            className="h-10 w-10 shrink-0 object-contain drop-shadow-sm"
        />

        <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-800">
                AgriMonitor
            </p>

            <p className="truncate text-xs text-gray-500">
                Mortality Records
            </p>
        </div>
    </div>

    <header className="hidden h-20 items-center justify-between border-b border-green-100 bg-white/80 px-10 lg:sticky lg:top-0 lg:z-10 lg:flex">
                    <div>
                        <p className="text-xs uppercase tracking-widest text-green-700 font-semibold">
                            Mortality Monitoring
                        </p>
                        <h2 className="text-xl font-semibold">Mortality Records</h2>
                    </div>

                    <div className="w-11 h-11 rounded-full bg-green-100 text-green-800 flex items-center justify-center font-bold">
                        {staff.initials}
                    </div>
                </header>

                <section className="px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8 xl:px-10">
                    <div className="overflow-hidden rounded-3xl border border-red-100 bg-white shadow-sm">
    <div className="border-b border-red-100 bg-gradient-to-r from-red-50 via-orange-50/50 to-white p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-700">
                    <Icon
                        icon="mdi:alert-decagram-outline"
                        width="24"
                    />
                </div>

                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-red-700">
                        Crop Loss Monitoring
                    </p>

                    <h1 className="mt-1 text-xl font-bold text-gray-900 sm:text-2xl">
                        Mortality Records
                    </h1>

                    <p className="mt-1 text-sm leading-6 text-gray-500">
                        Review recorded crop mortality incidents,
                        reported causes, quantities, and their
                        current validation status.
                    </p>
                </div>
            </div>

            <div className="w-fit rounded-2xl border border-red-100 bg-white px-4 py-2 shadow-sm">
                <p className="text-xs font-medium text-gray-500">
                    Recorded Incidents
                </p>

                <p className="mt-0.5 text-xl font-bold text-red-700">
                    {records.length.toLocaleString()}
                </p>
            </div>
        </div>
    </div>

    <div className="p-4 sm:p-6">

                        <div className="max-h-[38rem] overflow-auto rounded-2xl border border-gray-100">
    <table className="min-w-[820px] w-full text-sm">
                                <thead className="sticky top-0 z-10 bg-green-50 text-green-800">
                                    <tr>
                                        <th className="px-4 py-3 text-left">Date</th>
                                        <th className="px-4 py-3 text-left">Crop</th>
                                        <th className="px-4 py-3 text-left">Quantity</th>
                                        <th className="px-4 py-3 text-left">Unit</th>
                                        <th className="px-4 py-3 text-left">Cause</th>
                                        <th className="px-4 py-3 text-left">Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {records.length > 0 ? (
                                        records.map((record) => (
                                            <tr key={record.id} className="border-b border-gray-100 transition hover:bg-red-50/40">
                                                <td className="px-4 py-4">{record.entry_date}</td>
                                                <td className="px-4 py-4 font-medium">{record.crop}</td>
                                                <td className="px-4 py-4">{record.quantity}</td>
                                                <td className="px-4 py-4">{record.unit}</td>
                                                <td className="px-4 py-4">{record.cause || 'Cause not specified'}</td>
                                                <td className="px-4 py-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs border ${statusStyle(record.status)}`}>
                                                        {record.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6" className="px-4 py-10 text-center text-gray-400">
                                               No mortality incidents have been recorded yet.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    </div>
                </section>
            </main>
        </div>
    )
}