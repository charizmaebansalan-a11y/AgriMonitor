import {
    useMemo,
    useState,
} from 'react'

import { Icon } from '@iconify/react'
import { router } from '@inertiajs/react'

import ManagementLayout from '../../components/ManagementLayout'
import { businessOfficeMenu } from '../../components/managementMenus'


export default function BusinessHeadReports({
    businessHead = {},
    reportStats = {},
    harvestValueSummary = [],
    cropPricingSummary = [],
    inventoryPriceSummary = [],
    filterOptions = {},
    filters = {},
}) {
    const [category, setCategory] =
        useState(
            filters.category ?? ''
        )

    const [
        activeReport,
        setActiveReport,
    ] = useState('harvest')

    const [search, setSearch] =
    useState('')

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
    | FILTERED CROP OPTIONS
    |--------------------------------------------------------------------------
    */

    const filteredCrops =
        useMemo(() => {
            const crops =
                filterOptions.crops ??
                []

            if (!category) {
                return crops
            }

            return crops.filter(
                (crop) =>
                    crop.category ===
                    category
            )
        }, [
            filterOptions.crops,
            category,
        ])


    /*
    |--------------------------------------------------------------------------
    | SEARCHED REPORT DATA
    |--------------------------------------------------------------------------
    */

    const searchedHarvest =
        useMemo(
            () =>
                filterRecords(
                    harvestValueSummary,
                    search
                ),
            [
                harvestValueSummary,
                search,
            ]
        )


    const searchedPricing =
        useMemo(
            () =>
                filterRecords(
                    cropPricingSummary,
                    search
                ),
            [
                cropPricingSummary,
                search,
            ]
        )


    const searchedInventory =
        useMemo(
            () =>
                filterRecords(
                    inventoryPriceSummary,
                    search
                ),
            [
                inventoryPriceSummary,
                search,
            ]
        )


    /*
    |--------------------------------------------------------------------------
    | REPORT INFORMATION
    |--------------------------------------------------------------------------
    */

    const activeReportInfo =
        useMemo(() => {
            if (
                activeReport ===
                'pricing'
            ) {
                return {
                    title:
                        'Crop Pricing Summary',

                    subtitle:
                        'Review the latest, average, minimum, and maximum recorded prices for each crop.',

                    icon:
                        'mdi:cash-multiple',

                    count:
                        searchedPricing.length,
                }
            }


            if (
                activeReport ===
                'inventory'
            ) {
                return {
                    title:
                        'Inventory Price Summary',

                    subtitle:
                        'Review inventory IN, OUT, and RETURN movements with their estimated monetary values.',

                    icon:
                        'mdi:warehouse',

                    count:
                        searchedInventory.length,
                }
            }


            return {
                title:
                    'Harvest Value Summary',

                subtitle:
                    'Review validated harvest quantities with their applicable crop prices and estimated monetary values.',

                icon:
                    'mdi:basket-check-outline',

                count:
                    searchedHarvest.length,
            }
        }, [
            activeReport,
            searchedHarvest.length,
            searchedInventory.length,
            searchedPricing.length,
        ])


    /*
    |--------------------------------------------------------------------------
    | SERVER FILTERS
    |--------------------------------------------------------------------------
    */

    const applyFilters = () => {
    if (dateFrom && dateTo && dateFrom > dateTo) {
        setDateError('From Date cannot be later than To Date.')
        return
    }

    setDateError('')

    router.get(
        '/business-head/reports',
        {
            date_from: dateFrom,
            date_to: dateTo,
            category: category,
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
    setCategory('')
    setCropId('')
    setSearch('')
    setDateError('')

    router.get(
        '/business-head/reports',
        {
            date_from: '',
            date_to: '',
            category: '',
            crop_id: '',
        },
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

    const formatMoney =
        (value) => {
            if (
                value === null ||
                value === undefined
            ) {
                return 'Not Available'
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


    const formatQuantity =
        (value) =>
            Number(
                value ?? 0
            ).toLocaleString(
                undefined,
                {
                    minimumFractionDigits:
                        0,

                    maximumFractionDigits:
                        2,
                }
            )


    /*
    |--------------------------------------------------------------------------
    | CSV EXPORT
    |--------------------------------------------------------------------------
    */

    const escapeCsvValue =
        (value) => {
            const text =
                String(
                    value ?? ''
                )

            return `"${text.replaceAll(
                '"',
                '""'
            )}"`
        }


    const exportCsv =
        () => {
            const selectedCrop =
                filterOptions.crops?.find(
                    (crop) =>
                        String(
                            crop.id
                        ) ===
                        String(
                            filters.crop_id
                        )
                )


            const rows = [
                [
                    'Business Office Head Pricing and Production Reports',
                ],

                [
    'Reporting Period',
    reportingPeriod,
],

                [
                    'Category',
                    filters.category ||
                        'All Categories',
                ],

                [
                    'Crop',
                    selectedCrop?.name ||
                        'All Crops',
                ],

                [],

                [
                    'HARVEST VALUE SUMMARY',
                ],

                [
                    'Commodity Category',
                    'Crop',
                    'Harvest Records',
                    'Harvest Quantity',
                    'Unit',
                    'Estimated Harvest Value',
                    'Average Value per Unit',
                    'Pricing Coverage',
                ],

                ...harvestValueSummary.map(
                    (item) => [
                        item.category,
                        item.crop,
                        item.record_count,
                        item.quantity,
                        item.unit,
                        item.value ?? '',
                        item.average_value_per_unit ??
                            '',
                        item.pricing_status,
                    ]
                ),

                [],

                [
                    'CROP PRICING SUMMARY',
                ],

                [
                    'Commodity Category',
                    'Crop',
                    'Unit',
                    'Price Records',
                    'Latest Effective Period',
                    'Latest Price',
                    'Average Price',
                    'Minimum Price',
                    'Maximum Price',
                ],

                ...cropPricingSummary.map(
                    (item) => [
                        item.category,
                        item.crop,
                        item.unit,
                        item.price_records,
                        item.latest_period,
                        item.latest_price,
                        item.average_price,
                        item.minimum_price,
                        item.maximum_price,
                    ]
                ),

                [],

                [
                    'INVENTORY PRICE SUMMARY',
                ],

                [
                    'Commodity Category',
                    'Crop',
                    'Movement Type',
                    'Movement Records',
                    'Quantity',
                    'Unit',
                    'Estimated Movement Value',
                    'Records Without Price',
                ],

                ...inventoryPriceSummary.map(
                    (item) => [
                        item.category,
                        item.crop,
                        item.movement_type,
                        item.record_count,
                        item.quantity,
                        item.unit,
                        item.movement_value ??
                            '',
                        item.unpriced_records,
                    ]
                ),
            ]


            const csvContent =
                rows
                    .map(
                        (row) =>
                            row
                                .map(
                                    escapeCsvValue
                                )
                                .join(',')
                    )
                    .join('\n')


            const blob =
                new Blob(
                    [
                        '\uFEFF' +
                            csvContent,
                    ],
                    {
                        type:
                            'text/csv;charset=utf-8;',
                    }
                )


            const url =
                URL.createObjectURL(
                    blob
                )


            const link =
                document.createElement(
                    'a'
                )

            link.href =
                url

            link.download =
    `business-office-reports-${filters.date_from || 'all'}_to_${filters.date_to || 'all'}.csv`

            document.body.appendChild(
                link
            )

            link.click()

            document.body.removeChild(
                link
            )

            URL.revokeObjectURL(
                url
            )
        }


    const printReport =
        () => {
            window.print()
        }


    return (
        <ManagementLayout
            user={
                businessHead
            }
            role="Business Office Head"
            subtitle="Business Office"
            menuTitle="Business Office Menu"
            activePage="reports"
            menuItems={
                businessOfficeMenu
            }
            storageKey="agrimonitor-business-head-sidebar-scroll"
        >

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

                        .print-section {
                            border: none !important;
                            box-shadow: none !important;
                        }

                        .print-table-container {
                            max-height: none !important;
                            overflow: visible !important;
                        }

                        body {
                            background: white !important;
                        }
                    }
                `}
            </style>


            <div className="space-y-6">


                {/* HERO */}
                <section className="no-print relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7">

                    <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[38px] border-white/5" />


                    <div className="pointer-events-none absolute right-8 top-5 opacity-[0.08]">

                        <Icon
                            icon="mdi:file-chart-outline"
                            width="175"
                        />

                    </div>


                    <div className="relative z-10 max-w-3xl">

                        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">

                            <Icon
                                icon="mdi:file-document-outline"
                                width="17"
                            />

                            Pricing & Production Reports

                        </div>


                        <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
                            Business Office Reports
                        </h1>


                        <p className="mt-2 max-w-3xl text-sm leading-6 text-green-100 sm:text-base">
                            Generate harvest value,
                            crop pricing, and inventory
                            price summaries from validated
                            production and pricing records.
                        </p>

                    </div>

                </section>



                {/* REPORT INFORMATION */}
                <section className="print-section overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

                    <div className="flex flex-col gap-5 p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between">

                        <div>

                            <p className="text-xs font-semibold uppercase tracking-[0.17em] text-green-700">
                                Official Business Report
                            </p>


                            <h2 className="mt-1 text-xl font-bold text-gray-900 sm:text-2xl">
                                Pricing and Production Summary
                            </h2>


                            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-500">

                                <span>
    Reporting Period:{' '}

    <strong className="text-gray-700">
        {reportingPeriod}
    </strong>
</span>


                                <span>
                                    Prepared By:{' '}

                                    <strong className="text-gray-700">
                                        {businessHead.name ||
                                            'Business Office Head'}
                                    </strong>
                                </span>


                                <span>
                                    Generated:{' '}

                                    <strong className="text-gray-700">
                                        {new Date().toLocaleDateString(
                                            undefined,
                                            {
                                                year:
                                                    'numeric',

                                                month:
                                                    'long',

                                                day:
                                                    'numeric',
                                            }
                                        )}
                                    </strong>
                                </span>

                            </div>

                        </div>


                        <div className="no-print flex flex-col gap-2 sm:flex-row">

                            <button
                                type="button"
                                onClick={
                                    exportCsv
                                }
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-green-600 bg-white px-4 py-2.5 text-sm font-semibold text-green-700 transition hover:bg-green-50"
                            >

                                <Icon
                                    icon="mdi:file-delimited-outline"
                                    width="18"
                                />

                                Export CSV

                            </button>


                            <button
                                type="button"
                                onClick={
                                    printReport
                                }
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800"
                            >

                                <Icon
                                    icon="mdi:printer-outline"
                                    width="18"
                                />

                                Print / Save as PDF

                            </button>

                        </div>

                    </div>

                </section>



                {/* FILTERS */}
<section className="no-print rounded-3xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">

    <div className="mb-4">
        <div className="flex items-center gap-2">
            <Icon
                icon="mdi:filter-variant"
                width="20"
                className="text-green-700"
            />

            <h2 className="text-lg font-bold text-gray-900">
                Report Filters
            </h2>
        </div>

        <p className="mt-1 text-sm text-gray-500">
            Filter all three report summaries by date range,
            commodity category, or crop.
        </p>
    </div>

    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

        <label className="block min-w-0">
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
                className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />
        </label>

        <label className="block min-w-0">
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
                className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />
        </label>

        <label className="block min-w-0">
            <span className="mb-2 block text-sm font-medium text-gray-600">
                Commodity Category
            </span>

            <select
                value={category}
                onChange={(event) => {
                    setCategory(event.target.value)
                    setCropId('')
                }}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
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
        </label>

        <label className="block min-w-0">
            <span className="mb-2 block text-sm font-medium text-gray-600">
                Crop
            </span>

            <select
                value={cropId}
                onChange={(event) =>
                    setCropId(event.target.value)
                }
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
            >
                <option value="">
                    All Crops
                </option>

                {filteredCrops.map((crop) => (
                    <option key={crop.id} value={crop.id}>
                        {crop.name}
                    </option>
                ))}
            </select>
        </label>

    </div>

    {dateError && (
        <p className="mt-2 text-sm text-red-600">
            {dateError}
        </p>
    )}

    <div className="mt-4 flex flex-wrap justify-end gap-2">

        <button
            type="button"
            onClick={applyFilters}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-sm font-semibold text-white hover:bg-green-800"
        >
            <Icon
                icon="mdi:calendar-check"
                width="19"
            />
            Apply Filters
        </button>

        <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-100 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-200"
        >
            <Icon
                icon="mdi:filter-off-outline"
                width="19"
            />
            Clear Filters
        </button>

    </div>

</section>

                {/* REPORT MODULE */}
                <section className="print-section overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">


                    {/* REPORT TYPE */}
                    <div className="no-print border-b border-gray-100 p-4 sm:p-6">

                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">
                            Report Type
                        </p>


                        <h2 className="mt-1 text-xl font-bold text-gray-900">
                            Pricing and Production Reports
                        </h2>


                        <div className="mt-5 grid grid-cols-1 gap-2 md:grid-cols-3">

                            <ReportTab
                                active={
                                    activeReport ===
                                    'harvest'
                                }
                                icon="mdi:basket-check-outline"
                                label="Harvest Value Summary"
                                count={
                                    harvestValueSummary.length
                                }
                                onClick={() => {
                                    setActiveReport(
                                        'harvest'
                                    )

                                    setSearch(
                                        ''
                                    )
                                }}
                            />


                            <ReportTab
                                active={
                                    activeReport ===
                                    'pricing'
                                }
                                icon="mdi:cash-multiple"
                                label="Crop Pricing Summary"
                                count={
                                    cropPricingSummary.length
                                }
                                onClick={() => {
                                    setActiveReport(
                                        'pricing'
                                    )

                                    setSearch(
                                        ''
                                    )
                                }}
                            />


                            <ReportTab
                                active={
                                    activeReport ===
                                    'inventory'
                                }
                                icon="mdi:warehouse"
                                label="Inventory Price Summary"
                                count={
                                    inventoryPriceSummary.length
                                }
                                onClick={() => {
                                    setActiveReport(
                                        'inventory'
                                    )

                                    setSearch(
                                        ''
                                    )
                                }}
                            />

                        </div>

                    </div>



                    {/* SUMMARY CARDS */}
                    <div className="border-b border-gray-100 bg-gray-50/50 p-4 sm:p-6">

                        {activeReport ===
                            'harvest' && (

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                                <MiniStat
                                    title="Validated Harvest Records"
                                    value={
                                        reportStats.validatedHarvestRecords ??
                                        0
                                    }
                                    icon="mdi:basket-check-outline"
                                />


                                <MiniStat
                                    title="Total Harvest Value"
                                    value={formatMoney(
                                        reportStats.totalHarvestValue ??
                                            0
                                    )}
                                    icon="mdi:cash-check"
                                />


                                <MiniStat
                                    title="Records Without Price"
                                    value={
                                        reportStats.harvestRecordsWithoutPrice ??
                                        0
                                    }
                                    icon="mdi:tag-off-outline"
                                />

                            </div>

                        )}


                        {activeReport ===
                            'pricing' && (

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                <MiniStat
                                    title="Pricing Records"
                                    value={
                                        reportStats.pricingRecordCount ??
                                        0
                                    }
                                    icon="mdi:cash-multiple"
                                />


                                <MiniStat
                                    title="Crops with Pricing"
                                    value={
                                        reportStats.pricedCropCount ??
                                        0
                                    }
                                    icon="mdi:sprout-outline"
                                />

                            </div>

                        )}


                        {activeReport ===
                            'inventory' && (

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                                <MiniStat
                                    title="Inventory Movement Records"
                                    value={
                                        reportStats.inventoryRecordCount ??
                                        0
                                    }
                                    icon="mdi:warehouse"
                                />


                                <MiniStat
                                    title="Estimated Movement Value"
                                    value={formatMoney(
                                        reportStats.totalInventoryMovementValue ??
                                            0
                                    )}
                                    icon="mdi:cash-multiple"
                                />


                                <MiniStat
                                    title="Records Without Price"
                                    value={
                                        reportStats.inventoryRecordsWithoutPrice ??
                                        0
                                    }
                                    icon="mdi:tag-off-outline"
                                />

                            </div>

                        )}

                    </div>



 {/* ACTIVE REPORT HEADER + SEARCH */}
<div className="border-b border-gray-100 bg-white p-4 sm:p-6">

    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

        {/* REPORT INFO */}
        <div className="flex min-w-0 items-start gap-3">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-50 text-green-700">
                <Icon
                    icon={activeReportInfo.icon}
                    width="23"
                />
            </div>


            <div className="min-w-0">

                <h3 className="text-lg font-bold text-gray-900">
                    {activeReportInfo.title}
                </h3>

                <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-500">
                    {activeReportInfo.subtitle}
                </p>

            </div>

        </div>


        {/* SEARCH + DISPLAYED COUNT */}
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center lg:w-auto">

            {/* SEARCH */}
            <div className="relative w-full sm:min-w-[320px] lg:w-[380px]">

                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Icon
                        icon="mdi:magnify"
                        width="19"
                        className="text-gray-400"
                    />
                </div>


                <input
                    type="text"
                    value={search}
                    onChange={(event) =>
                        setSearch(
                            event.target.value
                        )
                    }
                    placeholder="Search crop or category..."
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-11 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                />


                {search && (
                    <button
                        type="button"
                        onClick={() =>
                            setSearch('')
                        }
                        aria-label="Clear search"
                        title="Clear search"
                        className="absolute inset-y-0 right-0 flex items-center pr-3"
                    >
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700">
                            <Icon
                                icon="mdi:close"
                                width="18"
                            />
                        </span>
                    </button>
                )}

            </div>


            {/* DISPLAYED RECORDS */}
            <div className="flex min-h-[48px] shrink-0 items-center justify-center rounded-xl border border-green-100 bg-green-50 px-4 sm:min-w-[105px]">

                <div className="text-center">

                    <p className="text-[11px] font-medium text-gray-500">
                        Displayed
                    </p>

                    <p className="text-lg font-bold text-green-700">
                        {Number(
                            activeReportInfo.count ?? 0
                        ).toLocaleString()}
                    </p>

                </div>

            </div>

        </div>

    </div>

</div>
                    {/* ACTIVE REPORT TABLE */}
                    <div className="p-4 sm:p-6">

                        {activeReport ===
                            'harvest' && (

                            <HarvestReport
                                records={
                                    searchedHarvest
                                }
                                formatMoney={
                                    formatMoney
                                }
                                formatQuantity={
                                    formatQuantity
                                }
                            />

                        )}


                        {activeReport ===
                            'pricing' && (

                            <PricingReport
                                records={
                                    searchedPricing
                                }
                                formatMoney={
                                    formatMoney
                                }
                            />

                        )}


                        {activeReport ===
                            'inventory' && (

                            <InventoryReport
                                records={
                                    searchedInventory
                                }
                                formatMoney={
                                    formatMoney
                                }
                                formatQuantity={
                                    formatQuantity
                                }
                            />

                        )}

                    </div>

                </section>

            </div>

        </ManagementLayout>
    )
}



/*
|--------------------------------------------------------------------------
| SEARCH
|--------------------------------------------------------------------------
*/

function filterRecords(
    records,
    search
) {
    const keyword =
        String(
            search ?? ''
        )
            .trim()
            .toLowerCase()

    if (!keyword) {
        return records ?? []
    }


    return (
        records ??
        []
    ).filter(
        (item) =>
            [
                item.crop,
                item.category,
                item.movement_type,
                item.latest_period,
            ].some(
                (value) =>
                    String(
                        value ?? ''
                    )
                        .toLowerCase()
                        .includes(
                            keyword
                        )
            )
    )
}



/*
|--------------------------------------------------------------------------
| REPORT TAB
|--------------------------------------------------------------------------
*/

function ReportTab({
    active,
    icon,
    label,
    count,
    onClick,
}) {
    return (
        <button
            type="button"
            onClick={
                onClick
            }
            className={`flex min-w-0 items-center justify-between gap-3 rounded-xl px-4 py-3 text-left transition ${
                active
                    ? 'bg-green-700 text-white shadow-sm'
                    : 'border border-gray-200 bg-white text-gray-700 hover:border-green-200 hover:bg-green-50 hover:text-green-700'
            }`}
        >

            <span className="flex min-w-0 items-center gap-2">

                <Icon
                    icon={
                        icon
                    }
                    width="19"
                    className="shrink-0"
                />


                <span className="truncate text-sm font-semibold">
                    {label}
                </span>

            </span>


            <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    active
                        ? 'bg-white/15 text-white'
                        : 'bg-gray-100 text-gray-600'
                }`}
            >
                {Number(
                    count ??
                    0
                ).toLocaleString()}
            </span>

        </button>
    )
}



/*
|--------------------------------------------------------------------------
| SUMMARY CARD
|--------------------------------------------------------------------------
*/

function MiniStat({
    title,
    value,
    icon,
}) {
    return (
        <div className="rounded-2xl border border-green-100 bg-white p-4 shadow-sm">

            <div className="flex items-start justify-between gap-4">

                <div className="min-w-0">

                    <p className="text-sm font-medium text-gray-500">
                        {title}
                    </p>


                    <p className="mt-2 break-words text-2xl font-bold text-green-700">
                        {typeof value ===
                        'number'
                            ? value.toLocaleString()
                            : value}
                    </p>

                </div>


                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">

                    <Icon
                        icon={
                            icon
                        }
                        width="22"
                    />

                </div>

            </div>

        </div>
    )
}



/*
|--------------------------------------------------------------------------
| HARVEST VALUE SUMMARY
|--------------------------------------------------------------------------
*/

function HarvestReport({
    records,
    formatMoney,
    formatQuantity,
}) {
    return (
        <div className="print-table-container max-h-[44rem] overflow-auto rounded-2xl border border-gray-100">

            <table className="w-full min-w-[1150px] text-sm">

                <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

                    <tr>

                        <th className="px-4 py-3 text-left">
                            Category
                        </th>

                        <th className="px-4 py-3 text-left">
                            Crop
                        </th>

                        <th className="px-4 py-3 text-left">
                            Harvest Records
                        </th>

                        <th className="px-4 py-3 text-left">
                            Harvest Quantity
                        </th>

                        <th className="px-4 py-3 text-left">
                            Estimated Value
                        </th>

                        <th className="px-4 py-3 text-left">
                            Average Value / Unit
                        </th>

                        <th className="px-4 py-3 text-left">
                            Pricing Coverage
                        </th>

                    </tr>

                </thead>


                <tbody>

                    {records.length >
                    0 ? (

                        records.map(
                            (
                                item,
                                index
                            ) => (

                                <tr
                                    key={`${item.crop_id}-${index}`}
                                    className="border-b border-gray-100 transition hover:bg-green-50/40"
                                >

                                    <td className="px-4 py-4">
                                        {
                                            item.category
                                        }
                                    </td>


                                    <td className="px-4 py-4 font-semibold text-gray-900">
                                        {
                                            item.crop
                                        }
                                    </td>


                                    <td className="px-4 py-4">
                                        {
                                            item.record_count
                                        }
                                    </td>


                                    <td className="whitespace-nowrap px-4 py-4">
                                        {formatQuantity(
                                            item.quantity
                                        )}{' '}
                                        {
                                            item.unit
                                        }
                                    </td>


                                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-green-700">

                                        {item.value !==
                                        null
                                            ? formatMoney(
                                                  item.value
                                              )
                                            : 'Not Available'}

                                    </td>


                                    <td className="whitespace-nowrap px-4 py-4">

                                        {item.average_value_per_unit !==
                                        null
                                            ? `${formatMoney(
                                                  item.average_value_per_unit
                                              )}/${item.unit}`
                                            : 'Not Available'}

                                    </td>


                                    <td className="px-4 py-4">

                                        <PricingStatus
                                            status={
                                                item.pricing_status
                                            }
                                        />


                                        {Number(
                                            item.unpriced_quantity ??
                                                0
                                        ) >
                                            0 && (

                                            <p className="mt-1 text-xs text-gray-400">

                                                {formatQuantity(
                                                    item.unpriced_quantity
                                                )}{' '}

                                                {
                                                    item.unit
                                                }{' '}

                                                without applicable price

                                            </p>

                                        )}

                                    </td>

                                </tr>

                            )
                        )

                    ) : (

                        <EmptyRow
                            colSpan="7"
                            text="No harvest value summary data found."
                        />

                    )}

                </tbody>

            </table>

        </div>
    )
}



/*
|--------------------------------------------------------------------------
| CROP PRICING SUMMARY
|--------------------------------------------------------------------------
*/

function PricingReport({
    records,
    formatMoney,
}) {
    return (
        <div className="print-table-container max-h-[44rem] overflow-auto rounded-2xl border border-gray-100">

            <table className="w-full min-w-[1150px] text-sm">

                <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

                    <tr>

                        <th className="px-4 py-3 text-left">
                            Category
                        </th>

                        <th className="px-4 py-3 text-left">
                            Crop
                        </th>

                        <th className="px-4 py-3 text-left">
                            Unit
                        </th>

                        <th className="px-4 py-3 text-left">
                            Price Records
                        </th>

                        <th className="px-4 py-3 text-left">
                            Latest Period
                        </th>

                        <th className="px-4 py-3 text-left">
                            Latest Price
                        </th>

                        <th className="px-4 py-3 text-left">
                            Average Price
                        </th>

                        <th className="px-4 py-3 text-left">
                            Minimum Price
                        </th>

                        <th className="px-4 py-3 text-left">
                            Maximum Price
                        </th>

                    </tr>

                </thead>


                <tbody>

                    {records.length >
                    0 ? (

                        records.map(
                            (
                                item
                            ) => (

                                <tr
                                    key={
                                        item.crop_id
                                    }
                                    className="border-b border-gray-100 transition hover:bg-green-50/40"
                                >

                                    <td className="px-4 py-4">
                                        {
                                            item.category
                                        }
                                    </td>


                                    <td className="px-4 py-4 font-semibold text-gray-900">
                                        {
                                            item.crop
                                        }
                                    </td>


                                    <td className="px-4 py-4">
                                        {
                                            item.unit
                                        }
                                    </td>


                                    <td className="px-4 py-4">
                                        {
                                            item.price_records
                                        }
                                    </td>


                                    <td className="whitespace-nowrap px-4 py-4">
                                        {
                                            item.latest_period
                                        }
                                    </td>


                                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-green-700">

                                        {formatMoney(
                                            item.latest_price
                                        )}
                                        /
                                        {
                                            item.unit
                                        }

                                    </td>


                                    <td className="whitespace-nowrap px-4 py-4">

                                        {formatMoney(
                                            item.average_price
                                        )}
                                        /
                                        {
                                            item.unit
                                        }

                                    </td>


                                    <td className="whitespace-nowrap px-4 py-4">

                                        {formatMoney(
                                            item.minimum_price
                                        )}
                                        /
                                        {
                                            item.unit
                                        }

                                    </td>


                                    <td className="whitespace-nowrap px-4 py-4">

                                        {formatMoney(
                                            item.maximum_price
                                        )}
                                        /
                                        {
                                            item.unit
                                        }

                                    </td>

                                </tr>

                            )
                        )

                    ) : (

                        <EmptyRow
                            colSpan="9"
                            text="No crop pricing summary data found."
                        />

                    )}

                </tbody>

            </table>

        </div>
    )
}



/*
|--------------------------------------------------------------------------
| INVENTORY PRICE SUMMARY
|--------------------------------------------------------------------------
*/

function InventoryReport({
    records,
    formatMoney,
    formatQuantity,
}) {
    return (
        <div className="print-table-container max-h-[44rem] overflow-auto rounded-2xl border border-gray-100">

            <table className="w-full min-w-[1100px] text-sm">

                <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

                    <tr>

                        <th className="px-4 py-3 text-left">
                            Category
                        </th>

                        <th className="px-4 py-3 text-left">
                            Crop
                        </th>

                        <th className="px-4 py-3 text-left">
                            Movement
                        </th>

                        <th className="px-4 py-3 text-left">
                            Records
                        </th>

                        <th className="px-4 py-3 text-left">
                            Quantity
                        </th>

                        <th className="px-4 py-3 text-left">
                            Estimated Movement Value
                        </th>

                        <th className="px-4 py-3 text-left">
                            Pricing Coverage
                        </th>

                    </tr>

                </thead>


                <tbody>

                    {records.length >
                    0 ? (

                        records.map(
                            (
                                item,
                                index
                            ) => (

                                <tr
                                    key={`${item.crop_id}-${item.movement_type}-${index}`}
                                    className="border-b border-gray-100 transition hover:bg-green-50/40"
                                >

                                    <td className="px-4 py-4">
                                        {
                                            item.category
                                        }
                                    </td>


                                    <td className="px-4 py-4 font-semibold text-gray-900">
                                        {
                                            item.crop
                                        }
                                    </td>


                                    <td className="px-4 py-4">

                                        <MovementBadge
                                            type={
                                                item.movement_type
                                            }
                                        />

                                    </td>


                                    <td className="px-4 py-4">
                                        {
                                            item.record_count
                                        }
                                    </td>


                                    <td className="whitespace-nowrap px-4 py-4">

                                        {formatQuantity(
                                            item.quantity
                                        )}{' '}

                                        {
                                            item.unit
                                        }

                                    </td>


                                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-green-700">

                                        {item.movement_value !==
                                        null
                                            ? formatMoney(
                                                  item.movement_value
                                              )
                                            : 'Not Available'}

                                    </td>


                                    <td className="px-4 py-4">

                                        {Number(
                                            item.unpriced_records ??
                                                0
                                        ) ===
                                        0 ? (

                                            <span className="inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                                Fully Priced
                                            </span>

                                        ) : (

                                            <div>

                                                <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                                                    Partial / Unpriced
                                                </span>


                                                <p className="mt-1 text-xs text-gray-400">
                                                    {
                                                        item.unpriced_records
                                                    }{' '}
                                                    record(s) without applicable price
                                                </p>

                                            </div>

                                        )}

                                    </td>

                                </tr>

                            )
                        )

                    ) : (

                        <EmptyRow
                            colSpan="7"
                            text="No inventory price summary data found."
                        />

                    )}

                </tbody>

            </table>

        </div>
    )
}



/*
|--------------------------------------------------------------------------
| PRICING STATUS
|--------------------------------------------------------------------------
*/

function PricingStatus({
    status,
}) {
    if (
        status ===
        'Fully Priced'
    ) {
        return (
            <span className="inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                Fully Priced
            </span>
        )
    }


    if (
        status ===
        'Partial Pricing'
    ) {
        return (
            <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                Partial Pricing
            </span>
        )
    }


    return (
        <span className="inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
            Price Unavailable
        </span>
    )
}



/*
|--------------------------------------------------------------------------
| MOVEMENT BADGE
|--------------------------------------------------------------------------
*/

function MovementBadge({
    type,
}) {
    const normalized =
        String(
            type ?? ''
        ).toUpperCase()


    if (
        normalized ===
        'IN'
    ) {
        return (
            <span className="inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                IN
            </span>
        )
    }


    if (
        normalized ===
        'OUT'
    ) {
        return (
            <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                OUT
            </span>
        )
    }


    if (
        normalized ===
        'RETURN'
    ) {
        return (
            <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                RETURN
            </span>
        )
    }


    return (
        <span className="inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
            {type ||
                'Other'}
        </span>
    )
}



/*
|--------------------------------------------------------------------------
| EMPTY ROW
|--------------------------------------------------------------------------
*/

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
                    width="31"
                    className="mx-auto"
                />


                <p className="mt-2 text-sm">
                    {text}
                </p>

            </td>

        </tr>
    )
}