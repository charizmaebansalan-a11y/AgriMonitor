import { useState } from 'react'

import { Icon } from '@iconify/react'
import { router } from '@inertiajs/react'

import ManagementLayout from '../../components/ManagementLayout'
import { businessOfficeMenu } from '../../components/managementMenus'



export default function BusinessHeadProductionMonitoring({
    businessHead = {},
    activeTab = 'harvest',
    harvestRecords = [],
    inventoryRecords = [],
    pricingRecords = [],
    summary = {},
    filterOptions = {},
    filters = {},
}) {
    const [search, setSearch] =
        useState(
            filters.search ?? ''
        )

   const [dateFrom, setDateFrom] = useState(filters.date_from ?? '')
const [dateTo, setDateTo] = useState(filters.date_to ?? '')
const [dateError, setDateError] = useState('')
const [category, setCategory] = useState(
    filters.category ?? ''
)

    /*
    |--------------------------------------------------------------------------
    | FILTERS
    |--------------------------------------------------------------------------
    */

   const applyFilters = ({
    nextTab = activeTab,
    nextSearch = search,
    nextMovementType = filters.movement_type ?? '',
} = {}) => {
    if (dateFrom && dateTo && dateFrom > dateTo) {
        setDateError('From Date cannot be later than To Date.')
        return
    }

    setDateError('')

    router.get(
        '/business-head/production-monitoring',
        {
            tab: nextTab,
            search: nextSearch,
            date_from: dateFrom,
            date_to: dateTo,
            category: category,
            movement_type:
                nextTab === 'inventory' ? nextMovementType : '',
        },
        {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        }
    )
}

const changeTab = (tab) => {
    applyFilters({
        nextTab: tab,
        nextMovementType:
            tab === 'inventory'
                ? filters.movement_type ?? ''
                : '',
    })
}

const resetFilters = () => {
    setSearch('')
    setDateFrom('')
    setDateTo('')
    setDateError('')
    setCategory('')

    router.get(
        '/business-head/production-monitoring',
        { tab: activeTab },
        {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        }
    )
}


    /*
    |--------------------------------------------------------------------------
    | FORMATTERS
    |--------------------------------------------------------------------------
    */

    const formatQuantity =
        (value) =>
            Number(
                value ?? 0
            ).toLocaleString(
                undefined,
                {
                    maximumFractionDigits:
                        2,
                }
            )


    const formatMoney =
        (value) => {
            if (
                value === null ||
                value ===
                    undefined
            ) {
                return '—'
            }

            return `₱${Number(
                value
            ).toLocaleString(
                undefined,
                {
                    minimumFractionDigits:
                        2,

                    maximumFractionDigits:
                        2,
                }
            )}`
        }

const formatRecordedAt = (value) => {
    if (!value) return '—'

    const normalized = String(value).replace('T', ' ').slice(0, 19)
    const [datePart, timePart = '00:00:00'] = normalized.split(' ')
    const [year, month, day] = datePart.split('-').map(Number)
    const [hour, minute, second] = timePart.split(':').map(Number)

    const date = new Date(year, month - 1, day, hour, minute, second)

    if (Number.isNaN(date.getTime())) return value

    return date.toLocaleString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    })
}


    const normalizeMovement =
        (type) => {
            const value =
                String(
                    type ?? ''
                )
                    .trim()
                    .toUpperCase()


            if (
                [
                    'IN',
                    'STOCK IN',
                    'STOCK-IN',
                    'STOCK_IN',
                    'INBOUND',
                    'RECEIVED',
                ].includes(
                    value
                )
            ) {
                return {
                    label:
                        'IN',

                    className:
                        'bg-green-50 text-green-700',

                    icon:
                        'mdi:arrow-down-bold',
                }
            }


            if (
                [
                    'OUT',
                    'STOCK OUT',
                    'STOCK-OUT',
                    'STOCK_OUT',
                    'OUTBOUND',
                    'RELEASED',
                ].includes(
                    value
                )
            ) {
                return {
                    label:
                        'OUT',

                    className:
                        'bg-red-50 text-red-700',

                    icon:
                        'mdi:arrow-up-bold',
                }
            }


            if (
                [
                    'RETURN',
                    'RETURNED',
                ].includes(
                    value
                )
            ) {
                return {
                    label:
                        'RETURN',

                    className:
                        'bg-blue-50 text-blue-700',

                    icon:
                        'mdi:keyboard-return',
                }
            }


            return {
                label:
                    type ||
                    'Other',

                className:
                    'bg-gray-100 text-gray-700',

                icon:
                    'mdi:swap-horizontal',
            }
        }


    return (
        <ManagementLayout
            user={
                businessHead
            }
            role="Business Office Head"
            subtitle="Business Office"
            menuTitle="Business Office Menu"
            activePage="production-monitoring"
            menuItems={
                businessOfficeMenu
            }
            storageKey="agrimonitor-business-head-sidebar-scroll"
        >

            <div className="space-y-6">


                {/* HERO */}
                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7">

                    <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[38px] border-white/5" />


                    <div className="pointer-events-none absolute right-8 top-4 opacity-[0.08]">

                        <Icon
                            icon="mdi:monitor-dashboard"
                            width="175"
                        />

                    </div>


                    <div className="relative z-10 max-w-3xl">

                        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">

                            <Icon
                                icon="mdi:eye-outline"
                                width="17"
                            />

                            Production Monitoring

                        </div>


                        <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
                            Crop Production Monitoring
                        </h1>


                        <p className="mt-2 max-w-3xl text-sm leading-6 text-green-100 sm:text-base">
                            Monitor validated harvest records,
                            inventory movements, and crop
                            pricing information in one
                            consolidated view.
                        </p>

                    </div>

                </section>



                {/* OBJECTIVE CARDS */}
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                    <SummaryCard
                        icon="mdi:basket-check-outline"
                        title="Harvest Records"
                        value={
                            summary.harvestRecords ??
                            0
                        }
                        description="Validated harvest records"
                    />


                    <SummaryCard
                        icon="mdi:warehouse"
                        title="Inventory Records"
                        value={
                            summary.inventoryRecords ??
                            0
                        }
                        description="Inventory movement records"
                    />


                    <SummaryCard
                        icon="mdi:cash-multiple"
                        title="Crop Pricing Records"
                        value={
                            summary.pricingRecords ??
                            0
                        }
                        description="Recorded crop prices"
                    />

                </section>



                {/* MONITORING CARD */}
                <section className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">


                    {/* TABS */}
                    <div className="border-b border-gray-100 p-4 sm:p-6">

                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">
                            Production Information
                        </p>

                        <h2 className="mt-1 text-xl font-bold text-gray-900">
                            Monitoring Records
                        </h2>


                        <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">

                            <TabButton
                                active={
                                    activeTab ===
                                    'harvest'
                                }
                                icon="mdi:basket-check-outline"
                                label="Harvest Records"
                                onClick={() =>
                                    changeTab(
                                        'harvest'
                                    )
                                }
                            />


                            <TabButton
                                active={
                                    activeTab ===
                                    'inventory'
                                }
                                icon="mdi:warehouse"
                                label="Inventory Records"
                                onClick={() =>
                                    changeTab(
                                        'inventory'
                                    )
                                }
                            />


                            <TabButton
                                active={
                                    activeTab ===
                                    'pricing'
                                }
                                icon="mdi:cash-multiple"
                                label="Crop Pricing Records"
                                onClick={() =>
                                    changeTab(
                                        'pricing'
                                    )
                                }
                            />

                        </div>

                    </div>



                   {/* FILTERS */}
<div className="border-b border-gray-100 bg-gray-50/50 p-4 sm:p-6">

    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div className="flex items-center gap-2">
        <Icon
            icon="mdi:filter-variant"
            width="19"
            className="text-gray-500"
        />

        <p className="text-sm font-semibold text-gray-700">
            Filter Records
        </p>
    </div>

    <select
        aria-label="Commodity Category"
        value={category}
        onChange={(event) =>
            setCategory(event.target.value)
        }
        className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 sm:w-64"
    >
        <option value="">
            All Commodity Categories
        </option>

        {(filterOptions.categories ?? []).map((item) => (
            <option key={item} value={item}>
                {item}
            </option>
        ))}
    </select>
</div>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-600">
                From Date
            </span>
            <input
                type="date"
                value={dateFrom}
                max={dateTo || undefined}
                onChange={(event) => {
                    setDateFrom(event.target.value)
                    setDateError('')
                }}
                className="w-full min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />
        </label>

        <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-600">
                To Date
            </span>
            <input
                type="date"
                value={dateTo}
                min={dateFrom || undefined}
                onChange={(event) => {
                    setDateTo(event.target.value)
                    setDateError('')
                }}
                className="w-full min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />
        </label>
    </div>

    {dateError && (
        <p className="mt-2 text-sm text-red-600">
            {dateError}
        </p>
    )}

    <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-end">
        <label className="min-w-0 flex-1">
            <span className="mb-2 block text-sm font-medium text-gray-600">
                Search Records
            </span>
            <div className="relative">
                <Icon
                    icon="mdi:magnify"
                    width="19"
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter') applyFilters()
                    }}
                    placeholder="Search records..."
                    className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                />
            </div>
        </label>

        {activeTab === 'inventory' && (
            <label className="w-full lg:w-48">
                <span className="mb-2 block text-sm font-medium text-gray-600">
                    Movement Type
                </span>
                <select
                    value={filters.movement_type ?? ''}
                    onChange={(event) =>
                        applyFilters({
                            nextMovementType: event.target.value,
                        })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                >
                    <option value="">All Movement Types</option>
                    {(filterOptions.movementTypes ?? []).map((type) => (
                        <option key={type} value={type}>
                            {normalizeMovement(type).label}
                        </option>
                    ))}
                </select>
            </label>
        )}

        <div className="flex flex-wrap gap-2">
            <button
                type="button"
                onClick={() => applyFilters()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-sm font-semibold text-white hover:bg-green-800"
            >
                <Icon icon="mdi:calendar-check" width="19" />
                Apply Filters
            </button>

            <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-100 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-200"
            >
                <Icon icon="mdi:filter-off-outline" width="19" />
                Clear
            </button>
        </div>
    </div>
</div>


                    {/* ACTIVE TAB CONTENT */}
                    <div className="p-4 sm:p-6">

                        {activeTab ===
                            'harvest' && (

                            <HarvestTable
                                records={
                                    harvestRecords
                                }
                                formatQuantity={
                                    formatQuantity
                                }
                                formatMoney={
                                    formatMoney
                                }
                            />

                        )}


                        {activeTab ===
                            'inventory' && (

                            <InventoryTable
                                records={
                                    inventoryRecords
                                }
                                formatQuantity={
                                    formatQuantity
                                }
                                normalizeMovement={
                                    normalizeMovement
                                }
                            />

                        )}


                        {activeTab ===
                            'pricing' && (

                            <PricingTable
                                records={
                                    pricingRecords
                                }
                                formatMoney={
                                    formatMoney
                                }
                            />

                        )}

                    </div>

                </section>

            </div>

        </ManagementLayout>
    )
}



