import { useMemo, useState } from 'react'
import { router } from '@inertiajs/react'
import { Icon } from '@iconify/react'

import ManagementSidebar from '../../components/ManagementSidebar'
import { cropHeadMenu } from '../../components/managementMenus'

export default function CropHeadReports({
    cropHead = {},
    reportStats = {},
    plantingSummary = [],
    harvestSummary = [],
    mortalitySummary = [],
    inventorySummary = [],
    filterOptions = {},
    filters = {},
}) {
    const [sidebarOpen, setSidebarOpen] = useState(false)

    const [selectedCategory, setSelectedCategory] = useState(
        filters.category ?? ''
    )

    const [activeReport, setActiveReport] = useState('planting')
    const [searchTerm, setSearchTerm] = useState('')

    const [dateFrom, setDateFrom] = useState(
        filters.date_from ?? ''
    )

    const [dateTo, setDateTo] = useState(
        filters.date_to ?? ''
    )

    const [dateError, setDateError] = useState('')

    const [cropId, setCropId] = useState(
        filters.crop_id ?? ''
    )

    const reportingPeriod =
        filters.date_from && filters.date_to
            ? `${filters.date_from} to ${filters.date_to}`
            : filters.date_from
                ? `From ${filters.date_from}`
                : filters.date_to
                    ? `Until ${filters.date_to}`
                    : 'All Dates'

    /*
    |--------------------------------------------------------------------------
    | FILTER OPTIONS
    |--------------------------------------------------------------------------
    */

    const filteredCrops = useMemo(() => {
        const crops = filterOptions.crops ?? []

        if (!selectedCategory) {
            return crops
        }

        return crops.filter(
            (crop) => crop.category === selectedCategory
        )
    }, [
        filterOptions.crops,
        selectedCategory,
    ])

    /*
    |--------------------------------------------------------------------------
    | FORMATTER
    |--------------------------------------------------------------------------
    */

    const formatQuantity = (value) =>
        Number(value ?? 0).toLocaleString(undefined, {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
        })

    /*
    |--------------------------------------------------------------------------
    | SERVER FILTERS
    |--------------------------------------------------------------------------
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
            '/crop-head/reports',
            {
                date_from: dateFrom,
                date_to: dateTo,
                category: selectedCategory,
                crop_id: cropId,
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
        setSelectedCategory('')
        setCropId('')
        setSearchTerm('')
        setDateError('')

        router.get(
            '/crop-head/reports',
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
    | REPORT TABS
    |--------------------------------------------------------------------------
    */

    const reportTabs = [
        {
            id: 'planting',
            label: 'Planting Summary',
            icon: 'mdi:sprout-outline',
            records: Number(
                reportStats.plantingRecords ?? 0
            ),
        },
        {
            id: 'harvest',
            label: 'Harvest Summary',
            icon: 'mdi:basket-outline',
            records: Number(
                reportStats.harvestRecords ?? 0
            ),
        },
        {
            id: 'mortality',
            label: 'Crop Mortality Summary',
            icon: 'mdi:alert-decagram-outline',
            records: Number(
                reportStats.mortalityRecords ?? 0
            ),
        },
        {
            id: 'inventory',
            label: 'Inventory Summary',
            icon: 'mdi:warehouse',
            records: Number(
                reportStats.inventoryMovements ?? 0
            ),
        },
    ]

    /*
    |--------------------------------------------------------------------------
    | ACTIVE REPORT DATA
    |--------------------------------------------------------------------------
    */

    const getActiveRecords = () => {
        switch (activeReport) {
            case 'harvest':
                return harvestSummary ?? []

            case 'mortality':
                return mortalitySummary ?? []

            case 'inventory':
                return inventorySummary ?? []

            default:
                return plantingSummary ?? []
        }
    }

    const filteredActiveRecords = useMemo(() => {
        const records = getActiveRecords()

        const keyword = searchTerm
            .trim()
            .toLowerCase()

        if (!keyword) {
            return records
        }

        return records.filter((item) =>
            [
                item.crop,
                item.category,
                item.unit,
                item.movement_type,
            ].some((value) =>
                String(value ?? '')
                    .toLowerCase()
                    .includes(keyword)
            )
        )
    }, [
        activeReport,
        plantingSummary,
        harvestSummary,
        mortalitySummary,
        inventorySummary,
        searchTerm,
    ])

    const getReportTitle = () => {
        const tab = reportTabs.find(
            (item) => item.id === activeReport
        )

        return tab?.label ?? 'Crop Production Report'
    }

    /*
    |--------------------------------------------------------------------------
    | CSV EXPORT
    |--------------------------------------------------------------------------
    */

    const escapeCsvValue = (value) => {
        const text = String(value ?? '')

        return `"${text.replaceAll('"', '""')}"`
    }

    const exportCsv = () => {
        const reportTitle = getReportTitle()

        const records = filteredActiveRecords

        const selectedCrop = (
            filterOptions.crops ?? []
        ).find(
            (crop) =>
                String(crop.id) ===
                String(filters.crop_id)
        )

        const rows = [
            [
                'AgriMonitor Crop Production Report',
            ],
            [
                'Report Type',
                reportTitle,
            ],
            [
                'Reporting Period',
                reportingPeriod,
            ],
            [
                'Commodity Category',
                filters.category || 'All Categories',
            ],
            [
                'Crop',
                selectedCrop?.name || 'All Crops',
            ],
            [
                'Prepared By',
                cropHead.name || 'Crop Department Head',
            ],
            [],
        ]

        if (activeReport === 'inventory') {
            rows.push([
                'Commodity Category',
                'Crop',
                'Movement Type',
                'Records',
                'Quantity',
                'Unit',
            ])

            records.forEach((item) => {
                rows.push([
                    item.category,
                    item.crop,
                    item.movement_type,
                    item.records,
                    item.quantity,
                    item.unit,
                ])
            })
        } else {
            rows.push([
                'Commodity Category',
                'Crop',
                'Records',
                'Quantity',
                'Unit',
            ])

            records.forEach((item) => {
                rows.push([
                    item.category,
                    item.crop,
                    item.records,
                    item.quantity,
                    item.unit,
                ])
            })
        }

        const csvContent = rows
            .map((row) =>
                row
                    .map(escapeCsvValue)
                    .join(',')
            )
            .join('\n')

        const blob = new Blob(
            [csvContent],
            {
                type: 'text/csv;charset=utf-8;',
            }
        )

        const url = URL.createObjectURL(blob)

        const link = document.createElement('a')

        link.href = url

        link.download =
            `crop-production-${activeReport}-report.csv`

        document.body.appendChild(link)

        link.click()

        document.body.removeChild(link)

        URL.revokeObjectURL(url)
    }

    /*
    |--------------------------------------------------------------------------
    | PRINT
    |--------------------------------------------------------------------------
    */

    const printReport = () => {
        window.print()
    }

    return (
        <div className="flex min-h-screen w-full min-w-0 overflow-x-hidden bg-[#f6faf6] text-gray-800">

            {/* PRINT STYLE */}
            <style>
                {`
                    @media print {
                        @page {
                            size: landscape;
                            margin: 12mm;
                        }

                        .no-print {
                            display: none !important;
                        }

                        aside {
                            display: none !important;
                        }

                        main {
                            margin-left: 0 !important;
                            width: 100% !important;
                            min-width: 0 !important;
                        }

                        .print-section {
                            border: none !important;
                            box-shadow: none !important;
                            overflow: visible !important;
                        }

                        .print-table-container {
                            max-height: none !important;
                            overflow: visible !important;
                        }

                        .print-table-container table {
                            min-width: 0 !important;
                            width: 100% !important;
                        }

                        .print-table-container thead {
                            position: static !important;
                            display: table-header-group;
                        }

                        .print-table-container tr {
                            break-inside: avoid;
                        }

                        body {
                            background: white !important;
                        }
                    }
                `}
            </style>

            {/* MOBILE OVERLAY */}
            {sidebarOpen && (
                <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close navigation menu"
                    className="no-print fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
                />
            )}

            {/* SHARED SIDEBAR */}
            <ManagementSidebar
                user={cropHead}
                role="Crop Department Head"
                subtitle="Crop Department"
                menuTitle="Crop Head Menu"
                activePage="reports"
                menuItems={cropHeadMenu}
                storageKey="agrimonitor-crop-head-sidebar-scroll"
                sidebarOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            {/* MAIN */}
            <main className="min-h-screen min-w-0 flex-1 lg:ml-[280px]">

                {/* MOBILE HEADER */}
                <div className="no-print sticky top-0 z-30 flex h-16 min-w-0 items-center gap-3 border-b border-green-100 bg-white/95 px-4 backdrop-blur lg:hidden">

                    <button
                        type="button"
                        onClick={() => setSidebarOpen(true)}
                        aria-label="Open navigation menu"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700 transition hover:bg-green-100"
                    >
                        <Icon
                            icon="mdi:menu"
                            width="24"
                        />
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
                            Crop Production Reports
                        </p>

                    </div>
                </div>

                {/* PAGE BODY */}
                <div className="w-full min-w-0 space-y-6 px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">

                    {/* HERO */}
                    <section className="no-print relative min-w-0 overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7">

                        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[38px] border-white/5" />

                        <div className="relative max-w-3xl">

                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">

                                <Icon
                                    icon="mdi:file-chart-outline"
                                    width="17"
                                    className="shrink-0"
                                />

                                Production Reporting

                            </div>

                            <h1 className="mt-4 break-words text-2xl font-bold sm:text-3xl">
                                Crop Production Reports
                            </h1>

                            <p className="mt-2 text-sm leading-6 text-green-100 sm:text-base">
                                Generate planting, harvest,
                                crop mortality, and inventory
                                summaries from validated
                                AgriMonitor records.
                            </p>

                        </div>

                    </section>

                                        {/* OFFICIAL REPORT HEADER */}
                    <section className="print-section min-w-0 rounded-3xl border border-green-100 bg-white p-4 shadow-sm sm:p-6">

                        <div className="flex min-w-0 flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">

                            <div className="min-w-0">

                                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-700">
                                    Official Crop Production Report
                                </p>

                                <h2 className="mt-2 break-words text-xl font-bold text-gray-900 sm:text-2xl">
                                    {getReportTitle()}
                                </h2>

                                <div className="mt-3 flex min-w-0 flex-col gap-x-6 gap-y-2 break-words text-sm text-gray-500 sm:flex-row sm:flex-wrap">

                                    <span>
                                        Prepared By:{' '}
                                        <strong className="text-gray-700">
                                            {cropHead.name ||
                                                'Crop Department Head'}
                                        </strong>
                                    </span>

                                    <span>
                                        Reporting Period:{' '}
                                        <strong className="text-gray-700">
                                            {reportingPeriod}
                                        </strong>
                                    </span>

                                    <span>
                                        Generated:{' '}
                                        <strong className="text-gray-700">
                                            {new Date().toLocaleDateString(
                                                undefined,
                                                {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric',
                                                }
                                            )}
                                        </strong>
                                    </span>

                                </div>

                            </div>

                            <div className="no-print flex shrink-0 flex-col gap-2 sm:flex-row">

                                <button
                                    type="button"
                                    onClick={exportCsv}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-green-600 bg-white px-4 py-3 text-sm font-semibold text-green-700 transition hover:bg-green-50 sm:w-auto"
                                >

                                    <Icon
                                        icon="mdi:file-delimited-outline"
                                        width="19"
                                        className="shrink-0"
                                    />

                                    Export CSV

                                </button>

                                <button
                                    type="button"
                                    onClick={printReport}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-800 sm:w-auto"
                                >

                                    <Icon
                                        icon="mdi:printer-outline"
                                        width="19"
                                        className="shrink-0"
                                    />

                                    Print / Save as PDF

                                </button>

                            </div>

                        </div>

                    </section>

                    {/* FILTERS */}
                    <section className="no-print min-w-0 overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

                        <div className="border-b border-green-100 bg-gradient-to-r from-green-50 via-emerald-50/50 to-white px-4 py-5 sm:px-6">

                            <div className="flex min-w-0 items-start gap-3">

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-100 text-green-700">

                                    <Icon
                                        icon="mdi:filter-outline"
                                        width="24"
                                    />

                                </div>

                                <div className="min-w-0">

                                    <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
                                        Report Filters
                                    </h2>

                                    <p className="mt-1 text-sm leading-6 text-gray-500">
                                        Refine the report by date range,
                                        commodity category, or crop.
                                    </p>

                                </div>

                            </div>

                        </div>

                        <div className="min-w-0 p-4 sm:p-6">

                            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">

                                {/* FROM DATE */}
                                <FilterField label="From Date">

                                    <input
                                        type="date"
                                        value={dateFrom}
                                        max={dateTo || undefined}
                                        onChange={(event) => {
                                            setDateFrom(event.target.value)
                                            setDateError('')
                                        }}
                                        className="block w-full min-w-0 max-w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100 sm:text-sm"
                                    />

                                </FilterField>

                                {/* TO DATE */}
                                <FilterField label="To Date">

                                    <input
                                        type="date"
                                        value={dateTo}
                                        min={dateFrom || undefined}
                                        onChange={(event) => {
                                            setDateTo(event.target.value)
                                            setDateError('')
                                        }}
                                        className="block w-full min-w-0 max-w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100 sm:text-sm"
                                    />

                                </FilterField>

                                {/* CATEGORY */}
                                <FilterField label="Commodity Category">

                                    <select
                                        value={selectedCategory}
                                        onChange={(event) => {
                                            setSelectedCategory(event.target.value)
                                            setCropId('')
                                        }}
                                        className="w-full min-w-0 max-w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100 sm:text-sm"
                                    >

                                        <option value="">
                                            All Categories
                                        </option>

                                        {(filterOptions.categories ?? []).map(
                                            (category) => (

                                                <option
                                                    key={category}
                                                    value={category}
                                                >
                                                    {category}
                                                </option>

                                            )
                                        )}

                                    </select>

                                </FilterField>

                                {/* CROP */}
                                <FilterField label="Crop">

                                    <select
                                        value={cropId}
                                        onChange={(event) =>
                                            setCropId(event.target.value)
                                        }
                                        className="w-full min-w-0 max-w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100 sm:text-sm"
                                    >

                                        <option value="">
                                            All Crops
                                        </option>

                                        {filteredCrops.map((crop) => (

                                            <option
                                                key={crop.id}
                                                value={crop.id}
                                            >
                                                {crop.name}
                                            </option>

                                        ))}

                                    </select>

                                </FilterField>

                            </div>

                            {dateError && (

                                <p className="mt-2 break-words text-sm text-red-600">
                                    {dateError}
                                </p>

                            )}

                            <div className="mt-4 flex flex-col justify-end gap-2 sm:flex-row sm:flex-wrap">

                                <button
                                    type="button"
                                    onClick={applyFilters}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800 sm:w-auto"
                                >

                                    <Icon
                                        icon="mdi:calendar-check"
                                        width="18"
                                        className="shrink-0"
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
                                        className="shrink-0"
                                    />

                                    Clear Filters

                                </button>

                            </div>

                        </div>

                    </section>

                    {/* SUMMARY CARDS */}
                    <section className="no-print grid min-w-0 grid-cols-1 gap-3 min-[360px]:grid-cols-2 xl:grid-cols-4 sm:gap-4">

                        <StatCard
                            title="Planting Records"
                            value={reportStats.plantingRecords}
                            subtitle="Validated planting records"
                            icon="mdi:sprout-outline"
                            iconClass="text-green-700"
                            backgroundClass="bg-green-50"
                        />

                        <StatCard
                            title="Harvest Records"
                            value={reportStats.harvestRecords}
                            subtitle="Validated harvest records"
                            icon="mdi:basket-outline"
                            iconClass="text-orange-700"
                            backgroundClass="bg-orange-50"
                        />

                        <StatCard
                            title="Mortality Records"
                            value={reportStats.mortalityRecords}
                            subtitle="Validated crop mortality records"
                            icon="mdi:alert-decagram-outline"
                            iconClass="text-red-700"
                            backgroundClass="bg-red-50"
                        />

                        <StatCard
                            title="Inventory Movements"
                            value={reportStats.inventoryMovements}
                            subtitle="Recorded inventory movement records"
                            icon="mdi:warehouse"
                            iconClass="text-blue-700"
                            backgroundClass="bg-blue-50"
                        />

                    </section>

                    {/* REPORT TABS */}
                    <section className="no-print w-full min-w-0 max-w-full overflow-hidden rounded-3xl border border-green-100 bg-white p-3 shadow-sm sm:p-4">

                        <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 2xl:grid-cols-4">

                            {reportTabs.map((tab) => (

                                <button
                                    type="button"
                                    key={tab.id}
                                    onClick={() => {
                                        setActiveReport(tab.id)
                                        setSearchTerm('')
                                    }}
                                    className={`flex w-full min-w-0 items-center gap-2 rounded-xl px-3 py-3 text-left text-sm font-semibold transition sm:px-4 ${
                                        activeReport === tab.id
                                            ? 'bg-green-700 text-white shadow-sm'
                                            : 'bg-green-50 text-green-800 hover:bg-green-100'
                                    }`}
                                >

                                    <Icon
                                        icon={tab.icon}
                                        width="19"
                                        className="shrink-0"
                                    />

                                    <span className="min-w-0 flex-1 break-words">
                                        {tab.label}
                                    </span>

                                    <span
                                        className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${
                                            activeReport === tab.id
                                                ? 'bg-white/20 text-white'
                                                : 'bg-white text-green-700'
                                        }`}
                                    >
                                        {tab.records}
                                    </span>

                                </button>

                            ))}

                        </div>

                    </section>

                    {/* SELECTED REPORT */}
                    <section className="print-section w-full min-w-0 max-w-full overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

                        <div className="border-b border-green-100 bg-gradient-to-r from-green-50 to-white p-4 sm:p-6">

                            <div className="flex min-w-0 flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">

                                <div className="min-w-0">

                                    <h2 className="break-words text-lg font-bold text-gray-900 sm:text-xl">
                                        {getReportTitle()}
                                    </h2>

                                    <p className="mt-1 text-sm leading-6 text-gray-500">
                                        Summary generated from
                                        validated operational records
                                        matching the selected filters.
                                    </p>

                                </div>

                                <div className="no-print w-full min-w-0 xl:max-w-sm">

                                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Search Report
                                    </label>

                                    <div className="relative min-w-0">

                                        <Icon
                                            icon="mdi:magnify"
                                            width="19"
                                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                        />

                                        <input
                                            type="search"
                                            value={searchTerm}
                                            onChange={(event) =>
                                                setSearchTerm(event.target.value)
                                            }
                                            placeholder="Search crop, category, unit..."
                                            className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-base outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100 sm:text-sm"
                                        />

                                    </div>

                                </div>

                            </div>

                        </div>

                        <div className="min-w-0 p-3 sm:p-6">

                            {/* MOBILE TABLE GUIDE */}
                            <div className="no-print mb-3 flex items-center gap-2 rounded-xl bg-green-50 px-3 py-2 text-xs text-green-700 xl:hidden">

                                <Icon
                                    icon="mdi:swap-horizontal"
                                    width="18"
                                    className="shrink-0"
                                />

                                Swipe horizontally to view all columns.

                            </div>

                            {activeReport === 'inventory' ? (

                                <InventoryReportTable
                                    records={filteredActiveRecords}
                                    formatQuantity={formatQuantity}
                                />

                            ) : (

                                <StandardReportTable
                                    records={filteredActiveRecords}
                                    formatQuantity={formatQuantity}
                                    emptyMessage={`No ${getReportTitle().toLowerCase()} records match the selected filters.`}
                                />

                            )}

                        </div>

                    </section>

                    {/* UNIT NOTE */}
                    <section className="no-print min-w-0 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-4 text-sm leading-6 text-blue-900">

                        <div className="flex min-w-0 items-start gap-3">

                            <Icon
                                icon="mdi:information-outline"
                                width="21"
                                className="mt-0.5 shrink-0 text-blue-700"
                            />

                            <p className="min-w-0 break-words">
                                Quantities are kept separate
                                according to their recorded unit
                                of measurement. AgriMonitor does
                                not combine incompatible units
                                such as kilograms, pieces, nuts,
                                or other crop-specific units
                                into one total quantity.
                            </p>

                        </div>

                    </section>

                </div>

            </main>

        </div>
    )
}

/*
|--------------------------------------------------------------------------
| FILTER FIELD
|--------------------------------------------------------------------------
*/

function FilterField({
    label,
    children,
}) {
    return (
        <div className="w-full min-w-0">

            <label className="mb-1.5 block break-words text-sm font-semibold text-gray-700">
                {label}
            </label>

            {children}

        </div>
    )
}

/*
|--------------------------------------------------------------------------
| STAT CARD
|--------------------------------------------------------------------------
*/

function StatCard({
    title,
    value,
    subtitle,
    icon,
    iconClass,
    backgroundClass,
}) {
    return (
        <div className="min-w-0 rounded-3xl border border-green-100 bg-white p-3 shadow-sm sm:p-5">

            <div className="flex min-w-0 items-start justify-between gap-2 sm:gap-3">

                <div className="min-w-0 flex-1">

                    <p className="break-words text-xs font-medium text-gray-500 sm:text-sm">
                        {title}
                    </p>

                    <h3
                        className={`mt-2 break-words text-xl font-bold sm:text-2xl ${iconClass}`}
                    >
                        {Number(value ?? 0).toLocaleString()}
                    </h3>

                    <p className="mt-1 break-words text-xs leading-5 text-gray-400">
                        {subtitle}
                    </p>

                </div>

                <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 sm:rounded-2xl ${backgroundClass}`}
                >

                    <Icon
                        icon={icon}
                        width="23"
                        className={iconClass}
                    />

                </div>

            </div>

        </div>
    )
}

/*
|--------------------------------------------------------------------------
| STANDARD REPORT TABLE
|--------------------------------------------------------------------------
*/

function StandardReportTable({
    records = [],
    emptyMessage,
    formatQuantity,
}) {
    return (
        <div className="print-table-container max-h-[42rem] w-full min-w-0 max-w-full overflow-auto rounded-2xl border border-gray-200">

            <table className="w-full min-w-[720px] text-sm">

                <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

                    <tr>

                        <th className="px-4 py-3 text-left font-semibold">
                            Commodity Category
                        </th>

                        <th className="px-4 py-3 text-left font-semibold">
                            Crop
                        </th>

                        <th className="px-4 py-3 text-right font-semibold">
                            Records
                        </th>

                        <th className="px-4 py-3 text-right font-semibold">
                            Quantity
                        </th>

                        <th className="px-4 py-3 text-left font-semibold">
                            Unit
                        </th>

                    </tr>

                </thead>

                <tbody>

                    {records.length > 0 ? (

                        records.map((item, index) => (

                            <tr
                                key={`${item.crop_id}-${item.unit}-${index}`}
                                className="border-b border-gray-100 transition hover:bg-green-50/40"
                            >

                                <td className="px-4 py-4 text-gray-600">
                                    {item.category || '—'}
                                </td>

                                <td className="px-4 py-4 font-semibold text-gray-800">
                                    {item.crop}
                                </td>

                                <td className="whitespace-nowrap px-4 py-4 text-right">
                                    {Number(
                                        item.records ?? 0
                                    ).toLocaleString()}
                                </td>

                                <td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-gray-800">
                                    {formatQuantity(item.quantity)}
                                </td>

                                <td className="whitespace-nowrap px-4 py-4 text-gray-500">
                                    {item.unit || 'Unspecified'}
                                </td>

                            </tr>

                        ))

                    ) : (

                        <tr>

                            <td
                                colSpan="5"
                                className="px-4 py-14 text-center"
                            >

                                <Icon
                                    icon="mdi:file-search-outline"
                                    width="30"
                                    className="mx-auto text-gray-300"
                                />

                                <p className="mt-3 text-sm font-medium text-gray-500">
                                    {emptyMessage}
                                </p>

                            </td>

                        </tr>

                    )}

                </tbody>

            </table>

        </div>
    )
}

/*
|--------------------------------------------------------------------------
| INVENTORY REPORT TABLE
|--------------------------------------------------------------------------
*/

function InventoryReportTable({
    records = [],
    formatQuantity,
}) {
    const movementClass = (type) => {
        if (String(type).toUpperCase() === 'IN') {
            return 'bg-green-50 text-green-700'
        }

        if (String(type).toUpperCase() === 'RETURN') {
            return 'bg-blue-50 text-blue-700'
        }

        if (String(type).toUpperCase() === 'OUT') {
            return 'bg-red-50 text-red-700'
        }

        return 'bg-gray-50 text-gray-700'
    }

    return (
        <div className="print-table-container max-h-[42rem] w-full min-w-0 max-w-full overflow-auto rounded-2xl border border-gray-200">

            <table className="w-full min-w-[850px] text-sm">

                <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

                    <tr>

                        <th className="px-4 py-3 text-left font-semibold">
                            Commodity Category
                        </th>

                        <th className="px-4 py-3 text-left font-semibold">
                            Crop
                        </th>

                        <th className="px-4 py-3 text-left font-semibold">
                            Movement Type
                        </th>

                        <th className="px-4 py-3 text-right font-semibold">
                            Records
                        </th>

                        <th className="px-4 py-3 text-right font-semibold">
                            Quantity
                        </th>

                        <th className="px-4 py-3 text-left font-semibold">
                            Unit
                        </th>

                    </tr>

                </thead>

                <tbody>

                    {records.length > 0 ? (

                        records.map((item, index) => (

                            <tr
                                key={`${item.crop_id}-${item.movement_type}-${item.unit}-${index}`}
                                className="border-b border-gray-100 transition hover:bg-green-50/40"
                            >

                                <td className="px-4 py-4 text-gray-600">
                                    {item.category || '—'}
                                </td>

                                <td className="px-4 py-4 font-semibold text-gray-800">
                                    {item.crop}
                                </td>

                                <td className="px-4 py-4">

                                    <span
                                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${movementClass(
                                            item.movement_type
                                        )}`}
                                    >
                                        {item.movement_type}
                                    </span>

                                </td>

                                <td className="whitespace-nowrap px-4 py-4 text-right">
                                    {Number(
                                        item.records ?? 0
                                    ).toLocaleString()}
                                </td>

                                <td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-gray-800">
                                    {formatQuantity(item.quantity)}
                                </td>

                                <td className="whitespace-nowrap px-4 py-4 text-gray-500">
                                    {item.unit || 'Unspecified'}
                                </td>

                            </tr>

                        ))

                    ) : (

                        <tr>

                            <td
                                colSpan="6"
                                className="px-4 py-14 text-center"
                            >

                                <Icon
                                    icon="mdi:warehouse-off"
                                    width="30"
                                    className="mx-auto text-gray-300"
                                />

                                <p className="mt-3 text-sm font-medium text-gray-500">
                                    No inventory summary records match the selected filters.
                                </p>

                            </td>

                        </tr>

                    )}

                </tbody>

            </table>

        </div>
    )
}