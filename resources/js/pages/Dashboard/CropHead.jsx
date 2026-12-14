import { Icon } from '@iconify/react'
import { useState } from 'react'
import ManagementSidebar from '../../components/ManagementSidebar'
import { cropHeadMenu } from '../../components/managementMenus'

import {
    BarChart,
    Bar,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell,
} from 'recharts'


export default function CropHead({
    cropHead = {},
    dashboardStats = {},
    pendingEntries = [],
}) {
    const [
        sidebarOpen,
        setSidebarOpen,
    ] = useState(false)


    /*
    |--------------------------------------------------------------------------
    | GREETING
    |--------------------------------------------------------------------------
    */

    const hour =
        new Date().getHours()

    const greeting =
        hour < 12
            ? 'Good Morning'
            : hour < 18
                ? 'Good Afternoon'
                : 'Good Evening'

    const userName =
        cropHead?.name ||
        'Crop Department Head'


    /*
    |--------------------------------------------------------------------------
    | DASHBOARD CARDS
    |--------------------------------------------------------------------------
    */

    const stats = [
        {
            title:
                'Pending Validation',

            subtitle:
                'Records awaiting review',

            value:
                `${Number(
                    dashboardStats
                        ?.pendingValidation ??
                        0
                ).toLocaleString()} records`,

            icon:
                'mdi:clipboard-alert-outline',

            color:
                'text-amber-600',

            bg:
                'bg-amber-50',
        },

        {
            title:
                'Planting This Month',

            subtitle:
                'Validated planting entries',

            value:
                `${Number(
                    dashboardStats
                        ?.plantingThisMonth ??
                        0
                ).toLocaleString()} records`,

            icon:
                'mdi:sprout-outline',

            color:
                'text-green-700',

            bg:
                'bg-green-50',
        },

        {
            title:
                'Harvest This Month',

            subtitle:
                'Validated harvest entries',

            value:
                `${Number(
                    dashboardStats
                        ?.harvestThisMonth ??
                        0
                ).toLocaleString()} records`,

            icon:
                'mdi:basket-outline',

            color:
                'text-emerald-700',

            bg:
                'bg-emerald-50',
        },

        {
            title:
                'Mortality This Month',

            subtitle:
                'Validated mortality entries',

            value:
                `${Number(
                    dashboardStats
                        ?.mortalityThisMonth ??
                        0
                ).toLocaleString()} records`,

            icon:
                'mdi:alert-decagram-outline',

            color:
                'text-red-600',

            bg:
                'bg-red-50',
        },
    ]


    /*
    |--------------------------------------------------------------------------
    | CHART DATA
    |--------------------------------------------------------------------------
    */

    const plantingByCommodity =
        dashboardStats
            ?.plantingByCommodity ??
        []

    const monthlyHarvestTrend =
        dashboardStats
            ?.monthlyHarvestTrend ??
        []

    const entryTypeSummary =
        dashboardStats
            ?.entryTypeSummary ??
        []


    /*
    |--------------------------------------------------------------------------
    | CHART COLORS
    |--------------------------------------------------------------------------
    */

    const chartColors = {
        Fruit:
            '#F97316',

        Vegetable:
            '#65A30D',

        Seedling:
            '#22C55E',

        Seeds:
            '#EAB308',

        'Organic Input':
            '#84CC16',

        Rubber:
            '#92400E',

        'Forage Crop':
            '#14B8A6',

        Coconut:
            '#0EA5E9',

        Planting:
            '#16A34A',

        Harvest:
            '#F59E0B',

        Mortality:
            '#EF4444',

        Default:
            '#0F766E',
    }

    const chartGrid =
        '#E5E7EB'

    const axisColor =
        '#6B7280'


    /*
    |--------------------------------------------------------------------------
    | SIDEBAR
    |--------------------------------------------------------------------------
    */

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
<ManagementSidebar
    user={cropHead}
    role="Crop Department Head"
    subtitle="Crop Department"
    menuTitle="Crop Head Menu"
    activePage="dashboard"
    menuItems={cropHeadMenu}
    storageKey="agrimonitor-crop-head-sidebar-scroll"
    sidebarOpen={sidebarOpen}
    onClose={() => setSidebarOpen(false)}
/>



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
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700 transition hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-green-500"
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
                            Crop Head Dashboard
                        </p>

                    </div>

                </div>



                {/* CONTENT */}
                <div className="space-y-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">


                    {/* HERO */}
                    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7 lg:p-8">

                        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[38px] border-white/5" />


                        <div className="pointer-events-none absolute right-8 top-4 opacity-[0.08]">

                            <Icon
                                icon="mdi:leaf"
                                width="180"
                            />

                        </div>


                        <div className="relative z-10 max-w-3xl">

                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">

                                <Icon
                                    icon="mdi:view-dashboard-outline"
                                    width="17"
                                />

                                Crop Department Dashboard

                            </div>


                            <h1 className="mt-4 break-words text-2xl font-bold sm:text-3xl lg:text-4xl">
                                {greeting}, {userName}!
                            </h1>


                            <p className="mt-2 max-w-2xl text-sm leading-6 text-green-100 sm:text-base">
                                Review pending production records,
                                monitor current crop activities,
                                and access harvest forecasting
                                results.
                            </p>


                            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">

                                <a
                                    href="/crop-head/validation"
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-600"
                                >

                                    <Icon
                                        icon="mdi:clipboard-check-outline"
                                        width="19"
                                    />

                                    Review Pending Entries

                                </a>


                                <a
                                    href="/crop-head/forecast-results"
                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                                >

                                    <Icon
                                        icon="mdi:chart-line"
                                        width="19"
                                    />

                                    View Forecast Results

                                </a>

                            </div>

                        </div>

                    </section>



                    {/* SUMMARY CARDS */}
                    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                        {stats.map(
                            (
                                item,
                                index
                            ) => (

                                <div
                                    key={
                                        index
                                    }
                                    className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm sm:p-6"
                                >

                                    <div className="flex items-start justify-between gap-4">

                                        <div className="min-w-0">

                                            <p className="text-sm font-medium text-gray-500">
                                                {
                                                    item.title
                                                }
                                            </p>


                                            <h3
                                                className={`mt-2 break-words text-2xl font-bold ${item.color}`}
                                            >
                                                {
                                                    item.value
                                                }
                                            </h3>


                                            <p className="mt-1 text-xs leading-5 text-gray-400">
                                                {
                                                    item.subtitle
                                                }
                                            </p>

                                        </div>


                                        <div
                                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl sm:h-14 sm:w-14 ${item.bg} ${item.color}`}
                                        >

                                            <Icon
                                                icon={
                                                    item.icon
                                                }
                                                width="28"
                                            />

                                        </div>

                                    </div>

                                </div>

                            )
                        )}

                    </section>



                    {/* MAIN CHARTS */}
                    <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">


                        {/* PLANTING BY COMMODITY */}
                        <ChartCard
                            title="Planting Activity by Commodity"
                            description="Number of validated planting records grouped by commodity category."
                        >

                            {plantingByCommodity.length >
                            0 ? (

                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >

                                    <BarChart
                                        data={
                                            plantingByCommodity
                                        }
                                        margin={{
                                            top: 10,
                                            right: 10,
                                            left: -10,
                                            bottom: 5,
                                        }}
                                    >

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke={
                                                chartGrid
                                            }
                                        />


                                        <XAxis
                                            dataKey="category"
                                            tick={{
                                                fill:
                                                    axisColor,

                                                fontSize:
                                                    11,
                                            }}
                                            interval={
                                                0
                                            }
                                        />


                                        <YAxis
                                            allowDecimals={
                                                false
                                            }
                                            tick={{
                                                fill:
                                                    axisColor,

                                                fontSize:
                                                    11,
                                            }}
                                        />


                                        <Tooltip
                                            formatter={(
                                                value
                                            ) => [
                                                `${Number(
                                                    value ??
                                                        0
                                                ).toLocaleString()} records`,

                                                'Validated Planting',
                                            ]}
                                        />


                                        <Bar
                                            dataKey="records"
                                            name="Validated Planting Records"
                                            radius={[
                                                8,
                                                8,
                                                0,
                                                0,
                                            ]}
                                        >

                                            {plantingByCommodity.map(
                                                (
                                                    entry,
                                                    index
                                                ) => (

                                                    <Cell
                                                        key={`planting-${index}`}
                                                        fill={
                                                            chartColors[
                                                                entry
                                                                    .category
                                                            ] ||
                                                            chartColors.Default
                                                        }
                                                    />

                                                )
                                            )}

                                        </Bar>

                                    </BarChart>

                                </ResponsiveContainer>

                            ) : (

                                <EmptyChart
                                    icon="mdi:sprout-outline"
                                    title="No planting records available"
                                />

                            )}

                        </ChartCard>



                        {/* MONTHLY HARVEST */}
                        <ChartCard
                            title="Monthly Harvest Activity"
                            description={`Number of validated harvest records recorded each month for ${
                                dashboardStats
                                    ?.currentYear ??
                                'the current year'
                            }.`}
                        >

                            {monthlyHarvestTrend.length >
                            0 ? (

                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >

                                    <LineChart
                                        data={
                                            monthlyHarvestTrend
                                        }
                                        margin={{
                                            top: 10,
                                            right: 10,
                                            left: -10,
                                            bottom: 5,
                                        }}
                                    >

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke={
                                                chartGrid
                                            }
                                        />


                                        <XAxis
                                            dataKey="period"
                                            tick={{
                                                fill:
                                                    axisColor,

                                                fontSize:
                                                    10,
                                            }}
                                            minTickGap={
                                                18
                                            }
                                        />


                                        <YAxis
                                            allowDecimals={
                                                false
                                            }
                                            tick={{
                                                fill:
                                                    axisColor,

                                                fontSize:
                                                    11,
                                            }}
                                        />


                                        <Tooltip
                                            formatter={(
                                                value
                                            ) => [
                                                `${Number(
                                                    value ??
                                                        0
                                                ).toLocaleString()} records`,

                                                'Validated Harvest',
                                            ]}
                                        />


                                        <Line
                                            type="monotone"
                                            dataKey="records"
                                            name="Validated Harvest Records"
                                            stroke="#0F766E"
                                            strokeWidth={
                                                3
                                            }
                                            dot={{
                                                r:
                                                    4,

                                                fill:
                                                    '#0F766E',
                                            }}
                                            activeDot={{
                                                r:
                                                    6,
                                            }}
                                        />

                                    </LineChart>

                                </ResponsiveContainer>

                            ) : (

                                <EmptyChart
                                    icon="mdi:basket-outline"
                                    title="No harvest records available for the current year"
                                />

                            )}

                        </ChartCard>

                    </section>



                    {/* LOWER SECTION */}
                    <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">


                        {/* ENTRY TYPE */}
                        <ChartCard
                            title="Validated Activity by Entry Type"
                            description="Distribution of validated Planting, Harvest, and Mortality records."
                            className="xl:col-span-1"
                            chartHeight="260px"
                        >

                            {entryTypeSummary.length >
                            0 ? (

                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >

                                    <BarChart
                                        data={
                                            entryTypeSummary
                                        }
                                        margin={{
                                            top: 10,
                                            right: 10,
                                            left: -10,
                                            bottom: 5,
                                        }}
                                    >

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke={
                                                chartGrid
                                            }
                                        />


                                        <XAxis
                                            dataKey="type"
                                            tick={{
                                                fill:
                                                    axisColor,

                                                fontSize:
                                                    11,
                                            }}
                                        />


                                        <YAxis
                                            allowDecimals={
                                                false
                                            }
                                            tick={{
                                                fill:
                                                    axisColor,

                                                fontSize:
                                                    11,
                                            }}
                                        />


                                        <Tooltip
                                            formatter={(
                                                value
                                            ) => [
                                                `${Number(
                                                    value ??
                                                        0
                                                ).toLocaleString()} records`,

                                                'Validated Records',
                                            ]}
                                        />


                                        <Bar
                                            dataKey="records"
                                            name="Validated Records"
                                            radius={[
                                                8,
                                                8,
                                                0,
                                                0,
                                            ]}
                                        >

                                            {entryTypeSummary.map(
                                                (
                                                    entry,
                                                    index
                                                ) => (

                                                    <Cell
                                                        key={`entry-type-${index}`}
                                                        fill={
                                                            chartColors[
                                                                entry
                                                                    .type
                                                            ] ||
                                                            chartColors.Default
                                                        }
                                                    />

                                                )
                                            )}

                                        </Bar>

                                    </BarChart>

                                </ResponsiveContainer>

                            ) : (

                                <EmptyChart
                                    icon="mdi:chart-bar"
                                    title="No validated activity records available"
                                />

                            )}

                        </ChartCard>



                        {/* PENDING VALIDATION */}
                        <div className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm xl:col-span-2">

                            <div className="border-b border-green-100 bg-gradient-to-r from-green-50 to-white p-5 sm:p-6">

                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">

                                    <div>

                                        <h2 className="text-xl font-bold text-gray-900">
                                            Pending Validation Entries
                                        </h2>


                                        <p className="mt-1 text-sm leading-6 text-gray-500">
                                            Recent records submitted by
                                            staff awaiting review.
                                        </p>

                                    </div>


                                    <a
                                        href="/crop-head/validation"
                                        className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-green-700 hover:underline"
                                    >

                                        View all

                                        <Icon
                                            icon="mdi:arrow-right"
                                            width="17"
                                        />

                                    </a>

                                </div>

                            </div>


                            <div className="max-h-[28rem] overflow-y-auto p-4 sm:p-5">

                                {pendingEntries.length >
                                0 ? (

                                    <div className="space-y-3">

                                        {pendingEntries.map(
                                            (
                                                item
                                            ) => (

                                                <div
                                                    key={
                                                        item.id
                                                    }
                                                    className="flex flex-col gap-4 rounded-2xl border border-gray-100 p-4 transition hover:bg-green-50/30 lg:flex-row lg:items-center lg:justify-between"
                                                >

                                                    <div className="min-w-0">

                                                        <div className="flex flex-wrap items-center gap-2">

                                                            <h3 className="break-words font-semibold text-gray-900">
                                                                {
                                                                    item.crop
                                                                }
                                                            </h3>


                                                            <span
                                                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${entryTypeBadge(
                                                                    item.entry_type
                                                                )}`}
                                                            >
                                                                {
                                                                    item.entry_type
                                                                }
                                                            </span>

                                                        </div>


                                                        <p className="mt-2 text-sm text-gray-500">
                                                            {
                                                                item.category
                                                            }{' '}
                                                            •{' '}
                                                            {Number(
                                                                item.quantity ??
                                                                    0
                                                            ).toLocaleString(
                                                                undefined,
                                                                {
                                                                    maximumFractionDigits:
                                                                        2,
                                                                }
                                                            )}{' '}
                                                            {
                                                                item.unit
                                                            }
                                                        </p>


                                                        <p className="mt-1 text-xs text-gray-400">
                                                            Submitted by{' '}
                                                            {
                                                                item.submitted_by
                                                            }
                                                        </p>

                                                    </div>


                                                    <div className="lg:text-right">

                                                        <p className="text-sm text-gray-500">
                                                            {
                                                                item.date
                                                            }
                                                        </p>


                                                        <span className="mt-2 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                                                            {
                                                                item.status
                                                            }
                                                        </span>

                                                    </div>

                                                </div>

                                            )
                                        )}

                                    </div>

                                ) : (

                                    <div className="flex min-h-[220px] items-center justify-center text-center">

                                        <div>

                                            <Icon
                                                icon="mdi:clipboard-check-outline"
                                                width="34"
                                                className="mx-auto text-gray-300"
                                            />

                                            <p className="mt-3 font-semibold text-gray-600">
                                                No pending validation entries
                                            </p>

                                            <p className="mt-1 text-sm text-gray-400">
                                                All submitted records have been reviewed.
                                            </p>

                                        </div>

                                    </div>

                                )}

                            </div>

                        </div>

                    </section>

                </div>

            </main>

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
    children,
    className = '',
    chartHeight = '300px',
}) {
    return (
        <div
            className={`min-w-0 rounded-3xl border border-green-100 bg-white p-5 shadow-sm sm:p-6 ${className}`}
        >

            <div className="mb-5">

                <h2 className="text-lg font-bold text-gray-900">
                    {title}
                </h2>

                <p className="mt-1 text-sm leading-6 text-gray-500">
                    {description}
                </p>

            </div>


            <div
                className="w-full"
                style={{
                    height:
                        chartHeight,
                }}
            >
                {children}
            </div>

        </div>
    )
}



/*
|--------------------------------------------------------------------------
| EMPTY CHART
|--------------------------------------------------------------------------
*/

function EmptyChart({
    icon,
    title,
}) {
    return (
        <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-gray-50 text-center">

            <div className="px-4">

                <Icon
                    icon={icon}
                    width="32"
                    className="mx-auto text-gray-300"
                />

                <p className="mt-3 text-sm font-medium text-gray-500">
                    {title}
                </p>

            </div>

        </div>
    )
}



/*
|--------------------------------------------------------------------------
| ENTRY TYPE BADGE
|--------------------------------------------------------------------------
*/

function entryTypeBadge(
    type
) {
    switch (type) {
        case 'Planting':
            return 'bg-green-50 text-green-700'

        case 'Harvest':
            return 'bg-orange-50 text-orange-700'

        case 'Mortality':
            return 'bg-red-50 text-red-700'

        default:
            return 'bg-gray-50 text-gray-700'
    }
}