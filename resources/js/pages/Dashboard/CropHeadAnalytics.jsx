import { useState } from 'react'
import { router } from '@inertiajs/react'
import { Icon } from '@iconify/react'

import ManagementSidebar from '../../components/ManagementSidebar'
import { cropHeadMenu } from '../../components/managementMenus'

import {
    BarChart,
    Bar,
    LineChart,
    Line,
    AreaChart,
    Area,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts'

export default function CropHeadAnalytics({
    cropHead = {},
    filters = {},
    filterOptions = {},
    analytics = {},
}) {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [selected, setSelected] = useState(filters)

    const colors = {
        Production: '#15803d',
        Harvest: '#c46a14',
        Mortality: '#b91c1c',
        Fruit: '#d97706',
        Vegetable: '#65a30d',
        Seedling: '#22c55e',
        Organic: '#84cc16',
        Rubber: '#92400e',
        'Forage Crop': '#0f766e',
        Default: '#166534',
    }

    const applyFilter = (newFilters) => {
        const merged = { ...selected, ...newFilters }

        setSelected(merged)

        router.get('/crop-head/descriptive-analytics', merged, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        })
    }

    const resetFilters = () => {
        setSelected({})

        router.get('/crop-head/descriptive-analytics', {}, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        })
    }

    const formatQty = (value) =>
        Number(value ?? 0).toLocaleString()

    const StatCard = ({
        title,
        value,
        subtitle,
        icon,
        color,
    }) => (
        <div className="w-full min-w-0 rounded-3xl border border-green-100 bg-white p-3 shadow-sm sm:p-5 2xl:p-6">

            <div className="flex min-w-0 items-start justify-between gap-2 sm:gap-3">

                <div className="min-w-0 flex-1">

                    <p className="break-words text-xs text-gray-500 sm:text-sm">
                        {title}
                    </p>

                    <h3 className={`mt-2 break-words text-xl font-bold sm:text-2xl 2xl:text-3xl ${color}`}>
                        {value}
                    </h3>

                    <p className="mt-1 break-words text-xs leading-5 text-gray-400">
                        {subtitle}
                    </p>

                </div>

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green-50 sm:h-12 sm:w-12 sm:rounded-2xl 2xl:h-14 2xl:w-14">

                    <Icon
                        icon={icon}
                        width="26"
                        className={color}
                    />

                </div>

            </div>

        </div>
    )

    const ChartBox = ({ title, children }) => (
        <div className="w-full min-w-0 max-w-full overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

            <div className="border-b border-green-50 bg-gradient-to-r from-green-50 via-white to-white px-4 py-4 sm:px-6">

                <div className="flex min-w-0 items-center gap-2">

                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">

                        <Icon
                            icon="mdi:chart-box-outline"
                            width="18"
                        />

                    </div>

                    <h2 className="min-w-0 break-words text-base font-bold text-gray-800 sm:text-lg">
                        {title}
                    </h2>

                </div>

            </div>

            <div className="w-full min-w-0 p-3 sm:p-6">

                <div className="h-[280px] w-full min-w-0 sm:h-[320px]">
                    {children}
                </div>

            </div>

        </div>
    )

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
                activePage="analytics"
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
                            Crop Production Analytics
                        </p>

                    </div>

                </div>

                {/* PAGE HEADER */}
                <div className="min-w-0 border-b border-green-100 bg-white px-4 py-5 sm:px-6 lg:px-10 lg:py-6">

                    <p className="break-words text-xs font-semibold uppercase tracking-widest text-green-700">
                        Crop Department Head Portal
                    </p>

                    <h1 className="mt-1 break-words text-2xl font-bold sm:text-3xl">
                        Crop Production Analytics
                    </h1>

                    <p className="mt-2 text-sm leading-6 text-gray-500 sm:text-base">
                        Analyze validated production, harvest,
                        mortality, and crop performance.
                    </p>

                </div>

                {/* PAGE CONTENT */}
                <section className="w-full min-w-0 space-y-6 px-3 py-4 sm:px-6 sm:py-6 lg:space-y-8 lg:px-8 lg:py-8">

                    {/* ANALYTICS FILTERS */}
                    <div className="w-full min-w-0 overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

                        <div className="relative overflow-hidden bg-gradient-to-r from-[#064e3b] via-[#0b6b4f] to-[#15803d] px-4 py-5 text-white sm:px-6">

                            <div className="pointer-events-none absolute -right-10 -top-14 h-36 w-36 rounded-full bg-white/10" />

                            <div className="relative flex min-w-0 items-start gap-3">

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">

                                    <Icon
                                        icon="mdi:filter-variant"
                                        width="24"
                                    />

                                </div>

                                <div className="min-w-0">

                                    <p className="break-words text-xs font-semibold uppercase tracking-[0.16em] text-green-100">
                                        Analytics Controls
                                    </p>

                                    <h2 className="mt-0.5 break-words text-lg font-bold sm:text-xl">
                                        Filter Crop Insights
                                    </h2>

                                    <p className="mt-1 max-w-2xl text-sm leading-6 text-green-50/90">
                                        Refine the analytics by reporting
                                        period, commodity category, crop,
                                        or production record type.
                                    </p>

                                </div>

                            </div>

                        </div>

                        <div className="min-w-0 p-4 sm:p-6">

                            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">

                                {/* YEAR */}
                                <div className="min-w-0">

                                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-gray-500">

                                        <Icon
                                            icon="mdi:calendar-outline"
                                            width="16"
                                            className="shrink-0 text-green-700"
                                        />

                                        Year

                                    </label>

                                    <select
                                        className="w-full min-w-0 max-w-full rounded-xl border border-green-100 bg-green-50/40 px-3 py-3 text-base font-medium text-gray-700 outline-none transition hover:border-green-200 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100 sm:text-sm"
                                        value={selected.year ?? ''}
                                        onChange={(e) =>
                                            applyFilter({
                                                year: e.target.value,
                                            })
                                        }
                                    >

                                        <option value="">
                                            All Years
                                        </option>

                                        {(filterOptions.years ?? []).map(
                                            (year) => (

                                                <option
                                                    key={year}
                                                    value={year}
                                                >
                                                    {year}
                                                </option>

                                            )
                                        )}

                                    </select>

                                </div>

                                {/* MONTH */}
                                <div className="min-w-0">

                                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-gray-500">

                                        <Icon
                                            icon="mdi:calendar-month-outline"
                                            width="16"
                                            className="shrink-0 text-blue-700"
                                        />

                                        Month

                                    </label>

                                    <select
                                        className="w-full min-w-0 max-w-full rounded-xl border border-blue-100 bg-blue-50/40 px-3 py-3 text-base font-medium text-gray-700 outline-none transition hover:border-blue-200 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 sm:text-sm"
                                        value={selected.month ?? ''}
                                        onChange={(e) =>
                                            applyFilter({
                                                month: e.target.value,
                                            })
                                        }
                                    >

                                        <option value="">
                                            All Months
                                        </option>

                                        {[
                                            ['1', 'January'],
                                            ['2', 'February'],
                                            ['3', 'March'],
                                            ['4', 'April'],
                                            ['5', 'May'],
                                            ['6', 'June'],
                                            ['7', 'July'],
                                            ['8', 'August'],
                                            ['9', 'September'],
                                            ['10', 'October'],
                                            ['11', 'November'],
                                            ['12', 'December'],
                                        ].map(([value, label]) => (

                                            <option
                                                key={value}
                                                value={value}
                                            >
                                                {label}
                                            </option>

                                        ))}

                                    </select>

                                </div>

                                {/* COMMODITY CATEGORY */}
                                <div className="min-w-0">

                                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-gray-500">

                                        <Icon
                                            icon="mdi:shape-outline"
                                            width="16"
                                            className="shrink-0 text-amber-700"
                                        />

                                        <span className="min-w-0 break-words">
                                            Commodity Category
                                        </span>

                                    </label>

                                    <select
                                        className="w-full min-w-0 max-w-full rounded-xl border border-amber-100 bg-amber-50/40 px-3 py-3 text-base font-medium text-gray-700 outline-none transition hover:border-amber-200 focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-100 sm:text-sm"
                                        value={selected.category ?? ''}
                                        onChange={(e) =>
                                            applyFilter({
                                                category: e.target.value,
                                                crop_id: '',
                                            })
                                        }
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

                                </div>

                                {/* CROP */}
                                <div className="min-w-0">

                                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-gray-500">

                                        <Icon
                                            icon="mdi:sprout-outline"
                                            width="16"
                                            className="shrink-0 text-emerald-700"
                                        />

                                        Crop

                                    </label>

                                    <select
                                        className="w-full min-w-0 max-w-full rounded-xl border border-emerald-100 bg-emerald-50/40 px-3 py-3 text-base font-medium text-gray-700 outline-none transition hover:border-emerald-200 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100 sm:text-sm"
                                        value={selected.crop_id ?? ''}
                                        onChange={(e) =>
                                            applyFilter({
                                                crop_id: e.target.value,
                                            })
                                        }
                                    >

                                        <option value="">
                                            All Crops
                                        </option>

                                        {(filterOptions.crops ?? [])
                                            .filter(
                                                (crop) =>
                                                    !selected.category ||
                                                    crop.category ===
                                                        selected.category
                                            )
                                            .sort((a, b) =>
                                                a.name.localeCompare(b.name)
                                            )
                                            .map((crop) => (

                                                <option
                                                    key={crop.id}
                                                    value={crop.id}
                                                >
                                                    {crop.name}
                                                </option>

                                            ))}

                                    </select>

                                </div>

                                {/* ENTRY TYPE */}
                                <div className="min-w-0">

                                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-gray-500">

                                        <Icon
                                            icon="mdi:file-document-outline"
                                            width="16"
                                            className="shrink-0 text-violet-700"
                                        />

                                        Entry Type

                                    </label>

                                    <select
                                        className="w-full min-w-0 max-w-full rounded-xl border border-violet-100 bg-violet-50/40 px-3 py-3 text-base font-medium text-gray-700 outline-none transition hover:border-violet-200 focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100 sm:text-sm"
                                        value={selected.entry_type ?? ''}
                                        onChange={(e) =>
                                            applyFilter({
                                                entry_type: e.target.value,
                                            })
                                        }
                                    >

                                        <option value="">
                                            All Entry Types
                                        </option>

                                        <option value="Production">
                                            Production
                                        </option>

                                        <option value="Harvest">
                                            Harvest
                                        </option>

                                        <option value="Mortality">
                                            Mortality
                                        </option>

                                    </select>

                                </div>

                            </div>

                            {/* RESET FILTERS */}
                            <div className="mt-5 flex min-w-0 flex-col gap-3 border-t border-gray-100 pt-4 lg:flex-row lg:items-center lg:justify-between">

                                <div className="flex min-w-0 items-start gap-2 rounded-xl bg-blue-50 px-3 py-2.5 text-sm leading-5 text-blue-800">

                                    <Icon
                                        icon="mdi:information-outline"
                                        width="18"
                                        className="mt-0.5 shrink-0"
                                    />

                                    <span className="min-w-0 break-words">
                                        Analytics are calculated from
                                        validated production records only.
                                    </span>

                                </div>

                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-gray-300 hover:bg-gray-50 lg:w-auto"
                                >

                                    <Icon
                                        icon="mdi:filter-remove-outline"
                                        width="18"
                                        className="shrink-0"
                                    />

                                    Reset Filters

                                </button>

                            </div>

                        </div>

                    </div>

                    {/* SUMMARY CARDS */}
                    <div className="grid min-w-0 grid-cols-1 gap-3 min-[360px]:grid-cols-2 xl:grid-cols-4 sm:gap-4 2xl:gap-6">

                        <StatCard
                            title="Production Records"
                            value={`${formatQty(
                                analytics.productionRecords
                            )} records`}
                            subtitle="Validated production entries"
                            icon="mdi:sprout-outline"
                            color="text-green-700"
                        />

                        <StatCard
                            title="Harvest Records"
                            value={`${formatQty(
                                analytics.harvestRecords
                            )} records`}
                            subtitle="Validated harvest entries"
                            icon="mdi:basket-outline"
                            color="text-orange-700"
                        />

                        <StatCard
                            title="Mortality Records"
                            value={`${formatQty(
                                analytics.mortalityRecords
                            )} records`}
                            subtitle="Validated mortality entries"
                            icon="mdi:alert-decagram-outline"
                            color="text-red-700"
                        />

                        <StatCard
                            title="Validated Entries"
                            value={`${formatQty(
                                analytics.validatedRecords
                            )} records`}
                            subtitle="All approved records in the current filter"
                            icon="mdi:check-decagram-outline"
                            color="text-emerald-700"
                        />

                    </div>

                                        {/* ANALYTICS CHARTS */}
                    <div className="grid w-full min-w-0 grid-cols-1 gap-6 xl:grid-cols-2">

                        {/* PRODUCTION OUTPUT BY CROP */}
                        <ChartBox title="Production Output by Crop">

                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                                minWidth={0}
                            >

                                <BarChart
                                    data={analytics.productionByCrop ?? []}
                                >

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#e5e7eb"
                                    />

                                    <XAxis
                                        dataKey="crop"
                                        tick={{ fontSize: 11 }}
                                        minTickGap={18}
                                    />

                                    <YAxis
                                        tick={{ fontSize: 11 }}
                                    />

                                    <Tooltip
                                        formatter={(value, name, props) => [
                                            `${formatQty(value)} ${
                                                props?.payload?.unit ?? ''
                                            }`,
                                            'Production',
                                        ]}
                                    />

                                    <Bar
                                        dataKey="quantity"
                                        radius={[8, 8, 0, 0]}
                                    >

                                        {(analytics.productionByCrop ?? []).map(
                                            (item, index) => (

                                                <Cell
                                                    key={index}
                                                    fill="#15803d"
                                                    onClick={() =>
                                                        applyFilter({
                                                            crop_id:
                                                                filterOptions.crops?.find(
                                                                    (c) =>
                                                                        c.name === item.crop
                                                                )?.id,
                                                        })
                                                    }
                                                />

                                            )
                                        )}

                                    </Bar>

                                </BarChart>

                            </ResponsiveContainer>

                        </ChartBox>

                        {/* HARVEST OUTPUT BY CROP */}
                        <ChartBox title="Harvest Output by Crop">

                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                                minWidth={0}
                            >

                                <BarChart
                                    data={analytics.harvestByCrop ?? []}
                                >

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#e5e7eb"
                                    />

                                    <XAxis
                                        dataKey="crop"
                                        tick={{ fontSize: 11 }}
                                        minTickGap={18}
                                    />

                                    <YAxis
                                        tick={{ fontSize: 11 }}
                                    />

                                    <Tooltip
                                        formatter={(value, name, props) => [
                                            `${formatQty(value)} ${
                                                props?.payload?.unit ?? ''
                                            }`,
                                            'Harvest',
                                        ]}
                                    />

                                    <Bar
                                        dataKey="quantity"
                                        fill="#c46a14"
                                        radius={[8, 8, 0, 0]}
                                    />

                                </BarChart>

                            </ResponsiveContainer>

                        </ChartBox>

                        {/* MONTHLY PRODUCTION TREND */}
                        <ChartBox title="Monthly Production Trend">

                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                                minWidth={0}
                            >

                                <LineChart
                                    data={analytics.monthlyProductionTrend ?? []}
                                >

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#e5e7eb"
                                    />

                                    <XAxis
                                        dataKey="period"
                                        tick={{ fontSize: 11 }}
                                        interval="preserveStartEnd"
                                        minTickGap={18}
                                    />

                                    <YAxis
                                        tick={{ fontSize: 11 }}
                                    />

                                    <Tooltip
                                        formatter={(value, name, props) => [
                                            `${formatQty(value)} ${
                                                props?.payload?.unit ?? ''
                                            }`,
                                            'Production',
                                        ]}
                                    />

                                    <Line
                                        type="monotone"
                                        dataKey="quantity"
                                        stroke="#15803d"
                                        strokeWidth={4}
                                        dot={{ r: 5 }}
                                    />

                                </LineChart>

                            </ResponsiveContainer>

                        </ChartBox>

                        {/* MONTHLY HARVEST TREND */}
                        <ChartBox title="Monthly Harvest Trend">

                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                                minWidth={0}
                            >

                                <AreaChart
                                    data={analytics.monthlyHarvestTrend ?? []}
                                >

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#e5e7eb"
                                    />

                                    <XAxis
                                        dataKey="period"
                                        tick={{ fontSize: 11 }}
                                        interval="preserveStartEnd"
                                        minTickGap={18}
                                    />

                                    <YAxis
                                        tick={{ fontSize: 11 }}
                                    />

                                    <Tooltip
                                        formatter={(value, name, props) => [
                                            `${formatQty(value)} ${
                                                props?.payload?.unit ?? ''
                                            }`,
                                            'Harvest',
                                        ]}
                                    />

                                    <Area
                                        type="monotone"
                                        dataKey="quantity"
                                        stroke="#c46a14"
                                        fill="#fed7aa"
                                        strokeWidth={4}
                                    />

                                </AreaChart>

                            </ResponsiveContainer>

                        </ChartBox>

                        {/* VALIDATED RECORDS BY ENTRY TYPE */}
                        <ChartBox title="Validated Records by Entry Type">

                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                                minWidth={0}
                            >

                                <BarChart
                                    data={analytics.entryTypeSummary ?? []}
                                >

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#e5e7eb"
                                    />

                                    <XAxis
                                        dataKey="type"
                                        tick={{ fontSize: 11 }}
                                        minTickGap={12}
                                    />

                                    <YAxis
                                        tick={{ fontSize: 11 }}
                                    />

                                    <Tooltip />

                                    <Bar
                                        dataKey="records"
                                        name="Validated Records"
                                        radius={[8, 8, 0, 0]}
                                    >

                                        {(analytics.entryTypeSummary ?? []).map(
                                            (item, index) => (

                                                <Cell
                                                    key={index}
                                                    fill={
                                                        colors[item.type] ||
                                                        colors.Default
                                                    }
                                                    onClick={() =>
                                                        applyFilter({
                                                            entry_type: item.type,
                                                        })
                                                    }
                                                />

                                            )
                                        )}

                                    </Bar>

                                </BarChart>

                            </ResponsiveContainer>

                        </ChartBox>

                        {/* VALIDATED ACTIVITY BY CATEGORY */}
                        <ChartBox title="Validated Activity by Category">

                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                                minWidth={0}
                            >

                                <BarChart
                                    data={analytics.categorySummary ?? []}
                                    layout="vertical"
                                >

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#e5e7eb"
                                    />

                                    <XAxis
                                        type="number"
                                        tick={{ fontSize: 11 }}
                                    />

                                    <YAxis
                                        dataKey="category"
                                        type="category"
                                        width={100}
                                        tick={{ fontSize: 11 }}
                                    />

                                    <Tooltip />

                                    <Bar
                                        dataKey="records"
                                        name="Validated Records"
                                        radius={[0, 8, 8, 0]}
                                    >

                                        {(analytics.categorySummary ?? []).map(
                                            (item, index) => (

                                                <Cell
                                                    key={index}
                                                    fill={
                                                        colors[item.category] ||
                                                        colors.Default
                                                    }
                                                    onClick={() =>
                                                        applyFilter({
                                                            category: item.category,
                                                        })
                                                    }
                                                />

                                            )
                                        )}

                                    </Bar>

                                </BarChart>

                            </ResponsiveContainer>

                        </ChartBox>

                    </div>

                    {/* LATEST VALIDATED RECORDS */}
                    <div className="w-full min-w-0 max-w-full overflow-hidden rounded-3xl border border-green-100 bg-white p-4 shadow-sm sm:p-6">

                        <h2 className="mb-1 break-words text-lg font-semibold sm:text-xl">
                            Latest Validated Records
                        </h2>

                        <p className="mb-5 text-sm leading-6 text-gray-500">
                            Recent approved production records.
                        </p>

                        {/* MOBILE TABLE GUIDE */}
                        <div className="mb-3 flex min-w-0 items-center gap-2 rounded-xl bg-green-50 px-3 py-2 text-xs text-green-700 2xl:hidden">

                            <Icon
                                icon="mdi:swap-horizontal"
                                width="18"
                                className="shrink-0"
                            />

                            <span className="min-w-0">
                                Swipe horizontally to view all columns.
                            </span>

                        </div>

                        {/* SCROLLABLE TABLE */}
                        <div className="max-h-[38rem] w-full min-w-0 max-w-full overflow-auto rounded-2xl border border-gray-100">

                            <table className="w-full min-w-[850px] text-sm">

                                <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

                                    <tr>

                                        <th className="p-3 text-left">
                                            Date
                                        </th>

                                        <th className="p-3 text-left">
                                            Crop
                                        </th>

                                        <th className="p-3 text-left">
                                            Category
                                        </th>

                                        <th className="p-3 text-left">
                                            Type
                                        </th>

                                        <th className="p-3 text-left">
                                            Quantity
                                        </th>

                                        <th className="p-3 text-left">
                                            Encoded By
                                        </th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {(analytics.latestRecords ?? []).length > 0 ? (

                                        (analytics.latestRecords ?? []).map(
                                            (record) => (

                                                <tr
                                                    key={record.id}
                                                    className="border-b transition hover:bg-green-50/40"
                                                >

                                                    <td className="whitespace-nowrap p-3">
                                                        {record.entry_date}
                                                    </td>

                                                    <td className="p-3 font-medium">
                                                        {record.crop}
                                                    </td>

                                                    <td className="p-3">
                                                        {record.category}
                                                    </td>

                                                    <td className="p-3">
                                                        {record.entry_type}
                                                    </td>

                                                    <td className="whitespace-nowrap p-3">

                                                        {Number(
                                                            record.quantity
                                                        ).toLocaleString(
                                                            undefined,
                                                            {
                                                                minimumFractionDigits: 0,
                                                                maximumFractionDigits: 2,
                                                            }
                                                        )}{' '}

                                                        {record.unit}

                                                    </td>

                                                    <td className="p-3">
                                                        {record.encoded_by ??
                                                            'Unknown User'}
                                                    </td>

                                                </tr>

                                            )
                                        )

                                    ) : (

                                        <tr>

                                            <td
                                                colSpan="6"
                                                className="px-4 py-12 text-center text-gray-400"
                                            >
                                                No validated records match
                                                the selected filters.
                                            </td>

                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>

                </section>

            </main>

        </div>
    )
}