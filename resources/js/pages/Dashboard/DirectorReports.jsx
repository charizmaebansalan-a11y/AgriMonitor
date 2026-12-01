import { useState } from 'react'
import { Icon } from '@iconify/react'
import {
    Head,
    router,
} from '@inertiajs/react'

import ManagementLayout from '../../components/ManagementLayout'
import { directorMenu } from '../../components/managementMenus'


const numberFormatter =
    new Intl.NumberFormat(
        'en-PH',
        {
            maximumFractionDigits: 2,
        }
    )


const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
]


function formatNumber(value) {
    const number =
        Number(value)

    if (
        !Number.isFinite(number)
    ) {
        return '0'
    }

    return numberFormatter.format(
        number
    )
}


function formatDate(value) {
    if (!value) {
        return '—'
    }

    const date =
        new Date(
            `${value}T00:00:00`
        )

    if (
        Number.isNaN(
            date.getTime()
        )
    ) {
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


function formatMape(value) {
    if (
        value === null ||
        value === undefined ||
        value === ''
    ) {
        return '—'
    }

    const number =
        Number(value)

    if (
        !Number.isFinite(number)
    ) {
        return '—'
    }

    return `${number.toFixed(2)}%`
}


function formatForecastPeriod(
    value
) {
    if (
        value === null ||
        value === undefined ||
        value === ''
    ) {
        return '—'
    }

    const period =
        String(value)

    if (
        period === 'Annual'
    ) {
        return 'Annual'
    }

    if (
        [
            'Q1',
            'Q2',
            'Q3',
            'Q4',
        ].includes(period)
    ) {
        return period
    }

    if (
        period === 'H1'
    ) {
        return 'First Half'
    }

    if (
        period === 'H2'
    ) {
        return 'Second Half'
    }

    const rubberMatch =
        period.match(
            /^(\d{2})-([AB])$/
        )

    if (rubberMatch) {

        const monthNumber =
            Number(
                rubberMatch[1]
            )

        const monthName =
            monthNames[
                monthNumber - 1
            ]

        if (!monthName) {
            return period
        }

        return rubberMatch[2] ===
            'A'
            ? `${monthName} 1–15`
            : `${monthName} 16–End`
    }

    const numericPeriod =
        Number(period)

    if (
        Number.isInteger(
            numericPeriod
        ) &&
        numericPeriod >= 1 &&
        numericPeriod <= 12
    ) {
        return monthNames[
            numericPeriod - 1
        ]
    }

    return period
}


function escapeCsvValue(value) {
    const stringValue =
        value === null ||
        value === undefined
            ? ''
            : String(value)

    return `"${stringValue.replace(
        /"/g,
        '""'
    )}"`
}


function SummaryCard({
    title,
    value,
    description,
    icon,
    iconClass,
    valueClass =
        'text-gray-900',
}) {
    return (
        <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">

            <div className="flex items-start justify-between gap-4">

                <div>

                    <p className="text-sm font-medium text-gray-500">
                        {title}
                    </p>

                    <p
                        className={`mt-2 text-2xl font-bold ${valueClass}`}
                    >
                        {value}
                    </p>

                    <p className="mt-2 text-xs leading-5 text-gray-500">
                        {description}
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

        </article>
    )
}


function EmptyTableState({
    message,
}) {
    return (
        <tr>
            <td
                colSpan="20"
                className="px-6 py-14 text-center"
            >

                <Icon
                    icon="mdi:file-search-outline"
                    width="30"
                    className="mx-auto text-gray-300"
                />

                <p className="mt-3 font-semibold text-gray-600">
                    No report records found
                </p>

                <p className="mt-1 text-sm text-gray-400">
                    {message}
                </p>

            </td>
        </tr>
    )
}


export default function DirectorReports({
    director = {},
    filters = {},
    filterOptions = {},
    reportSummary = {},
    productionRecords = [],
    cropPerformanceRecords = [],
    inventoryRecords = [],
    forecastRecords = [],
}) {

    const [dateFrom, setDateFrom] = useState(
    filters.date_from ?? ''
)

const [dateTo, setDateTo] = useState(
    filters.date_to ?? ''
)

const [dateError, setDateError] = useState('')

const reportingPeriod =
    filters.date_from && filters.date_to
        ? `${filters.date_from} to ${filters.date_to}`
        : filters.date_from
            ? `From ${filters.date_from}`
            : filters.date_to
                ? `Until ${filters.date_to}`
                : 'All Dates'

const reportFilePeriod =
    `${filters.date_from || 'all'}_to_${filters.date_to || 'all'}`


    const selectedCategory =
        filters.category ?? ''


    const selectedCropId =
        filters.crop_id ?? ''


    const selectedReportType =
        filters.report_type ??
        'production-records'

    const categories =
        Array.isArray(
            filterOptions.categories
        )
            ? filterOptions.categories
            : []


    const crops =
        Array.isArray(
            filterOptions.crops
        )
            ? filterOptions.crops
            : []


    const reportTypes =
        Array.isArray(
            filterOptions.reportTypes
        )
            ? filterOptions.reportTypes
            : []


    const reportTypeLabels =
        Object.fromEntries(
            reportTypes.map(
                (item) => [
                    item.value,
                    item.label,
                ]
            )
        )


    const activeReportLabel =
        reportTypeLabels[
            selectedReportType
        ] ?? 'Report'


    const applyFilters = (
    nextFilters = {}
) => {
    const nextDateFrom =
        nextFilters.date_from ?? filters.date_from ?? ''

    const nextDateTo =
        nextFilters.date_to ?? filters.date_to ?? ''

    if (nextDateFrom && nextDateTo && nextDateFrom > nextDateTo) {
        setDateError(
            'From Date cannot be later than To Date.'
        )
        return
    }

    setDateError('')

    router.get(
        '/director/reports',
        {
            date_from: nextDateFrom,
            date_to: nextDateTo,

                category:
                    nextFilters.category ??
                    selectedCategory,

                crop_id:
                    nextFilters.crop_id ??
                    selectedCropId,

                report_type:
                    nextFilters.report_type ??
                    selectedReportType,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        )
    }


    const handleCategoryChange =
        (event) => {
            applyFilters({
                category:
                    event.target.value,
                crop_id: '',
            })
        }

    const resetFilters = () => {
    setDateFrom('')
    setDateTo('')
    setDateError('')

    router.get(
        '/director/reports',
        {
            date_from: '',
            date_to: '',

                category: '',

                crop_id: '',

                report_type:
                    'production-records',
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        )
    }


    const getCsvConfiguration =
        () => {

            if (
                selectedReportType ===
                'production-records'
            ) {
                return {
                    filename:
                        `production-records-${reportFilePeriod}.csv`,

                    headers: [
                        'Date',
                        'Entry Type',
                        'Crop',
                        'Category',
                        'Quantity',
                        'Unit',
                        'Cause',
                        'Status',
                    ],

                    rows:
                        productionRecords.map(
                            (item) => [
                                item.date,
                                item.entry_type,
                                item.crop,
                                item.category,
                                item.quantity,
                                item.unit,
                                item.cause,
                                item.status,
                            ]
                        ),
                }
            }


            if (
                selectedReportType ===
                'crop-performance'
            ) {
                return {
                    filename:
                        `harvest-performance-${reportFilePeriod}.csv`,

                    headers: [
                        'Crop',
                        'Category',
                        'Total Harvest',
                        'Unit',
                        'Harvest Records',
                        'First Record Date',
                        'Latest Record Date',
                    ],

                    rows:
                        cropPerformanceRecords.map(
                            (item) => [
                                item.crop,
                                item.category,
                                item.total_harvest,
                                item.unit,
                                item.total_records,
                                item.first_record_date,
                                item.latest_record_date,
                            ]
                        ),
                }
            }


            if (
                selectedReportType ===
                'inventory'
            ) {
                return {
                    filename:
                        `inventory-records-${reportFilePeriod}.csv`,

                    headers: [
                        'Date',
                        'Movement Type',
                        'Crop',
                        'Category',
                        'Quantity',
                        'Unit',
                        'Recorded By',
                    ],

                    rows:
                        inventoryRecords.map(
                            (item) => [
                                item.date,
                                item.movement_type,
                                item.crop,
                                item.category,
                                item.quantity,
                                item.unit,
                                item.recorded_by,
                            ]
                        ),
                }
            }


            return {
                filename:
                    `forecast-performance-${reportFilePeriod}.csv`,

                headers: [
                    'Period',
                    'Year',
                    'Crop',
                    'Category',
                    'Forecast',
                    'Actual',
                    'Unit',
                    'MAPE',
                    'Evaluation',
                    'Method',
                ],

                rows:
                    forecastRecords.map(
                        (item) => [
                            formatForecastPeriod(
                                item.month
                            ),
                            item.year,
                            item.crop,
                            item.category,
                            item.forecast_value,
                            item.actual_value,
                            item.unit,
                            item.mape,
                            item.evaluation,
                            item.model,
                        ]
                    ),
            }
        }


    const exportCsv = () => {

        const configuration =
            getCsvConfiguration()

        const csvLines = [
            configuration.headers
                .map(
                    escapeCsvValue
                )
                .join(','),

            ...configuration.rows.map(
                (row) =>
                    row
                        .map(
                            escapeCsvValue
                        )
                        .join(',')
            ),
        ]

        const csvContent =
            '\uFEFF' +
            csvLines.join('\n')

        const blob =
            new Blob(
                [csvContent],
                {
                    type:
                        'text/csv;charset=utf-8;',
                }
            )

        const downloadUrl =
            URL.createObjectURL(
                blob
            )

        const link =
            document.createElement(
                'a'
            )

        link.href =
            downloadUrl

        link.download =
            configuration.filename

        document.body
            .appendChild(link)

        link.click()

        document.body
            .removeChild(link)

        URL.revokeObjectURL(
            downloadUrl
        )
    }


    const printReport = () => {
        window.print()
    }


    const renderProductionTable =
        () => (
            <table className="w-full min-w-[950px] text-sm">

                <thead className="sticky top-0 z-10 bg-green-50">

                    <tr>

                        <th className="px-4 py-3 text-left">
                            Date
                        </th>

                        <th className="px-4 py-3 text-left">
                            Type
                        </th>

                        <th className="px-4 py-3 text-left">
                            Crop
                        </th>

                        <th className="px-4 py-3 text-left">
                            Category
                        </th>

                        <th className="px-4 py-3 text-right">
                            Quantity
                        </th>

                        <th className="px-4 py-3 text-left">
                            Unit
                        </th>

                        <th className="px-4 py-3 text-left">
                            Cause
                        </th>

                    </tr>

                </thead>


                <tbody className="divide-y divide-gray-100">

                    {productionRecords.length >
                    0 ? (

                        productionRecords.map(
                            (item) => (

                                <tr
                                    key={
                                        item.id
                                    }
                                    className="hover:bg-green-50/40"
                                >

                                    <td className="whitespace-nowrap px-4 py-4">
                                        {formatDate(
                                            item.date
                                        )}
                                    </td>

                                    <td className="px-4 py-4 font-semibold">
                                        {
                                            item.entry_type
                                        }
                                    </td>

                                    <td className="px-4 py-4 font-semibold">
                                        {
                                            item.crop
                                        }
                                    </td>

                                    <td className="px-4 py-4">
                                        {
                                            item.category
                                        }
                                    </td>

                                    <td className="px-4 py-4 text-right font-semibold">
                                        {formatNumber(
                                            item.quantity
                                        )}
                                    </td>

                                    <td className="px-4 py-4">
                                        {item.unit ??
                                            '—'}
                                    </td>

                                    <td className="px-4 py-4">
                                        {item.cause ??
                                            '—'}
                                    </td>

                                </tr>

                            )
                        )

                    ) : (

                        <EmptyTableState
                            message="No validated production records match the selected filters."
                        />

                    )}

                </tbody>

            </table>
        )


    const renderCropPerformanceTable =
        () => (
            <table className="w-full min-w-[900px] text-sm">

                <thead className="sticky top-0 z-10 bg-green-50">

                    <tr>

                        <th className="px-4 py-3 text-left">
                            Crop
                        </th>

                        <th className="px-4 py-3 text-left">
                            Category
                        </th>

                        <th className="px-4 py-3 text-right">
                            Total Harvest
                        </th>

                        <th className="px-4 py-3 text-left">
                            Unit
                        </th>

                        <th className="px-4 py-3 text-right">
                            Records
                        </th>

                        <th className="px-4 py-3 text-left">
                            First Record
                        </th>

                        <th className="px-4 py-3 text-left">
                            Latest Record
                        </th>

                    </tr>

                </thead>


                <tbody className="divide-y divide-gray-100">

                    {cropPerformanceRecords.length >
                    0 ? (

                        cropPerformanceRecords.map(
                            (item) => (

                                <tr
                                    key={`${item.crop_id}-${item.unit}`}
                                    className="hover:bg-green-50/40"
                                >

                                    <td className="px-4 py-4 font-semibold">
                                        {
                                            item.crop
                                        }
                                    </td>

                                    <td className="px-4 py-4">
                                        {
                                            item.category
                                        }
                                    </td>

                                    <td className="px-4 py-4 text-right font-bold text-green-700">
                                        {formatNumber(
                                            item.total_harvest
                                        )}
                                    </td>

                                    <td className="px-4 py-4">
                                        {item.unit ??
                                            '—'}
                                    </td>

                                    <td className="px-4 py-4 text-right">
                                        {formatNumber(
                                            item.total_records
                                        )}
                                    </td>

                                    <td className="whitespace-nowrap px-4 py-4">
                                        {formatDate(
                                            item.first_record_date
                                        )}
                                    </td>

                                    <td className="whitespace-nowrap px-4 py-4">
                                        {formatDate(
                                            item.latest_record_date
                                        )}
                                    </td>

                                </tr>

                            )
                        )

                    ) : (

                        <EmptyTableState
                            message="No harvest performance records match the selected filters."
                        />

                    )}

                </tbody>

            </table>
        )


    const renderInventoryTable =
        () => (
            <table className="w-full min-w-[900px] text-sm">

                <thead className="sticky top-0 z-10 bg-blue-50">

                    <tr>

                        <th className="px-4 py-3 text-left">
                            Date
                        </th>

                        <th className="px-4 py-3 text-left">
                            Movement
                        </th>

                        <th className="px-4 py-3 text-left">
                            Crop
                        </th>

                        <th className="px-4 py-3 text-left">
                            Category
                        </th>

                        <th className="px-4 py-3 text-right">
                            Quantity
                        </th>

                        <th className="px-4 py-3 text-left">
                            Unit
                        </th>

                        <th className="px-4 py-3 text-left">
                            Recorded By
                        </th>

                    </tr>

                </thead>


                <tbody className="divide-y divide-gray-100">

                    {inventoryRecords.length >
                    0 ? (

                        inventoryRecords.map(
                            (item) => (

                                <tr
                                    key={
                                        item.id
                                    }
                                    className="hover:bg-blue-50/40"
                                >

                                    <td className="whitespace-nowrap px-4 py-4">
                                        {formatDate(
                                            item.date
                                        )}
                                    </td>

                                    <td className="px-4 py-4 font-semibold">
                                        {
                                            item.movement_type
                                        }
                                    </td>

                                    <td className="px-4 py-4 font-semibold">
                                        {
                                            item.crop
                                        }
                                    </td>

                                    <td className="px-4 py-4">
                                        {
                                            item.category
                                        }
                                    </td>

                                    <td className="px-4 py-4 text-right font-semibold">
                                        {formatNumber(
                                            item.quantity
                                        )}
                                    </td>

                                    <td className="px-4 py-4">
                                        {item.unit ??
                                            '—'}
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

                        <EmptyTableState
                            message="No inventory records match the selected filters."
                        />

                    )}

                </tbody>

            </table>
        )


    const renderForecastTable =
        () => (
            <table className="w-full min-w-[1050px] text-sm">

                <thead className="sticky top-0 z-10 bg-violet-50">

                    <tr>

                        <th className="px-4 py-3 text-left">
                            Period
                        </th>

                        <th className="px-4 py-3 text-left">
                            Crop
                        </th>

                        <th className="px-4 py-3 text-left">
                            Category
                        </th>

                        <th className="px-4 py-3 text-right">
                            Forecast
                        </th>

                        <th className="px-4 py-3 text-right">
                            Actual
                        </th>

                        <th className="px-4 py-3 text-left">
                            Unit
                        </th>

                        <th className="px-4 py-3 text-right">
                            MAPE
                        </th>

                        <th className="px-4 py-3 text-left">
                            Evaluation
                        </th>

                        <th className="px-4 py-3 text-left">
                            Method
                        </th>

                    </tr>

                </thead>


                <tbody className="divide-y divide-gray-100">

                    {forecastRecords.length >
                    0 ? (

                        forecastRecords.map(
                            (item) => (

                                <tr
                                    key={
                                        item.id
                                    }
                                    className="hover:bg-violet-50/30"
                                >

                                    <td className="whitespace-nowrap px-4 py-4 font-medium">
                                        {formatForecastPeriod(
                                            item.month
                                        )}{' '}
                                        {item.year}
                                    </td>

                                    <td className="px-4 py-4 font-semibold">
                                        {
                                            item.crop
                                        }
                                    </td>

                                    <td className="px-4 py-4">
                                        {
                                            item.category
                                        }
                                    </td>

                                    <td className="px-4 py-4 text-right font-semibold text-blue-700">
                                        {formatNumber(
                                            item.forecast_value
                                        )}
                                    </td>

                                    <td className="px-4 py-4 text-right font-semibold text-green-700">
                                        {item.actual_value !==
                                            null &&
                                        item.actual_value !==
                                            undefined
                                            ? formatNumber(
                                                  item.actual_value
                                              )
                                            : '—'}
                                    </td>

                                    <td className="px-4 py-4">
                                        {item.unit ??
                                            '—'}
                                    </td>

                                    <td className="px-4 py-4 text-right font-semibold text-orange-700">
                                        {formatMape(
                                            item.mape
                                        )}
                                    </td>

                                    <td className="px-4 py-4">
                                        {
                                            item.evaluation
                                        }
                                    </td>

                                    <td className="px-4 py-4 font-medium">
                                        {
                                            item.model
                                        }
                                    </td>

                                </tr>

                            )
                        )

                    ) : (

                        <EmptyTableState
                            message="No forecast records match the selected filters."
                        />

                    )}

                </tbody>

            </table>
        )


    const renderActiveTable =
        () => {

            if (
                selectedReportType ===
                'crop-performance'
            ) {
                return renderCropPerformanceTable()
            }

            if (
                selectedReportType ===
                'inventory'
            ) {
                return renderInventoryTable()
            }

            if (
                selectedReportType ===
                'forecast'
            ) {
                return renderForecastTable()
            }

            return renderProductionTable()
        }


    return (
        <>

            <Head title="Director Reports" />


            <style>
                {`
                    @media print {

                        body {
                            background: white !important;
                        }

                        .no-print {
                            display: none !important;
                        }

                        .print-area {
                            box-shadow: none !important;
                            border: none !important;
                        }

                        .print-table-container {
                            overflow: visible !important;
                        }

                        .print-table-container table {
                            min-width: 100% !important;
                            font-size: 10px !important;
                        }

                        @page {
                            size: landscape;
                            margin: 12mm;
                        }
                    }
                `}
            </style>


            <ManagementLayout
                user={director}
                role="Director"
                subtitle="Executive Management"
                menuTitle="Director Menu"
                activePage="reports"
                menuItems={directorMenu}
                storageKey="agrimonitor-director-sidebar-scroll"
            >

                <div className="space-y-6">


                    {/* HERO */}
                    <section className="no-print relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7">

                        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[38px] border-white/5" />

                        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                            <div>

                                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">

                                    <Icon
                                        icon="mdi:file-chart-outline"
                                        width="17"
                                    />

                                    View-Only Reports

                                </div>


                                <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
                                    Operational Reports
                                </h1>


                                <p className="mt-2 max-w-3xl text-sm leading-6 text-green-100 sm:text-base">
                                    Review, print, and export
                                    available AgriMonitor
                                    production, harvest,
                                    inventory, and forecast
                                    reports.
                                </p>

                            </div>


                            <div className="flex flex-col gap-2 sm:flex-row">

                                <button
                                    type="button"
                                    onClick={
                                        exportCsv
                                    }
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-green-800 transition hover:bg-green-50"
                                >
                                    <Icon
                                        icon="mdi:file-delimited-outline"
                                        width="19"
                                    />

                                    Export CSV
                                </button>


                                <button
                                    type="button"
                                    onClick={
                                        printReport
                                    }
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-black/15 px-4 py-3 text-sm font-semibold text-white transition hover:bg-black/20"
                                >
                                    <Icon
                                        icon="mdi:printer-outline"
                                        width="19"
                                    />

                                    Print / Save PDF
                                </button>

                            </div>

                        </div>

                    </section>



                    {/* REPORT MODULE */}
                    <section className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">


                        {/* FILTERS */}
                        <div className="no-print border-b border-gray-100 bg-gray-50/60 p-4 sm:p-6">

                            <div className="mb-4">

                                <h2 className="font-bold text-gray-900">
                                    Report Filters
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Select the report type,
                                    date range, category, and crop.
                                </p>

                            </div>


                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">

                                <div>

                                    <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                                        Report Type
                                    </label>

                                    <select
                                        value={
                                            selectedReportType
                                        }
                                        onChange={(
                                            event
                                        ) =>
                                            applyFilters({
                                                report_type:
                                                    event
                                                        .target
                                                        .value,
                                            })
                                        }
                                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                                    >

                                        {reportTypes.map(
                                            (
                                                item
                                            ) => (

                                                <option
                                                    key={
                                                        item.value
                                                    }
                                                    value={
                                                        item.value
                                                    }
                                                >
                                                    {
                                                        item.label
                                                    }
                                                </option>

                                            )
                                        )}

                                    </select>

                                </div>


                                <div className="min-w-0">
    <label
        htmlFor="report-date-from"
        className="mb-1.5 block text-sm font-semibold text-gray-700"
    >
        From Date
    </label>

    <input
        id="report-date-from"
        type="date"
        value={dateFrom}
        max={dateTo || undefined}
        onChange={(event) => {
            setDateFrom(event.target.value)
            setDateError('')
        }}
        className="w-full min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
    />
</div>

<div className="min-w-0">
    <label
        htmlFor="report-date-to"
        className="mb-1.5 block text-sm font-semibold text-gray-700"
    >
        To Date
    </label>

    <input
        id="report-date-to"
        type="date"
        value={dateTo}
        min={dateFrom || undefined}
        onChange={(event) => {
            setDateTo(event.target.value)
            setDateError('')
        }}
        className="w-full min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
    />
</div>


                                <div>

                                    <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                                        Commodity Category
                                    </label>

                                    <select
                                        value={
                                            selectedCategory
                                        }
                                        onChange={
                                            handleCategoryChange
                                        }
                                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                                    >

                                        <option value="">
                                            All Categories
                                        </option>

                                        {categories.map(
                                            (
                                                category
                                            ) => (

                                                <option
                                                    key={
                                                        category
                                                    }
                                                    value={
                                                        category
                                                    }
                                                >
                                                    {
                                                        category
                                                    }
                                                </option>

                                            )
                                        )}

                                    </select>

                                </div>


                                <div>

                                    <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                                        Crop
                                    </label>

                                    <select
                                        value={
                                            selectedCropId ??
                                            ''
                                        }
                                        onChange={(
                                            event
                                        ) =>
                                            applyFilters({
                                                crop_id:
                                                    event
                                                        .target
                                                        .value,
                                            })
                                        }
                                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                                    >

                                        <option value="">
                                            All Crops
                                        </option>

                                        {crops.map(
                                            (
                                                crop
                                            ) => (

                                                <option
                                                    key={
                                                        crop.id
                                                    }
                                                    value={
                                                        crop.id
                                                    }
                                                >
                                                    {
                                                        crop.name
                                                    }
                                                </option>

                                            )
                                        )}

                                    </select>

                                </div>

                            </div>


                            {dateError && (
    <p className="mt-2 text-sm text-red-600">
        {dateError}
    </p>
)}

<div className="mt-4 flex flex-wrap justify-end gap-2">

    <button
        type="button"
        onClick={() =>
            applyFilters({
                date_from: dateFrom,
                date_to: dateTo,
            })
        }
        className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800"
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
        className="inline-flex items-center gap-2 rounded-xl bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
    >
        <Icon
            icon="mdi:filter-remove-outline"
            width="18"
        />
        Clear Filters
    </button>

</div>

                        </div>



                        {/* SUMMARY */}
                        <div className="no-print grid grid-cols-1 gap-4 border-b border-gray-100 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-4">

                            <SummaryCard
                                title="Planting Records"
                                value={
                                    formatNumber(
                                        reportSummary
                                            .plantingRecordCount
                                    )
                                }
                                description={`Validated planting records for the selected reporting period.`}
                                icon="mdi:sprout-outline"
                                iconClass="bg-emerald-100 text-emerald-700"
                                valueClass="text-emerald-700"
                            />


                            <SummaryCard
                                title="Harvest Records"
                                value={
                                    formatNumber(
                                        reportSummary
                                            .harvestRecordCount
                                    )
                                }
                                description={`Validated harvest records for the selected reporting period.`}
                                icon="mdi:basket-outline"
                                iconClass="bg-green-100 text-green-700"
                                valueClass="text-green-700"
                            />


                            <SummaryCard
                                title="Mortality Records"
                                value={
                                    formatNumber(
                                        reportSummary
                                            .mortalityRecordCount
                                    )
                                }
                                description={`Validated mortality records for the selected reporting period.`}
                                icon="mdi:alert-decagram-outline"
                                iconClass="bg-red-100 text-red-700"
                                valueClass="text-red-700"
                            />


                            <SummaryCard
                                title={
                                    selectedReportType ===
                                    'forecast'
                                        ? 'Average MAPE'
                                        : 'Inventory Records'
                                }
                                value={
                                    selectedReportType ===
                                    'forecast'
                                        ? formatMape(
                                              reportSummary
                                                  .averageMape
                                          )
                                        : formatNumber(
                                              reportSummary
                                                  .inventoryRecordCount
                                          )
                                }
                                description={
                                    selectedReportType ===
                                    'forecast'
                                        ? 'Average forecast percentage error for evaluated forecast periods.'
                                        : `Inventory movement records for the selected reporting period.`
                                }
                                icon={
                                    selectedReportType ===
                                    'forecast'
                                        ? 'mdi:percent-outline'
                                        : 'mdi:warehouse'
                                }
                                iconClass={
                                    selectedReportType ===
                                    'forecast'
                                        ? 'bg-orange-100 text-orange-700'
                                        : 'bg-blue-100 text-blue-700'
                                }
                                valueClass={
                                    selectedReportType ===
                                    'forecast'
                                        ? 'text-orange-700'
                                        : 'text-blue-700'
                                }
                            />

                        </div>



                        {/* PRINTABLE REPORT */}
                        <div className="print-area">

                            <div className="border-b border-gray-100 px-5 py-5 sm:px-6">

                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">

                                    <div>

                                        <p className="hidden text-xs font-semibold uppercase tracking-[0.18em] text-green-700 print:block">
                                            AgriMonitor
                                        </p>

                                        <h2 className="text-xl font-bold text-gray-900">
                                            {
                                                activeReportLabel
                                            }{' '}
                                            Report
                                        </h2>

                                        <p className="mt-1 text-sm text-gray-500">
                                            Reporting Period:{' '}
{reportingPeriod}
                                            {selectedCategory
                                                ? ` • Category: ${selectedCategory}`
                                                : ''}
                                        </p>

                                    </div>


                                    <div className="text-left text-xs text-gray-500 sm:text-right">

                                        <p>
                                            Generated:{' '}
                                            {new Intl.DateTimeFormat(
                                                'en-PH',
                                                {
                                                    year:
                                                        'numeric',
                                                    month:
                                                        'long',
                                                    day:
                                                        '2-digit',
                                                }
                                            ).format(
                                                new Date()
                                            )}
                                        </p>

                                        <p className="mt-1">
                                            Prepared for:{' '}
                                            {director.name ??
                                                'Director'}
                                        </p>

                                    </div>

                                </div>

                            </div>


                            <div className="print-table-container max-h-[36rem] overflow-auto">

                                {renderActiveTable()}

                            </div>

                        </div>

                    </section>



                    <section className="no-print rounded-2xl border border-blue-100 bg-blue-50 px-4 py-4 text-sm leading-6 text-blue-900">

                        <div className="flex items-start gap-3">

                            <Icon
                                icon="mdi:information-outline"
                                width="21"
                                className="mt-0.5 shrink-0 text-blue-700"
                            />

                            <p>
                                Reports are supplementary,
                                view-only management outputs for
                                the Director. Quantities retain
                                their recorded units, while
                                forecast evaluation uses MAPE
                                rather than a derived accuracy
                                score.
                            </p>

                        </div>

                    </section>


                </div>

            </ManagementLayout>

        </>
    )
}