function SummaryCard({
    icon,
    title,
    value,
    description,
}) {
    return (
        <div className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm">

            <div className="flex items-start justify-between gap-4">

                <div>

                    <p className="text-sm font-medium text-gray-500">
                        {title}
                    </p>

                    <p className="mt-2 text-2xl font-bold text-green-700">
                        {Number(
                            value ??
                            0
                        ).toLocaleString()}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                        {
                            description
                        }
                    </p>

                </div>


                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">

                    <Icon
                        icon={
                            icon
                        }
                        width="23"
                    />

                </div>

            </div>

        </div>
    )
}



function TabButton({
    active,
    icon,
    label,
    onClick,
}) {
    return (
        <button
            type="button"
            onClick={
                onClick
            }
            className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                active
                    ? 'bg-green-700 text-white shadow-sm'
                    : 'border border-gray-200 bg-white text-gray-600 hover:bg-green-50 hover:text-green-700'
            }`}
        >

            <Icon
                icon={
                    icon
                }
                width="19"
            />

            {label}

        </button>
    )
}



function HarvestTable({
    records,
    formatQuantity,
    formatMoney,
}) {
    return (
        <div>

            <TableHeading
                title="Validated Harvest Records"
                description="Validated harvest information and corresponding estimated business values."
                count={
                    records.length
                }
            />


            <div className="mt-4 max-h-[42rem] overflow-auto rounded-2xl border border-gray-100">

                <table className="w-full min-w-[1150px] text-sm">

                    <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

                        <tr>

                            <th className="px-4 py-3 text-left">
                                Date
                            </th>

                            <th className="px-4 py-3 text-left">
                                Category
                            </th>

                            <th className="px-4 py-3 text-left">
                                Crop
                            </th>

                            <th className="px-4 py-3 text-left">
                                Harvest Quantity
                            </th>

                            <th className="px-4 py-3 text-left">
                                Price per Unit
                            </th>

                            <th className="px-4 py-3 text-left">
                                Estimated Value
                            </th>

                            <th className="px-4 py-3 text-left">
                                Encoded By
                            </th>

                        </tr>

                    </thead>


                    <tbody>

                        {records.length >
                        0 ? (

                            records.map(
                                (
                                    record
                                ) => (

                                    <tr
                                        key={
                                            record.id
                                        }
                                        className="border-b border-gray-100 hover:bg-green-50/30"
                                    >

                                        <td className="whitespace-nowrap px-4 py-4">
                                            {
                                                record.date
                                            }
                                        </td>

                                        <td className="px-4 py-4">
                                            {
                                                record.category
                                            }
                                        </td>

                                        <td className="px-4 py-4 font-semibold">
                                            {
                                                record.crop
                                            }
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-4">
                                            {formatQuantity(
                                                record.quantity
                                            )}{' '}
                                            {
                                                record.unit
                                            }
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-4 text-green-700">
                                            {record.price_per_unit !==
                                            null
                                                ? `${formatMoney(
                                                      record.price_per_unit
                                                  )}/${record.unit}`
                                                : '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-4 font-semibold text-emerald-700">
                                            {formatMoney(
                                                record.estimated_value
                                            )}
                                        </td>

                                        <td className="px-4 py-4">
                                            {
                                                record.encoded_by
                                            }
                                        </td>

                                    </tr>

                                )
                            )

                        ) : (

                            <EmptyRow
                                colSpan="7"
                                text="No validated harvest records found."
                            />

                        )}

                    </tbody>

                </table>

            </div>

        </div>
    )
}



function InventoryTable({
    records,
    formatQuantity,
    normalizeMovement,
}) {
    return (
        <div>

            <TableHeading
                title="Inventory Records"
                description="Recorded IN, OUT, and RETURN inventory movements."
                count={
                    records.length
                }
            />


            <div className="mt-4 max-h-[42rem] overflow-auto rounded-2xl border border-gray-100">

                <table className="w-full min-w-[1150px] text-sm">

                    <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

                        <tr>

                            <th className="px-4 py-3 text-left">
                                Date
                            </th>

                            <th className="px-4 py-3 text-left">
                                Category
                            </th>

                            <th className="px-4 py-3 text-left">
                                Crop
                            </th>

                            <th className="px-4 py-3 text-left">
                                Movement Type
                            </th>

                            <th className="px-4 py-3 text-left">
                                Quantity
                            </th>

                            <th className="px-4 py-3 text-left">
                                Source
                            </th>

                            <th className="px-4 py-3 text-left">
                                Recorded By
                            </th>

                            <th className="px-4 py-3 text-left">
                                Remarks
                            </th>

                        </tr>

                    </thead>


                    <tbody>

                        {records.length >
                        0 ? (

                            records.map(
                                (
                                    record
                                ) => {
                                    const movement =
                                        normalizeMovement(
                                            record.movement_type
                                        )

                                    return (

                                        <tr
                                            key={
                                                record.id
                                            }
                                            className="border-b border-gray-100 hover:bg-green-50/30"
                                        >

                                            <td className="whitespace-nowrap px-4 py-4">
                                                {
                                                    record.date
                                                }
                                            </td>

                                            <td className="px-4 py-4">
                                                {
                                                    record.category
                                                }
                                            </td>

                                            <td className="px-4 py-4 font-semibold">
                                                {
                                                    record.crop
                                                }
                                            </td>

                                            <td className="px-4 py-4">

                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${movement.className}`}
                                                >

                                                    <Icon
                                                        icon={
                                                            movement.icon
                                                        }
                                                        width="15"
                                                    />

                                                    {
                                                        movement.label
                                                    }

                                                </span>

                                            </td>

                                            <td className="whitespace-nowrap px-4 py-4 font-semibold">
                                                {formatQuantity(
                                                    record.quantity
                                                )}{' '}
                                                {
                                                    record.unit
                                                }
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-4">
                                                {record.production_entry_id
                                                    ? `Production Entry #${record.production_entry_id}`
                                                    : 'Inventory Record'}
                                            </td>

                                            <td className="px-4 py-4">
                                                {
                                                    record.recorded_by
                                                }
                                            </td>

                                            <td className="max-w-[260px] px-4 py-4 text-gray-500">
                                                {record.remarks ||
                                                    'No remarks'}
                                            </td>

                                        </tr>

                                    )
                                }
                            )

                        ) : (

                            <EmptyRow
                                colSpan="8"
                                text="No inventory records found."
                            />

                        )}

                    </tbody>

                </table>

            </div>

        </div>
    )
}


