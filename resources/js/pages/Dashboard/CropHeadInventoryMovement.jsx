import { useMemo, useState } from 'react'
import { router } from '@inertiajs/react'
import { Icon } from '@iconify/react'

import ManagementSidebar from '../../components/ManagementSidebar'
import { cropHeadMenu } from '../../components/managementMenus'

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
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [typeFilter, setTypeFilter] = useState('All')
    const [search, setSearch] = useState('')
    const [fromDate, setFromDate] = useState(filters.from_date ?? '')
    const [toDate, setToDate] = useState(filters.to_date ?? '')

    const [movementFormOpen, setMovementFormOpen] = useState(false)

    const [movementForm, setMovementForm] = useState({
        movement_type: 'OUT',
        crop_id: '',
        quantity: '',
        movement_date: new Date().toISOString().slice(0, 10),
        remarks: '',
    })

    const [movementErrors, setMovementErrors] = useState({})
    const [movementSubmitting, setMovementSubmitting] = useState(false)

    const selectedInventoryCrop = useMemo(() => {
        return (
            inventoryCrops.find(
                (crop) =>
                    String(crop.id) === String(movementForm.crop_id)
            ) ?? null
        )
    }, [inventoryCrops, movementForm.crop_id])

    const openMovementForm = (movementType) => {
        setMovementErrors({})

        setMovementForm({
            movement_type: movementType,
            crop_id: '',
            quantity: '',
            movement_date: new Date().toISOString().slice(0, 10),
            remarks: '',
        })

        setMovementFormOpen(true)
    }

    const closeMovementForm = () => {
        if (movementSubmitting) {
            return
        }

        setMovementFormOpen(false)
        setMovementErrors({})
    }

    const submitMovement = (event) => {
        event.preventDefault()

        setMovementErrors({})
        setMovementSubmitting(true)

        router.post(
            '/crop-head/inventory-movement',
            movementForm,
            {
                preserveScroll: true,

                onSuccess: () => {
                    setMovementFormOpen(false)

                    setMovementForm({
                        movement_type: 'OUT',
                        crop_id: '',
                        quantity: '',
                        movement_date: new Date()
                            .toISOString()
                            .slice(0, 10),
                        remarks: '',
                    })
                },

                onError: (errors) => {
                    setMovementErrors(errors)
                },

                onFinish: () => {
                    setMovementSubmitting(false)
                },
            }
        )
    }

    /*
    |--------------------------------------------------------------------------
    | DATE RANGE VALIDATION
    |--------------------------------------------------------------------------
    */

    const invalidDateRange = Boolean(
        fromDate && toDate && fromDate > toDate
    )

    const applyDateRange = () => {
        if (invalidDateRange) {
            return
        }

        router.get(
            '/crop-head/inventory-movement',
            {
                from_date: fromDate,
                to_date: toDate,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        )
    }

    const clearDateRange = () => {
        setFromDate('')
        setToDate('')

        router.get(
            '/crop-head/inventory-movement',
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        )
    }

    /*
    |--------------------------------------------------------------------------
    | TABLE FILTERS
    |--------------------------------------------------------------------------
    */

    const filteredMovements = useMemo(() => {
        const keyword = search.trim().toLowerCase()

        return movements.filter((item) => {
            const matchesType =
                typeFilter === 'All' ||
                item.movement_type === typeFilter

            const matchesSearch =
                !keyword ||
                item.crop?.toLowerCase().includes(keyword) ||
                item.category?.toLowerCase().includes(keyword) ||
                item.recorded_by?.toLowerCase().includes(keyword) ||
                item.source?.toLowerCase().includes(keyword)

            return matchesType && matchesSearch
        })
    }, [movements, typeFilter, search])

    /*
    |--------------------------------------------------------------------------
    | MOVEMENT RECORD COUNTS BY CROP
    |--------------------------------------------------------------------------
    */

    const movementCountsByCrop = useMemo(() => {
        const grouped = {}

        movements.forEach((movement) => {
            const crop = movement.crop || 'Unknown Crop'

            if (!grouped[crop]) {
                grouped[crop] = {
                    crop,
                    IN: 0,
                    OUT: 0,
                    RETURN: 0,
                }
            }

            if (
                ['IN', 'OUT', 'RETURN'].includes(
                    movement.movement_type
                )
            ) {
                grouped[crop][movement.movement_type] += 1
            }
        })

        return Object.values(grouped)
            .sort(
                (a, b) =>
                    b.IN +
                    b.OUT +
                    b.RETURN -
                    (a.IN + a.OUT + a.RETURN)
            )
            .slice(0, 12)
    }, [movements])

    /*
    |--------------------------------------------------------------------------
    | STYLE HELPERS
    |--------------------------------------------------------------------------
    */

    const movementStyle = (type) => {
        if (type === 'IN') {
            return 'bg-green-50 text-green-700'
        }

        if (type === 'OUT') {
            return 'bg-red-50 text-red-700'
        }

        if (type === 'RETURN') {
            return 'bg-blue-50 text-blue-700'
        }

        return 'bg-gray-50 text-gray-700'
    }

    const chartColors = {
        IN: '#15803d',
        OUT: '#dc2626',
        RETURN: '#2563eb',
    }

    return (
        <div className="flex min-h-screen w-full min-w-0 overflow-x-hidden bg-[#f6faf6] text-gray-800">

            {/* MOBILE OVERLAY */}
            {sidebarOpen && (
                <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close navigation menu"
                    className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
                />
            )}

            {/* SHARED SIDEBAR */}
            <ManagementSidebar
                user={cropHead}
                role="Crop Department Head"
                subtitle="Crop Department"
                menuTitle="Crop Head Menu"
                activePage="inventory"
                menuItems={cropHeadMenu}
                storageKey="agrimonitor-crop-head-sidebar-scroll"
                sidebarOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            {/* MAIN */}
            <main className="min-h-screen min-w-0 flex-1 lg:ml-[280px]">

                {/* MOBILE HEADER */}
                <div className="sticky top-0 z-30 flex h-16 min-w-0 items-center gap-3 border-b border-green-100 bg-white/95 px-4 backdrop-blur lg:hidden">

                    <button
                        type="button"
                        onClick={() => setSidebarOpen(true)}
                        aria-label="Open navigation menu"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700"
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
                            Inventory Movement
                        </p>
                    </div>
                </div>

                {/* CONTENT */}
                <div className="w-full min-w-0 space-y-6 px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">

                    {/* HERO */}
                    <section className="relative min-w-0 overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7">

                        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[38px] border-white/5" />

                        <div className="relative max-w-3xl">

                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">
                                <Icon icon="mdi:warehouse" width="17" />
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
                    <section className="min-w-0 rounded-3xl border border-green-100 bg-white p-4 shadow-sm sm:p-5">

                        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">

                            <div className="min-w-0">
                                <h2 className="text-lg font-bold text-gray-900">
                                    Record Inventory Movement
                                </h2>

                                <p className="mt-1 text-sm leading-6 text-gray-500">
                                    Inventory IN is automatically created from validated harvest records.
                                    Record actual Inventory OUT and usable Inventory RETURN transactions here.
                                </p>
                            </div>

                            <div className="flex shrink-0 flex-col gap-2 sm:flex-row">

                                <button
                                    type="button"
                                    onClick={() => openMovementForm('OUT')}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 sm:w-auto"
                                >
                                    <Icon icon="mdi:package-up" width="19" />
                                    Record OUT
                                </button>

                                <button
                                    type="button"
                                    onClick={() => openMovementForm('RETURN')}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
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
                    <section className="min-w-0 overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

                        <div className="border-b border-green-100 bg-gradient-to-r from-green-50 to-white px-4 py-5 sm:px-6">

                            <div className="flex items-start gap-3">

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-100 text-green-700">
                                    <Icon
                                        icon="mdi:calendar-range-outline"
                                        width="24"
                                    />
                                </div>

                                <div className="min-w-0">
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

                        <div className="grid min-w-0 grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-6 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto]">

                            <DateField
                                label="From Date"
                                value={fromDate}
                                onChange={(event) =>
                                    setFromDate(event.target.value)
                                }
                            />

                            <DateField
                                label="To Date"
                                value={toDate}
                                onChange={(event) =>
                                    setToDate(event.target.value)
                                }
                                min={fromDate || undefined}
                            />

                            <div className="flex items-end">
                                <button
                                    type="button"
                                    onClick={applyDateRange}
                                    disabled={invalidDateRange}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-300"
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
                                    onClick={clearDateRange}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
                                >
                                    <Icon
                                        icon="mdi:calendar-remove-outline"
                                        width="19"
                                    />
                                    Clear Dates
                                </button>
                            </div>

                            {invalidDateRange && (
                                <p className="text-sm font-medium text-red-600 sm:col-span-2 2xl:col-span-4">
                                    To Date cannot be earlier than From Date.
                                </p>
                            )}
                        </div>
                    </section>

                    {/* SUMMARY */}
                    <section className="grid min-w-0 grid-cols-1 gap-3 min-[360px]:grid-cols-2 xl:grid-cols-4">

                        <SummaryCard
                            title="Inventory IN"
                            value={inventoryStats.stockInRecords}
                            icon="mdi:package-down"
                            iconClass="bg-green-50 text-green-700"
                            valueClass="text-green-700"
                        />

                        <SummaryCard
                            title="Inventory OUT"
                            value={inventoryStats.stockOutRecords}
                            icon="mdi:package-up"
                            iconClass="bg-red-50 text-red-700"
                            valueClass="text-red-700"
                        />

                        <SummaryCard
                            title="Inventory RETURN"
                            value={inventoryStats.returnRecords}
                            icon="mdi:package-variant-closed-plus"
                            iconClass="bg-blue-50 text-blue-700"
                            valueClass="text-blue-700"
                        />

                        <SummaryCard
                            title="Total Movements"
                            value={inventoryStats.totalMovements}
                            icon="mdi:swap-horizontal-bold"
                            iconClass="bg-violet-50 text-violet-700"
                            valueClass="text-violet-700"
                        />

                    </section>

                                        {/* TABLE */}
                    <section className="w-full min-w-0 overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

                        <div className="border-b border-green-100 bg-gradient-to-r from-green-50 to-white p-4 sm:p-6">

                            <div className="flex items-start gap-3">

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-100 text-green-700">
                                    <Icon
                                        icon="mdi:format-list-bulleted"
                                        width="24"
                                    />
                                </div>

                                <div className="min-w-0">
                                    <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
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
                        <div className="grid min-w-0 grid-cols-1 gap-3 border-b border-gray-100 p-4 sm:grid-cols-2 sm:p-5 2xl:grid-cols-[220px_minmax(0,1fr)_auto]">

                            <select
                                value={typeFilter}
                                onChange={(event) =>
                                    setTypeFilter(event.target.value)
                                }
                                className="w-full min-w-0 max-w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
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

                            <div className="relative min-w-0">

                                <Icon
                                    icon="mdi:magnify"
                                    width="20"
                                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="search"
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Search crop, category, recorder, or remarks..."
                                    className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                                />
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setTypeFilter('All')
                                    setSearch('')
                                }}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 sm:col-span-2 2xl:col-span-1"
                            >
                                <Icon icon="mdi:refresh" width="18" />
                                Reset
                            </button>
                        </div>

                        <div className="flex items-center justify-between gap-3 border-b border-gray-100 bg-gray-50/50 px-4 py-3 sm:px-5">

                            <span className="text-sm text-gray-500">
                                Displayed records
                            </span>

                            <span className="rounded-lg bg-white px-3 py-1 text-sm font-bold text-green-700 shadow-sm">
                                {filteredMovements.length}
                            </span>
                        </div>

                        {/* MOBILE TABLE GUIDE */}
                        <div className="flex items-center gap-2 border-b border-gray-100 bg-green-50/50 px-4 py-2 text-xs text-green-700 2xl:hidden">

                            <Icon
                                icon="mdi:swap-horizontal"
                                width="18"
                                className="shrink-0"
                            />

                            Swipe horizontally to view all columns.
                        </div>

                        <div className="max-h-[42rem] w-full min-w-0 max-w-full overflow-auto">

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

                                    {filteredMovements.length > 0 ? (

                                        filteredMovements.map((item) => (

                                            <tr
                                                key={item.id}
                                                className="transition hover:bg-green-50/40"
                                            >

                                                <td className="whitespace-nowrap px-4 py-4">
                                                    {item.date}
                                                </td>

                                                <td className="px-4 py-4 font-semibold text-gray-900">
                                                    {item.crop}
                                                </td>

                                                <td className="px-4 py-4 text-gray-600">
                                                    {item.category}
                                                </td>

                                                <td className="px-4 py-4">

                                                    <span
                                                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${movementStyle(
                                                            item.movement_type
                                                        )}`}
                                                    >
                                                        {item.movement_type}
                                                    </span>

                                                </td>

                                                <td className="whitespace-nowrap px-4 py-4 font-semibold text-gray-800">
                                                    {Number(
                                                        item.quantity ?? 0
                                                    ).toLocaleString()}{' '}
                                                    {item.unit}
                                                </td>

                                                <td className="max-w-[320px] px-4 py-4 text-gray-500">

                                                    <div className="whitespace-normal break-words">
                                                        {item.source || '—'}
                                                    </div>

                                                </td>

                                                <td className="px-4 py-4">
                                                    {item.recorded_by}
                                                </td>

                                            </tr>

                                        ))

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
                    <section className="w-full min-w-0">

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

                        <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-2">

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
                                            inventoryCharts.monthlyMovementTrend ?? []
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
                                            tick={{ fontSize: 10 }}
                                            minTickGap={25}
                                        />

                                        <YAxis
                                            allowDecimals={false}
                                            tick={{ fontSize: 10 }}
                                        />

                                        <Tooltip
                                            formatter={(value, name) => [
                                                `${Number(
                                                    value ?? 0
                                                ).toLocaleString()} records`,
                                                name,
                                            ]}
                                        />

                                        <Legend
                                            wrapperStyle={{ fontSize: 11 }}
                                        />

                                        <Line
                                            type="monotone"
                                            dataKey="stock_in"
                                            name="Inventory IN"
                                            stroke={chartColors.IN}
                                            strokeWidth={2.5}
                                            dot={{ r: 2 }}
                                        />

                                        <Line
                                            type="monotone"
                                            dataKey="stock_out"
                                            name="Inventory OUT"
                                            stroke={chartColors.OUT}
                                            strokeWidth={2.5}
                                            dot={{ r: 2 }}
                                        />

                                        <Line
                                            type="monotone"
                                            dataKey="stock_return"
                                            name="Inventory RETURN"
                                            stroke={chartColors.RETURN}
                                            strokeWidth={2.5}
                                            dot={{ r: 2 }}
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
                                        data={movementCountsByCrop}
                                        layout="vertical"
                                        margin={{
                                            top: 5,
                                            right: 15,
                                            left: 0,
                                            bottom: 5,
                                        }}
                                    >

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="#d9e8dc"
                                        />

                                        <XAxis
                                            type="number"
                                            allowDecimals={false}
                                            tick={{ fontSize: 10 }}
                                        />

                                        <YAxis
                                            type="category"
                                            dataKey="crop"
                                            width={105}
                                            tick={{ fontSize: 10 }}
                                        />

                                        <Tooltip />

                                        <Legend
                                            wrapperStyle={{ fontSize: 11 }}
                                        />

                                        <Bar
                                            dataKey="IN"
                                            name="IN"
                                            fill={chartColors.IN}
                                            radius={[0, 4, 4, 0]}
                                        />

                                        <Bar
                                            dataKey="OUT"
                                            name="OUT"
                                            fill={chartColors.OUT}
                                            radius={[0, 4, 4, 0]}
                                        />

                                        <Bar
                                            dataKey="RETURN"
                                            name="RETURN"
                                            fill={chartColors.RETURN}
                                            radius={[0, 4, 4, 0]}
                                        />

                                    </BarChart>

                                </ResponsiveContainer>

                            </ChartCard>

                        </div>
                    </section>

                    {/* NOTE */}
                    <section className="min-w-0 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-4 text-sm leading-6 text-blue-900">

                        <div className="flex items-start gap-3">

                            <Icon
                                icon="mdi:information-outline"
                                width="21"
                                className="mt-0.5 shrink-0 text-blue-700"
                            />

                            <p className="min-w-0 break-words">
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

                    <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/45 px-3 py-4 sm:px-4 sm:py-6">

                        {/* BACKDROP */}
                        <button
                            type="button"
                            aria-label="Close inventory movement form"
                            onClick={closeMovementForm}
                            className="absolute inset-0 cursor-default"
                        />

                        {/* FORM */}
                        <form
                            onSubmit={submitMovement}
                            className="relative z-10 my-auto flex max-h-[92dvh] w-full min-w-0 max-w-xl flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-2xl"
                        >

                            {/* HEADER */}
                            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:px-6 sm:py-5">

                                <div className="min-w-0">

                                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                        Inventory Movement
                                    </p>

                                    <h2 className="mt-1 text-lg font-bold text-gray-900 sm:text-xl">
                                        Record Inventory{' '}
                                        {movementForm.movement_type}
                                    </h2>

                                    <p className="mt-1 text-sm leading-6 text-gray-500">

                                        {movementForm.movement_type === 'OUT'
                                            ? 'Record a quantity that is being released or removed from available inventory.'
                                            : 'Record a usable quantity from a previous OUT movement that is being returned to available inventory.'}

                                    </p>

                                </div>

                                <button
                                    type="button"
                                    onClick={closeMovementForm}
                                    disabled={movementSubmitting}
                                    aria-label="Close inventory movement form"
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-500 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Icon icon="mdi:close" width="22" />
                                </button>

                            </div>

                            {/* FORM CONTENT */}
                            <div className="min-h-0 min-w-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">

                                {/* CROP */}
                                <div className="min-w-0">

                                    <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                                        Crop
                                    </label>

                                    <select
                                        value={movementForm.crop_id}
                                        onChange={(event) =>
                                            setMovementForm((current) => ({
                                                ...current,
                                                crop_id: event.target.value,
                                            }))
                                        }
                                        className="w-full min-w-0 max-w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100 sm:text-sm"
                                    >

                                        <option value="">
                                            Select crop
                                        </option>

                                        {inventoryCrops.map((crop) => (

                                            <option
                                                key={crop.id}
                                                value={crop.id}
                                            >
                                                {crop.name}
                                                {' — '}
                                                {crop.category}
                                            </option>

                                        ))}

                                    </select>

                                    {movementErrors.crop_id && (

                                        <p className="mt-1.5 text-sm font-medium text-red-600">
                                            {movementErrors.crop_id}
                                        </p>

                                    )}

                                </div>

                                {/* STOCK INFORMATION */}
                                {selectedInventoryCrop && (

                                    <div className="grid min-w-0 grid-cols-1 gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-4 sm:grid-cols-2">

                                        <div className="min-w-0">

                                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                                Available Inventory
                                            </p>

                                            <p className="mt-1 break-words text-lg font-bold text-gray-900">

                                                {Number(
                                                    selectedInventoryCrop.available_quantity ?? 0
                                                ).toLocaleString()}

                                                {' '}

                                                {selectedInventoryCrop.unit}

                                            </p>

                                        </div>

                                        <div className="min-w-0">

                                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                                Returnable OUT
                                            </p>

                                            <p className="mt-1 break-words text-lg font-bold text-gray-900">

                                                {Number(
                                                    selectedInventoryCrop.returnable_quantity ?? 0
                                                ).toLocaleString()}

                                                {' '}

                                                {selectedInventoryCrop.unit}

                                            </p>

                                        </div>

                                    </div>

                                )}

                                {/* QUANTITY + DATE */}
                                <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">

                                    <div className="min-w-0">

                                        <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                                            Quantity
                                        </label>

                                        <div className="relative min-w-0">

                                            <input
                                                type="number"
                                                min="0.01"
                                                step="0.01"
                                                value={movementForm.quantity}
                                                onChange={(event) =>
                                                    setMovementForm((current) => ({
                                                        ...current,
                                                        quantity: event.target.value,
                                                    }))
                                                }
                                                placeholder="0.00"
                                                className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 pr-16 text-base outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100 sm:text-sm"
                                            />

                                            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-400">

                                                {selectedInventoryCrop?.unit || ''}

                                            </span>

                                        </div>

                                        {movementErrors.quantity && (

                                            <p className="mt-1.5 text-sm font-medium text-red-600">
                                                {movementErrors.quantity}
                                            </p>

                                        )}

                                    </div>

                                    <div className="min-w-0">

                                        <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                                            Movement Date
                                        </label>

                                        <input
                                            type="date"
                                            value={movementForm.movement_date}
                                            onChange={(event) =>
                                                setMovementForm((current) => ({
                                                    ...current,
                                                    movement_date: event.target.value,
                                                }))
                                            }
                                            className="block w-full min-w-0 max-w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100 sm:text-sm"
                                        />

                                        {movementErrors.movement_date && (

                                            <p className="mt-1.5 text-sm font-medium text-red-600">
                                                {movementErrors.movement_date}
                                            </p>

                                        )}

                                    </div>

                                </div>

                                {/* REMARKS */}
                                <div className="min-w-0">

                                    <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                                        Reason / Remarks
                                    </label>

                                    <textarea
                                        rows="4"
                                        value={movementForm.remarks}
                                        onChange={(event) =>
                                            setMovementForm((current) => ({
                                                ...current,
                                                remarks: event.target.value,
                                            }))
                                        }
                                        placeholder={
                                            movementForm.movement_type === 'OUT'
                                                ? 'Example: Released for distribution or department use.'
                                                : 'Example: Unused usable quantity returned to inventory.'
                                        }
                                        className="w-full min-w-0 resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100 sm:text-sm"
                                    />

                                    {movementErrors.remarks && (

                                        <p className="mt-1.5 text-sm font-medium text-red-600">
                                            {movementErrors.remarks}
                                        </p>

                                    )}

                                </div>

                                {/* INFO / RULE */}
                                <div
                                    className={`rounded-2xl border px-4 py-3 text-sm leading-6 ${
                                        movementForm.movement_type === 'OUT'
                                            ? 'border-red-100 bg-red-50 text-red-900'
                                            : 'border-blue-100 bg-blue-50 text-blue-900'
                                    }`}
                                >

                                    {movementForm.movement_type === 'OUT'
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
                            <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-gray-100 bg-gray-50 px-4 py-4 sm:flex-row sm:justify-end sm:px-6">

                                <button
                                    type="button"
                                    onClick={closeMovementForm}
                                    disabled={movementSubmitting}
                                    className="inline-flex w-full items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={movementSubmitting}
                                    className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto ${
                                        movementForm.movement_type === 'OUT'
                                            ? 'bg-red-600 hover:bg-red-700'
                                            : 'bg-blue-600 hover:bg-blue-700'
                                    }`}
                                >

                                    <Icon
                                        icon={
                                            movementSubmitting
                                                ? 'mdi:loading'
                                                : movementForm.movement_type === 'OUT'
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
| DATE FIELD
|--------------------------------------------------------------------------
*/

function DateField({
    label,
    ...props
}) {
    return (
        <div className="w-full min-w-0">

            <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                {label}
            </label>

            <input
                type="date"
                {...props}
                className="block w-full min-w-0 max-w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100 sm:text-sm"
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
        <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm sm:p-5">

            <div className="flex min-w-0 items-center justify-between gap-2 sm:gap-3">

                <div className="min-w-0">

                    <p className="break-words text-[10px] font-semibold uppercase tracking-wide text-gray-400 sm:text-xs">
                        {title}
                    </p>

                    <p
                        className={`mt-1 break-words text-xl font-bold sm:text-2xl ${valueClass}`}
                    >
                        {Number(value ?? 0).toLocaleString()}
                    </p>

                </div>

                <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${iconClass}`}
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
        <div className="w-full min-w-0 overflow-hidden rounded-3xl border border-green-100 bg-white p-4 shadow-sm sm:p-6">

            <div className="mb-5 flex min-w-0 items-start gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">

                    <Icon
                        icon={icon}
                        width="22"
                    />

                </div>

                <div className="min-w-0">

                    <h3 className="break-words font-bold text-gray-900">
                        {title}
                    </h3>

                    <p className="mt-1 text-sm leading-5 text-gray-500">
                        {description}
                    </p>

                </div>

            </div>

            <div className="h-[340px] w-full min-w-0">
                {children}
            </div>

        </div>
    )
}