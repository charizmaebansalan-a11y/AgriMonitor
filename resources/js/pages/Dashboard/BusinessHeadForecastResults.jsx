import {
    useEffect,
    useMemo,
    useState,
} from 'react'
import { router } from '@inertiajs/react'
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
import StatCard from '../../components/StatCard'
import { businessOfficeMenu } from '../../components/managementMenus'


const SELECTED_CROP_STORAGE_KEY =
    'agrimonitor-business-head-forecast-selected-crop'


export default function BusinessHeadForecastResults({
    businessHead = {},
    forecastRecords = [],
    forecastStats = {},
    chartData = [],
    availableCrops = [],
    selectedCrop = null,
    filters = {},
}) {
    const [selectedCropId, setSelectedCropId] =
        useState(
            filters.crop_id
                ? String(filters.crop_id)
                : ''
        )


    /*
    |--------------------------------------------------------------------------
    | Restore Last Selected Crop
    |--------------------------------------------------------------------------
    */


    useEffect(() => {
        if (
            typeof window === 'undefined'
        ) {
            return
        }


        const savedCropId =
            window.localStorage.getItem(
                SELECTED_CROP_STORAGE_KEY
            )


        if (!savedCropId) {
            return
        }


        const exists =
            availableCrops.some(
                (crop) =>
                    String(crop.id) ===
                    String(savedCropId)
            )


        if (!exists) {
            window.localStorage.removeItem(
                SELECTED_CROP_STORAGE_KEY
            )


            return
        }


        if (
            String(
                filters.crop_id ?? ''
            ) === String(savedCropId)
        ) {
            return
        }


        setSelectedCropId(
            String(savedCropId)
        )


        router.get(
            '/business-head/forecast-results',
            {
                crop_id:
                    savedCropId,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        )
    }, [])


    useEffect(() => {
        setSelectedCropId(
            filters.crop_id
                ? String(filters.crop_id)
                : ''
        )
    }, [
        filters.crop_id,
    ])


    /*
    |--------------------------------------------------------------------------
    | Formatting
    |--------------------------------------------------------------------------
    */


    const formatQuantity = (value) => {
        if (
            value === null ||
            value === undefined
        ) {
            return '—'
        }


        return Number(
            value
        ).toLocaleString(
            undefined,
            {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2,
            }
        )
    }


    const formatPercentage = (value) => {
        if (
            value === null ||
            value === undefined
        ) {
            return '—'
        }


        return `${Number(
            value
        ).toLocaleString(
            undefined,
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }
        )}%`
    }


    const monthName = (
        monthNumber
    ) => {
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


        return (
            monthNames[
                Number(
                    monthNumber
                ) - 1
            ] ?? monthNumber
        )
    }


    const formatPeriod = (
        periodCode
    ) => {
        const value =
            String(
                periodCode ?? ''
            ).trim()


        if (!value) {
            return 'Unknown Period'
        }


        if (
            value.toLowerCase() ===
            'annual'
        ) {
            return 'Annual'
        }


        if (
            /^Q[1-4]$/i.test(
                value
            )
        ) {
            return value.toUpperCase()
        }


        if (
            value.toUpperCase() ===
            'H1'
        ) {
            return 'First Half'
        }


        if (
            value.toUpperCase() ===
            'H2'
        ) {
            return 'Second Half'
        }


        const halfMonthMatch =
            value.match(
                /^(\d{1,2})-([AB])$/i
            )


        if (halfMonthMatch) {
            const month =
                monthName(
                    halfMonthMatch[1]
                )


            const half =
                halfMonthMatch[2]
                    .toUpperCase()


            return half === 'A'
                ? `${month} 1–15`
                : `${month} 16–End`
        }


        if (
            /^\d{1,2}$/.test(
                value
            )
        ) {
            return monthName(
                value
            )
        }


        return value
    }


    const periodWithYear = (
        periodCode,
        year
    ) => {
        return `${formatPeriod(
            periodCode
        )} ${year}`
    }


    const accuracyLabel = (
        errorMargin
    ) => {
        if (
            errorMargin === null ||
            errorMargin === undefined
        ) {
            return {
                label:
                    'Waiting for Actual Harvest',
                className:
                    'bg-gray-100 text-gray-600',
            }
        }


        const value =
            Number(
                errorMargin
            )


        if (value <= 10) {
            return {
                label:
                    'High Accuracy',
                className:
                    'bg-green-50 text-green-700',
            }
        }


        if (value <= 20) {
            return {
                label:
                    'Acceptable',
                className:
                    'bg-blue-50 text-blue-700',
            }
        }


        if (value <= 30) {
            return {
                label:
                    'Moderate',
                className:
                    'bg-amber-50 text-amber-700',
            }
        }


        return {
            label:
                'Needs Review',
            className:
                'bg-red-50 text-red-700',
        }
    }


    /*
    |--------------------------------------------------------------------------
    | Crop Selection
    |--------------------------------------------------------------------------
    */


    const handleCropChange = (
        event
    ) => {
        const cropId =
            event.target.value


        setSelectedCropId(
            cropId
        )


        if (
            typeof window !==
            'undefined'
        ) {
            window.localStorage.setItem(
                SELECTED_CROP_STORAGE_KEY,
                cropId
            )
        }


        router.get(
            '/business-head/forecast-results',
            {
                crop_id:
                    cropId,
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
    | Chart Data
    |--------------------------------------------------------------------------
    */


    const preparedChartData =
        useMemo(
            () =>
                (
                    Array.isArray(
                        chartData
                    )
                        ? chartData
                        : []
                ).map(
                    (item) => ({
                        ...item,


                        period:
                            periodWithYear(
                                item.period_code,
                                item.year
                            ),


                        forecast:
                            Number(
                                item.forecast ??
                                    0
                            ),


                        actual:
                            item.actual !==
                            null
                                ? Number(
                                    item.actual
                                )
                                : null,


                        mape:
                            item.mape !==
                            null
                                ? Number(
                                    item.mape
                                )
                                : null,
                    })
                ),
            [
                chartData,
            ]
        )


    const mapeChartData =
        useMemo(
            () =>
                preparedChartData.filter(
                    (item) =>
                        item.mape !==
                        null
                ),
            [
                preparedChartData,
            ]
        )


    const latestForecast =
        forecastStats.latestForecast ??
        null


    const unit =
        selectedCrop?.unit ??
        latestForecast?.unit ??
        ''


    /*
    |--------------------------------------------------------------------------
    | Tooltips
    |--------------------------------------------------------------------------
    */


    const HarvestTooltip = ({
        active,
        payload,
        label,
    }) => {
        if (
            !active ||
            !payload?.length
        ) {
            return null
        }


        const item =
            payload[0]?.payload


        return (
            <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm shadow-lg">
                <p className="font-semibold text-gray-900">
                    {label}
                </p>

                <div className="mt-2 space-y-1.5">
                    <p className="text-green-700">
                        Actual Harvest:{' '}
                        <span className="font-semibold">
                            {item.actual !==
                            null
                                ? `${formatQuantity(
                                    item.actual
                                )} ${unit}`
                                : 'Pending'}
                        </span>
                    </p>

                    <p className="text-amber-600">
                        SMA Forecast:{' '}
                        <span className="font-semibold">
                            {formatQuantity(
                                item.forecast
                            )}{' '}
                            {unit}
                        </span>
                    </p>
                </div>
            </div>
        )
    }


    const MapeTooltip = ({
        active,
        payload,
        label,
    }) => {
        if (
            !active ||
            !payload?.length
        ) {
            return null
        }


        const value =
            payload[0]?.value


        return (
            <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm shadow-lg">
                <p className="font-semibold text-gray-900">
                    {label}
                </p>

                <p className="mt-2 text-orange-700">
                    MAPE:{' '}
                    <span className="font-semibold">
                        {formatPercentage(
                            value
                        )}
                    </span>
                </p>
            </div>
        )
    }


    return (
        <ManagementLayout
            user={businessHead}
            role="Business Office Head"
            subtitle="Business Office"
            menuTitle="Business Office Menu"
            activePage="forecast"
            menuItems={
                businessOfficeMenu
            }
            pageTitle="Forecast Results"
            pageSubtitle="Review expected harvest production to support crop pricing, business planning, and resource decisions."
            portalTitle="Business Office Head Portal"
            storageKey="agrimonitor-business-head-sidebar-scroll"
        >
            <section className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">
                <div className="grid grid-cols-1 gap-5 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(260px,360px)] lg:items-center">
                    <div className="flex min-w-0 items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-green-50 text-green-700">
                            <Icon
                                icon="mdi:chart-line"
                                width="25"
                            />
                        </div>

                        <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">
                                Harvest Forecasting
                            </p>

                            <h2 className="mt-1 text-lg font-bold text-gray-900 sm:text-xl">
                                Business Planning Forecast
                            </h2>

                            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
                                View the expected harvest for each crop to support pricing and business planning. Forecast periods follow the applicable harvest schedule of each crop.
                            </p>
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="business-forecast-crop"
                            className="mb-2 block text-xs font-semibold uppercase tracking-wide text-gray-500"
                        >
                            Select Crop
                        </label>

                        <select
                            id="business-forecast-crop"
                            value={
                                selectedCropId
                            }
                            onChange={
                                handleCropChange
                            }
                            disabled={
                                availableCrops.length ===
                                0
                            }
                            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-900 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400 sm:text-base"
                        >
                            {availableCrops.length ===
                            0 ? (
                                <option value="">
                                    No Forecast Available
                                </option>
                            ) : (
                                availableCrops.map(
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
                                )
                            )}
                        </select>

                        {selectedCrop && (
                            <div className="mt-2 flex flex-wrap gap-2 text-xs">
                                <span className="rounded-full bg-green-50 px-2.5 py-1 font-medium text-green-700">
                                    {
                                        selectedCrop.category
                                    }
                                </span>

                                <span className="rounded-full bg-gray-100 px-2.5 py-1 font-medium text-gray-600">
                                    Unit:{' '}
                                    {
                                        selectedCrop.unit
                                    }
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </section>


            <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Available Forecasts"
                    value={Number(
                        forecastStats.totalForecasts ??
                            0
                    ).toLocaleString()}
                    subtitle={`Generated periods for ${
                        selectedCrop?.name ??
                        'the selected crop'
                    }`}
                    icon="mdi:calendar-range"
                    colorClass="text-blue-700"
                    iconBackgroundClass="bg-blue-50"
                />

                <StatCard
                    title="Latest Forecast"
                    value={
                        latestForecast
                            ? `${formatQuantity(
                                latestForecast.forecast_value
                            )} ${unit}`
                            : '—'
                    }
                    subtitle={
                        latestForecast
                            ? periodWithYear(
                                latestForecast.period_code,
                                latestForecast.year
                            )
                            : 'No forecast available'
                    }
                    icon="mdi:chart-line"
                    colorClass="text-green-700"
                    iconBackgroundClass="bg-green-50"
                />

                <StatCard
                    title="Average Forecast Error"
                    value={
                        forecastStats.averageMape !==
                        null &&
                        forecastStats.averageMape !==
                        undefined
                            ? formatPercentage(
                                forecastStats.averageMape
                            )
                            : '—'
                    }
                    subtitle={
                        forecastStats.averageMape !==
                        null &&
                        forecastStats.averageMape !==
                        undefined
                            ? 'Based on periods with actual harvest data'
                            : 'Awaiting actual harvest data'
                    }
                    icon="mdi:percent-outline"
                    colorClass="text-orange-700"
                    iconBackgroundClass="bg-orange-50"
                />

                <StatCard
                    title="Forecast Model"
                    value={
                        forecastStats.model ??
                        'SMA'
                    }
                    subtitle="Uses the previous 3 harvest periods"
                    icon="mdi:calculator-variant-outline"
                    colorClass="text-emerald-700"
                    iconBackgroundClass="bg-emerald-50"
                />
            </section>


            {forecastRecords.length >
            0 ? (
                <>
                    <section className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-2">
                        <div className="min-w-0 rounded-3xl border border-green-100 bg-white p-4 shadow-sm sm:p-6">
                            <div className="mb-5">
                                <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
                                    Actual Harvest vs Forecast
                                </h2>

                                <p className="mt-1 text-sm leading-6 text-gray-500">
                                    Historical actual harvest compared with the SMA forecast for{' '}
                                    <span className="font-medium text-gray-700">
                                        {selectedCrop?.name}
                                    </span>
                                    .
                                </p>
                            </div>

                            <div className="h-[280px] min-w-0 sm:h-[340px] lg:h-[380px]">
                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >
                                    <LineChart
                                        data={
                                            preparedChartData
                                        }
                                        margin={{
                                            top: 10,
                                            right: 8,
                                            left: 0,
                                            bottom: 5,
                                        }}
                                    >
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="#d9e8dc"
                                        />

                                        <XAxis
                                            dataKey="period"
                                            tick={{
                                                fontSize: 11,
                                            }}
                                            interval="preserveStartEnd"
                                            minTickGap={
                                                18
                                            }
                                        />

                                        <YAxis
                                            tick={{
                                                fontSize: 11,
                                            }}
                                            width={
                                                55
                                            }
                                        />

                                        <Tooltip
                                            content={
                                                <HarvestTooltip />
                                            }
                                        />

                                        <Legend
                                            wrapperStyle={{
                                                fontSize:
                                                    '12px',
                                            }}
                                        />

                                        <Line
                                            type="monotone"
                                            dataKey="actual"
                                            name="Actual Harvest"
                                            stroke="#15803d"
                                            strokeWidth={
                                                3
                                            }
                                            dot={{
                                                r: 4,
                                            }}
                                            activeDot={{
                                                r: 6,
                                            }}
                                            connectNulls={
                                                false
                                            }
                                        />

                                        <Line
                                            type="monotone"
                                            dataKey="forecast"
                                            name="SMA Forecast"
                                            stroke="#d18a00"
                                            strokeWidth={
                                                3
                                            }
                                            dot={{
                                                r: 4,
                                            }}
                                            activeDot={{
                                                r: 6,
                                            }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>


                        <div className="min-w-0 rounded-3xl border border-green-100 bg-white p-4 shadow-sm sm:p-6">
                            <div className="mb-5">
                                <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
                                    Forecast Accuracy
                                </h2>

                                <p className="mt-1 text-sm leading-6 text-gray-500">
                                    MAPE percentage for periods where actual harvest data is already available.
                                </p>
                            </div>

                            {mapeChartData.length >
                            0 ? (
                                <div className="h-[280px] min-w-0 sm:h-[340px] lg:h-[380px]">
                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >
                                        <BarChart
                                            data={
                                                mapeChartData
                                            }
                                            margin={{
                                                top: 10,
                                                right: 8,
                                                left: 0,
                                                bottom: 5,
                                            }}
                                        >
                                            <CartesianGrid
                                                strokeDasharray="3 3"
                                                stroke="#d9e8dc"
                                            />

                                            <XAxis
                                                dataKey="period"
                                                tick={{
                                                    fontSize: 11,
                                                }}
                                                interval="preserveStartEnd"
                                                minTickGap={
                                                    18
                                                }
                                            />

                                            <YAxis
                                                tick={{
                                                    fontSize: 11,
                                                }}
                                                width={
                                                    48
                                                }
                                                tickFormatter={(
                                                    value
                                                ) =>
                                                    `${value}%`
                                                }
                                            />

                                            <Tooltip
                                                content={
                                                    <MapeTooltip />
                                                }
                                            />

                                            <Bar
                                                dataKey="mape"
                                                name="MAPE"
                                                fill="#d97706"
                                                radius={[
                                                    8,
                                                    8,
                                                    0,
                                                    0,
                                                ]}
                                                maxBarSize={
                                                    60
                                                }
                                            />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-gray-50 px-6 text-center sm:min-h-[340px] lg:min-h-[380px]">
                                    <Icon
                                        icon="mdi:chart-bar"
                                        width="38"
                                        className="text-gray-300"
                                    />

                                    <p className="mt-3 font-semibold text-gray-600">
                                        MAPE is not available yet
                                    </p>

                                    <p className="mt-1 max-w-sm text-sm leading-6 text-gray-400">
                                        Actual harvest data is required before forecast accuracy can be calculated.
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>


                    <section className="mt-6 rounded-3xl border border-green-100 bg-white p-4 shadow-sm sm:p-6">
                        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
                                    Forecast Records
                                </h2>

                                <p className="mt-1 text-sm leading-6 text-gray-500">
                                    Forecast history for{' '}
                                    <span className="font-medium text-gray-700">
                                        {selectedCrop?.name}
                                    </span>
                                    .
                                </p>
                            </div>

                            {selectedCrop && (
                                <div className="inline-flex w-fit items-center gap-2 rounded-xl bg-green-50 px-3 py-2 text-sm font-semibold text-green-700">
                                    <Icon
                                        icon="mdi:sprout-outline"
                                        width="19"
                                    />

                                    {
                                        selectedCrop.name
                                    }
                                </div>
                            )}
                        </div>


                        <div className="max-h-[42rem] overflow-auto rounded-2xl border border-gray-100">
                            <table className="w-full min-w-[920px] text-sm">
                                <thead className="sticky top-0 z-10 bg-green-50 text-green-800">
                                    <tr>
                                        <th className="px-4 py-3 text-left">
                                            Period
                                        </th>

                                        <th className="px-4 py-3 text-left">
                                            Year
                                        </th>

                                        <th className="px-4 py-3 text-left">
                                            Forecast
                                        </th>

                                        <th className="px-4 py-3 text-left">
                                            Actual
                                        </th>

                                        <th className="px-4 py-3 text-left">
                                            Forecast Error (%)
                                        </th>

                                        <th className="px-4 py-3 text-left">
                                            Accuracy Status
                                        </th>

                                        <th className="px-4 py-3 text-left">
                                            Method
                                        </th>

                                    </tr>
                                </thead>

                                <tbody>
                                    {forecastRecords.map(
                                        (
                                            record
                                        ) => {
                                            const status =
                                                accuracyLabel(
                                                    record.error_margin
                                                )


                                            return (
                                                <tr
                                                    key={
                                                        record.id
                                                    }
                                                    className="border-b border-gray-100 transition last:border-b-0 hover:bg-green-50/40"
                                                >
                                                    <td className="whitespace-nowrap px-4 py-4 font-medium text-gray-800">
                                                        {formatPeriod(
                                                            record.period_code
                                                        )}
                                                    </td>

                                                    <td className="whitespace-nowrap px-4 py-4">
                                                        {
                                                            record.year
                                                        }
                                                    </td>

                                                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-green-700">
                                                        {formatQuantity(
                                                            record.forecast_value
                                                        )}{' '}
                                                        {
                                                            record.unit
                                                        }
                                                    </td>

                                                    <td className="whitespace-nowrap px-4 py-4">
                                                        {record.actual_value !==
                                                        null ? (
                                                            <span className="font-semibold text-gray-800">
                                                                {formatQuantity(
                                                                    record.actual_value
                                                                )}{' '}
                                                                {
                                                                    record.unit
                                                                }
                                                            </span>
                                                        ) : (
                                                            <span className="text-gray-400">
                                                                Pending
                                                            </span>
                                                        )}
                                                    </td>

                                                    <td className="whitespace-nowrap px-4 py-4">
                                                        {record.error_margin !==
                                                        null
                                                            ? formatPercentage(
                                                                record.error_margin
                                                            )
                                                            : (
                                                                <span className="text-gray-400">
                                                                    —
                                                                </span>
                                                            )}
                                                    </td>

                                                    <td className="whitespace-nowrap px-4 py-4">
                                                        <span
                                                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                                                        >
                                                            {
                                                                status.label
                                                            }
                                                        </span>
                                                    </td>

                                                    <td className="whitespace-nowrap px-4 py-4 font-medium">
                                                        {
                                                            record.model
                                                        }
                                                    </td>

                                                </tr>
                                            )
                                        }
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </>
            ) : (
                <section className="mt-6 rounded-3xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
                    <Icon
                        icon="mdi:chart-line-variant"
                        width="46"
                        className="mx-auto text-gray-300"
                    />

                    <h2 className="mt-4 text-lg font-semibold text-gray-700">
                        No forecast results available
                    </h2>

                    <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-gray-500">
                        A forecast will become available when the crop has sufficient validated historical harvest records for the SMA model.
                    </p>
                </section>
            )}
        </ManagementLayout>
    )
}