import { useMemo, useState } from 'react'
import { Head, router } from '@inertiajs/react'
import { Icon } from '@iconify/react'

import ManagementLayout from '../../components/ManagementLayout'
import { directorMenu } from '../../components/managementMenus'



function formatQuantity(value) {
    return Number(value ?? 0).toLocaleString(
        undefined,
        {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
        }
    )
}


function formatMoney(value) {
    return `₱${Number(value ?? 0).toLocaleString(
        'en-PH',
        {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }
    )}`
}


function formatDate(value) {
    if (!value) {
        return '—'
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return value
    }

    return new Intl.DateTimeFormat(
        'en-PH',
        {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
        }
    ).format(date)
}

function formatRecordedDateTime(value) {
    if (!value) {
        return '—'
    }

    // MySQL DATETIME/TIMESTAMP strings do not include
    // an explicit timezone in the controller response.
    // Display the stored date and time without shifting it.
    const match = String(value).match(
        /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/
    )

    if (!match) {
        return String(value)
    }

    const [, year, month, day, hour, minute] = match

    const date = new Date(
        Number(year),
        Number(month) - 1,
        Number(day),
        Number(hour),
        Number(minute)
    )

    if (Number.isNaN(date.getTime())) {
        return String(value)
    }

    return new Intl.DateTimeFormat('en-PH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    }).format(date)
}

function EmptyState({
    message,
    colSpan = 8,
}) {
    return (
        <tr>
            <td
                colSpan={colSpan}
                className="px-6 py-14 text-center"
            >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                    <Icon
                        icon="mdi:file-search-outline"
                        width="29"
                    />
                </div>

                <p className="mt-4 font-semibold text-gray-800">
                    No records found
                </p>

                <p className="mt-2 text-sm text-gray-500">
                    {message}
                </p>
            </td>
        </tr>
    )
}


function TypeBadge({ type }) {
    const normalized =
        String(type ?? '').toUpperCase()

    let classes =
        'bg-gray-100 text-gray-700'

    if (
        normalized === 'IN' ||
        normalized === 'STOCK IN' ||
        normalized === 'STOCK_IN' ||
        normalized === 'INBOUND'
    ) {
        classes =
            'bg-green-100 text-green-800'
    } else if (
        normalized === 'RETURN' ||
        normalized === 'RETURNED'
    ) {
        classes =
            'bg-blue-100 text-blue-800'
    } else if (
        normalized === 'OUT' ||
        normalized === 'STOCK OUT' ||
        normalized === 'STOCK-OUT' ||
        normalized === 'STOCK_OUT' ||
        normalized === 'OUTBOUND' ||
        normalized === 'RELEASED'
    ) {
        classes =
            'bg-orange-100 text-orange-800'
    }

    return (
        <span
            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${classes}`}
        >
            {type || 'Unknown'}
        </span>
    )
}


export default function DirectorProductionMonitoring({
    director = {},
    monitoringStats = {},
    plantingRecords = [],
    harvestRecords = [],
    mortalityRecords = [],
    inventoryRecords = [],
    pricingRecords = [],
    filterOptions = {},
    filters = {},
}) {

    /*
     * Objective 1.2 contains five production-record categories.
     * Keep the Director module view-only.
     */
    const [activeTab, setActiveTab] =
        useState('planting')

       const [searchTerm, setSearchTerm] = useState('')

    const [dateFrom, setDateFrom] = useState(
        filters.date_from ?? ''
    )

    const [dateTo, setDateTo] = useState(
        filters.date_to ?? ''
    )

    const [dateError, setDateError] = useState('')

const [category, setCategory] = useState(
    filters.category ?? ''
)

    /*
     * IMPORTANT:
     * "Production Activities" was changed to
     * "Planting Activities" to match Objective 1.2.1.
     *
     * Harvest, mortality, inventory, and pricing
     * remain unchanged.
     */
    const tabs = [
        {
            id: 'planting',
            label: 'Planting Activities',
            shortLabel: 'Planting',
            icon: 'mdi:sprout-outline',
            count:
                monitoringStats.planting ?? 0,
        },
        {
            id: 'harvest',
            label: 'Harvest Records',
            shortLabel: 'Harvest',
            icon: 'mdi:basket-outline',
            count:
                monitoringStats.harvest ?? 0,
        },
        {
            id: 'mortality',
            label: 'Crop Mortality Records',
            shortLabel: 'Mortality',
            icon: 'mdi:alert-decagram-outline',
            count:
                monitoringStats.mortality ?? 0,
        },
        {
            id: 'inventory',
            label: 'Inventory Records',
            shortLabel: 'Inventory',
            icon: 'mdi:warehouse',
            count:
                monitoringStats.inventory ?? 0,
        },
        {
            id: 'pricing',
            label: 'Crop Unit Prices',
            shortLabel: 'Pricing',
            icon: 'mdi:cash-multiple',
            count:
                monitoringStats.pricing ?? 0,
        },
    ]


    const activeTabData =
        tabs.find(
            (item) =>
                item.id === activeTab
        ) ?? tabs[0]


    const getCurrentRecords = () => {
        switch (activeTab) {
            case 'harvest':
                return harvestRecords

            case 'mortality':
                return mortalityRecords

            case 'inventory':
                return inventoryRecords

            case 'pricing':
                return pricingRecords

            /*
             * Objective 1.2.1
             * Planting is the default production
             * activity record category.
             */
            default:
                return plantingRecords
        }
    }


    const displayedRecords =
        useMemo(() => {
            const records =
                getCurrentRecords()

            const keyword =
                searchTerm
                    .trim()
                    .toLowerCase()

            if (!keyword) {
                return records
            }

            return records.filter(
                (item) =>
                    [
                        item.crop,
                        item.category,
                        item.unit,
                        item.encoded_by,
                        item.recorded_by,
                        item.movement_type,
                        item.cause,
                        item.remarks,
                        item.month,
                        item.year,
                    ].some((value) =>
                        String(value ?? '')
                            .toLowerCase()
                            .includes(keyword)
                    )
            )
        }, [
            activeTab,
            searchTerm,
            plantingRecords,
            harvestRecords,
            mortalityRecords,
            inventoryRecords,
            pricingRecords,
        ])


      /*
     * Date range filtering.
     * Preserve the existing route and Inertia behavior.
     */
    const applyFilters = () => {
        if (dateFrom && dateTo && dateFrom > dateTo) {
            setDateError(
                'From Date cannot be later than To Date.'
            )
            return
        }

        setDateError('')

        router.get(
    '/director/production-monitoring',
    {
        date_from: dateFrom,
        date_to: dateTo,
        category: category,
    },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        )
    }

    const resetFilters = () => {
    setDateFrom('')
    setDateTo('')
    setDateError('')
    setSearchTerm('')
    setCategory('')

        router.get(
            '/director/production-monitoring',
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        )
    }


    const switchTab = (tab) => {
        setActiveTab(tab)
        setSearchTerm('')
    }
        const renderProductionTable = (
        records,
        type
    ) => {
        const mortality =
            type === 'mortality'

        const isPlanting =
            type === 'planting'

        return (
            <div className="max-h-[42rem] overflow-auto rounded-2xl border border-gray-100">

                <table className="w-full min-w-[900px] text-left text-sm">

                    <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

                        <tr>

                            <th className="px-4 py-3 font-semibold">
                                Date
                            </th>

                            <th className="px-4 py-3 font-semibold">
                                Commodity Category
                            </th>

                            <th className="px-4 py-3 font-semibold">
                                Crop
                            </th>

                            <th className="px-4 py-3 text-right font-semibold">
                                Quantity
                            </th>

                            <th className="px-4 py-3 font-semibold">
                                Unit
                            </th>

                            {mortality && (
                                <th className="px-4 py-3 font-semibold">
                                    Cause
                                </th>
                            )}

                            <th className="px-4 py-3 font-semibold">
                                Encoded By
                            </th>

                            <th className="px-4 py-3 font-semibold">
                                Remarks
                            </th>

                        </tr>

                    </thead>


                    <tbody className="divide-y divide-gray-100">

                        {records.length > 0 ? (

                            records.map(
                                (record) => (

                                    <tr
                                        key={record.id}
                                        className="transition hover:bg-green-50/40"
                                    >

                                        <td className="whitespace-nowrap px-4 py-4 text-gray-600">
                                            {formatDate(
                                                record.date
                                            )}
                                        </td>

                                        <td className="px-4 py-4 text-gray-600">
                                            {record.category}
                                        </td>

                                        <td className="px-4 py-4 font-semibold text-gray-900">
                                            {record.crop}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-gray-900">
                                            {formatQuantity(
                                                record.quantity
                                            )}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-4 text-gray-600">
                                            {record.unit ?? '—'}
                                        </td>

                                        {mortality && (
                                            <td className="px-4 py-4 text-gray-600">
                                                {record.cause ?? '—'}
                                            </td>
                                        )}

                                        <td className="px-4 py-4 text-gray-600">
                                            {record.encoded_by ??
                                                'Unknown Staff'}
                                        </td>

                                        <td className="max-w-[260px] px-4 py-4 text-gray-500">
                                            {record.remarks ?? '—'}
                                        </td>

                                    </tr>

                                )
                            )

                        ) : (

                            <EmptyState
                                colSpan={
                                    mortality
                                        ? 8
                                        : 7
                                }
                                message={
                                    isPlanting
                                        ? 'No planting activities match the selected filters.'
                                        : `No ${type} records match the selected filters.`
                                }
                            />

                        )}

                    </tbody>

                </table>

            </div>
        )
    }


    const renderInventoryTable = () => (

        <div className="max-h-[42rem] overflow-auto rounded-2xl border border-gray-100">

            <table className="w-full min-w-[1000px] text-left text-sm">

                <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

                    <tr>

                        <th className="px-4 py-3 font-semibold">
                            Date
                        </th>

                        <th className="px-4 py-3 font-semibold">
                            Commodity Category
                        </th>

                        <th className="px-4 py-3 font-semibold">
                            Crop
                        </th>

                        <th className="px-4 py-3 font-semibold">
                            Movement
                        </th>

                        <th className="px-4 py-3 text-right font-semibold">
                            Quantity
                        </th>

                        <th className="px-4 py-3 font-semibold">
                            Unit
                        </th>

                        <th className="px-4 py-3 font-semibold">
                            Recorded By
                        </th>

                        <th className="px-4 py-3 font-semibold">
                            Remarks
                        </th>

                    </tr>

                </thead>


                <tbody className="divide-y divide-gray-100">

                    {displayedRecords.length > 0 ? (

                        displayedRecords.map(
                            (record) => (

                                <tr
                                    key={record.id}
                                    className="transition hover:bg-green-50/40"
                                >

                                    <td className="whitespace-nowrap px-4 py-4 text-gray-600">
                                        {formatDate(
                                            record.date
                                        )}
                                    </td>

                                    <td className="px-4 py-4 text-gray-600">
                                        {record.category}
                                    </td>

                                    <td className="px-4 py-4 font-semibold text-gray-900">
                                        {record.crop}
                                    </td>

                                    <td className="px-4 py-4">

                                        <TypeBadge
                                            type={
                                                record.movement_type
                                            }
                                        />

                                    </td>

                                    <td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-gray-900">
                                        {formatQuantity(
                                            record.quantity
                                        )}
                                    </td>

                                    <td className="whitespace-nowrap px-4 py-4 text-gray-600">
                                        {record.unit ?? '—'}
                                    </td>

                                    <td className="px-4 py-4 text-gray-600">
                                        {record.recorded_by ??
                                            'Unknown User'}
                                    </td>

                                    <td className="max-w-[260px] px-4 py-4 text-gray-500">
                                        {record.remarks ?? '—'}
                                    </td>

                                </tr>

                            )
                        )

                    ) : (

                        <EmptyState
                            colSpan={8}
                            message="No inventory records match the selected filters."
                        />

                    )}

                </tbody>

            </table>

        </div>
    )


    const renderPricingTable = () => (

        <div className="max-h-[42rem] overflow-auto rounded-2xl border border-gray-100">

            <table className="w-full min-w-[900px] text-left text-sm">

                <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

                    <tr>

                            <th className="px-4 py-3 font-semibold">
                                Period
                            </th>

                            <th className="px-4 py-3 font-semibold">
                                Date & Time Recorded
                            </th>

                            <th className="px-4 py-3 font-semibold">
                                Commodity Category
                            </th>

                        <th className="px-4 py-3 font-semibold">
                            Crop
                        </th>

                        <th className="px-4 py-3 text-right font-semibold">
                            Unit Price
                        </th>

                        <th className="px-4 py-3 font-semibold">
                            Unit
                        </th>

                        <th className="px-4 py-3 font-semibold">
                            Encoded By
                        </th>

                        <th className="px-4 py-3 font-semibold">
                            Remarks
                        </th>

                    </tr>

                </thead>


                <tbody className="divide-y divide-gray-100">

                    {displayedRecords.length > 0 ? (

                        displayedRecords.map(
                            (record) => (

                                <tr
                                    key={record.id}
                                    className="transition hover:bg-green-50/40"
                                >

                                    <td className="whitespace-nowrap px-4 py-4 font-medium text-gray-700">
                                        {record.month}{' '}
                                        {record.year}
                                    </td>

                                    <td className="whitespace-nowrap px-4 py-4 text-gray-600">
                                        {formatRecordedDateTime(
                                            record.created_at
                                        )}
                                    </td>

                                    <td className="px-4 py-4 text-gray-600">
                                        {record.category}
                                    </td>

                                    <td className="px-4 py-4 font-semibold text-gray-900">
                                        {record.crop}
                                    </td>

                                    <td className="whitespace-nowrap px-4 py-4 text-right font-bold text-green-700">
                                        {formatMoney(
                                            record.price_per_unit
                                        )}
                                    </td>

                                    <td className="whitespace-nowrap px-4 py-4 text-gray-600">
                                        {record.unit ?? '—'}
                                    </td>

                                    <td className="px-4 py-4 text-gray-600">
                                        {record.encoded_by ??
                                            'Unknown User'}
                                    </td>

                                    <td className="max-w-[260px] px-4 py-4 text-gray-500">
                                        {record.remarks ?? '—'}
                                    </td>

                                </tr>

                            )
                        )

                    ) : (

                            <EmptyState
                            colSpan={8}
                            message="No crop pricing records match the selected filters."
                        />

                    )}

                </tbody>

            </table>

        </div>
    )


    const renderActiveTable = () => {

        if (
            activeTab === 'inventory'
        ) {
            return renderInventoryTable()
        }

        if (
            activeTab === 'pricing'
        ) {
            return renderPricingTable()
        }

        if (
            activeTab === 'mortality'
        ) {
            return renderProductionTable(
                displayedRecords,
                'mortality'
            )
        }

        if (
            activeTab === 'harvest'
        ) {
            return renderProductionTable(
                displayedRecords,
                'harvest'
            )
        }

        return renderProductionTable(
            displayedRecords,
            'planting'
        )
    }
        return (
        <>

            <Head title="Production Monitoring" />


            <ManagementLayout
                user={director}
                role="Director"
                subtitle="Executive Management"
                menuTitle="Director Menu"
                activePage="monitoring"
                menuItems={directorMenu}
                pageTitle="Production Monitoring"
                pageSubtitle="Monitor validated planting activities, harvest records, crop mortality records, inventory records, and crop unit prices."
                portalTitle="Director Portal"
                storageKey="agrimonitor-director-sidebar-scroll"
            >

                <div className="space-y-6">


                    {/* HERO */}
                    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7">

                        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[38px] border-white/5" />


                        <div className="relative">

                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">

                                <Icon
                                    icon="mdi:eye-outline"
                                    width="17"
                                />

                                Executive Monitoring

                            </div>


                            <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
                                Production Records Monitoring
                            </h2>


                            <p className="mt-2 max-w-3xl text-sm leading-6 text-green-100 sm:text-base">
                                Review validated planting activities,
                                harvest records, crop mortality records,
                                inventory records, and crop unit prices
                                maintained in AgriMonitor. This module
                                is view-only for the Director.
                            </p>

                        </div>

                    </section>



                    {/* MAIN PRODUCTION RECORDS MODULE */}
                    <section className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">


                        {/* MODULE HEADER */}
                        <div className="border-b border-green-100 bg-gradient-to-r from-green-50 via-emerald-50/60 to-white px-4 py-4 sm:px-6">

                            <div className="flex flex-col gap-2">

                                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">
                                    Production Records
                                </p>

                                <h3 className="text-xl font-bold text-gray-900">
                                    Select Record Category
                                </h3>

                                <p className="max-w-3xl text-sm leading-6 text-gray-500">
                                    Monitor planting activities,
                                    harvest records, crop mortality
                                    records, inventory records, and
                                    crop unit prices from one
                                    centralized module.
                                </p>

                            </div>

                        </div>



                        {/* OBJECTIVE 1.2 RECORD TABS */}
                        <div className="overflow-x-auto border-b border-gray-100 p-3 sm:p-4">

                            <div className="flex min-w-max gap-2">

                                {tabs.map(
                                    (tab) => (

                                        <button
                                            type="button"
                                            key={tab.id}
                                            onClick={() =>
                                                switchTab(
                                                    tab.id
                                                )
                                            }
                                            className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold transition ${
                                                activeTab ===
                                                tab.id
                                                    ? 'bg-green-700 text-white shadow-sm'
                                                    : 'bg-green-50 text-green-800 hover:bg-green-100'
                                            }`}
                                        >

                                            <Icon
                                                icon={
                                                    tab.icon
                                                }
                                                width="19"
                                            />

                                            <span className="hidden sm:inline">
                                                {
                                                    tab.label
                                                }
                                            </span>

                                            <span className="sm:hidden">
                                                {
                                                    tab.shortLabel
                                                }
                                            </span>


                                            <span
                                                className={`rounded-full px-2 py-0.5 text-xs ${
                                                    activeTab ===
                                                    tab.id
                                                        ? 'bg-white/20 text-white'
                                                        : 'bg-white text-green-700'
                                                }`}
                                            >
                                                {Number(
                                                    tab.count ??
                                                        0
                                                ).toLocaleString()}
                                            </span>

                                        </button>

                                    )
                                )}

                            </div>

                        </div>



                        {/* ACTIVE RECORD INFORMATION */}
                        <div className="border-b border-gray-100 px-4 py-4 sm:px-6">

                            <div className="flex flex-col gap-1">

                                <h3 className="text-xl font-bold text-gray-900">
                                    {
                                        activeTabData.label
                                    }
                                </h3>

                                <p className="text-sm leading-6 text-gray-500">
                                    Review validated records
                                    based on the selected category
                                    and filters.
                                </p>

                            </div>

                        </div>



                       
                        {/* FILTERS - SAME GROUP AS TABLE */}
                        <div className="border-b border-gray-100 bg-gray-50/50 px-4 py-4 sm:px-6">

                            <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

    <div className="flex items-center gap-2">
        <Icon
            icon="mdi:filter-outline"
            width="18"
            className="text-green-700"
        />

        <p className="text-xs font-semibold uppercase tracking-[0.13em] text-gray-500">
            Filter Records
        </p>
    </div>

    <div className="flex flex-wrap items-center gap-2">

        <label
            htmlFor="monitoring-category"
            className="text-xs font-semibold text-gray-500"
        >
            Commodity Category
        </label>

        <select
            id="monitoring-category"
            value={category}
            onChange={(event) =>
                setCategory(event.target.value)
            }
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 sm:w-44"
        >
            <option value="">
                All Categories
            </option>

            {(filterOptions.categories ?? []).map((item) => (
                <option key={item} value={item}>
                    {item}
                </option>
            ))}
        </select>

    </div>

