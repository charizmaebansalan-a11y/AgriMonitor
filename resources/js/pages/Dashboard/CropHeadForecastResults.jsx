import {
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from 'react'

import { Icon } from '@iconify/react'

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


export default function CropHeadForecastResults({
    cropHead = {},
    forecastStats = {},
    forecastResults = [],
}) {
    const [sidebarOpen, setSidebarOpen] =
        useState(false)

    const sidebarNavRef =
        useRef(null)


    /*
    |--------------------------------------------------------------------------
    | CROPS
    |--------------------------------------------------------------------------
    */

    const cropOptions =
        useMemo(
            () =>
                [
                    ...new Set(
                        forecastResults
                            .map(
                                (item) =>
                                    item.crop
                            )
                            .filter(
                                Boolean
                            )
                    ),
                ].sort(),
            [forecastResults]
        )


    const [
        selectedCrop,
        setSelectedCrop,
    ] = useState(() => {
        const savedCrop =
            localStorage.getItem(
                'cropHeadForecastSelectedCrop'
            )


        if (
            savedCrop &&
            forecastResults.some(
                (item) =>
                    item.crop ===
                    savedCrop
            )
        ) {
            return savedCrop
        }


        return (
            forecastResults[0]
                ?.crop ??
            ''
        )
    })


    const filteredResults =
        useMemo(
            () =>
                forecastResults.filter(
                    (item) =>
                        item.crop ===
                        selectedCrop
                ),
            [
                forecastResults,
                selectedCrop,
            ]
        )


    /*
    |--------------------------------------------------------------------------
    | FUTURE FORECAST
    |--------------------------------------------------------------------------
    */

    const nextForecast =
        useMemo(
            () =>
                filteredResults.find(
                    (item) =>
                        item.is_future_forecast
                ) ?? null,
            [filteredResults]
        )


    const latestBasis =
        nextForecast?.basis ??
        null


    const selectedUnit =
        nextForecast?.unit ??
        filteredResults[0]?.unit ??
        ''


    const selectedInterval =
        nextForecast?.interval ??
        filteredResults[0]
            ?.interval ??
        '—'


    /*
    |--------------------------------------------------------------------------
    | MAPE
    |--------------------------------------------------------------------------
    */

    const evaluatedResults =
        useMemo(
            () =>
                filteredResults.filter(
                    (item) =>
                        item.ape !==
                            null &&
                        item.ape !==
                            undefined
                ),
            [filteredResults]
        )


    const selectedMape =
        useMemo(() => {
            if (
                !evaluatedResults.length
            ) {
                return null
            }


            return (
                evaluatedResults.reduce(
                    (
                        sum,
                        item
                    ) =>
                        sum +
                        Number(
                            item.ape
                        ),
                    0
                ) /
                evaluatedResults.length
            )
        }, [evaluatedResults])


    /*
    |--------------------------------------------------------------------------
    | CHART DATA
    |--------------------------------------------------------------------------
    */

    const chartData =
        useMemo(
            () =>
                [...filteredResults]
                    .sort(
                        (
                            a,
                            b
                        ) =>
                            a.year -
                                b.year ||
                            a.period_order -
                                b.period_order
                    )
                    .map(
                        (
                            item
                        ) => ({
                            label:
                                `${item.period} ${item.year}`,

                            forecast:
                                Number(
                                    item.forecast_value ??
                                        0
                                ),

                            actual:
                                item.actual_value !==
                                    null &&
                                item.actual_value !==
                                    undefined
                                    ? Number(
                                        item.actual_value
                                    )
                                    : null,

                            ape:
                                item.ape !==
                                    null &&
                                item.ape !==
                                    undefined
                                    ? Number(
                                        item.ape
                                    )
                                    : null,
                        })
                    ),
            [filteredResults]
        )


    /*
    |--------------------------------------------------------------------------
    | SIDEBAR
    |--------------------------------------------------------------------------
    */

    const initials =
        cropHead.name
            ?.split(' ')
            .filter(Boolean)
            .map(
                (word) =>
                    word[0]
            )
            .slice(0, 2)
            .join('')
            .toUpperCase() ||
        'CH'


    const activePage =
        'forecast'


    const navClass =
        (page) =>
            `flex items-center gap-3 rounded-xl px-4 py-3 transition ${
                activePage ===
                page
                    ? 'bg-green-600 text-white shadow-md'
                    : 'text-green-100 hover:bg-white/10'
            }`


    useLayoutEffect(() => {
        const nav =
            sidebarNavRef.current

        if (!nav) {
            return
        }


        const storageKey =
            'agrimonitor-crop-head-sidebar-scroll'


        const savedPosition =
            sessionStorage.getItem(
                storageKey
            )


        if (
            savedPosition !==
            null
        ) {
            nav.scrollTop =
                Number(
                    savedPosition
                )
        }


        const savePosition =
            () => {
                sessionStorage.setItem(
                    storageKey,
                    String(
                        nav.scrollTop
                    )
                )
            }


        nav.addEventListener(
            'scroll',
            savePosition
        )


        return () => {
            savePosition()

            nav.removeEventListener(
                'scroll',
                savePosition
            )
        }
    }, [])


    return (
        <div className="flex min-h-screen overflow-x-hidden bg-[#f6faf6] text-gray-800">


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
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-[280px] max-w-[85vw] flex-col overflow-hidden bg-[#064e3b] text-white shadow-2xl transition-transform duration-300 ${
                    sidebarOpen
                        ? 'translate-x-0'
                        : '-translate-x-full'
                } lg:z-40 lg:max-w-none lg:translate-x-0 lg:shadow-none`}
            >

                <div className="relative shrink-0 border-b border-white/10 px-5 py-6 sm:px-7 sm:py-7">

                    <button
                        type="button"
                        onClick={() =>
                            setSidebarOpen(
                                false
                            )
                        }
                        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 lg:hidden"
                    >
                        <Icon
                            icon="mdi:close"
                            width="24"
                        />
                    </button>


                    <div className="flex items-center gap-3">

                        <img
                            src="/images/agrimonitor-logo.png"
                            alt="AgriMonitor logo"
                            className="h-12 w-12 object-contain"
                        />


                        <div>

                            <h1 className="text-2xl font-bold">
                                AgriMonitor
                            </h1>

                            <p className="text-sm text-green-200">
                                Crop Department
                            </p>

                        </div>

                    </div>

                </div>


                <div className="shrink-0 px-5 py-5">

                    <div className="rounded-2xl border border-white/10 bg-white/10 p-4">

                        <div className="flex items-center gap-3">

                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-green-800">
                                {initials}
                            </div>

                            <div className="min-w-0">

                                <h2 className="truncate font-semibold">
                                    {
                                        cropHead.name
                                    }
                                </h2>

                                <p className="truncate text-xs text-green-200">
                                    {
                                        cropHead.email
                                    }
                                </p>

                                <p className="mt-1 text-xs text-green-300">
                                    Crop Department Head
                                </p>

                            </div>

                        </div>

                    </div>

                </div>


                <nav
                    ref={
                        sidebarNavRef
                    }
                    className="min-h-0 flex-1 space-y-2 overflow-y-auto px-5"
                >

                    <p className="mb-3 text-xs uppercase tracking-widest text-green-300">
                        Crop Head Menu
                    </p>


                    <SidebarLink
                        href="/crop-head/dashboard"
                        icon="mdi:view-dashboard-outline"
                        label="Dashboard"
                        className={
                            navClass(
                                'dashboard'
                            )
                        }
                    />

                    <SidebarLink
                        href="/crop-head/staff-accounts"
                        icon="mdi:account-group-outline"
                        label="Staff Account Management"
                        className={
                            navClass(
                                'staff-accounts'
                            )
                        }
                    />

                    <SidebarLink
                        href="/crop-head/validation"
                        icon="mdi:clipboard-check-outline"
                        label="Validation"
                        className={
                            navClass(
                                'validation'
                            )
                        }
                    />

                    <SidebarLink
                        href="/crop-head/task-management"
                        icon="mdi:clipboard-list-outline"
                        label="Task Management"
                        className={
                            navClass(
                                'tasks'
                            )
                        }
                    />

                    <SidebarLink
                        href="/crop-head/inventory-movement"
                        icon="mdi:swap-horizontal"
                        label="Inventory Movement"
                        className={
                            navClass(
                                'inventory'
                            )
                        }
                    />


                    {/*
                    <SidebarLink
                        href="/crop-head/descriptive-analytics"
                        icon="mdi:chart-box-outline"
                        label="Analytics"
                        className={navClass('analytics')}
                    />
                    */}


                    <SidebarLink
                        href="/crop-head/reports"
                        icon="mdi:file-chart-outline"
                        label="Reports"
                        className={
                            navClass(
                                'reports'
                            )
                        }
                    />

                    <SidebarLink
                        href="/crop-head/forecast-results"
                        icon="mdi:chart-line"
                        label="Forecast Results"
                        className={
                            navClass(
                                'forecast'
                            )
                        }
                    />

                    <SidebarLink
                        href="/account/settings"
                        icon="mdi:cog-outline"
                        label="Account Settings"
                        className={
                            navClass(
                                'settings'
                            )
                        }
                    />

                </nav>


                <div className="shrink-0 px-5 pb-6 pt-4">

                    <a
                        href="/logout"
                        className="flex items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-green-100 transition hover:bg-red-50 hover:text-red-600"
                    >
                        <Icon
                            icon="mdi:logout"
                            width="20"
                        />

                        Logout
                    </a>

                </div>

            </aside>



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
                        className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700"
                    >
                        <Icon
                            icon="mdi:menu"
                            width="24"
                        />
                    </button>

                    <img
                        src="/images/agrimonitor-logo.png"
                        alt="AgriMonitor logo"
                        className="h-10 w-10"
                    />

                    <div>

                        <p className="font-semibold">
                            AgriMonitor
                        </p>

                        <p className="text-xs text-gray-500">
                            Forecast Results
                        </p>

                    </div>

                </div>



                <div className="space-y-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">


                    {/* HERO */}
                    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7">

                        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[38px] border-white/5" />


                        <div className="relative max-w-3xl">

                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">

                                <Icon
                                    icon="mdi:chart-line"
                                    width="17"
                                />

                                Three-Period SMA

                            </div>


                            <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
                                Harvest Production Forecasting
                            </h1>


                            <p className="mt-2 text-sm leading-6 text-green-100 sm:text-base">
                                Estimate the harvest quantity
                                for the next applicable harvest
                                period using the three most
                                recent validated harvest
                                quantities.
                            </p>

                        </div>

                    </section>



                    {/* CROP SELECTOR */}
                    <section className="rounded-3xl border border-green-100 bg-white p-5 shadow-sm sm:p-6">

                        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

                            <div>

                                <h2 className="text-lg font-bold text-gray-900">
                                    Forecast Crop
                                </h2>

                                <p className="mt-1 text-sm leading-6 text-gray-500">
                                    Select a crop to review its
                                    next forecast, three-period
                                    SMA basis, and historical
                                    forecast error.
                                </p>

                            </div>


                            <div className="w-full lg:max-w-sm">

                                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                                    Select Crop
                                </label>

                                <select
                                    value={
                                        selectedCrop
                                    }
                                    onChange={(
                                        event
                                    ) => {
                                        const value =
                                            event
                                                .target
                                                .value

                                        setSelectedCrop(
                                            value
                                        )

                                        localStorage.setItem(
                                            'cropHeadForecastSelectedCrop',
                                            value
                                        )
                                    }}
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                                >

                                    {cropOptions.map(
                                        (
                                            crop
                                        ) => (

                                            <option
                                                key={
                                                    crop
                                                }
                                                value={
                                                    crop
                                                }
                                            >
                                                {
                                                    crop
                                                }
                                            </option>

                                        )
                                    )}

                                </select>

                            </div>

                        </div>

                    </section>



                    {/* MAIN FORECAST */}
                    <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_1.4fr]">


                        <div className="rounded-3xl bg-gradient-to-br from-green-700 to-emerald-800 p-6 text-white shadow-lg">

                            <div className="flex items-start justify-between gap-4">

                                <div>

                                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-100">
                                        Next Harvest Forecast
                                    </p>


                                    <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
                                        {nextForecast
                                            ? Number(
                                                  nextForecast.forecast_value
                                              ).toLocaleString(
                                                  undefined,
                                                  {
                                                      maximumFractionDigits:
                                                          2,
                                                  }
                                              )
                                            : '—'}

                                        {nextForecast && (
                                            <span className="ml-2 text-lg font-semibold text-green-100">
                                                {
                                                    nextForecast.unit
                                                }
                                            </span>
                                        )}
                                    </h2>


                                    <p className="mt-3 text-sm text-green-100">
                                        {nextForecast
                                            ? `${nextForecast.period} ${nextForecast.year}`
                                            : 'No future forecast available'}
                                    </p>

                                </div>


                                <Icon
                                    icon="mdi:chart-timeline-variant-shimmer"
                                    width="36"
                                    className="shrink-0 text-green-100"
                                />

                            </div>


                            <div className="mt-6 grid grid-cols-2 gap-3">

                                <MiniInfo
                                    label="Interval"
                                    value={
                                        selectedInterval
                                    }
                                />

                                <MiniInfo
                                    label="Model"
                                    value="3-Period SMA"
                                />

                            </div>

                        </div>



                        {/* BASIS */}
                        <div className="rounded-3xl border border-green-100 bg-white p-5 shadow-sm sm:p-6">

                            <div className="mb-5">

                                <h2 className="text-xl font-bold text-gray-900">
                                    Forecast Basis
                                </h2>

                                <p className="mt-1 text-sm leading-6 text-gray-500">
                                    Three most recent applicable
                                    validated harvest periods used
                                    to calculate the next forecast.
                                </p>

                            </div>


                            {latestBasis ? (

                                <>
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

                                        {latestBasis.observations.map(
                                            (
                                                observation,
                                                index
                                            ) => (

                                                <div
                                                    key={`${observation.year}-${observation.period_code}-${index}`}
                                                    className="rounded-2xl border border-gray-100 bg-gray-50 p-4"
                                                >

                                                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                                        Previous Period{' '}
                                                        {
                                                            index +
                                                            1
                                                        }
                                                    </p>

                                                    <p className="mt-2 font-bold text-gray-900">
                                                        {
                                                            observation.period
                                                        }{' '}
                                                        {
                                                            observation.year
                                                        }
                                                    </p>

                                                    <p className="mt-1 text-lg font-bold text-green-700">
                                                        {Number(
                                                            observation.actual_value
                                                        ).toLocaleString(
                                                            undefined,
                                                            {
                                                                maximumFractionDigits:
                                                                    2,
                                                            }
                                                        )}{' '}
                                                        {
                                                            selectedUnit
                                                        }
                                                    </p>

                                                </div>

                                            )
                                        )}

                                    </div>


                                    <div className="mt-4 rounded-2xl bg-green-50 p-4">

                                        <p className="text-xs font-semibold uppercase tracking-wide text-green-700">
                                            SMA Calculation
                                        </p>


                                        <p className="mt-2 break-words text-sm font-medium leading-6 text-gray-700">
                                            (
                                            {latestBasis.observations
                                                .map(
                                                    (
                                                        item
                                                    ) =>
                                                        Number(
                                                            item.actual_value
                                                        ).toLocaleString(
                                                            undefined,
                                                            {
                                                                maximumFractionDigits:
                                                                    2,
                                                            }
                                                        )
                                                )
                                                .join(
                                                    ' + '
                                                )}
                                            ) ÷ 3
                                        </p>


                                        <p className="mt-2 text-lg font-bold text-green-800">
                                            ={' '}
                                            {Number(
                                                latestBasis.forecast_value
                                            ).toLocaleString(
                                                undefined,
                                                {
                                                    maximumFractionDigits:
                                                        2,
                                                }
                                            )}{' '}
                                            {
                                                selectedUnit
                                            }
                                        </p>

                                    </div>

                                </>

                            ) : (

                                <EmptyState
                                    icon="mdi:calculator-variant-outline"
                                    title="Insufficient harvest history"
                                    description="At least three applicable validated harvest periods are required before a forecast can be calculated."
                                />

                            )}

                        </div>

                    </section>



                    {/* MAPE */}
                    <section className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm">

                        <div className="border-b border-orange-100 bg-gradient-to-r from-orange-50 to-white p-5 sm:p-6">

                            <div className="flex items-start gap-3">

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-orange-700">

                                    <Icon
                                        icon="mdi:percent-outline"
                                        width="24"
                                    />

                                </div>


                                <div>

                                    <h2 className="text-xl font-bold text-gray-900">
                                        Forecast Error Evaluation
                                    </h2>

                                    <p className="mt-1 text-sm leading-6 text-gray-500">
                                        MAPE summarizes the
                                        percentage errors of
                                        evaluated historical
                                        forecasts for the selected
                                        crop.
                                    </p>

                                </div>

                            </div>

                        </div>


                        <div className="grid grid-cols-1 gap-5 p-5 sm:p-6 lg:grid-cols-[260px_1fr]">

                            <div className="rounded-2xl bg-orange-50 p-5">

                                <p className="text-xs font-semibold uppercase tracking-wide text-orange-700">
                                    MAPE
                                </p>


                                <p className="mt-2 text-3xl font-bold text-orange-700">
                                    {selectedMape !==
                                    null
                                        ? `${selectedMape.toFixed(
                                              2
                                          )}%`
                                        : '—'}
                                </p>


                                <p className="mt-2 text-xs leading-5 text-gray-500">
                                    Based on{' '}
                                    {
                                        evaluatedResults.length
                                    }{' '}
                                    evaluated forecast
                                    {evaluatedResults.length ===
                                    1
                                        ? ''
                                        : 's'}.
                                </p>

                            </div>


                            <div className="rounded-2xl border border-gray-100 p-5">

                                <p className="font-semibold text-gray-900">
                                    Interpretation
                                </p>

                                <p className="mt-2 text-sm leading-6 text-gray-600">
                                    MAPE is the mean of the
                                    absolute percentage errors
                                    from forecast periods that
                                    already have an actual harvest
                                    value.
                                </p>


                                <div className="mt-4 inline-flex items-start gap-2 rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-800">

                                    <Icon
                                        icon="mdi:arrow-down-bold"
                                        width="19"
                                        className="mt-0.5 shrink-0"
                                    />

                                    Lower MAPE indicates smaller
                                    historical forecast error.

                                </div>

                            </div>

                        </div>

                    </section>



                    {/* TABLE */}
                    <section className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

                        <div className="border-b border-green-100 bg-gradient-to-r from-green-50 to-white p-5 sm:p-6">

                            <h2 className="text-xl font-bold text-gray-900">
                                Forecast Records
                            </h2>

                            <p className="mt-1 text-sm leading-6 text-gray-500">
                                Historical SMA forecasts,
                                corresponding actual harvest
                                quantities, and per-period
                                Absolute Percentage Error (APE).
                            </p>

                        </div>


                        <div className="max-h-[38rem] overflow-auto">

                            <table className="w-full min-w-[900px] text-sm">

                                <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

                                    <tr>

                                        <th className="px-4 py-3 text-left">
                                            Period
                                        </th>

                                        <th className="px-4 py-3 text-left">
                                            Interval
                                        </th>

                                        <th className="px-4 py-3 text-right">
                                            Actual Harvest
                                        </th>

                                        <th className="px-4 py-3 text-right">
                                            SMA Forecast
                                        </th>

                                        <th className="px-4 py-3 text-right">
                                            APE
                                        </th>

                                        <th className="px-4 py-3 text-left">
                                            Status
                                        </th>

                                    </tr>

                                </thead>


                                <tbody className="divide-y divide-gray-100">

                                    {filteredResults.length >
                                    0 ? (

                                        filteredResults.map(
                                            (
                                                item
                                            ) => (

                                                <tr
                                                    key={
                                                        item.id
                                                    }
                                                    className="hover:bg-green-50/30"
                                                >

                                                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-gray-800">
                                                        {
                                                            item.period
                                                        }{' '}
                                                        {
                                                            item.year
                                                        }
                                                    </td>


                                                    <td className="px-4 py-4 text-gray-600">
                                                        {
                                                            item.interval
                                                        }
                                                    </td>


                                                   <td className="whitespace-nowrap px-4 py-4 text-right">
    {item.actual_value !== null &&
    item.actual_value !== undefined ? (
        <span className="font-semibold text-green-700">
            {Number(
                item.actual_value
            ).toLocaleString(
                undefined,
                {
                    maximumFractionDigits: 2,
                }
            )}{' '}
            {item.unit}
        </span>
    ) : (
        <span className="text-gray-400">
            Pending
        </span>
    )}
</td>

<td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-blue-700">
    {Number(
        item.forecast_value
    ).toLocaleString(
        undefined,
        {
            maximumFractionDigits: 2,
        }
    )}{' '}
    {item.unit}
</td>


                                                    <td className="whitespace-nowrap px-4 py-4 text-right">

                                                        {item.ape !==
                                                            null &&
                                                        item.ape !==
                                                            undefined ? (

                                                            <span className="font-semibold text-orange-700">
                                                                {Number(
                                                                    item.ape
                                                                ).toFixed(
                                                                    2
                                                                )}
                                                                %
                                                            </span>

                                                        ) : (
                                                            '—'
                                                        )}

                                                    </td>


                                                    <td className="px-4 py-4">

                                                        {item.is_future_forecast ? (

                                                            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                                                                Awaiting Actual Harvest
                                                            </span>

                                                        ) : (

                                                            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                                                Evaluated
                                                            </span>

                                                        )}

                                                    </td>

                                                </tr>

                                            )
                                        )

                                    ) : (

                                        <tr>

                                            <td
                                                colSpan="6"
                                                className="px-6 py-14"
                                            >

                                                <EmptyState
                                                    icon="mdi:database-search-outline"
                                                    title="No forecast results available"
                                                    description="At least three applicable validated harvest periods are required before forecasting can begin."
                                                />

                                            </td>

                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </section>



                    {/* CHARTS */}
                    <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">


                        <ChartCard
                            title="Actual Harvest vs SMA Forecast"
                            description={`Historical comparison for ${
                                selectedCrop ||
                                'the selected crop'
                            }.`}
                        >

                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                            >

                                <LineChart
                                    data={
                                        chartData
                                    }
                                >

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                    />

                                    <XAxis
                                        dataKey="label"
                                        tick={{
                                            fontSize: 10,
                                        }}
                                        minTickGap={
                                            20
                                        }
                                    />

                                    <YAxis
                                        tick={{
                                            fontSize: 10,
                                        }}
                                    />

                                    <Tooltip
                                        formatter={(
                                            value,
                                            name
                                        ) => [
                                            value !==
                                            null
                                                ? `${Number(
                                                      value
                                                  ).toLocaleString()} ${selectedUnit}`
                                                : 'Pending',

                                            name,
                                        ]}
                                    />

                                    <Legend />


                                    <Line
                                        type="monotone"
                                        dataKey="actual"
                                        name="Actual Harvest"
                                        stroke="#15803d"
                                        strokeWidth={
                                            2.5
                                        }
                                        connectNulls={
                                            false
                                        }
                                    />


                                    <Line
                                        type="monotone"
                                        dataKey="forecast"
                                        name="SMA Forecast"
                                        stroke="#ca8a04"
                                        strokeWidth={
                                            2.5
                                        }
                                    />

                                </LineChart>

                            </ResponsiveContainer>

                        </ChartCard>



                        <ChartCard
                            title="Absolute Percentage Error"
                            description="APE for each historical forecast period with an available actual harvest."
                        >

                            {evaluatedResults.length >
                            0 ? (

                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >

                                    <BarChart
                                        data={chartData.filter(
                                            (
                                                item
                                            ) =>
                                                item.ape !==
                                                null
                                        )}
                                    >

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                        />

                                        <XAxis
                                            dataKey="label"
                                            tick={{
                                                fontSize: 10,
                                            }}
                                            minTickGap={
                                                20
                                            }
                                        />

                                        <YAxis
                                            unit="%"
                                            tick={{
                                                fontSize: 10,
                                            }}
                                        />

                                        <Tooltip
                                            formatter={(
                                                value
                                            ) => [
                                                `${Number(
                                                    value
                                                ).toFixed(
                                                    2
                                                )}%`,

                                                'APE',
                                            ]}
                                        />


                                        <Bar
                                            dataKey="ape"
                                            name="APE"
                                            fill="#d97706"
                                            radius={[
                                                6,
                                                6,
                                                0,
                                                0,
                                            ]}
                                            maxBarSize={
                                                48
                                            }
                                        />

                                    </BarChart>

                                </ResponsiveContainer>

                            ) : (

                                <EmptyState
                                    icon="mdi:chart-bar"
                                    title="Forecast error is not available yet"
                                    description="Actual harvest data is required before APE and MAPE can be calculated."
                                />

                            )}

                        </ChartCard>

                    </section>



                    {/* EXPLANATION */}
                    <section className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-4 text-sm leading-6 text-blue-900">

                        <div className="flex items-start gap-3">

                            <Icon
                                icon="mdi:information-outline"
                                width="21"
                                className="mt-0.5 shrink-0 text-blue-700"
                            />

                            <p>
                                A three-period SMA uses the three
                                most recent applicable validated
                                harvest periods of the selected
                                crop. The applicable period
                                depends on the crop category, so
                                the three observations are not
                                necessarily three calendar
                                months. MAPE is calculated only
                                from forecast periods that
                                already have corresponding actual
                                harvest values.
                            </p>

                        </div>

                    </section>

                </div>

            </main>

        </div>
    )
}



function SidebarLink({
    href,
    icon,
    label,
    className,
}) {
    return (
        <a
            href={href}
            className={className}
        >
            <Icon
                icon={icon}
                width="21"
            />

            <span className="text-sm font-medium">
                {label}
            </span>
        </a>
    )
}



function MiniInfo({
    label,
    value,
}) {
    return (
        <div className="rounded-xl bg-white/10 p-3">

            <p className="text-xs text-green-100">
                {label}
            </p>

            <p className="mt-1 font-semibold">
                {value}
            </p>

        </div>
    )
}



function ChartCard({
    title,
    description,
    children,
}) {
    return (
        <div className="rounded-3xl border border-green-100 bg-white p-5 shadow-sm sm:p-6">

            <div className="mb-5">

                <h2 className="text-lg font-bold text-gray-900">
                    {title}
                </h2>

                <p className="mt-1 text-sm leading-5 text-gray-500">
                    {description}
                </p>

            </div>


            <div className="flex h-[330px] w-full items-center justify-center">
                {children}
            </div>

        </div>
    )
}



function EmptyState({
    icon,
    title,
    description,
}) {
    return (
        <div className="flex min-h-[160px] items-center justify-center text-center">

            <div>

                <Icon
                    icon={icon}
                    width="32"
                    className="mx-auto text-gray-300"
                />

                <p className="mt-3 font-semibold text-gray-600">
                    {title}
                </p>

                <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-gray-400">
                    {description}
                </p>

            </div>

        </div>
    )
}