function formatRecordedAt(value) {
    if (!value) return '—'

    const normalized = String(value)
        .replace('T', ' ')
        .slice(0, 19)

    const [datePart, timePart = '00:00:00'] =
        normalized.split(' ')

    const [year, month, day] =
        datePart.split('-').map(Number)

    const [hour, minute, second] =
        timePart.split(':').map(Number)

    const date = new Date(
        year,
        month - 1,
        day,
        hour,
        minute,
        second
    )

    if (Number.isNaN(date.getTime())) {
        return value
    }

    return date.toLocaleString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    })
}

function PricingTable({
    records,
    formatMoney,
}) {
    return (
        <div>

            <TableHeading
                title="Crop Pricing Records"
                description="View recorded crop prices and their effective periods."
                count={
                    records.length
                }
            />


            <div className="mt-4 max-h-[42rem] overflow-auto rounded-2xl border border-gray-100">

                <table className="w-full min-w-[1000px] text-sm">

                    <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

                        <tr>

                            <th className="px-4 py-3 text-left">
                                Category
                            </th>

                            <th className="px-4 py-3 text-left">
                                Crop
                            </th>

                            <th className="px-4 py-3 text-left">
                                Effective Period
                            </th>

                            <th className="whitespace-nowrap px-4 py-3 text-left">
    Recorded At
</th>

                            <th className="px-4 py-3 text-left">
                                Price per Unit
                            </th>

                            <th className="px-4 py-3 text-left">
                                Remarks
                            </th>

                            <th className="px-4 py-3 text-left">
                                Encoded By
                            </th>

                        </tr>

                    </thead>


                    <tbody>

                        {records.length >
                        0 ? (

                            records.map(
                                (
                                    record
                                ) => (

                                    <tr
                                        key={
                                            record.id
                                        }
                                        className="border-b border-gray-100 hover:bg-green-50/30"
                                    >

                                        <td className="px-4 py-4">
                                            {
                                                record.category
                                            }
                                        </td>

                                        <td className="px-4 py-4 font-semibold">
                                            {
                                                record.crop
                                            }
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-4">
                                            {
                                                record.month
                                            }{' '}
                                            {
                                                record.year
                                            }
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-4 text-gray-600">
    {formatRecordedAt(record.recorded_at)}
</td>

                                        <td className="whitespace-nowrap px-4 py-4 font-semibold text-green-700">
                                            {formatMoney(
                                                record.price_per_unit
                                            )}
                                            /
                                            {
                                                record.unit
                                            }
                                        </td>

                                        <td className="max-w-[250px] px-4 py-4 text-gray-500">
                                            {record.remarks ||
                                                'No remarks'}
                                        </td>

                                        <td className="px-4 py-4">
                                            {
                                                record.encoded_by
                                            }
                                        </td>

                                    </tr>

                                )
                            )

                        ) : (

                            <EmptyRow
                                colSpan="7"
                                text="No crop pricing records found."
                            />

                        )}

                    </tbody>

                </table>

            </div>

        </div>
    )
}



function TableHeading({
    title,
    description,
    count,
}) {
    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

            <div>

                <h3 className="text-lg font-bold text-gray-900">
                    {title}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                    {
                        description
                    }
                </p>

            </div>


            <div className="w-fit rounded-xl bg-green-50 px-4 py-2">

                <p className="text-xs text-gray-500">
                    Displayed Records
                </p>

                <p className="font-bold text-green-700">
                    {Number(
                        count ??
                        0
                    ).toLocaleString()}
                </p>

            </div>

        </div>
    )
}



function EmptyRow({
    colSpan,
    text,
}) {
    return (
        <tr>

            <td
                colSpan={
                    colSpan
                }
                className="px-6 py-14 text-center text-gray-400"
            >

                <Icon
                    icon="mdi:database-search-outline"
                    width="30"
                    className="mx-auto"
                />

                <p className="mt-2 text-sm">
                    {text}
                </p>

            </td>

        </tr>
    )
}