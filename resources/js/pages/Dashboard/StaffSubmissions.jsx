import { Icon } from '@iconify/react'

import {
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from 'react'


export default function StaffSubmissions({
    staff = {},
    entries = [],
}) {
    const [sidebarOpen, setSidebarOpen] =
        useState(false)

    const [typeFilter, setTypeFilter] =
        useState('All')

    const [statusFilter, setStatusFilter] =
        useState('All')

    const [search, setSearch] =
        useState('')


    /*
    |--------------------------------------------------------------------------
    | FILTERS
    |--------------------------------------------------------------------------
    */

    const filteredEntries =
        useMemo(() => {
            const keyword =
                search
                    .trim()
                    .toLowerCase()

            return entries.filter(
                (entry) => {
                    const matchesType =
                        typeFilter ===
                            'All'
                        ||
                        entry.entry_type ===
                            typeFilter

                    const matchesStatus =
                        statusFilter ===
                            'All'
                        ||
                        entry.status ===
                            statusFilter

                    const matchesSearch =
                        !keyword
                        ||
                        [
                            entry.crop,
                            entry.category,
                            entry.entry_type,
                            entry.status,
                            entry.cause,
                            entry.remarks,
                        ].some(
                            (value) =>
                                String(
                                    value ??
                                    ''
                                )
                                    .toLowerCase()
                                    .includes(
                                        keyword
                                    )
                        )

                    return (
                        matchesType
                        &&
                        matchesStatus
                        &&
                        matchesSearch
                    )
                }
            )
        }, [
            entries,
            search,
            statusFilter,
            typeFilter,
        ])


    /*
    |--------------------------------------------------------------------------
    | COUNTS
    |--------------------------------------------------------------------------
    */

    const pendingCount =
        entries.filter(
            (entry) =>
                entry.status ===
                'Pending'
        ).length

    const validatedCount =
        entries.filter(
            (entry) =>
                entry.status ===
                'Validated'
        ).length

    const rejectedCount =
        entries.filter(
            (entry) =>
                entry.status ===
                'Rejected'
        ).length


    /*
    |--------------------------------------------------------------------------
    | STATUS STYLE
    |--------------------------------------------------------------------------
    */

    const statusStyle =
        (status) => {
            if (
                status ===
                'Validated'
            ) {
                return 'border-green-100 bg-green-50 text-green-700'
            }

            if (
                status ===
                'Rejected'
            ) {
                return 'border-red-100 bg-red-50 text-red-700'
            }

            return 'border-amber-100 bg-amber-50 text-amber-700'
        }


    /*
    |--------------------------------------------------------------------------
    | SIDEBAR
    |--------------------------------------------------------------------------
    */

    const activePage =
        'submissions'

    const navClass =
        (page) =>
            `flex items-center gap-3 rounded-xl px-4 py-3 transition ${
                activePage ===
                page
                    ? 'bg-green-600 text-white shadow-md'
                    : 'text-green-100 hover:bg-white/10'
            }`

    const sidebarNavRef =
        useRef(null)


    useLayoutEffect(
        () => {
            const nav =
                sidebarNavRef.current

            if (!nav) {
                return
            }

            const storageKey =
                'agrimonitor-staff-sidebar-scroll'

            const savedPosition =
                sessionStorage.getItem(
                    storageKey
                )

            if (
                savedPosition !==
                null
            ) {
                nav.scrollTop =
                    Number(
                        savedPosition
                    )
            }

            const savePosition =
                () => {
                    sessionStorage.setItem(
                        storageKey,
                        String(
                            nav.scrollTop
                        )
                    )
                }

            nav.addEventListener(
                'scroll',
                savePosition
            )

            return () => {
                savePosition()

                nav.removeEventListener(
                    'scroll',
                    savePosition
                )
            }
        },
        []
    )


    return (
        <div className="flex min-h-screen overflow-x-hidden bg-[#f6faf6] text-gray-800">


            {/* MOBILE OVERLAY */}
            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={() =>
                        setSidebarOpen(
                            false
                        )
                    }
                    className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
                />
            )}


            {/* SIDEBAR */}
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
                        onClick={() =>
                            setSidebarOpen(
                                false
                            )
                        }
                        aria-label="Close navigation menu"
                        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 lg:hidden"
                    >
                        <Icon
                            icon="mdi:close"
                            width="24"
                        />
                    </button>


                    <div className="flex items-center gap-3 pr-10 lg:pr-0">

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center">

                            <img
                                src="/images/agrimonitor-logo.png"
                                alt="AgriMonitor logo"
                                className="h-12 w-12 object-contain drop-shadow-sm"
                            />

                        </div>


                        <div>

                            <h1 className="text-2xl font-bold leading-tight">
                                AgriMonitor
                            </h1>

                            <p className="text-sm text-green-200">
                                Crop Production
                            </p>

                        </div>

                    </div>

                </div>


                <div className="shrink-0 px-5 py-5">

                    <div className="rounded-2xl border border-white/10 bg-white/10 p-4">

                        <div className="flex items-center gap-3">

                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-green-800">
                                {staff.initials}
                            </div>


                            <div className="min-w-0">

                                <h2 className="truncate font-semibold text-white">
                                    {staff.name}
                                </h2>

                                <p className="truncate text-xs text-green-200">
                                    {staff.email}
                                </p>

                                <p className="mt-1 text-xs text-green-300">
                                    {staff.role}
                                </p>

                            </div>

                        </div>

                    </div>

                </div>


                <nav
                    ref={
                        sidebarNavRef
                    }
                    className="min-h-0 flex-1 space-y-2 overflow-y-auto px-5"
                >

                    <p className="mb-3 text-xs uppercase tracking-widest text-green-300">
                        Staff Menu
                    </p>


                    <a
                        href="/staff/dashboard"
                        className={
                            navClass(
                                'dashboard'
                            )
                        }
                    >
                        <Icon
                            icon="mdi:view-dashboard-outline"
                            width="21"
                        />

                        <span className="text-sm font-medium">
                            Dashboard
                        </span>
                    </a>


                    <a
                        href="/staff/tasks"
                        className={
                            navClass(
                                'tasks'
                            )
                        }
                    >
                        <Icon
                            icon="mdi:clipboard-text-outline"
                            width="21"
                        />

                        <span className="text-sm font-medium">
                            My Tasks
                        </span>
                    </a>


                    <a
                        href="/staff/production-entries"
                        className={
                            navClass(
                                'production'
                            )
                        }
                    >
                        <Icon
                            icon="mdi:file-document-edit-outline"
                            width="21"
                        />

                        <span className="text-sm font-medium">
                            Production Entries
                        </span>
                    </a>


                    <a
                        href="/staff/submissions"
                        className={
                            navClass(
                                'submissions'
                            )
                        }
                    >
                        <Icon
                            icon="mdi:history"
                            width="21"
                        />

                        <span className="text-sm font-medium">
                            My Submissions
                        </span>
                    </a>


                    <a
                        href="/account/settings"
                        className={
                            navClass(
                                'settings'
                            )
                        }
                    >
                        <Icon
                            icon="mdi:cog-outline"
                            width="21"
                        />

                        <span className="text-sm font-medium">
                            Account Settings
                        </span>
                    </a>

                </nav>


                <div className="shrink-0 px-5 pb-6 pt-4">

                    <a
                        href="/logout"
                        className="flex items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-green-100 transition hover:bg-red-50 hover:text-red-600"
                    >
                        <Icon
                            icon="mdi:logout"
                            width="20"
                        />

                        <span className="text-sm font-medium">
                            Logout
                        </span>
                    </a>

                </div>

            </aside>


            {/* MAIN */}
            <main className="min-h-screen min-w-0 flex-1 lg:ml-[280px]">


                {/* MOBILE HEADER */}
                <div className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-green-100 bg-white/95 px-4 backdrop-blur lg:hidden">

                    <button
                        type="button"
                        onClick={() =>
                            setSidebarOpen(
                                true
                            )
                        }
                        aria-label="Open navigation menu"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-800"
                    >
                        <Icon
                            icon="mdi:menu"
                            width="25"
                        />
                    </button>


                    <img
                        src="/images/agrimonitor-logo.png"
                        alt="AgriMonitor logo"
                        className="h-10 w-10 shrink-0 object-contain"
                    />


                    <div className="min-w-0">

                        <p className="truncate text-sm font-semibold text-gray-800">
                            AgriMonitor
                        </p>

                        <p className="truncate text-xs text-gray-500">
                            My Submissions
                        </p>

                    </div>

                </div>


                <section className="space-y-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8 xl:px-10">


                    {/* HERO */}
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7 lg:p-8">

                        <div className="pointer-events-none absolute -right-8 -top-12 opacity-10">

                            <Icon
                                icon="mdi:history"
                                className="h-44 w-44 sm:h-52 sm:w-52"
                            />

                        </div>


                        <div className="relative z-10 max-w-3xl">

                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-green-100">

                                <Icon
                                    icon="mdi:file-check-outline"
                                    width="16"
                                />

                                Submission History

                            </div>


                            <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
                                My Submissions
                            </h1>


                            <p className="mt-2 max-w-2xl text-sm leading-6 text-green-100">
                                Review your submitted planting,
                                harvest, and mortality records
                                and track their current validation status.
                            </p>

                        </div>

                    </div>


                    {/* SUMMARY */}
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

                        <SummaryCard
                            title="All Submissions"
                            value={
                                entries.length
                            }
                            icon="mdi:file-document-multiple-outline"
                            className="col-span-2 lg:col-span-1"
                        />

                        <SummaryCard
                            title="Pending"
                            value={
                                pendingCount
                            }
                            icon="mdi:clock-outline"
                        />

                        <SummaryCard
                            title="Validated"
                            value={
                                validatedCount
                            }
                            icon="mdi:check-circle-outline"
                        />

                        <SummaryCard
                            title="Rejected"
                            value={
                                rejectedCount
                            }
                            icon="mdi:alert-circle-outline"
                        />

                    </div>


                    {/* HISTORY */}
                    <div className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

                        <div className="border-b border-green-100 bg-gradient-to-r from-green-50 via-white to-white p-4 sm:p-6">

                            <div className="flex flex-col gap-4">

                                <div>

                                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">
                                        Record History
                                    </p>

                                    <h2 className="mt-1 text-xl font-bold text-gray-900">
                                        Submitted Production Records
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Activity date and actual submission date are shown separately for transparency.
                                    </p>

                                </div>


                                <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_auto_auto]">

                                    {/* SEARCH */}
                                    <div className="relative">

                                        <Icon
                                            icon="mdi:magnify"
                                            width="19"
                                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                        />

                                        <input
                                            type="text"
                                            value={
                                                search
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                setSearch(
                                                    event.target.value
                                                )
                                            }
                                            placeholder="Search crop, category, cause, or remarks..."
                                            className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-10 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                                        />

                                        {search && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setSearch('')
                                                }
                                                className="absolute inset-y-0 right-2 flex items-center text-gray-400 hover:text-gray-700"
                                            >
                                                <Icon
                                                    icon="mdi:close"
                                                    width="18"
                                                />
                                            </button>
                                        )}

                                    </div>


                                    <select
                                        value={
                                            typeFilter
                                        }
                                        onChange={(
                                            event
                                        ) =>
                                            setTypeFilter(
                                                event.target.value
                                            )
                                        }
                                        className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-green-500"
                                    >
                                        <option value="All">
                                            All Activity Types
                                        </option>

                                        <option value="Planting">
                                            Planting
                                        </option>

                                        <option value="Harvest">
                                            Harvest
                                        </option>

                                        <option value="Mortality">
                                            Mortality
                                        </option>
                                    </select>


                                    <select
                                        value={
                                            statusFilter
                                        }
                                        onChange={(
                                            event
                                        ) =>
                                            setStatusFilter(
                                                event.target.value
                                            )
                                        }
                                        className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-green-500"
                                    >
                                        <option value="All">
                                            All Statuses
                                        </option>

                                        <option value="Pending">
                                            Pending
                                        </option>

                                        <option value="Validated">
                                            Validated
                                        </option>

                                        <option value="Rejected">
                                            Rejected
                                        </option>
                                    </select>

                                </div>

                            </div>

                        </div>


                        <div className="p-4 sm:p-6">

                            <div className="max-h-[44rem] overflow-auto rounded-2xl border border-gray-100">

                                <table className="w-full min-w-[1100px] text-sm">

                                    <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

                                        <tr>

                                            <th className="px-4 py-3 text-left">
                                                Activity Date
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Submitted
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Activity
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Crop
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Quantity
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Details
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Status
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Review
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Action
                                            </th>

                                        </tr>

                                    </thead>


                                    <tbody>

                                        {filteredEntries.length >
                                        0 ? (

                                            filteredEntries.map(
                                                (
                                                    entry
                                                ) => (

                                                    <tr
                                                        key={
                                                            entry.id
                                                        }
                                                        className="border-b border-gray-100 align-top transition hover:bg-green-50/40"
                                                    >

                                                        <td className="whitespace-nowrap px-4 py-4">
                                                            {
                                                                entry.entry_date
                                                            }
                                                        </td>


                                                        <td className="whitespace-nowrap px-4 py-4">
                                                            {
                                                                entry.submitted_at ||
                                                                '—'
                                                            }
                                                        </td>


                                                        <td className="px-4 py-4 font-semibold">
                                                            {
                                                                entry.entry_type
                                                            }
                                                        </td>


                                                        <td className="px-4 py-4">

                                                            <p className="font-semibold text-gray-800">
                                                                {
                                                                    entry.crop
                                                                }
                                                            </p>

                                                            <p className="mt-1 text-xs text-gray-400">
                                                                {
                                                                    entry.category
                                                                }
                                                            </p>

                                                        </td>


                                                        <td className="whitespace-nowrap px-4 py-4">
                                                            {entry.quantity}{' '}
                                                            {
                                                                entry.unit
                                                            }
                                                        </td>


                                                        <td className="max-w-[280px] px-4 py-4">

                                                            {entry.entry_type ===
                                                                'Mortality'
                                                                &&
                                                                entry.cause && (

                                                                <p>
                                                                    <strong>
                                                                        Cause:
                                                                    </strong>{' '}
                                                                    {
                                                                        entry.cause
                                                                    }
                                                                </p>

                                                            )}


                                                            {entry.remarks && (

                                                                <p className="mt-1 break-words text-xs text-gray-500">
                                                                    {
                                                                        entry.remarks
                                                                    }
                                                                </p>

                                                            )}


                                                            {!entry.cause &&
                                                                !entry.remarks && (
                                                                    <span className="text-gray-400">
                                                                        —
                                                                    </span>
                                                                )}

                                                        </td>


                                                        <td className="px-4 py-4">

                                                            <span
                                                                className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle(
                                                                    entry.status
                                                                )}`}
                                                            >
                                                                {
                                                                    entry.status
                                                                }
                                                            </span>

                                                        </td>


                                                        <td className="px-4 py-4">

                                                            {entry.status ===
                                                                'Rejected' ? (

                                                                <div className="max-w-[260px]">

                                                                    <p className="font-semibold text-red-700">
                                                                        Needs Correction
                                                                    </p>

                                                                    <p className="mt-1 break-words text-xs text-red-600">
                                                                        {
                                                                            entry.rejection_reason ||
                                                                            'Please review the rejected entry.'
                                                                        }
                                                                    </p>

                                                                </div>

                                                            ) : entry.reviewed_at ? (

                                                                <div>

                                                                    <p className="text-xs font-medium text-gray-700">
                                                                        {
                                                                            entry.reviewed_at
                                                                        }
                                                                    </p>

                                                                    {entry.reviewed_by && (
                                                                        <p className="mt-1 text-xs text-gray-400">
                                                                            {
                                                                                entry.reviewed_by
                                                                            }
                                                                        </p>
                                                                    )}

                                                                </div>

                                                            ) : (

                                                                <span className="text-gray-400">
                                                                    Awaiting review
                                                                </span>

                                                            )}

                                                        </td>


                                                        <td className="px-4 py-4">

                                                            {entry.status ===
                                                                'Rejected' ? (

                                                                entry.correction_submitted ? (

                                                                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">

                                                                        <Icon
                                                                            icon="mdi:check-circle-outline"
                                                                            width="16"
                                                                        />

                                                                        Correction Submitted

                                                                    </span>

                                                                ) : (

                                                                    <a
                                                                        href={`/staff/production-entries?correct=${entry.id}`}
                                                                        className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
                                                                    >

                                                                        <Icon
                                                                            icon="mdi:pencil-outline"
                                                                            width="16"
                                                                        />

                                                                        Correct Entry

                                                                    </a>

                                                                )

                                                            ) : (

                                                                <span className="text-gray-400">
                                                                    —
                                                                </span>

                                                            )}

                                                        </td>

                                                    </tr>

                                                )
                                            )

                                        ) : (

                                            <tr>

                                                <td
                                                    colSpan="9"
                                                    className="px-6 py-14 text-center text-gray-400"
                                                >

                                                    <Icon
                                                        icon="mdi:file-search-outline"
                                                        width="32"
                                                        className="mx-auto"
                                                    />

                                                    <p className="mt-3 font-medium">
                                                        No matching submissions found.
                                                    </p>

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


function SummaryCard({
    title,
    value,
    icon,
    className = '',
}) {
    return (
        <div
            className={`rounded-2xl border border-green-100 bg-white p-4 shadow-sm sm:p-5 ${className}`}
        >

            <div className="flex items-center justify-between gap-3">

                <div>

                    <p className="text-xs font-medium text-gray-500">
                        {title}
                    </p>

                    <p className="mt-2 text-2xl font-bold text-green-700">
                        {Number(
                            value ?? 0
                        ).toLocaleString()}
                    </p>

                </div>


                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-700">

                    <Icon
                        icon={
                            icon
                        }
                        width="21"
                    />

                </div>

            </div>

        </div>
    )
}