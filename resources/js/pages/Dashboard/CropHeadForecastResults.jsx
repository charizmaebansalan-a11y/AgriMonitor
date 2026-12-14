import { useMemo, useState } from 'react'
import { Icon } from '@iconify/react'

import ManagementSidebar from '../../components/ManagementSidebar'
import { cropHeadMenu } from '../../components/managementMenus'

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
    const [sidebarOpen, setSidebarOpen] = useState(false)

    /*
    |--------------------------------------------------------------------------
    | CROPS
    |--------------------------------------------------------------------------
    */

    const cropOptions = useMemo(
        () =>
            [
                ...new Set(
                    forecastResults
                        .map((item) => item.crop)
                        .filter(Boolean)
                ),
            ].sort(),
        [forecastResults]
    )

    const [selectedCrop, setSelectedCrop] = useState(() => {
        const savedCrop = localStorage.getItem(
            'cropHeadForecastSelectedCrop'
        )

        if (
            savedCrop &&
            forecastResults.some(
                (item) => item.crop === savedCrop
            )
        ) {
            return savedCrop
        }

        return forecastResults[0]?.crop ?? ''
    })

    const filteredResults = useMemo(
        () =>
            forecastResults.filter(
                (item) => item.crop === selectedCrop
            ),
        [forecastResults, selectedCrop]
    )

    /*
    |--------------------------------------------------------------------------
    | FUTURE FORECAST
    |--------------------------------------------------------------------------
    */

    const nextForecast = useMemo(
        () =>
            filteredResults.find(
                (item) => item.is_future_forecast
            ) ?? null,
        [filteredResults]
    )

    const latestBasis = nextForecast?.basis ?? null

    const selectedUnit =
        nextForecast?.unit ??
        filteredResults[0]?.unit ??
        ''

    const selectedInterval =
        nextForecast?.interval ??
        filteredResults[0]?.interval ??
        '—'

    /*
    |--------------------------------------------------------------------------
    | MAPE
    |--------------------------------------------------------------------------
    */

    const evaluatedResults = useMemo(
        () =>
            filteredResults.filter(
                (item) =>
                    item.ape !== null &&
                    item.ape !== undefined
            ),
        [filteredResults]
    )

    const selectedMape = useMemo(() => {
        if (!evaluatedResults.length) {
            return null
        }

        return (
            evaluatedResults.reduce(
                (sum, item) =>
                    sum + Number(item.ape),
                0
            ) / evaluatedResults.length
        )
    }, [evaluatedResults])

    /*
    |--------------------------------------------------------------------------
    | CHART DATA
    |--------------------------------------------------------------------------
    */

    const chartData = useMemo(
        () =>
            [...filteredResults]
                .sort(
                    (a, b) =>
                        a.year - b.year ||
                        a.period_order - b.period_order
                )
                .map((item) => ({
                    label: `${item.period} ${item.year}`,

                    forecast: Number(
                        item.forecast_value ?? 0
                    ),

                    actual:
                        item.actual_value !== null &&
                        item.actual_value !== undefined
                            ? Number(item.actual_value)
                            : null,

                    ape:
                        item.ape !== null &&
                        item.ape !== undefined
                            ? Number(item.ape)
                            : null,
                })),
        [filteredResults]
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
                activePage="forecast"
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
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700"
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
                            Forecast Results
                        </p>

                    </div>

                </div>

                {/* PAGE CONTENT */}
                <div className="w-full min-w-0 space-y-6 px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">

                    {/* HERO */}
                    <section className="relative min-w-0 overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7">

                        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[38px] border-white/5" />

                        <div className="relative max-w-3xl">

                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">

                                <Icon
                                    icon="mdi:chart-line"
                                    width="17"
                                    className="shrink-0"
                                />

                                Three-Period SMA

                            </div>

                            <h1 className="mt-4 break-words text-2xl font-bold sm:text-3xl">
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
                    <section className="min-w-0 rounded-3xl border border-green-100 bg-white p-4 shadow-sm sm:p-6">

                        <div className="flex min-w-0 flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">

                            <div className="min-w-0">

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

                            <div className="w-full min-w-0 xl:max-w-sm">

                                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                                    Select Crop
                                </label>

                                <select
                                    value={selectedCrop}
                                    onChange={(event) => {
                                        const value = event.target.value

                                        setSelectedCrop(value)

                                        localStorage.setItem(
                                            'cropHeadForecastSelectedCrop',
                                            value
                                        )
                                    }}
                                    className="w-full min-w-0 max-w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base outline-none focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100 sm:text-sm"
                                >

                                    {cropOptions.map((crop) => (

                                        <option
                                            key={crop}
                                            value={crop}
                                        >
                                            {crop}
                                        </option>

                                    ))}

                                </select>

                            </div>

                        </div>

                    </section>

                                        {/* MAIN FORECAST */}
                    <section className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">

                        <div className="min-w-0 rounded-3xl bg-gradient-to-br from-green-700 to-emerald-800 p-4 text-white shadow-lg sm:p-6">

                            <div className="flex min-w-0 items-start justify-between gap-3 sm:gap-4">

                                <div className="min-w-0 flex-1">

                                    <p className="break-words text-xs font-semibold uppercase tracking-[0.16em] text-green-100">
                                        Next Harvest Forecast
                                    </p>

                                    <h2 className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1 break-words text-2xl font-bold sm:text-4xl">

                                        <span className="min-w-0 break-words">
                                            {nextForecast
                                                ? Number(
                                                      nextForecast.forecast_value
                                                  ).toLocaleString(
                                                      undefined,
                                                      {
                                                          maximumFractionDigits: 2,
                                                      }
                                                  )
                                                : '—'}
                                        </span>

                                        {nextForecast && (

                                            <span className="break-words text-base font-semibold text-green-100 sm:text-lg">
                                                {nextForecast.unit}
                                            </span>

                                        )}

                                    </h2>

                                    <p className="mt-3 break-words text-sm text-green-100">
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

                            <div className="mt-6 grid min-w-0 grid-cols-1 gap-3 min-[360px]:grid-cols-2">

                                <MiniInfo
                                    label="Interval"
                                    value={selectedInterval}
                                />

                                <MiniInfo
                                    label="Model"
                                    value="3-Period SMA"
                                />

                            </div>

                        </div>

                        {/* BASIS */}
                        <div className="min-w-0 rounded-3xl border border-green-100 bg-white p-4 shadow-sm sm:p-6">

                            <div className="mb-5 min-w-0">

                                <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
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

                                    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-3">

                                        {latestBasis.observations.map(
                                            (observation, index) => (

                                                <div
                                                    key={`${observation.year}-${observation.period_code}-${index}`}
                                                    className="min-w-0 rounded-2xl border border-gray-100 bg-gray-50 p-3 sm:p-4"
                                                >

                                                    <p className="break-words text-xs font-semibold uppercase tracking-wide text-gray-400">
                                                        Previous Period{' '}
                                                        {index + 1}
                                                    </p>

                                                    <p className="mt-2 break-words font-bold text-gray-900">
                                                        {observation.period}{' '}
                                                        {observation.year}
                                                    </p>

                                                    <p className="mt-1 break-words text-base font-bold text-green-700 sm:text-lg">
                                                        {Number(
                                                            observation.actual_value
                                                        ).toLocaleString(
                                                            undefined,
                                                            {
                                                                maximumFractionDigits: 2,
                                                            }
                                                        )}{' '}
                                                        {selectedUnit}
                                                    </p>

                                                </div>

                                            )
                                        )}

                                    </div>

                                    <div className="mt-4 min-w-0 rounded-2xl bg-green-50 p-4">

                                        <p className="text-xs font-semibold uppercase tracking-wide text-green-700">
                                            SMA Calculation
                                        </p>

                                        <p className="mt-2 break-words text-sm font-medium leading-6 text-gray-700">
                                            (
                                            {latestBasis.observations
                                                .map((item) =>
                                                    Number(
                                                        item.actual_value
                                                    ).toLocaleString(
                                                        undefined,
                                                        {
                                                            maximumFractionDigits: 2,
                                                        }
                                                    )
                                                )
                                                .join(' + ')}
                                            ) ÷ 3
                                        </p>

                                        <p className="mt-2 break-words text-lg font-bold text-green-800">
                                            ={' '}
                                            {Number(
                                                latestBasis.forecast_value
                                            ).toLocaleString(
                                                undefined,
                                                {
                                                    maximumFractionDigits: 2,
                                                }
                                            )}{' '}
                                            {selectedUnit}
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
                    <section className="w-full min-w-0 overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm">

                        <div className="border-b border-orange-100 bg-gradient-to-r from-orange-50 to-white p-4 sm:p-6">

                            <div className="flex min-w-0 items-start gap-3">

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-orange-700">

                                    <Icon
                                        icon="mdi:percent-outline"
                                        width="24"
                                    />

                                </div>

                                <div className="min-w-0">

                                    <h2 className="break-words text-lg font-bold text-gray-900 sm:text-xl">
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

                        <div className="grid min-w-0 grid-cols-1 gap-4 p-4 sm:p-6 xl:grid-cols-[260px_minmax(0,1fr)]">

                            <div className="min-w-0 rounded-2xl bg-orange-50 p-4 sm:p-5">

                                <p className="text-xs font-semibold uppercase tracking-wide text-orange-700">
                                    MAPE
                                </p>

                                <p className="mt-2 break-words text-3xl font-bold text-orange-700">
                                    {selectedMape !== null
                                        ? `${selectedMape.toFixed(2)}%`
                                        : '—'}
                                </p>

                                <p className="mt-2 text-xs leading-5 text-gray-500">
                                    Based on{' '}
                                    {evaluatedResults.length}{' '}
                                    evaluated forecast
                                    {evaluatedResults.length === 1
                                        ? ''
                                        : 's'}.
                                </p>

                            </div>

                            <div className="min-w-0 rounded-2xl border border-gray-100 p-4 sm:p-5">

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

                                <div className="mt-4 flex min-w-0 items-start gap-2 rounded-xl bg-green-50 px-3 py-3 text-sm font-medium text-green-800 sm:px-4">

                                    <Icon
                                        icon="mdi:arrow-down-bold"
                                        width="19"
                                        className="mt-0.5 shrink-0"
                                    />

                                    <span className="min-w-0 break-words">
                                        Lower MAPE indicates smaller
                                        historical forecast error.
                                    </span>

                                </div>

                            </div>

                        </div>

                    </section>

                    {/* TABLE */}
                    <section className="w-full min-w-0 max-w-full overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

                        <div className="border-b border-green-100 bg-gradient-to-r from-green-50 to-white p-4 sm:p-6">

                            <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
                                Forecast Records
                            </h2>

                            <p className="mt-1 text-sm leading-6 text-gray-500">
                                Historical SMA forecasts,
                                corresponding actual harvest
                                quantities, and per-period
                                Absolute Percentage Error (APE).
                            </p>

                        </div>

                        {/* MOBILE TABLE GUIDE */}
                        <div className="flex items-center gap-2 border-b border-green-100 bg-green-50/50 px-4 py-2 text-xs text-green-700 2xl:hidden">

                            <Icon
                                icon="mdi:swap-horizontal"
                                width="18"
                                className="shrink-0"
                            />

                            Swipe horizontally to view all columns.

                        </div>

                        <div className="max-h-[38rem] w-full min-w-0 max-w-full overflow-auto">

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

                                    {filteredResults.length > 0 ? (

                                        filteredResults.map((item) => (

                                            <tr
                                                key={item.id}
                                                className="hover:bg-green-50/30"
                                            >

                                                <td className="whitespace-nowrap px-4 py-4 font-semibold text-gray-800">
                                                    {item.period}{' '}
                                                    {item.year}
                                                </td>

                                                <td className="px-4 py-4 text-gray-600">
                                                    {item.interval}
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

                                                    {item.ape !== null &&
                                                    item.ape !== undefined ? (

                                                        <span className="font-semibold text-orange-700">
                                                            {Number(
                                                                item.ape
                                                            ).toFixed(2)}
                                                            %
                                                        </span>

                                                    ) : (

                                                        '—'

                                                    )}

                                                </td>

                                                <td className="px-4 py-4">

                                                    {item.is_future_forecast ? (

                                                        <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                                                            Awaiting Actual Harvest
                                                        </span>

                                                    ) : (

                                                        <span className="inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                                            Evaluated
                                                        </span>

                                                    )}

                                                </td>

                                            </tr>

                                        ))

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
                    <section className="grid w-full min-w-0 grid-cols-1 gap-6 xl:grid-cols-2">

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
                                minWidth={0}
                            >

                                <LineChart
                                    data={chartData}
                                >

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                    />

                                    <XAxis
                                        dataKey="label"
                                        tick={{
                                            fontSize: 10,
                                        }}
                                        minTickGap={20}
                                    />

                                    <YAxis
                                        tick={{
                                            fontSize: 10,
                                        }}
                                    />

                                    <Tooltip
                                        formatter={(value, name) => [
                                            value !== null
                                                ? `${Number(
                                                      value
                                                  ).toLocaleString()} ${selectedUnit}`
                                                : 'Pending',
                                            name,
                                        ]}
                                    />

                                    <Legend
                                        wrapperStyle={{
                                            fontSize: 11,
                                        }}
                                    />

                                    <Line
                                        type="monotone"
                                        dataKey="actual"
                                        name="Actual Harvest"
                                        stroke="#15803d"
                                        strokeWidth={2.5}
                                        connectNulls={false}
                                    />

                                    <Line
                                        type="monotone"
                                        dataKey="forecast"
                                        name="SMA Forecast"
                                        stroke="#ca8a04"
                                        strokeWidth={2.5}
                                    />

                                </LineChart>

                            </ResponsiveContainer>

                        </ChartCard>

                        <ChartCard
                            title="Absolute Percentage Error"
                            description="APE for each historical forecast period with an available actual harvest."
                        >

                            {evaluatedResults.length > 0 ? (

                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                    minWidth={0}
                                >

                                    <BarChart
                                        data={chartData.filter(
                                            (item) =>
                                                item.ape !== null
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
                                            minTickGap={20}
                                        />

                                        <YAxis
                                            unit="%"
                                            tick={{
                                                fontSize: 10,
                                            }}
                                        />

                                        <Tooltip
                                            formatter={(value) => [
                                                `${Number(
                                                    value
                                                ).toFixed(2)}%`,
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
                                            maxBarSize={48}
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
                    <section className="min-w-0 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-4 text-sm leading-6 text-blue-900">

                        <div className="flex min-w-0 items-start gap-3">

                            <Icon
                                icon="mdi:information-outline"
                                width="21"
                                className="mt-0.5 shrink-0 text-blue-700"
                            />

                            <p className="min-w-0 break-words">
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

/*
|--------------------------------------------------------------------------
| MINI INFO
|--------------------------------------------------------------------------
*/

function MiniInfo({
    label,
    value,
}) {
    return (
        <div className="min-w-0 rounded-xl bg-white/10 p-3">

            <p className="break-words text-xs text-green-100">
                {label}
            </p>

            <p className="mt-1 break-words text-sm font-semibold sm:text-base">
                {value}
            </p>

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
}) {
    return (
        <div className="w-full min-w-0 overflow-hidden rounded-3xl border border-green-100 bg-white p-4 shadow-sm sm:p-6">

            <div className="mb-5 min-w-0">

                <h2 className="break-words text-lg font-bold text-gray-900">
                    {title}
                </h2>

                <p className="mt-1 break-words text-sm leading-5 text-gray-500">
                    {description}
                </p>

            </div>

            <div className="flex h-[280px] w-full min-w-0 items-center justify-center sm:h-[330px]">
                {children}
            </div>

        </div>
    )
}

/*
|--------------------------------------------------------------------------
| EMPTY STATE
|--------------------------------------------------------------------------
*/

function EmptyState({
    icon,
    title,
    description,
}) {
    return (
        <div className="flex min-h-[160px] w-full min-w-0 items-center justify-center px-3 text-center">

            <div className="w-full min-w-0">

                <Icon
                    icon={icon}
                    width="32"
                    className="mx-auto text-gray-300"
                />

                <p className="mt-3 break-words font-semibold text-gray-600">
                    {title}
                </p>

                <p className="mx-auto mt-1 max-w-md break-words text-xs leading-5 text-gray-400">
                    {description}
                </p>

            </div>

        </div>
    )
}