</div>

                            {/* DATE RANGE FILTERS */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                <div className="min-w-0">
                                    <label
                                        htmlFor="monitoring-date-from"
                                        className="mb-1.5 block text-xs font-semibold text-gray-500"
                                    >
                                        From Date
                                    </label>

                                    <input
                                        id="monitoring-date-from"
                                        type="date"
                                        value={dateFrom}
                                        max={dateTo || undefined}
                                        onChange={(event) => {
                                            setDateFrom(event.target.value)
                                            setDateError('')
                                        }}
                                        className="block w-full min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                                    />
                                </div>

                                <div className="min-w-0">
                                    <label
                                        htmlFor="monitoring-date-to"
                                        className="mb-1.5 block text-xs font-semibold text-gray-500"
                                    >
                                        To Date
                                    </label>

                                    <input
                                        id="monitoring-date-to"
                                        type="date"
                                        value={dateTo}
                                        min={dateFrom || undefined}
                                        onChange={(event) => {
                                            setDateTo(event.target.value)
                                            setDateError('')
                                        }}
                                        className="block w-full min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                                    />
                                </div>

                            </div>

                            {dateError && (
                                <p
                                    role="alert"
                                    className="mt-3 text-sm font-medium text-red-600"
                                >
                                    {dateError}
                                </p>
                            )}

                            {/* SEARCH AND ACTIONS */}
                            <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-end">

                                <div className="min-w-0 flex-1">
                                    <label
                                        htmlFor="monitoring-search"
                                        className="mb-1.5 block text-xs font-semibold text-gray-500"
                                    >
                                        Search Records
                                    </label>

                                    <div className="relative">
                                        <Icon
                                            icon="mdi:magnify"
                                            width="19"
                                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                        />

                                        <input
                                            id="monitoring-search"
                                            type="search"
                                            value={searchTerm}
                                            onChange={(event) =>
                                                setSearchTerm(event.target.value)
                                            }
                                            placeholder="Search crop, category, user..."
                                            className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:ring-2 focus:ring-green-100"
                                        />
                                    </div>
                                </div>

                                <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">

                                    <button
                                        type="button"
                                        onClick={applyFilters}
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800 sm:w-auto"
                                    >
                                        <Icon
                                            icon="mdi:calendar-check-outline"
                                            width="18"
                                        />
                                        Apply Filters
                                    </button>

                                    <button
                                        type="button"
                                        onClick={resetFilters}
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gray-100 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-200 sm:w-auto"
                                    >
                                        <Icon
                                            icon="mdi:filter-remove-outline"
                                            width="18"
                                        />
                                        Clear Filters
                                    </button>

                                </div>
                            </div>

                        </div>

                        <div className="p-4 sm:p-6">

                            {renderActiveTable()}

                        </div>

                    </section>



                    {/* DIRECTOR VIEW-ONLY INFORMATION */}
                    <section className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-4 text-sm leading-6 text-blue-800">

                        <div className="flex items-start gap-3">

                            <Icon
                                icon="mdi:information-outline"
                                width="21"
                                className="mt-0.5 shrink-0"
                            />


                            <p>
                                Production monitoring is
                                view-only for the Director.
                                Planting, harvest, mortality,
                                inventory, and crop pricing
                                records are maintained by the
                                authorized Crop Department and
                                Business Office users.
                                Quantities retain their recorded
                                units and are not combined across
                                incompatible units of
                                measurement.
                            </p>

                        </div>

                    </section>


                </div>

            </ManagementLayout>

        </>
    )
}