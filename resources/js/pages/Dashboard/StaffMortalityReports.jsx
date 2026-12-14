import { Icon } from '@iconify/react'
import { useState } from 'react'

import ManagementSidebar from '../../components/ManagementSidebar'
import { staffMenu } from '../../components/managementMenus'

export default function StaffMortalityReports({
    staff = {},
    records = [],
}) {
    const [sidebarOpen, setSidebarOpen] = useState(false)

    const statusStyle = (status) => {
        if (status === 'Validated') {
            return 'bg-green-50 text-green-700 border-green-100'
        }

        if (status === 'Rejected') {
            return 'bg-red-50 text-red-700 border-red-100'
        }

        return 'bg-amber-50 text-amber-700 border-amber-100'
    }

    return (
        <div className="flex min-h-screen w-full min-w-0 overflow-x-hidden bg-[#f6faf6] text-gray-800">

            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
                />
            )}

            <ManagementSidebar
                user={staff}
                role={staff.role || 'Department Staff'}
                subtitle="Crop Production"
                menuTitle="Staff Menu"
                activePage="mortality"
                menuItems={staffMenu}
                storageKey="agrimonitor-staff-sidebar-scroll"
                sidebarOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <main className="min-h-screen min-w-0 flex-1 lg:ml-[280px]">

                {/* MOBILE HEADER */}
                <div className="sticky top-0 z-30 flex h-16 min-w-0 items-center gap-3 border-b border-green-100 bg-white/95 px-4 backdrop-blur lg:hidden">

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

                {/* DESKTOP HEADER */}
                <header className="hidden h-20 min-w-0 items-center justify-between gap-4 border-b border-green-100 bg-white/80 px-10 lg:sticky lg:top-0 lg:z-10 lg:flex">

                    <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-widest text-green-700">
                            Mortality Monitoring
                        </p>

                        <h2 className="text-xl font-semibold">
                            Mortality Records
                        </h2>
                    </div>

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-green-800">
                        {staff.initials}
                    </div>

                </header>

                {/* PAGE CONTENT */}
                <section className="w-full min-w-0 px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8 xl:px-10">

                    <div className="w-full min-w-0 max-w-full overflow-hidden rounded-3xl border border-red-100 bg-white shadow-sm">

                        <div className="border-b border-red-100 bg-gradient-to-r from-red-50 via-orange-50/50 to-white p-4 sm:p-6">

                            <div className="flex min-w-0 flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">

                                <div className="flex min-w-0 items-start gap-3">

                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-700">
                                        <Icon
                                            icon="mdi:alert-decagram-outline"
                                            width="24"
                                        />
                                    </div>

                                    <div className="min-w-0 flex-1">

                                        <p className="break-words text-xs font-semibold uppercase tracking-[0.16em] text-red-700">
                                            Crop Loss Monitoring
                                        </p>

                                        <h1 className="mt-1 break-words text-xl font-bold text-gray-900 sm:text-2xl">
                                            Mortality Records
                                        </h1>

                                        <p className="mt-1 break-words text-sm leading-6 text-gray-500">
                                            Review recorded crop mortality incidents,
                                            reported causes, quantities, and their
                                            current validation status.
                                        </p>

                                    </div>

                                </div>

                                <div className="w-full min-w-0 rounded-2xl border border-red-100 bg-white px-4 py-3 shadow-sm sm:w-fit xl:shrink-0">

                                    <p className="text-xs font-medium text-gray-500">
                                        Recorded Incidents
                                    </p>

                                    <p className="mt-0.5 break-words text-xl font-bold text-red-700">
                                        {records.length.toLocaleString()}
                                    </p>

                                </div>

                            </div>

                        </div>

                        {/* RECORDS TABLE */}
                        <div className="w-full min-w-0 p-3 sm:p-6">

                            <div className="mb-3 flex min-w-0 items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700 xl:hidden">

                                <Icon
                                    icon="mdi:swap-horizontal"
                                    width="18"
                                    className="shrink-0"
                                />

                                <span className="min-w-0 break-words">
                                    Swipe horizontally to view all columns.
                                </span>

                            </div>

                            <div className="max-h-[38rem] w-full min-w-0 max-w-full overflow-auto rounded-2xl border border-gray-100">

                                <table className="w-full min-w-[820px] text-sm">

                                    <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

                                        <tr>
                                            <th className="px-4 py-3 text-left">
                                                Date
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Crop
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Quantity
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Unit
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Cause
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Status
                                            </th>
                                        </tr>

                                    </thead>

                                    <tbody>

                                        {records.length > 0 ? (

                                            records.map((record) => (

                                                <tr
                                                    key={record.id}
                                                    className="border-b border-gray-100 transition hover:bg-red-50/40"
                                                >

                                                    <td className="whitespace-nowrap px-4 py-4">
                                                        {record.entry_date}
                                                    </td>

                                                    <td className="px-4 py-4 font-medium">
                                                        {record.crop}
                                                    </td>

                                                    <td className="whitespace-nowrap px-4 py-4">
                                                        {record.quantity}
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        {record.unit}
                                                    </td>

                                                    <td className="min-w-[180px] max-w-[320px] break-words px-4 py-4">
                                                        {record.cause || 'Cause not specified'}
                                                    </td>

                                                    <td className="px-4 py-4">

                                                        <span className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-xs ${statusStyle(record.status)}`}>
                                                            {record.status}
                                                        </span>

                                                    </td>

                                                </tr>

                                            ))

                                        ) : (

                                            <tr>
                                                <td
                                                    colSpan="6"
                                                    className="px-4 py-10 text-center text-gray-400"
                                                >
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