import {
    useMemo,
    useState,
} from 'react'

import {
    Head,
} from '@inertiajs/react'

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

import ManagementLayout from '../../components/ManagementLayout'

import {
    directorMenu,
} from '../../components/managementMenus'


function formatNumber(value) {
    const number =
        Number(value)

    if (
        !Number.isFinite(
            number
        )
    ) {
        return '—'
    }

    return number.toLocaleString(
        undefined,
        {
            maximumFractionDigits:
                2,
        }
    )
}


function EmptyChart({
    icon,
    title,
    description,
}) {
    return (
        <div className="flex min-h-[280px] items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-gray-50 px-6 text-center">

            <div>

                <Icon
                    icon={icon}
                    width="34"
                    className="mx-auto text-gray-300"
                />

                <p className="mt-3 font-semibold text-gray-600">
                    {title}
                </p>

                <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-gray-400">
                    {description}
                </p>

            </div>

        </div>
    )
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

                <div className="min-w-0">

                    <p className="text-sm font-medium text-gray-500">
                        {title}
                    </p>

                    <p
                        className={`mt-2 break-words text-2xl font-bold sm:text-3xl ${valueClass}`}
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


export default function DirectorForecastResults({
    director = {},
    forecastStats = {},
    forecastResults = [],
}) {
    /*
    |--------------------------------------------------------------------------
    | CROP OPTIONS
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
                'directorForecastSelectedCrop'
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
            cropOptions[0] ??
            ''
        )
    })


    /*
    |--------------------------------------------------------------------------
    | SELECTED CROP RESULTS
    |--------------------------------------------------------------------------
    */

    const filteredResults =
        useMemo(
            () =>
                forecastResults
                    .filter(
                        (item) =>
                            item.crop ===
                            selectedCrop
                    )
                   .sort(
    (a, b) =>
        Number(b.year) - Number(a.year) ||
        Number(b.period_order ?? 0) -
            Number(a.period_order ?? 0)
                    ),
            [
                forecastResults,
                selectedCrop,
            ]
        )


    const selectedUnit =
        filteredResults[0]
            ?.unit ??
        ''


    const selectedInterval =
        filteredResults[0]
            ?.interval ??
        '—'


    /*
    |--------------------------------------------------------------------------
    | NEXT FORECAST
    |--------------------------------------------------------------------------
    */

    const nextForecast =
        useMemo(
            () =>
                filteredResults.find(
                    (item) =>
                        item.is_future_forecast
                ) ??
                null,
            [filteredResults]
        )


    /*
    |--------------------------------------------------------------------------
    | SELECTED CROP MAPE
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


    const selectedAverageMape =
        useMemo(() => {
            if (
                !evaluatedResults.length
            ) {
                return null
            }


            return (
                evaluatedResults.reduce(
                    (
                        total,
                        item
                    ) =>
                        total +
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
                filteredResults.map(
                    (
                        item
                    ) => ({
                        label:
                            `${item.period ?? ''} ${item.year ?? ''}`.trim(),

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


    return (
        <>
            <Head title="Forecast Results" />


            <ManagementLayout
                user={director}
                role="Director"
                subtitle="Executive Management"
                menuTitle="Director Menu"
                activePage="forecast"
                menuItems={
                    directorMenu
                }
                storageKey="agrimonitor-director-sidebar-scroll"
            >

                <div className="space-y-6">


                    {/* HERO */}
                    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7">

                        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[38px] border-white/5" />


                        <div className="relative max-w-3xl">

                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">

                                <Icon
                                    icon="mdi:eye-outline"
                                    width="17"
                                />

                                View-Only Forecast Results

                            </div>


                            <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
                                Harvest Production Forecast Results
                            </h1>


                            <p className="mt-2 max-w-3xl text-sm leading-6 text-green-100 sm:text-base">
                                Review harvest forecasts
                                generated through the Crop
                                Department Head forecasting
                                functionality and compare them
                                with actual validated harvest
                                results.
                            </p>

                        </div>

                    </section>



                    {/* SELECT CROP */}
                    <section className="rounded-3xl border border-green-100 bg-white p-5 shadow-sm sm:p-6">

                        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

                            <div>

                                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">
                                    Forecast Selection
                                </p>


                                <h2 className="mt-1 text-xl font-bold text-gray-900">
                                    Select Crop
                                </h2>


                                <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-500">
                                    Review forecast quantities,
                                    historical error, and actual
                                    harvest results for one crop
                                    at a time.
                                </p>

                            </div>


                            <div className="w-full lg:w-[340px]">

                                <label
                                    htmlFor="director-forecast-crop"
                                    className="mb-1.5 block text-sm font-semibold text-gray-700"
                                >
                                    Crop
                                </label>


                                <select
                                    id="director-forecast-crop"
                                    value={
                                        selectedCrop
                                    }
                                    onChange={(
                                        event
                                    ) => {
                                        const crop =
                                            event
                                                .target
                                                .value

                                        setSelectedCrop(
                                            crop
                                        )

                                        localStorage.setItem(
                                            'directorForecastSelectedCrop',
                                            crop
                                        )
                                    }}
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-800 outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                                >

                                    {cropOptions.length >
                                    0 ? (

                                        cropOptions.map(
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
                                        )

                                    ) : (

                                        <option value="">
                                            No forecast crops available
                                        </option>

                                    )}

                                </select>

                            </div>

                        </div>

                    </section>



                    {/* SUMMARY */}
                    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">


                        <SummaryCard
                            title="Next Harvest Forecast"
                            value={
                                nextForecast
                                    ? `${formatNumber(
                                          nextForecast.forecast_value
                                      )} ${
                                          nextForecast.unit ??
                                          ''
                                      }`
                                    : '—'
                            }
                            description={
                                nextForecast
                                    ? `${nextForecast.period} ${nextForecast.year}`
                                    : 'No future forecast is currently available.'
                            }
                            icon="mdi:chart-timeline-variant-shimmer"
                            iconClass="bg-green-50 text-green-700"
                            valueClass="text-green-700"
                        />


                        <SummaryCard
                            title="Applicable Interval"
                            value={
                                selectedInterval
                            }
                            description="Harvest interval used for the selected crop."
                            icon="mdi:calendar-range-outline"
                            iconClass="bg-blue-50 text-blue-700"
                            valueClass="text-blue-700"
                        />


                        <SummaryCard
                            title="MAPE"
                            value={
                                selectedAverageMape !==
                                null
                                    ? `${selectedAverageMape.toFixed(
                                          2
                                      )}%`
                                    : '—'
                            }
                            description={`Mean Absolute Percentage Error based on ${evaluatedResults.length} evaluated forecast${
                                evaluatedResults.length ===
                                1
                                    ? ''
                                    : 's'
                            }. Lower values indicate smaller forecast error.`}
                            icon="mdi:percent-outline"
                            iconClass="bg-orange-50 text-orange-700"
                            valueClass="text-orange-700"
                        />


                        <SummaryCard
                            title="Forecast Method"
                            value="3-Period SMA"
                            description="Uses the three most recent applicable validated harvest periods."
                            icon="mdi:calculator-variant-outline"
                            iconClass="bg-violet-50 text-violet-700"
                            valueClass="text-violet-700"
                        />

                    </section>



                    {/* ERROR INTERPRETATION */}
                    <section className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6">

                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                            <div className="flex items-start gap-3">

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-orange-700">

                                    <Icon
                                        icon="mdi:percent-outline"
                                        width="24"
                                    />

                                </div>


                                <div>

                                    <h2 className="text-lg font-bold text-gray-900">
                                        Forecast Error Interpretation
                                    </h2>


                                    <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-500">
                                        MAPE is the mean of the
                                        Absolute Percentage Errors
                                        from forecast periods that
                                        already have corresponding
                                        actual harvest values.
                                    </p>

                                </div>

                            </div>


                            <div className="inline-flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-800">

                                <Icon
                                    icon="mdi:arrow-down-bold"
                                    width="18"
                                />

                                Lower MAPE indicates smaller
                                historical forecast error.

                            </div>

                        </div>

                    </section>



                    {/* TABLE */}
                    <section className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

                        <div className="border-b border-green-100 bg-gradient-to-r from-green-50 to-white p-5 sm:p-6">

                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">
                                Forecast History
                            </p>


                            <h2 className="mt-1 text-xl font-bold text-gray-900">
                                Forecast Records
                            </h2>


                            <p className="mt-1 text-sm leading-6 text-gray-500">
                                Historical and future forecast
                                results for{' '}
                                <strong>
                                    {selectedCrop ||
                                        'the selected crop'}
                                </strong>.
                            </p>

                        </div>


                        <div className="max-h-[36rem] overflow-auto">

                            <table className="w-full min-w-[950px] text-sm">

                                <thead className="sticky top-0 z-10 bg-green-50 text-green-900">

                                    <tr>

                                        <th className="px-4 py-3 text-left font-semibold">
                                            Period
                                        </th>

                                        <th className="px-4 py-3 text-left font-semibold">
                                            Interval
                                        </th>

                                        <th className="px-4 py-3 text-right font-semibold">
                                           Actual Harvest
                                        </th>

                                        <th className="px-4 py-3 text-right font-semibold">
                                            SMA Forecast
                                        </th>

                                        <th className="px-4 py-3 text-right font-semibold">
                                            APE
                                        </th>

                                        <th className="px-4 py-3 text-left font-semibold">
                                            Evaluation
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
                                                    className="transition hover:bg-green-50/40"
                                                >

                                                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-gray-900">
                                                        {
                                                            item.period
                                                        }{' '}
                                                        {
                                                            item.year
                                                        }
                                                    </td>


                                                    <td className="whitespace-nowrap px-4 py-4 text-gray-600">
                                                        {
                                                            item.interval
                                                        }
                                                    </td>


                                                   <td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-green-700">
    {item.actual_value !== null &&
    item.actual_value !== undefined
        ? `${formatNumber(item.actual_value)} ${item.unit}`
        : (
            <span className="font-normal text-gray-400">
                Pending
            </span>
        )}
</td>

<td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-blue-700">
    {formatNumber(item.forecast_value)} {item.unit}
</td>


                                                    <td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-orange-700">

                                                        {item.ape !==
                                                            null &&
                                                        item.ape !==
                                                            undefined
                                                            ? `${Number(
                                                                  item.ape
                                                              ).toFixed(
                                                                  2
                                                              )}%`
                                                            : '—'}

                                                    </td>


                                                    <td className="whitespace-nowrap px-4 py-4">

                                                        <span
                                                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                                item.is_future_forecast
                                                                    ? 'bg-blue-50 text-blue-700'
                                                                    : 'bg-green-50 text-green-700'
                                                            }`}
                                                        >
                                                            {item.is_future_forecast
                                                                ? 'Awaiting Actual Harvest'
                                                                : 'Evaluated'}
                                                        </span>

                                                    </td>

                                                </tr>

                                            )
                                        )

                                    ) : (

                                        <tr>

                                            <td
                                                colSpan="6"
                                                className="px-6 py-14 text-center"
                                            >

                                                <Icon
                                                    icon="mdi:database-search-outline"
                                                    width="32"
                                                    className="mx-auto text-gray-300"
                                                />

                                                <p className="mt-3 text-sm font-medium text-gray-500">
                                                    No forecast records available.
                                                </p>

                                            </td>

                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </section>



                    {/* CHARTS */}
                    <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">


                        {/* ACTUAL VS FORECAST */}
                        <article className="min-w-0 rounded-3xl border border-green-100 bg-white p-4 shadow-sm sm:p-6">

                            <div className="mb-4">

                                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-green-700">
                                    Forecast Comparison
                                </p>


                                <h2 className="mt-1 text-lg font-bold text-gray-900">
                                    Actual Harvest vs SMA Forecast
                                </h2>


                                <p className="mt-1 text-sm leading-6 text-gray-500">
                                    Historical comparison for{' '}
                                    <strong>
                                        {selectedCrop ||
                                            'the selected crop'}
                                    </strong>.
                                </p>

                            </div>


                            {chartData.length >
                            0 ? (

                                <div className="h-[300px] w-full sm:h-[340px] lg:h-[380px]">

                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >

                                        <LineChart
                                            data={
                                                chartData
                                            }
                                            margin={{
                                                top: 8,
                                                right: 15,
                                                left: 0,
                                                bottom: 8,
                                            }}
                                        >

                                            <CartesianGrid
                                                strokeDasharray="3 3"
                                                stroke="#e5eee7"
                                            />


                                            <XAxis
                                                dataKey="label"
                                                tick={{
                                                    fontSize: 10,
                                                }}
                                                tickMargin={
                                                    8
                                                }
                                                interval="preserveStartEnd"
                                                minTickGap={
                                                    18
                                                }
                                            />


                                            <YAxis
                                                tick={{
                                                    fontSize: 10,
                                                }}
                                                width={
                                                    48
                                                }
                                            />


                                            <Tooltip
                                                formatter={(
                                                    value,
                                                    name
                                                ) => [
                                                    value !==
                                                    null
                                                        ? `${formatNumber(
                                                              value
                                                          )} ${selectedUnit}`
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
                                                    3
                                                }
                                                connectNulls={
                                                    false
                                                }
                                                dot={{
                                                    r: 3,
                                                }}
                                                activeDot={{
                                                    r: 5,
                                                }}
                                            />


                                            <Line
                                                type="monotone"
                                                dataKey="forecast"
                                                name="SMA Forecast"
                                                stroke="#ca8a04"
                                                strokeWidth={
                                                    3
                                                }
                                                dot={{
                                                    r: 3,
                                                }}
                                                activeDot={{
                                                    r: 5,
                                                }}
                                            />

                                        </LineChart>

                                    </ResponsiveContainer>

                                </div>

                            ) : (

                                <EmptyChart
                                    icon="mdi:chart-line"
                                    title="No forecast data available"
                                    description="Sufficient validated harvest history is required before forecast results become available."
                                />

                            )}

                        </article>



                        {/* APE */}
                        <article className="min-w-0 rounded-3xl border border-orange-100 bg-white p-4 shadow-sm sm:p-6">

                            <div className="mb-4">

                                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-orange-700">
                                    Forecast Error
                                </p>


                                <h2 className="mt-1 text-lg font-bold text-gray-900">
                                    Absolute Percentage Error by Forecast Period
                                </h2>


                                <p className="mt-1 text-sm leading-6 text-gray-500">
                                    Each bar shows the Absolute
                                    Percentage Error for one
                                    historical forecast period.
                                </p>

                            </div>


                            {chartData.some(
                                (item) =>
                                    item.ape !==
                                    null
                            ) ? (

                                <div className="h-[300px] w-full sm:h-[340px] lg:h-[380px]">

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
                                            margin={{
                                                top: 8,
                                                right: 15,
                                                left: 0,
                                                bottom: 8,
                                            }}
                                        >

                                            <CartesianGrid
                                                strokeDasharray="3 3"
                                                stroke="#e5eee7"
                                            />


                                            <XAxis
                                                dataKey="label"
                                                tick={{
                                                    fontSize: 10,
                                                }}
                                                tickMargin={
                                                    8
                                                }
                                                interval="preserveStartEnd"
                                                minTickGap={
                                                    18
                                                }
                                            />


                                            <YAxis
                                                tick={{
                                                    fontSize: 10,
                                                }}
                                                width={
                                                    44
                                                }
                                                unit="%"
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

                                </div>

                            ) : (

                                <EmptyChart
                                    icon="mdi:chart-bar"
                                    title="Forecast error is not available yet"
                                    description="Actual harvest data is required before APE and MAPE can be calculated."
                                />

                            )}

                        </article>

                    </section>



                    {/* VIEW-ONLY NOTE */}
                    <section className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-4 text-sm leading-6 text-blue-900">

                        <div className="flex items-start gap-3">

                            <Icon
                                icon="mdi:information-outline"
                                width="21"
                                className="mt-0.5 shrink-0 text-blue-700"
                            />


                            <p>
                                Forecast Results is a
                                supplementary view-only module
                                for the Director. Forecast
                                generation and evaluation remain
                                under the Crop Department Head
                                forecasting functionality. APE
                                represents the percentage error
                                for one evaluated forecast period,
                                while MAPE is the mean of the
                                available APE values.
                            </p>

                        </div>

                    </section>

                </div>

            </ManagementLayout>
        </>
    )
}