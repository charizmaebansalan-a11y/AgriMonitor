import {
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts'

import { Icon } from '@iconify/react'
import { router } from '@inertiajs/react'

import ManagementLayout from '../../components/ManagementLayout'
import StatCard from '../../components/StatCard'

import {
    businessOfficeMenu,
} from '../../components/managementMenus'


export default function BusinessHead({
    businessHead = {},
    dashboardStats = {},
    harvestValueTrend = [],
    harvestTrendOptions = {},
    recentHarvestRecords = [],
}) {
    /*
    |--------------------------------------------------------------------------
    | FORMATTERS
    |--------------------------------------------------------------------------
    */

    const formatMoney =
        (value) => {
            return `₱${Number(
                value ?? 0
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


    const formatCompactMoney =
        (value) => {
            const number =
                Number(
                    value ?? 0
                )

            if (
                number >=
                1000000
            ) {
                return `₱${(
                    number /
                    1000000
                ).toFixed(1)}M`
            }

            if (
                number >=
                1000
            ) {
                return `₱${(
                    number /
                    1000
                ).toFixed(0)}K`
            }

            return `₱${number.toLocaleString()}`
        }


    const formatQuantity =
        (value) => {
            return Number(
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
        }


    /*
    |--------------------------------------------------------------------------
    | DYNAMIC GREETING
    |--------------------------------------------------------------------------
    */

    const getGreeting =
        () => {
            const hour =
                new Date()
                    .getHours()

            if (
                hour < 12
            ) {
                return 'Good morning'
            }

            if (
                hour < 18
            ) {
                return 'Good afternoon'
            }

            return 'Good evening'
        }


    const currentDate =
        new Date()
            .toLocaleDateString(
                undefined,
                {
                    weekday:
                        'long',

                    year:
                        'numeric',

                    month:
                        'long',

                    day:
                        'numeric',
                }
            )


    /*
    |--------------------------------------------------------------------------
    | TREND YEAR
    |--------------------------------------------------------------------------
    */

    const selectedTrendYear =
        harvestTrendOptions
            .selectedYear ??
        new Date()
            .getFullYear()


    const trendYears =
        Array.isArray(
            harvestTrendOptions
                .years
        )
            ? harvestTrendOptions
                .years
            : []


    const changeTrendYear =
        (year) => {
            router.get(
                '/business-head/dashboard',
                {
                    chart_year:
                        year,
                },
                {
                    preserveState:
                        true,

                    preserveScroll:
                        true,

                    replace:
                        true,

                    only: [
                        'harvestValueTrend',
                        'harvestTrendOptions',
                    ],
                }
            )
        }


    return (
        <ManagementLayout
            user={
                businessHead
            }
            role="Business Office Head"
            subtitle="Business Office"
            menuTitle="Business Office Menu"
            activePage="dashboard"
            menuItems={
                businessOfficeMenu
            }
            storageKey="agrimonitor-business-head-sidebar-scroll"
        >

            <div className="space-y-6">


                {/* HERO */}
                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7 lg:p-8">

                    <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[38px] border-white/5" />


                    <div className="pointer-events-none absolute right-8 top-5 text-[170px] leading-none opacity-[0.07]">
                        ₱
                    </div>


                    <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

                        <div className="max-w-2xl">

                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">

                                <Icon
                                    icon="mdi:view-dashboard-outline"
                                    width="17"
                                />

                                Business Monitoring

                            </div>


                            <h1 className="mt-4 text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">

                                {getGreeting()},{' '}

                                {businessHead.name ||
                                    'Business Office Head'}

                            </h1>


                            <p className="mt-3 max-w-2xl text-sm leading-6 text-green-100 sm:text-base">
                                Review crop pricing coverage,
                                validated harvest value,
                                inventory movements, and
                                business-related production
                                information.
                            </p>


                            <div className="mt-5 inline-flex items-center gap-2 rounded-xl bg-black/10 px-3 py-2 text-xs font-medium text-green-50 sm:text-sm">

                                <Icon
                                    icon="mdi:calendar-outline"
                                    width="17"
                                />

                                {currentDate}

                            </div>

                        </div>


                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:min-w-[360px]">

                            <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10 backdrop-blur-sm">

                                <p className="text-xs font-medium text-green-200">
                                    Current Crop Prices
                                </p>


                                <p className="mt-2 text-2xl font-bold">
                                    {Number(
                                        dashboardStats
                                            .activeCropPrices ??
                                        0
                                    ).toLocaleString()}
                                </p>


                                <p className="mt-1 text-xs text-green-200">
                                    crops with applicable pricing
                                </p>

                            </div>


                            <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10 backdrop-blur-sm">

                                <p className="text-xs font-medium text-green-200">
                                    Estimated Harvest Value
                                </p>


                                <p className="mt-2 truncate text-xl font-bold">
                                    {formatMoney(
                                        dashboardStats
                                            .estimatedHarvestValue ??
                                        0
                                    )}
                                </p>


                                <p className="mt-1 text-xs text-green-200">
                                    validated harvest valuation
                                </p>

                            </div>

                        </div>

                    </div>

                </section>



                {/* SUMMARY CARDS */}
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                    <StatCard
                        title="Current Crop Prices"
                        value={Number(
                            dashboardStats
                                .activeCropPrices ??
                            0
                        ).toLocaleString()}
                        subtitle="Crops with an applicable pricing record"
                        icon="mdi:cash-multiple"
                        colorClass="text-green-700"
                        iconBackgroundClass="bg-green-50"
                    />


                    <StatCard
                        title="Validated Harvest Records"
                        value={Number(
                            dashboardStats
                                .validatedHarvestRecords ??
                            0
                        ).toLocaleString()}
                        subtitle="Available validated harvest entries"
                        icon="mdi:basket-check-outline"
                        colorClass="text-orange-700"
                        iconBackgroundClass="bg-orange-50"
                    />


                    <StatCard
                        title="Inventory Movement Records"
                        value={Number(
                            dashboardStats
                                .inventoryMovementRecords ??
                            0
                        ).toLocaleString()}
                        subtitle="Recorded IN, OUT, and RETURN movements"
                        icon="mdi:swap-horizontal"
                        colorClass="text-blue-700"
                        iconBackgroundClass="bg-blue-50"
                    />


                    <StatCard
                        title="Estimated Harvest Value"
                        value={formatMoney(
                            dashboardStats
                                .estimatedHarvestValue ??
                            0
                        )}
                        subtitle="Validated harvest quantity multiplied by applicable crop price"
                        icon="mdi:chart-areaspline"
                        colorClass="text-emerald-700"
                        iconBackgroundClass="bg-emerald-50"
                    />

                </section>



                {/* HARVEST VALUE TREND */}
                <section>

                    <div className="mb-4 flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">

                            <span className="text-lg font-bold">
                                ₱
                            </span>

                        </div>


                        <div>

                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">
                                Value Monitoring
                            </p>


                            <p className="mt-0.5 text-sm text-gray-500">
                                Monthly harvest valuation for the selected year.
                            </p>

                        </div>

                    </div>


                    <div className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

                        {/* CHART HEADER */}
                        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">

                            <div>

                                <h2 className="text-xl font-bold text-gray-900">
                                    Harvest Value Trend
                                </h2>


                                <p className="mt-1 text-sm leading-6 text-gray-500">
                                    Estimated monthly value of validated harvest
                                    records for {selectedTrendYear}.
                                </p>

                            </div>


                            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">

                                <label
                                    htmlFor="harvest-trend-year"
                                    className="text-sm font-medium text-gray-600"
                                >
                                    Year
                                </label>


                                <select
                                    id="harvest-trend-year"
                                    value={
                                        selectedTrendYear
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        changeTrendYear(
                                            event.target.value
                                        )
                                    }
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-700 outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100 sm:w-[130px]"
                                >

                                    {trendYears.length >
                                    0 ? (

                                        trendYears.map(
                                            (
                                                year
                                            ) => (

                                                <option
                                                    key={
                                                        year
                                                    }
                                                    value={
                                                        year
                                                    }
                                                >
                                                    {
                                                        year
                                                    }
                                                </option>

                                            )
                                        )

                                    ) : (

                                        <option
                                            value={
                                                selectedTrendYear
                                            }
                                        >
                                            {
                                                selectedTrendYear
                                            }
                                        </option>

                                    )}

                                </select>

                            </div>

                        </div>


                        {/* CHART BODY */}
                        <div className="h-[340px] p-3 sm:h-[390px] sm:p-5 lg:h-[430px]">

                            {harvestValueTrend.length >
                            0 ? (

                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >

                                    <LineChart
                                        data={
                                            harvestValueTrend
                                        }
                                        margin={{
                                            top:
                                                10,

                                            right:
                                                20,

                                            left:
                                                10,

                                            bottom:
                                                5,
                                        }}
                                    >

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="#d9e8dc"
                                        />


                                        <XAxis
                                            dataKey="month"
                                            tick={{
                                                fontSize:
                                                    11,
                                            }}
                                            interval={
                                                0
                                            }
                                        />


                                        <YAxis
                                            tick={{
                                                fontSize:
                                                    11,
                                            }}
                                            tickFormatter={
                                                formatCompactMoney
                                            }
                                            width={
                                                65
                                            }
                                        />


                                        <Tooltip
                                            formatter={(
                                                value
                                            ) => [
                                                formatMoney(
                                                    value
                                                ),
                                                'Harvest Value',
                                            ]}
                                            labelFormatter={(
                                                label
                                            ) =>
                                                `${label} ${selectedTrendYear}`
                                            }
                                        />


                                        <Legend />


                                        <Line
                                            type="monotone"
                                            dataKey="value"
                                            name="Harvest Value"
                                            stroke="#2563eb"
                                            strokeWidth={
                                                3
                                            }
                                            dot={{
                                                r:
                                                    4,
                                            }}
                                            activeDot={{
                                                r:
                                                    6,
                                            }}
                                        />

                                    </LineChart>

                                </ResponsiveContainer>

                            ) : (

                                <div className="flex h-full items-center justify-center rounded-2xl bg-gray-50 px-4 text-center">

                                    <div>

                                        <Icon
                                            icon="mdi:chart-line"
                                            width="32"
                                            className="mx-auto text-gray-300"
                                        />


                                        <p className="mt-3 font-medium text-gray-500">
                                            No harvest value data available
                                        </p>


                                        <p className="mt-1 text-sm text-gray-400">
                                            There are no validated harvest values
                                            recorded for {selectedTrendYear}.
                                        </p>

                                    </div>

                                </div>

                            )}

                        </div>

                    </div>

                </section>



                {/* RECENT HARVEST RECORDS */}
                <section className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm">

                    <div className="flex flex-col gap-4 border-b border-emerald-100 bg-gradient-to-r from-emerald-50 via-green-50/60 to-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">

                        <div className="flex items-start gap-3">

                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">

                                <Icon
                                    icon="mdi:basket-check-outline"
                                    width="23"
                                />

                            </div>


                            <div>

                                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
                                    Harvest Valuation
                                </p>


                                <h2 className="mt-1 text-xl font-bold text-gray-900">
                                    Recent Validated Harvest Records
                                </h2>


                                <p className="mt-1 text-sm leading-6 text-gray-500">
                                    Latest validated harvest records available
                                    for business monitoring and valuation.
                                </p>

                            </div>

                        </div>


                        <div className="w-fit rounded-2xl border border-emerald-100 bg-white px-4 py-2 shadow-sm">

                            <p className="text-xs font-medium text-gray-500">
                                Recent Records
                            </p>


                            <p className="mt-0.5 text-xl font-bold text-emerald-700">
                                {recentHarvestRecords.length}
                            </p>

                        </div>

                    </div>


                    <div className="p-4 sm:p-6">

                        <div className="max-h-[34rem] overflow-auto rounded-2xl border border-gray-100">

                            <table className="w-full min-w-[900px] text-sm">

                                <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

                                    <tr>

                                        <th className="px-4 py-3 text-left">
                                            Date
                                        </th>

                                        <th className="px-4 py-3 text-left">
                                            Commodity Category
                                        </th>

                                        <th className="px-4 py-3 text-left">
                                            Crop
                                        </th>

                                        <th className="px-4 py-3 text-left">
                                            Quantity
                                        </th>

                                        <th className="px-4 py-3 text-left">
                                            Applicable Price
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

                                    {recentHarvestRecords.length >
                                    0 ? (

                                        recentHarvestRecords.map(
                                            (
                                                record
                                            ) => (

                                                <tr
                                                    key={
                                                        record.id
                                                    }
                                                    className="border-b border-gray-100 transition hover:bg-green-50/40"
                                                >

                                                    <td className="whitespace-nowrap px-4 py-4">
                                                        {
                                                            record.entry_date
                                                        }
                                                    </td>


                                                    <td className="px-4 py-4">
                                                        {
                                                            record.category
                                                        }
                                                    </td>


                                                    <td className="px-4 py-4 font-semibold text-gray-800">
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


                                                    <td className="whitespace-nowrap px-4 py-4">

                                                        {record.price_per_unit !==
                                                        null
                                                            ? `${formatMoney(
                                                                  record.price_per_unit
                                                              )}/${record.unit}`
                                                            : '—'}

                                                    </td>


                                                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-emerald-700">

                                                        {record.total_value !==
                                                        null
                                                            ? formatMoney(
                                                                  record.total_value
                                                              )
                                                            : '—'}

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

                                        <tr>

                                            <td
                                                colSpan="7"
                                                className="px-6 py-14"
                                            >

                                                <div className="mx-auto max-w-sm text-center">

                                                    <Icon
                                                        icon="mdi:basket-outline"
                                                        width="32"
                                                        className="mx-auto text-gray-300"
                                                    />


                                                    <p className="mt-4 font-semibold text-gray-600">
                                                        No harvest valuation records yet
                                                    </p>


                                                    <p className="mt-1 text-sm leading-5 text-gray-400">
                                                        Validated harvest records will appear
                                                        here when they become available for
                                                        business monitoring.
                                                    </p>

                                                </div>

                                            </td>

                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>

                </section>

            </div>

        </ManagementLayout>
    )
}