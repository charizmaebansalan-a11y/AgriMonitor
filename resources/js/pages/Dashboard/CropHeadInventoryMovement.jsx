import {
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from 'react'

import {
    router,
} from '@inertiajs/react'

import { Icon } from '@iconify/react'

import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts'


export default function CropHeadInventoryMovement({
    cropHead = {},
    movements = [],
    inventoryCrops = [],
    inventoryStats = {},
    inventoryCharts = {},
    filters = {},
}) {
    const [sidebarOpen, setSidebarOpen] =
        useState(false)

    const [typeFilter, setTypeFilter] =
        useState('All')

    const [search, setSearch] =
        useState('')

    const [fromDate, setFromDate] =
        useState(
            filters.from_date ??
                ''
        )

    const [toDate, setToDate] =
        useState(
            filters.to_date ??
                ''
        )

        const [movementFormOpen, setMovementFormOpen] =
    useState(false)

const [movementForm, setMovementForm] =
    useState({
        movement_type: 'OUT',
        crop_id: '',
        quantity: '',
        movement_date:
            new Date()
                .toISOString()
                .slice(0, 10),
        remarks: '',
    })

const [movementErrors, setMovementErrors] =
    useState({})

const [movementSubmitting, setMovementSubmitting] =
    useState(false)


const selectedInventoryCrop =
    useMemo(() => {
        return (
            inventoryCrops.find(
                (crop) =>
                    String(crop.id) ===
                    String(
                        movementForm.crop_id
                    )
            ) ?? null
        )
    }, [
        inventoryCrops,
        movementForm.crop_id,
    ])


const openMovementForm =
    (movementType) => {
        setMovementErrors({})

        setMovementForm({
            movement_type:
                movementType,

            crop_id: '',

            quantity: '',

            movement_date:
                new Date()
                    .toISOString()
                    .slice(0, 10),

            remarks: '',
        })

        setMovementFormOpen(
            true
        )
    }


const closeMovementForm =
    () => {
        if (
            movementSubmitting
        ) {
            return
        }

        setMovementFormOpen(
            false
        )

        setMovementErrors({})
    }


const submitMovement =
    (event) => {
        event.preventDefault()

        setMovementErrors({})

        setMovementSubmitting(
            true
        )

        router.post(
            '/crop-head/inventory-movement',
            movementForm,
            {
                preserveScroll:
                    true,

                onSuccess:
                    () => {
                        setMovementFormOpen(
                            false
                        )

                        setMovementForm({
                            movement_type:
                                'OUT',

                            crop_id: '',

                            quantity: '',

                            movement_date:
                                new Date()
                                    .toISOString()
                                    .slice(
                                        0,
                                        10
                                    ),

                            remarks: '',
                        })
                    },

                onError:
                    (errors) => {
                        setMovementErrors(
                            errors
                        )
                    },

                onFinish:
                    () => {
                        setMovementSubmitting(
                            false
                        )
                    },
            }
        )
    }

    const sidebarNavRef =
        useRef(null)


    /*
    |--------------------------------------------------------------------------
    | DATE RANGE VALIDATION
    |--------------------------------------------------------------------------
    */

    const invalidDateRange =
        Boolean(
            fromDate &&
                toDate &&
                fromDate >
                    toDate
        )


    const applyDateRange =
        () => {
            if (
                invalidDateRange
            ) {
                return
            }

            router.get(
                '/crop-head/inventory-movement',
                {
                    from_date:
                        fromDate,

                    to_date:
                        toDate,
                },
                {
                    preserveState:
                        true,

                    preserveScroll:
                        true,

                    replace:
                        true,
                }
            )
        }


    const clearDateRange =
        () => {
            setFromDate('')
            setToDate('')

            router.get(
                '/crop-head/inventory-movement',
                {},
                {
                    preserveState:
                        true,

                    preserveScroll:
                        true,

                    replace:
                        true,
                }
            )
        }


    /*
    |--------------------------------------------------------------------------
    | TABLE FILTERS
    |--------------------------------------------------------------------------
    */

    const filteredMovements =
        useMemo(() => {
            const keyword =
                search
                    .trim()
                    .toLowerCase()

            return movements.filter(
                (item) => {
                    const matchesType =
                        typeFilter ===
                            'All' ||
                        item.movement_type ===
                            typeFilter

                    const matchesSearch =
                        !keyword ||
                        item.crop
                            ?.toLowerCase()
                            .includes(
                                keyword
                            ) ||
                        item.category
                            ?.toLowerCase()
                            .includes(
                                keyword
                            ) ||
                        item.recorded_by
                            ?.toLowerCase()
                            .includes(
                                keyword
                            ) ||
                        item.source
                            ?.toLowerCase()
                            .includes(
                                keyword
                            )

                    return (
                        matchesType &&
                        matchesSearch
                    )
                }
            )
        }, [
            movements,
            typeFilter,
            search,
        ])


    /*
    |--------------------------------------------------------------------------
    | MOVEMENT RECORD COUNTS BY CROP
    |--------------------------------------------------------------------------
    |
    | Record counts are used for cross-crop comparison because different
    | crops may use kg, pcs, nut, and other units.
    |--------------------------------------------------------------------------
    */

    const movementCountsByCrop =
        useMemo(() => {
            const grouped = {}

            movements.forEach(
                (movement) => {
                    const crop =
                        movement.crop ||
                        'Unknown Crop'

                    if (!grouped[crop]) {
                        grouped[crop] = {
                            crop,
                            IN: 0,
                            OUT: 0,
                            RETURN: 0,
                        }
                    }

                    if (
                        [
                            'IN',
                            'OUT',
                            'RETURN',
                        ].includes(
                            movement.movement_type
                        )
                    ) {
                        grouped[crop][
                            movement.movement_type
                        ] += 1
                    }
                }
            )

            return Object.values(
                grouped
            )
                .sort(
                    (a, b) =>
                        b.IN +
                            b.OUT +
                            b.RETURN -
                        (a.IN +
                            a.OUT +
                            a.RETURN)
                )
                .slice(
                    0,
                    12
                )
        }, [movements])


    /*
    |--------------------------------------------------------------------------
    | STYLE HELPERS
    |--------------------------------------------------------------------------
    */

    const movementStyle =
        (type) => {
            if (type === 'IN') {
                return 'bg-green-50 text-green-700'
            }

            if (type === 'OUT') {
                return 'bg-red-50 text-red-700'
            }

            if (
                type ===
                'RETURN'
            ) {
                return 'bg-blue-50 text-blue-700'
            }

            return 'bg-gray-50 text-gray-700'
        }


    const chartColors = {
        IN: '#15803d',
        OUT: '#dc2626',
        RETURN: '#2563eb',
    }


    /*
    |--------------------------------------------------------------------------
    | SIDEBAR
    |--------------------------------------------------------------------------
    */

    const initials =
        cropHead.name
            ?.split(' ')
            .filter(Boolean)
            .map(
                (word) =>
                    word[0]
            )
            .slice(0, 2)
            .join('')
            .toUpperCase() ||
        'CH'


    const activePage =
        'inventory'


    const navClass =
        (page) =>
            `flex items-center gap-3 rounded-xl px-4 py-3 transition ${
                activePage === page
                    ? 'bg-green-600 text-white shadow-md'
                    : 'text-green-100 hover:bg-white/10'
            }`


    useLayoutEffect(() => {
        const nav =
            sidebarNavRef.current

        if (!nav) {
            return
        }

        const storageKey =
            'agrimonitor-crop-head-sidebar-scroll'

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
    }, [])


    return (
        <div className="flex min-h-screen overflow-x-hidden bg-[#f6faf6] text-gray-800">


            {/* MOBILE OVERLAY */}
            {sidebarOpen && (
                <button
                    type="button"
                    onClick={() =>
                        setSidebarOpen(
                            false
                        )
                    }
                    aria-label="Close navigation menu"
                    className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
                />
            )}



            {/* SIDEBAR */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-[280px] max-w-[85vw] flex-col overflow-hidden bg-[#064e3b] text-white shadow-2xl transition-transform duration-300 ${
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
                        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 lg:hidden"
                    >
                        <Icon
                            icon="mdi:close"
                            width="24"
                        />
                    </button>


                    <div className="flex items-center gap-3">

                        <img
                            src="/images/agrimonitor-logo.png"
                            alt="AgriMonitor logo"
                            className="h-12 w-12 object-contain"
                        />

                        <div className="min-w-0">

                            <h1 className="truncate text-2xl font-bold">
                                AgriMonitor
                            </h1>

                            <p className="truncate text-sm text-green-200">
                                Crop Department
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

                                <h2 className="truncate font-semibold">
                                    {
                                        cropHead.name
                                    }
                                </h2>

                                <p className="truncate text-xs text-green-200">
                                    {
                                        cropHead.email
                                    }
                                </p>

                                <p className="mt-1 truncate text-xs text-green-300">
                                    Crop Department Head
                                </p>

                            </div>

                        </div>

                    </div>

                </div>


                <nav
                    ref={
                        sidebarNavRef
                    }
                    onClick={(
                        event
                    ) => {
                        if (
                            event.target.closest(
                                'a'
                            )
                        ) {
                            setSidebarOpen(
                                false
                            )
                        }
                    }}
                    className="min-h-0 flex-1 space-y-2 overflow-y-auto px-5"
                >

                    <p className="mb-3 text-xs uppercase tracking-widest text-green-300">
                        Crop Head Menu
                    </p>


                    <SidebarLink
                        href="/crop-head/dashboard"
                        icon="mdi:view-dashboard-outline"
                        label="Dashboard"
                        className={
                            navClass(
                                'dashboard'
                            )
                        }
                    />


                    <SidebarLink
                        href="/crop-head/staff-accounts"
                        icon="mdi:account-group-outline"
                        label="Staff Account Management"
                        className={
                            navClass(
                                'staff-accounts'
                            )
                        }
                    />


                    <SidebarLink
                        href="/crop-head/validation"
                        icon="mdi:clipboard-check-outline"
                        label="Validation"
                        className={
                            navClass(
                                'validation'
                            )
                        }
                    />


                    <SidebarLink
                        href="/crop-head/task-management"
                        icon="mdi:clipboard-list-outline"
                        label="Task Management"
                        className={
                            navClass(
                                'tasks'
                            )
                        }
                    />


                    <SidebarLink
                        href="/crop-head/inventory-movement"
                        icon="mdi:swap-horizontal"
                        label="Inventory Movement"
                        className={
                            navClass(
                                'inventory'
                            )
                        }
                    />


                    {/*
                    <SidebarLink
                        href="/crop-head/descriptive-analytics"
                        icon="mdi:chart-box-outline"
                        label="Analytics"
                        className={navClass('analytics')}
                    />
                    */}


                    <SidebarLink
                        href="/crop-head/reports"
                        icon="mdi:file-chart-outline"
                        label="Reports"
                        className={
                            navClass(
                                'reports'
                            )
                        }
                    />


                    <SidebarLink
                        href="/crop-head/forecast-results"
                        icon="mdi:chart-line"
                        label="Forecast Results"
                        className={
                            navClass(
                                'forecast'
                            )
                        }
                    />


                    <SidebarLink
                        href="/account/settings"
                        icon="mdi:cog-outline"
                        label="Account Settings"
                        className={
                            navClass(
                                'settings'
                            )
                        }
                    />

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
                        className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700"
                    >

                        <Icon
                            icon="mdi:menu"
                            width="24"
                        />

                    </button>


                    <img
                        src="/images/agrimonitor-logo.png"
                        alt="AgriMonitor logo"
                        className="h-10 w-10"
                    />


                    <div>

                        <p className="font-semibold">
                            AgriMonitor
                        </p>

                        <p className="text-xs text-gray-500">
                            Inventory Movement
                        </p>

                    </div>

                </div>



                {/* CONTENT */}
                <div className="space-y-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">


                    {/* HERO */}
                    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7">

                        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[38px] border-white/5" />


                        <div className="relative max-w-3xl">

                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">

                                <Icon
                                    icon="mdi:warehouse"
                                    width="17"
                                />

                                Inventory Monitoring

                            </div>


                            <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
                                Inventory Movement
                            </h1>


                            <p className="mt-2 text-sm leading-6 text-green-100 sm:text-base">
                                Monitor recorded Inventory IN,
                                OUT, and RETURN movements across
                                crop inventory records.
                            </p>

                        </div>

                    </section>

{/* INVENTORY ACTIONS */}
<section className="rounded-3xl border border-green-100 bg-white p-4 shadow-sm sm:p-5">

    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div className="min-w-0">

            <h2 className="text-lg font-bold text-gray-900">
                Record Inventory Movement
            </h2>

            <p className="mt-1 text-sm leading-6 text-gray-500">
                Inventory IN is automatically created from validated harvest records.
                Record actual Inventory OUT and usable Inventory RETURN transactions here.
            </p>

        </div>


        <div className="flex flex-col gap-2 sm:flex-row">

            <button
                type="button"
                onClick={() =>
                    openMovementForm(
                        'OUT'
                    )
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
            >

                <Icon
                    icon="mdi:package-up"
                    width="19"
                />

                Record OUT

            </button>


            <button
                type="button"
                onClick={() =>
                    openMovementForm(
                        'RETURN'
                    )
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >

                <Icon
                    icon="mdi:package-variant-closed-plus"
                    width="19"
                />

                Record RETURN

            </button>

        </div>

    </div>

</section>

                    {/* DATE RANGE */}
                    <section className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

                        <div className="border-b border-green-100 bg-gradient-to-r from-green-50 to-white px-5 py-5 sm:px-6">

                            <div className="flex items-start gap-3">

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-100 text-green-700">

                                    <Icon
                                        icon="mdi:calendar-range-outline"
                                        width="24"
                                    />

                                </div>


                                <div>

                                    <h2 className="text-lg font-bold text-gray-900">
                                        Monitoring Period
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Select the date range used
                                        for inventory records,
                                        summaries, and charts.
                                    </p>

                                </div>

                            </div>

                        </div>


                        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto_auto] sm:p-6">


                            <DateField
                                label="From Date"
                                value={
                                    fromDate
                                }
                                onChange={(
                                    event
                                ) =>
                                    setFromDate(
                                        event
                                            .target
                                            .value
                                    )
                                }
                            />


                            <DateField
                                label="To Date"
                                value={
                                    toDate
                                }
                                onChange={(
                                    event
                                ) =>
                                    setToDate(
                                        event
                                            .target
                                            .value
                                    )
                                }
                                min={
                                    fromDate ||
                                    undefined
                                }
                            />


                            <div className="flex items-end">

                                <button
                                    type="button"
                                    onClick={
                                        applyDateRange
                                    }
                                    disabled={
                                        invalidDateRange
                                    }
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-300 lg:w-auto"
                                >

                                    <Icon
                                        icon="mdi:filter-check-outline"
                                        width="19"
                                    />

                                    Apply Dates

                                </button>

                            </div>


                            <div className="flex items-end">

                                <button
                                    type="button"
                                    onClick={
                                        clearDateRange
                                    }
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 lg:w-auto"
                                >

                                    <Icon
                                        icon="mdi:calendar-remove-outline"
                                        width="19"
                                    />

                                    Clear Dates

                                </button>

                            </div>


                            {invalidDateRange && (

                                <p className="text-sm font-medium text-red-600 sm:col-span-2 lg:col-span-4">
                                    To Date cannot be earlier than From Date.
                                </p>

                            )}

                        </div>

                    </section>



                    {/* SUMMARY */}
                    <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">

                        <SummaryCard
                            title="Inventory IN"
                            value={
                                inventoryStats.stockInRecords
                            }
                            icon="mdi:package-down"
                            iconClass="bg-green-50 text-green-700"
                            valueClass="text-green-700"
                        />

                        <SummaryCard
                            title="Inventory OUT"
                            value={
                                inventoryStats.stockOutRecords
                            }
                            icon="mdi:package-up"
                            iconClass="bg-red-50 text-red-700"
                            valueClass="text-red-700"
                        />

                        <SummaryCard
                            title="Inventory RETURN"
                            value={
                                inventoryStats.returnRecords
                            }
                            icon="mdi:package-variant-closed-plus"
                            iconClass="bg-blue-50 text-blue-700"
                            valueClass="text-blue-700"
                        />

                        <SummaryCard
                            title="Total Movements"
                            value={
                                inventoryStats.totalMovements
                            }
                            icon="mdi:swap-horizontal-bold"
                            iconClass="bg-violet-50 text-violet-700"
                            valueClass="text-violet-700"
                        />

                    </section>



                    {/* TABLE */}
                    <section className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

                        <div className="border-b border-green-100 bg-gradient-to-r from-green-50 to-white p-5 sm:p-6">

                            <div className="flex items-start gap-3">

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-100 text-green-700">

                                    <Icon
                                        icon="mdi:format-list-bulleted"
                                        width="24"
                                    />

                                </div>


                                <div>

                                    <h2 className="text-xl font-bold text-gray-900">
                                        Inventory Movement Records
                                    </h2>

                                    <p className="mt-1 text-sm leading-6 text-gray-500">
                                        Review recorded Inventory
                                        IN, OUT, and RETURN
                                        movements within the
                                        selected monitoring period.
                                    </p>

                                </div>

                            </div>

                        </div>


                        {/* TABLE FILTERS */}
                        <div className="grid grid-cols-1 gap-3 border-b border-gray-100 p-4 sm:p-5 md:grid-cols-[220px_minmax(240px,1fr)_auto]">

                            <select
                                value={
                                    typeFilter
                                }
                                onChange={(
                                    event
                                ) =>
                                    setTypeFilter(
                                        event
                                            .target
                                            .value
                                    )
                                }
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                            >

                                <option value="All">
                                    All Movement Types
                                </option>

                                <option value="IN">
                                    Inventory IN
                                </option>

                                <option value="OUT">
                                    Inventory OUT
                                </option>

                                <option value="RETURN">
                                    Inventory RETURN
                                </option>

                            </select>


                            <div className="relative">

                                <Icon
                                    icon="mdi:magnify"
                                    width="20"
                                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="search"
                                    value={
                                        search
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setSearch(
                                            event
                                                .target
                                                .value
                                        )
                                    }
                                    placeholder="Search crop, category, recorder, or remarks..."
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                                />

                            </div>


                            <button
                                type="button"
                                onClick={() => {
                                    setTypeFilter(
                                        'All'
                                    )

                                    setSearch('')
                                }}
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
                            >

                                <Icon
                                    icon="mdi:refresh"
                                    width="18"
                                />

                                Reset

                            </button>

                        </div>


                        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 px-5 py-3">

                            <span className="text-sm text-gray-500">
                                Displayed records
                            </span>

                            <span className="rounded-lg bg-white px-3 py-1 text-sm font-bold text-green-700 shadow-sm">
                                {
                                    filteredMovements.length
                                }
                            </span>

                        </div>


                        <div className="max-h-[42rem] overflow-auto">

                            <table className="w-full min-w-[950px] text-sm">

                                <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

                                    <tr>

                                        <th className="px-4 py-3 text-left">
                                            Date
                                        </th>

                                        <th className="px-4 py-3 text-left">
                                            Crop
                                        </th>

                                        <th className="px-4 py-3 text-left">
                                            Category
                                        </th>

                                        <th className="px-4 py-3 text-left">
                                            Movement
                                        </th>

                                        <th className="px-4 py-3 text-left">
                                            Quantity
                                        </th>

                                        <th className="px-4 py-3 text-left">
                                            Source / Remarks
                                        </th>

                                        <th className="px-4 py-3 text-left">
                                            Recorded By
                                        </th>

                                    </tr>

                                </thead>


                                <tbody className="divide-y divide-gray-100">

                                    {filteredMovements.length >
                                    0 ? (

                                        filteredMovements.map(
                                            (
                                                item
                                            ) => (

                                                <tr
                                                    key={
                                                        item.id
                                                    }
                                                    className="transition hover:bg-green-50/40"
                                                >

                                                    <td className="whitespace-nowrap px-4 py-4">
                                                        {
                                                            item.date
                                                        }
                                                    </td>


                                                    <td className="px-4 py-4 font-semibold text-gray-900">
                                                        {
                                                            item.crop
                                                        }
                                                    </td>


                                                    <td className="px-4 py-4 text-gray-600">
                                                        {
                                                            item.category
                                                        }
                                                    </td>


                                                    <td className="px-4 py-4">

                                                        <span
                                                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${movementStyle(
                                                                item.movement_type
                                                            )}`}
                                                        >
                                                            {
                                                                item.movement_type
                                                            }
                                                        </span>

                                                    </td>


                                                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-gray-800">
                                                        {Number(
                                                            item.quantity ??
                                                                0
                                                        ).toLocaleString()}{' '}
                                                        {
                                                            item.unit
                                                        }
                                                    </td>


                                                    <td className="max-w-[320px] px-4 py-4 text-gray-500">

                                                        <div className="whitespace-normal break-words">
                                                            {item.source ||
                                                                '—'}
                                                        </div>

                                                    </td>


                                                    <td className="px-4 py-4">
                                                        {
                                                            item.recorded_by
                                                        }
                                                    </td>

                                                </tr>

                                            )
                                        )

                                    ) : (

                                        <tr>

                                            <td
                                                colSpan="7"
                                                className="px-6 py-14 text-center"
                                            >

                                                <Icon
                                                    icon="mdi:package-variant-closed-remove"
                                                    width="31"
                                                    className="mx-auto text-gray-300"
                                                />

                                                <p className="mt-3 font-semibold text-gray-600">
                                                    No inventory movement records found
                                                </p>

                                            </td>

                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </section>



                    {/* CHARTS */}
                    <section>

                        <div className="mb-4">

                            <h2 className="text-xl font-bold text-gray-900">
                                Inventory Movement Overview
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Supporting descriptive views
                                based on the selected monitoring
                                period.
                            </p>

                        </div>


                        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">


                            {/* MONTHLY */}
                            <ChartCard
                                title="Monthly Inventory Movement Trend"
                                description="IN, OUT, and RETURN record counts over time."
                                icon="mdi:chart-line"
                            >

                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >

                                    <LineChart
                                        data={
                                            inventoryCharts.monthlyMovementTrend ??
                                            []
                                        }
                                        margin={{
                                            top: 10,
                                            right: 15,
                                            left: -10,
                                            bottom: 5,
                                        }}
                                    >

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="#d9e8dc"
                                        />

                                        <XAxis
                                            dataKey="period"
                                            tick={{
                                                fontSize: 10,
                                            }}
                                            minTickGap={
                                                25
                                            }
                                        />

                                        <YAxis
                                            allowDecimals={
                                                false
                                            }
                                            tick={{
                                                fontSize: 10,
                                            }}
                                        />

                                        <Tooltip
                                            formatter={(
                                                value,
                                                name
                                            ) => [
                                                `${Number(
                                                    value ??
                                                        0
                                                ).toLocaleString()} records`,
                                                name,
                                            ]}
                                        />

                                        <Legend />


                                        <Line
                                            type="monotone"
                                            dataKey="stock_in"
                                            name="Inventory IN"
                                            stroke={
                                                chartColors.IN
                                            }
                                            strokeWidth={
                                                2.5
                                            }
                                            dot={{
                                                r: 2,
                                            }}
                                        />


                                        <Line
                                            type="monotone"
                                            dataKey="stock_out"
                                            name="Inventory OUT"
                                            stroke={
                                                chartColors.OUT
                                            }
                                            strokeWidth={
                                                2.5
                                            }
                                            dot={{
                                                r: 2,
                                            }}
                                        />


                                        <Line
                                            type="monotone"
                                            dataKey="stock_return"
                                            name="Inventory RETURN"
                                            stroke={
                                                chartColors.RETURN
                                            }
                                            strokeWidth={
                                                2.5
                                            }
                                            dot={{
                                                r: 2,
                                            }}
                                        />

                                    </LineChart>

                                </ResponsiveContainer>

                            </ChartCard>



                            {/* CROP COMPARISON */}
                            <ChartCard
                                title="Inventory Movement Records by Crop"
                                description="Top crops based on recorded IN, OUT, and RETURN movement counts."
                                icon="mdi:chart-bar"
                            >

                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >

                                    <BarChart
                                        data={
                                            movementCountsByCrop
                                        }
                                        layout="vertical"
                                        margin={{
                                            top: 5,
                                            right: 20,
                                            left: 45,
                                            bottom: 5,
                                        }}
                                    >

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="#d9e8dc"
                                        />

                                        <XAxis
                                            type="number"
                                            allowDecimals={
                                                false
                                            }
                                            tick={{
                                                fontSize: 10,
                                            }}
                                        />

                                        <YAxis
                                            type="category"
                                            dataKey="crop"
                                            width={
                                                105
                                            }
                                            tick={{
                                                fontSize: 10,
                                            }}
                                        />

                                        <Tooltip />

                                        <Legend />


                                        <Bar
                                            dataKey="IN"
                                            name="IN"
                                            fill={
                                                chartColors.IN
                                            }
                                            radius={[
                                                0,
                                                4,
                                                4,
                                                0,
                                            ]}
                                        />

                                        <Bar
                                            dataKey="OUT"
                                            name="OUT"
                                            fill={
                                                chartColors.OUT
                                            }
                                            radius={[
                                                0,
                                                4,
                                                4,
                                                0,
                                            ]}
                                        />

                                        <Bar
                                            dataKey="RETURN"
                                            name="RETURN"
                                            fill={
                                                chartColors.RETURN
                                            }
                                            radius={[
                                                0,
                                                4,
                                                4,
                                                0,
                                            ]}
                                        />

                                    </BarChart>

                                </ResponsiveContainer>

                            </ChartCard>

                        </div>

                    </section>



                    {/* NOTE */}
                    <section className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-4 text-sm leading-6 text-blue-900">

                        <div className="flex items-start gap-3">

                            <Icon
                                icon="mdi:information-outline"
                                width="21"
                                className="mt-0.5 shrink-0 text-blue-700"
                            />

                            <p>
                                Charts use inventory movement
                                record counts for cross-crop
                                comparisons because crop
                                quantities may use different
                                units of measurement. Exact
                                quantities and units remain
                                visible in the movement table.
                            </p>

                        </div>

                    </section>

                </div>

{movementFormOpen && (

    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 px-4 py-6">

        {/* BACKDROP */}
        <button
            type="button"
            aria-label="Close inventory movement form"
            onClick={
                closeMovementForm
            }
            className="absolute inset-0 cursor-default"
        />


        {/* FORM */}
        <form
            onSubmit={
                submitMovement
            }
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-2xl"
        >

            {/* HEADER */}
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-5 py-5 sm:px-6">

                <div className="min-w-0">

                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Inventory Movement
                    </p>

                    <h2 className="mt-1 text-xl font-bold text-gray-900">
                        Record Inventory{' '}
                        {
                            movementForm.movement_type
                        }
                    </h2>

                    <p className="mt-1 text-sm leading-6 text-gray-500">

                        {movementForm.movement_type ===
                        'OUT'
                            ? 'Record a quantity that is being released or removed from available inventory.'
                            : 'Record a usable quantity from a previous OUT movement that is being returned to available inventory.'}

                    </p>

                </div>


                <button
                    type="button"
                    onClick={
                        closeMovementForm
                    }
                    disabled={
                        movementSubmitting
                    }
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-500 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
                >

                    <Icon
                        icon="mdi:close"
                        width="22"
                    />

                </button>

            </div>


            {/* FORM CONTENT */}
            <div className="max-h-[70vh] space-y-4 overflow-y-auto px-5 py-5 sm:px-6">

                {/* CROP */}
                <div>

                    <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                        Crop
                    </label>

                    <select
                        value={
                            movementForm.crop_id
                        }
                        onChange={(
                            event
                        ) =>
                            setMovementForm(
                                (
                                    current
                                ) => ({
                                    ...current,

                                    crop_id:
                                        event
                                            .target
                                            .value,
                                })
                            )
                        }
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                    >

                        <option value="">
                            Select crop
                        </option>

                        {inventoryCrops.map(
                            (crop) => (

                                <option
                                    key={
                                        crop.id
                                    }
                                    value={
                                        crop.id
                                    }
                                >
                                    {crop.name}
                                    {' — '}
                                    {crop.category}
                                </option>

                            )
                        )}

                    </select>


                    {movementErrors.crop_id && (

                        <p className="mt-1.5 text-sm font-medium text-red-600">
                            {
                                movementErrors.crop_id
                            }
                        </p>

                    )}

                </div>


                {/* STOCK INFORMATION */}
                {selectedInventoryCrop && (

                    <div className="grid grid-cols-1 gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-4 sm:grid-cols-2">

                        <div>

                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                Available Inventory
                            </p>

                            <p className="mt-1 text-lg font-bold text-gray-900">

                                {Number(
                                    selectedInventoryCrop.available_quantity ??
                                        0
                                ).toLocaleString()}

                                {' '}

                                {
                                    selectedInventoryCrop.unit
                                }

                            </p>

                        </div>


                        <div>

                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                Returnable OUT
                            </p>

                            <p className="mt-1 text-lg font-bold text-gray-900">

                                {Number(
                                    selectedInventoryCrop.returnable_quantity ??
                                        0
                                ).toLocaleString()}

                                {' '}

                                {
                                    selectedInventoryCrop.unit
                                }

                            </p>

                        </div>

                    </div>

                )}


                {/* QUANTITY + DATE */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                    <div>

                        <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                            Quantity
                        </label>


                        <div className="relative">

                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={
                                    movementForm.quantity
                                }
                                onChange={(
                                    event
                                ) =>
                                    setMovementForm(
                                        (
                                            current
                                        ) => ({
                                            ...current,

                                            quantity:
                                                event
                                                    .target
                                                    .value,
                                        })
                                    )
                                }
                                placeholder="0.00"
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 pr-16 text-sm outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                            />


                            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-400">

                                {
                                    selectedInventoryCrop?.unit ||
                                    ''
                                }

                            </span>

                        </div>


                        {movementErrors.quantity && (

                            <p className="mt-1.5 text-sm font-medium text-red-600">
                                {
                                    movementErrors.quantity
                                }
                            </p>

                        )}

                    </div>


                    <div>

                        <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                            Movement Date
                        </label>

                        <input
                            type="date"
                            value={
                                movementForm.movement_date
                            }
                            onChange={(
                                event
                            ) =>
                                setMovementForm(
                                    (
                                        current
                                    ) => ({
                                        ...current,

                                        movement_date:
                                            event
                                                .target
                                                .value,
                                    })
                                )
                            }
                            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                        />


                        {movementErrors.movement_date && (

                            <p className="mt-1.5 text-sm font-medium text-red-600">
                                {
                                    movementErrors.movement_date
                                }
                            </p>

                        )}

                    </div>

                </div>


                {/* REMARKS */}
                <div>

                    <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                        Reason / Remarks
                    </label>

                    <textarea
                        rows="4"
                        value={
                            movementForm.remarks
                        }
                        onChange={(
                            event
                        ) =>
                            setMovementForm(
                                (
                                    current
                                ) => ({
                                    ...current,

                                    remarks:
                                        event
                                            .target
                                            .value,
                                })
                            )
                        }
                        placeholder={
                            movementForm.movement_type ===
                            'OUT'
                                ? 'Example: Released for distribution or department use.'
                                : 'Example: Unused usable quantity returned to inventory.'
                        }
                        className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                    />


                    {movementErrors.remarks && (

                        <p className="mt-1.5 text-sm font-medium text-red-600">
                            {
                                movementErrors.remarks
                            }
                        </p>

                    )}

                </div>


                {/* INFO / RULE */}
                <div
                    className={`rounded-2xl border px-4 py-3 text-sm leading-6 ${
                        movementForm.movement_type ===
                        'OUT'
                            ? 'border-red-100 bg-red-50 text-red-900'
                            : 'border-blue-100 bg-blue-50 text-blue-900'
                    }`}
                >

                    {movementForm.movement_type ===
                    'OUT'
                        ? (
                            <>
                                Inventory OUT cannot exceed the current available inventory.
                            </>
                        )
                        : (
                            <>
                                Inventory RETURN should only contain usable quantities being returned to available stock. Damaged or unusable quantities should not be recorded as RETURN.
                            </>
                        )}

                </div>

            </div>


            {/* FOOTER */}
            <div className="flex flex-col-reverse gap-2 border-t border-gray-100 bg-gray-50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">

                <button
                    type="button"
                    onClick={
                        closeMovementForm
                    }
                    disabled={
                        movementSubmitting
                    }
                    className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Cancel
                </button>


                <button
                    type="submit"
                    disabled={
                        movementSubmitting
                    }
                    className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        movementForm.movement_type ===
                        'OUT'
                            ? 'bg-red-600 hover:bg-red-700'
                            : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                >

                    <Icon
                        icon={
                            movementSubmitting
                                ? 'mdi:loading'
                                : movementForm.movement_type ===
                                    'OUT'
                                  ? 'mdi:package-up'
                                  : 'mdi:package-variant-closed-plus'
                        }
                        width="19"
                        className={
                            movementSubmitting
                                ? 'animate-spin'
                                : ''
                        }
                    />


                    {movementSubmitting
                        ? 'Saving...'
                        : `Record ${movementForm.movement_type}`}

                </button>

            </div>

        </form>

    </div>

)}

            </main>

        </div>
    )
}



/*
|--------------------------------------------------------------------------
| SIDEBAR LINK
|--------------------------------------------------------------------------
*/

function SidebarLink({
    href,
    icon,
    label,
    className,
}) {
    return (
        <a
            href={href}
            className={className}
        >

            <Icon
                icon={icon}
                width="21"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                {label}
            </span>

        </a>
    )
}



/*
|--------------------------------------------------------------------------
| DATE FIELD
|--------------------------------------------------------------------------
*/

function DateField({
    label,
    ...props
}) {
    return (
        <div>

            <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                {label}
            </label>

            <input
                type="date"
                {...props}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
            />

        </div>
    )
}



/*
|--------------------------------------------------------------------------
| SUMMARY CARD
|--------------------------------------------------------------------------
*/

function SummaryCard({
    title,
    value,
    icon,
    iconClass,
    valueClass,
}) {
    return (
        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">

            <div className="flex items-center justify-between gap-3">

                <div className="min-w-0">

                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        {title}
                    </p>

                    <p
                        className={`mt-1 text-2xl font-bold ${valueClass}`}
                    >
                        {Number(
                            value ??
                                0
                        ).toLocaleString()}
                    </p>

                </div>


                <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
                >

                    <Icon
                        icon={icon}
                        width="23"
                    />

                </div>

            </div>

        </div>
    )
}



/*
|--------------------------------------------------------------------------
| CHART CARD
|--------------------------------------------------------------------------
*/

function ChartCard({
    title,
    description,
    icon,
    children,
}) {
    return (
        <div className="rounded-3xl border border-green-100 bg-white p-4 shadow-sm sm:p-6">

            <div className="mb-5 flex items-start gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">

                    <Icon
                        icon={icon}
                        width="22"
                    />

                </div>


                <div>

                    <h3 className="font-bold text-gray-900">
                        {title}
                    </h3>

                    <p className="mt-1 text-sm leading-5 text-gray-500">
                        {description}
                    </p>

                </div>

            </div>


            <div className="h-[340px] w-full">
                {children}
            </div>

        </div>
    )
}