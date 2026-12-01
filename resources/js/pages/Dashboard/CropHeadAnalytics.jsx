import { useState } from 'react'
import { router } from '@inertiajs/react'
import { Icon } from '@iconify/react'
import { useLayoutEffect, useRef } from 'react'
import {
    BarChart, Bar, LineChart, Line, AreaChart, Area,
    PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { Info } from 'lucide-react';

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

    const formatQty = (value) => Number(value ?? 0).toLocaleString()

    const StatCard = ({ title, value, subtitle, icon, color }) => (
        <div className="bg-white rounded-3xl border border-green-100 shadow-sm p-6">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-sm text-gray-500">{title}</p>
                    <h3 className={`text-3xl font-bold mt-2 ${color}`}>{value}</h3>
                    <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
                </div>
                <div className="w-14 h-14 rounded-2xl bg-green-50 flex items-center justify-center">
                    <Icon icon={icon} width="29" className={color} />
                </div>
            </div>
        </div>
    )

    const ChartBox = ({ title, children }) => (
    <div className="min-w-0 overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">
        <div className="border-b border-green-50 bg-gradient-to-r from-green-50 via-white to-white px-4 py-4 sm:px-6">
            <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-green-100 text-green-700">
                    <Icon
                        icon="mdi:chart-box-outline"
                        width="18"
                    />
                </div>

                <h2 className="text-base font-bold text-gray-800 sm:text-lg">
                    {title}
                </h2>
            </div>
        </div>

        <div className="p-4 sm:p-6">
            <div className="h-[280px] min-w-0 sm:h-[320px]">
                {children}
            </div>
        </div>
    </div>
)

    const initials =
    cropHead.name
        ?.split(" ")
        .filter(Boolean)
        .map(word => word[0])
        .slice(0,2)
        .join("")
        .toUpperCase() || "CH";

const activePage = 'analytics'

const navClass = (page) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl transition ${
        activePage === page
            ? 'bg-green-600 text-white shadow-md'
            : 'text-green-100 hover:bg-white/10'
    }`

const sidebarNavRef = useRef(null)

useLayoutEffect(() => {
    const nav = sidebarNavRef.current

    if (!nav) {
        return
    }

    const storageKey = 'agrimonitor-crop-head-sidebar-scroll'
    const savedPosition = sessionStorage.getItem(storageKey)

    if (savedPosition !== null) {
        nav.scrollTop = Number(savedPosition)
    }

    const savePosition = () => {
        sessionStorage.setItem(
            storageKey,
            String(nav.scrollTop)
        )
    }

    nav.addEventListener('scroll', savePosition)

    return () => {
        savePosition()
        nav.removeEventListener('scroll', savePosition)
    }
}, [])

    return (
        <div className="flex min-h-screen overflow-x-hidden bg-[#f6faf6] text-gray-800">
            {sidebarOpen && (
    <button
        type="button"
        onClick={() => setSidebarOpen(false)}
        aria-label="Close navigation menu"
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
    />
)}
             <aside
    className={`fixed inset-y-0 left-0 z-50 flex w-[280px] max-w-[85vw] flex-col overflow-hidden bg-[#064e3b] text-white shadow-2xl transition-transform duration-300 ease-in-out ${
        sidebarOpen
            ? 'translate-x-0'
            : '-translate-x-full'
    } lg:z-40 lg:max-w-none lg:translate-x-0 lg:shadow-none`}
>
    <div className="relative shrink-0 border-b border-white/10 px-5 py-6 sm:px-7 sm:py-7">
    <button
        type="button"
        onClick={() => setSidebarOpen(false)}
        aria-label="Close navigation menu"
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 lg:hidden"
    >
        <Icon icon="mdi:close" width="24" />
    </button>

    <div className="flex items-center gap-3 pr-10 lg:pr-0">
        <div className="w-12 h-12 shrink-0 flex items-center justify-center">
    <img
        src="/images/agrimonitor-logo.png"
        alt="AgriMonitor logo"
        className="w-12 h-12 object-contain drop-shadow-sm"
    />
</div>

            <div className="min-w-0">
                <h1 className="text-2xl font-bold leading-tight">
                    AgriMonitor
                </h1>

                <p className="text-green-200 text-sm">
                    Crop Department
                </p>
            </div>
        </div>
    </div>

    <div className="px-5 py-5 shrink-0">
        <div className="bg-white/10 rounded-2xl p-4 border border-white/10">
            <div className="flex items-center gap-3">
                <div className="w-12 h-12 shrink-0 rounded-full bg-green-100 text-green-800 flex items-center justify-center font-bold">
                    {initials}
                </div>

                <div className="min-w-0">
                    <h2 className="font-semibold text-white truncate">
                        {cropHead.name}
                    </h2>

                    <p className="text-green-200 text-xs truncate">
                        {cropHead.email}
                    </p>

                    <p className="text-green-300 text-xs mt-1 truncate">
                        {cropHead.role}
                    </p>
                </div>
            </div>
        </div>
    </div>

   <nav
    ref={sidebarNavRef}
    onClick={(event) => {
        if (event.target.closest('a')) {
            setSidebarOpen(false)
        }
    }}
    className="flex-1 min-h-0 space-y-2 overflow-y-auto px-5"
>
        <p className="text-xs tracking-widest text-green-300 uppercase mb-3">
            Crop Head Menu
        </p>

        <a
            href="/crop-head/dashboard"
            className={navClass('dashboard')}
        >
            <Icon
                icon="mdi:view-dashboard-outline"
                width="21"
                height="21"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                Dashboard
            </span>
        </a>
<a
    href="/crop-head/staff-accounts"
    onClick={() => setSidebarOpen(false)}
    className={navClass('staff-accounts')}
>
    <Icon
        icon="mdi:account-group-outline"
        width="21"
        height="21"
        className="shrink-0"
    />

    <span className="text-sm font-medium">
        Staff Account Management
    </span>
</a>
        <a
            href="/crop-head/validation"
            className={navClass('validation')}
        >
            <Icon
                icon="mdi:clipboard-check-outline"
                width="21"
                height="21"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                Validation
            </span>
        </a>

        <a
            href="/crop-head/task-management"
            className={navClass('tasks')}
        >
            <Icon
                icon="mdi:clipboard-list-outline"
                width="21"
                height="21"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                Task Management
            </span>
        </a>

        <a
            href="/crop-head/inventory-movement"
            className={navClass('inventory')}
        >
            <Icon
                icon="mdi:swap-horizontal"
                width="21"
                height="21"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                Inventory Movement
            </span>
        </a>

        <a
            href="/crop-head/descriptive-analytics"
            className={navClass('analytics')}
        >
            <Icon
                icon="mdi:chart-box-outline"
                width="21"
                height="21"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                Analytics
            </span>
        </a>

<a
    href="/crop-head/reports"
    className={navClass('reports')}
>
    <Icon
        icon="mdi:file-chart-outline"
        width="21"
        height="21"
        className="shrink-0"
    />

    <span className="text-sm font-medium">
        Reports
    </span>
</a>

        <a
            href="/crop-head/forecast-results"
            className={navClass('forecast')}
        >
            <Icon
                icon="mdi:chart-line"
                width="21"
                height="21"
                className="shrink-0"
            />
            <span className="text-sm font-medium">
                Forecast Results
            </span>
        </a>

        <a
            href="/account/settings"
            className={navClass('settings')}
        >
            <Icon
                icon="mdi:cog-outline"
                width="21"
                height="21"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                Account Settings
            </span>
        </a>
    </nav>

    <div className="px-5 pb-6 pt-4 shrink-0">
        <a
            href="/logout"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-red-50 hover:text-red-600 transition text-green-100"
        >
            <Icon
                icon="mdi:logout"
                width="20"
                height="20"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                Logout
            </span>
        </a>
    </div>
</aside>

            
<main className="min-h-screen min-w-0 flex-1 lg:ml-[280px]">
    <div className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-green-100 bg-white/95 px-4 backdrop-blur lg:hidden">
    <button
        type="button"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open navigation menu"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700 transition hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-green-500"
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
            Crop Production Analytics
        </p>
    </div>
</div>
                <div className="border-b border-green-100 bg-white px-4 py-5 sm:px-6 lg:px-10 lg:py-6">
                    <p className="text-xs uppercase tracking-widest text-green-700 font-semibold">
                        Crop Department Head Portal
                    </p>
                    <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
    Crop Production Analytics
</h1>
                    <p className="mt-2 text-gray-500">
    Analyze validated production, harvest, mortality, and crop performance.
</p>
                </div>

                <section className="space-y-6 px-4 py-5 sm:px-6 sm:py-6 lg:space-y-8 lg:px-8 lg:py-8">
                   <div className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">
    <div className="relative overflow-hidden bg-gradient-to-r from-[#064e3b] via-[#0b6b4f] to-[#15803d] px-4 py-5 text-white sm:px-6">
        <div className="absolute -right-10 -top-14 h-36 w-36 rounded-full bg-white/10" />

        <div className="relative flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                <Icon
                    icon="mdi:filter-variant"
                    width="24"
                />
            </div>

            <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-100">
                    Analytics Controls
                </p>

                <h2 className="mt-0.5 text-xl font-bold">
                    Filter Crop Insights
                </h2>

                <p className="mt-1 max-w-2xl text-sm leading-6 text-green-50/90">
                    Refine the analytics by reporting period,
                    commodity category, crop, or production
                    record type.
                </p>
            </div>
        </div>
    </div>

    <div className="p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-gray-500">
                    <Icon
                        icon="mdi:calendar-outline"
                        width="16"
                        className="text-green-700"
                    />
                    Year
                </label>

                <select
                    className="w-full rounded-xl border border-green-100 bg-green-50/40 px-3 py-3 text-sm font-medium text-gray-700 outline-none transition hover:border-green-200 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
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

            <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-gray-500">
                    <Icon
                        icon="mdi:calendar-month-outline"
                        width="16"
                        className="text-blue-700"
                    />
                    Month
                </label>

                <select
                    className="w-full rounded-xl border border-blue-100 bg-blue-50/40 px-3 py-3 text-sm font-medium text-gray-700 outline-none transition hover:border-blue-200 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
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

            <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-gray-500">
                    <Icon
                        icon="mdi:shape-outline"
                        width="16"
                        className="text-amber-700"
                    />
                    Commodity Category
                </label>

                <select
                    className="w-full rounded-xl border border-amber-100 bg-amber-50/40 px-3 py-3 text-sm font-medium text-gray-700 outline-none transition hover:border-amber-200 focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-100"
                    value={
                        selected.category ?? ''
                    }
                    onChange={(e) =>
                        applyFilter({
                            category:
                                e.target.value,
                            crop_id: '',
                        })
                    }
                >
                    <option value="">
                        All Categories
                    </option>

                    {(
                        filterOptions.categories ??
                        []
                    ).map((category) => (
                        <option
                            key={category}
                            value={category}
                        >
                            {category}
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-gray-500">
                    <Icon
                        icon="mdi:sprout-outline"
                        width="16"
                        className="text-emerald-700"
                    />
                    Crop
                </label>

                <select
                    className="w-full rounded-xl border border-emerald-100 bg-emerald-50/40 px-3 py-3 text-sm font-medium text-gray-700 outline-none transition hover:border-emerald-200 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                    value={
                        selected.crop_id ?? ''
                    }
                    onChange={(e) =>
                        applyFilter({
                            crop_id:
                                e.target.value,
                        })
                    }
                >
                    <option value="">
                        All Crops
                    </option>

                    {(
                        filterOptions.crops ?? []
                    )
                        .filter(
                            (crop) =>
                                !selected.category ||
                                crop.category ===
                                    selected.category
                        )
                        .sort((a, b) =>
                            a.name.localeCompare(
                                b.name
                            )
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

            <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-gray-500">
                    <Icon
                        icon="mdi:file-document-outline"
                        width="16"
                        className="text-violet-700"
                    />
                    Entry Type
                </label>

                <select
                    className="w-full rounded-xl border border-violet-100 bg-violet-50/40 px-3 py-3 text-sm font-medium text-gray-700 outline-none transition hover:border-violet-200 focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100"
                    value={
                        selected.entry_type ?? ''
                    }
                    onChange={(e) =>
                        applyFilter({
                            entry_type:
                                e.target.value,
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

        <div className="mt-5 flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2 rounded-xl bg-blue-50 px-3 py-2.5 text-sm leading-5 text-blue-800">
                <Icon
                    icon="mdi:information-outline"
                    width="18"
                    className="mt-0.5 shrink-0"
                />

                <span>
                    Analytics are calculated from validated
                    production records only.
                </span>
            </div>

            <button
                type="button"
                onClick={resetFilters}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-gray-300 hover:bg-gray-50 sm:w-auto"
            >
                <Icon
                    icon="mdi:filter-remove-outline"
                    width="18"
                />

                Reset Filters
            </button>
        </div>
    </div>
</div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-6">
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

                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                        <ChartBox title="Production Output by Crop">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={analytics.productionByCrop ?? []}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                    <XAxis dataKey="crop" tick={{ fontSize: 12 }} />
                                    <YAxis tick={{ fontSize: 12 }} />
                                    <Tooltip
    formatter={(value, name, props) => [
        `${formatQty(value)} ${
            props?.payload?.unit ?? ''
        }`,
        'Production',
    ]}
/>
                                    <Bar dataKey="quantity" radius={[8, 8, 0, 0]}>
                                        {(analytics.productionByCrop ?? []).map((item, index) => (
                                            <Cell key={index} fill="#15803d" onClick={() => applyFilter({ crop_id: filterOptions.crops?.find(c => c.name === item.crop)?.id })} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartBox>

                        <ChartBox title="Harvest Output by Crop">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={analytics.harvestByCrop ?? []}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                    <XAxis dataKey="crop" tick={{ fontSize: 12 }} />
                                    <YAxis tick={{ fontSize: 12 }} />
                                    <Tooltip
    formatter={(value, name, props) => [
        `${formatQty(value)} ${
            props?.payload?.unit ?? ''
        }`,
        'Harvest',
    ]}
/>
                                    <Bar dataKey="quantity" fill="#c46a14" radius={[8, 8, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartBox>

                        <ChartBox title="Monthly Production Trend">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={analytics.monthlyProductionTrend ?? []}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                    <XAxis
    dataKey="period"
    tick={{ fontSize: 11 }}
    interval="preserveStartEnd"
    minTickGap={18}
/>
                                    <YAxis />
                                    <Tooltip
    formatter={(value, name, props) => [
        `${formatQty(value)} ${
            props?.payload?.unit ?? ''
        }`,
        'Production',
    ]}
/>
                                    <Line type="monotone" dataKey="quantity" stroke="#15803d" strokeWidth={4} dot={{ r: 5 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </ChartBox>

                       <ChartBox title="Monthly Harvest Trend">
    <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={analytics.monthlyHarvestTrend ?? []}>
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
            <YAxis />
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

<ChartBox title="Validated Records by Entry Type">
    <ResponsiveContainer width="100%" height="100%">
        <BarChart data={analytics.entryTypeSummary ?? []}>
            <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e5e7eb"
            />

            <XAxis dataKey="type" />
            <YAxis />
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

                        <ChartBox title="Validated Activity by Category">
    <ResponsiveContainer width="100%" height="100%">
        <BarChart data={analytics.categorySummary ?? []} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis type="number" />
            <YAxis dataKey="category" type="category" width={100} />
            <Tooltip />
            <Bar
    dataKey="records"
    name="Validated Records"
    radius={[0, 8, 8, 0]}
>
                {(analytics.categorySummary ?? []).map((item, index) => (
                    <Cell
                        key={index}
                        fill={colors[item.category] || colors.Default}
                        onClick={() => applyFilter({ category: item.category })}
                    />
                ))}
            </Bar>
        </BarChart>
    </ResponsiveContainer>
</ChartBox>
                    </div>

                    <div className="bg-white rounded-3xl border border-green-100 shadow-sm p-6">
                        <h2 className="text-xl font-semibold mb-1">Latest Validated Records</h2>
                        <p className="text-sm text-gray-500 mb-5">Recent approved production records.</p>

                        <div className="max-h-[38rem] overflow-auto rounded-2xl border border-gray-100">
    <table className="w-full min-w-[850px] text-sm">
                            <thead className="sticky top-0 z-10 bg-green-50 text-green-800">
                                <tr>
                                    <th className="p-3 text-left">Date</th>
                                    <th className="p-3 text-left">Crop</th>
                                    <th className="p-3 text-left">Category</th>
                                    <th className="p-3 text-left">Type</th>
                                    <th className="p-3 text-left">Quantity</th>
                                    <th className="p-3 text-left">Encoded By</th>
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
                    <td className="p-3">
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
                No validated records match the selected filters.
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