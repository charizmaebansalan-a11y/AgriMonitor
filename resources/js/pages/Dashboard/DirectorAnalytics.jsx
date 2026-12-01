import { useMemo, useState } from 'react'
import { Head, router } from '@inertiajs/react'
import { Icon } from '@iconify/react'

import ManagementLayout from '../../components/ManagementLayout'
import { directorMenu } from '../../components/managementMenus'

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


const numberFormatter = new Intl.NumberFormat(
    'en-PH',
    {
        maximumFractionDigits: 2,
    }
)


const chartColors = [
    '#15803d',
    '#2563eb',
    '#d97706',
    '#7c3aed',
    '#0891b2',
    '#be123c',
    '#4f46e5',
    '#0f766e',
]


function formatNumber(value) {
    const numericValue = Number(value)

    if (!Number.isFinite(numericValue)) {
        return '0'
    }

    return numberFormatter.format(
        numericValue
    )
}


function formatDate(value) {
    if (!value) {
        return '—'
    }

    const date = new Date(
        `${value}T00:00:00`
    )

    if (Number.isNaN(date.getTime())) {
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


function formatShortDate(value) {
    if (!value) {
        return ''
    }

    const date = new Date(
        `${value}T00:00:00`
    )

    if (Number.isNaN(date.getTime())) {
        return value
    }

    return new Intl.DateTimeFormat(
        'en-PH',
        {
            month: 'short',
            day: '2-digit',
        }
    ).format(date)
}


function EmptyAnalytics({
    title,
    description,
    icon = 'mdi:chart-box-outline',
}) {
    return (
        <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-5 text-center">

            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-gray-400 shadow-sm">
                <Icon
                    icon={icon}
                    width="29"
                />
            </div>

            <h4 className="mt-4 font-semibold text-gray-800">
                {title}
            </h4>

            <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">
                {description}
            </p>

        </div>
    )
}


function SummaryCard({
    title,
    value,
    description,
    icon,
    iconClassName =
        'bg-green-100 text-green-700',
    valueClassName =
        'text-gray-900',
}) {
    return (
        <article className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">

            <div className="flex items-start justify-between gap-4">

                <div className="min-w-0">

                    <p className="text-sm font-medium text-gray-500">
                        {title}
                    </p>

                    <p
                        className={`mt-2 break-words text-2xl font-bold sm:text-3xl ${valueClassName}`}
                    >
                        {value}
                    </p>

                    <p className="mt-2 text-xs leading-5 text-gray-500 sm:text-sm">
                        {description}
                    </p>

                </div>

                <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${iconClassName}`}
                >
                    <Icon
                        icon={icon}
                        width="25"
                    />
                </div>

            </div>

        </article>
    )
}


function SectionHeading({
    objective,
    title,
    description,
    icon,
    iconClassName =
        'bg-green-700 text-white',
}) {
    return (
        <div className="border-b border-gray-100 px-5 py-5 sm:px-6">

            <div className="flex items-start gap-3">

                <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-sm ${iconClassName}`}
                >
                    <Icon
                        icon={icon}
                        width="24"
                    />
                </div>

                <div className="min-w-0">

                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-green-700">
                        {objective}
                    </p>

                    <h3 className="mt-1 text-lg font-bold text-gray-900 sm:text-xl">
                        {title}
                    </h3>

                    <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-500">
                        {description}
                    </p>

                </div>

            </div>

        </div>
    )
}


function ProductionTrendTooltip({
    active,
    payload,
    label,
}) {
    if (
        !active ||
        !Array.isArray(payload) ||
        payload.length === 0
    ) {
        return null
    }

    return (
        <div className="min-w-[190px] rounded-xl border border-gray-200 bg-white p-4 shadow-lg">

            <p className="font-semibold text-gray-900">
                {formatDate(label)}
            </p>

            <div className="mt-3 space-y-2">

                {payload.map((item) => (
                    <div
                        key={item.dataKey}
                        className="flex items-center justify-between gap-5 text-sm"
                    >
                        <span className="text-gray-500">
                            {item.name}
                        </span>

                        <span className="font-semibold text-gray-900">
                            {formatNumber(
                                item.value
                            )}
                        </span>
                    </div>
                ))}

            </div>

        </div>
    )
}


function CropProductionTrendChart({
    data = [],
}) {
    const units = useMemo(
        () =>
            [
                ...new Set(
                    data
                        .map(
                            (item) =>
                                item.unit ??
                                'Unspecified'
                        )
                        .filter(Boolean)
                ),
            ],
        [data]
    )


    const chartData = useMemo(() => {
        const grouped = {}

        data.forEach((item) => {
            const period =
                item.period

            if (!period) {
                return
            }

            if (!grouped[period]) {
                grouped[period] = {
                    period,
                }
            }

            const unit =
                item.unit ??
                'Unspecified'

            grouped[period][unit] =
                Number(
                    item.quantity ?? 0
                )
        })

        return Object
            .values(grouped)
            .sort(
                (a, b) =>
                    String(a.period)
                        .localeCompare(
                            String(b.period)
                        )
            )
    }, [data])


    const hasData =
        chartData.length > 0 &&
        units.length > 0


    return (
        <section className="overflow-hidden rounded-3xl border border-green-200 bg-white shadow-sm">

            <SectionHeading
                title="Crop Production Trends"
                description="Validated harvest quantities are shown over time to describe actual crop production output. Different units of measurement are kept separate."
                icon="mdi:chart-line"
                iconClassName="bg-green-700 text-white"
            />


            <div className="p-4 sm:p-6">

                {hasData ? (
                    <>


                        <div className="h-[360px] w-full sm:h-[430px] lg:h-[470px]">

                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                            >

                                <LineChart
                                    data={
                                        chartData
                                    }
                                    margin={{
                                        top: 15,
                                        right: 20,
                                        left: 5,
                                        bottom: 10,
                                    }}
                                >

                                    <CartesianGrid
                                        strokeDasharray="4 4"
                                        vertical={
                                            false
                                        }
                                        stroke="#e5e7eb"
                                    />

                                    <XAxis
                                        dataKey="period"
                                        tickFormatter={
                                            formatShortDate
                                        }
                                        axisLine={
                                            false
                                        }
                                        tickLine={
                                            false
                                        }
                                        minTickGap={
                                            24
                                        }
                                        tick={{
                                            fill: '#6b7280',
                                            fontSize: 11,
                                        }}
                                        dy={8}
                                    />

                                    <YAxis
                                        axisLine={
                                            false
                                        }
                                        tickLine={
                                            false
                                        }
                                        width={70}
                                        tick={{
                                            fill: '#6b7280',
                                            fontSize: 11,
                                        }}
                                        tickFormatter={
                                            formatNumber
                                        }
                                    />

                                    <Tooltip
                                        content={
                                            <ProductionTrendTooltip />
                                        }
                                    />

                                    <Legend
                                        verticalAlign="top"
                                        align="right"
                                        height={38}
                                        wrapperStyle={{
                                            fontSize:
                                                '12px',
                                        }}
                                    />

                                    {units.map(
                                        (
                                            unit,
                                            index
                                        ) => (
                                            <Line
                                                key={
                                                    unit
                                                }
                                                type="monotone"
                                                dataKey={
                                                    unit
                                                }
                                                name={
                                                    unit
                                                }
                                                connectNulls={
                                                    false
                                                }
                                                stroke={
                                                    chartColors[
                                                        index %
                                                            chartColors.length
                                                    ]
                                                }
                                                strokeWidth={
                                                    3
                                                }
                                                dot={{
                                                    r: 3,
                                                    strokeWidth:
                                                        2,
                                                    fill:
                                                        '#ffffff',
                                                }}
                                                activeDot={{
                                                    r: 5,
                                                }}
                                            />
                                        )
                                    )}

                                </LineChart>

                            </ResponsiveContainer>

                        </div>
                    </>
                ) : (
                    <EmptyAnalytics
                        title="No production trend data"
                        description="No validated harvest quantities are available for the selected date range and filters."
                        icon="mdi:chart-line"
                    />
                )}

            </div>

        </section>
    )
}


function HarvestCropTooltip({
    active,
    payload,
}) {
    if (
        !active ||
        !Array.isArray(payload) ||
        payload.length === 0
    ) {
        return null
    }

    const item =
        payload[0]?.payload ?? {}

    return (
        <div className="min-w-[190px] rounded-xl border border-gray-200 bg-white p-4 shadow-lg">

            <p className="font-semibold text-gray-900">
                {item.crop ??
                    'Unknown Crop'}
            </p>

            <p className="mt-1 text-xs text-gray-500">
                {item.category ??
                    'Uncategorized'}
            </p>

            <div className="mt-3 space-y-2 text-sm">

                <div className="flex justify-between gap-5">
                    <span className="text-gray-500">
                        Quantity
                    </span>

                    <span className="font-semibold">
                        {formatNumber(
                            item.quantity
                        )}{' '}
                        {item.unit}
                    </span>
                </div>

                <div className="flex justify-between gap-5">
                    <span className="text-gray-500">
                        Records
                    </span>

                    <span className="font-semibold">
                        {formatNumber(
                            item.records
                        )}
                    </span>
                </div>

            </div>

        </div>
    )
}


function HarvestByCropCharts({
    data = [],
}) {
    const groupedByUnit =
        useMemo(() => {
            const grouped = {}

            data.forEach(
                (item) => {
                    const unit =
                        item.unit ??
                        'Unspecified'

                    if (
                        !grouped[
                            unit
                        ]
                    ) {
                        grouped[
                            unit
                        ] = []
                    }

                    grouped[
                        unit
                    ].push({
                        ...item,
                        quantity:
                            Number(
                                item.quantity ??
                                    0
                            ),
                    })
                }
            )

            return grouped
        }, [data])


    const entries =
        Object.entries(
            groupedByUnit
        )


    if (
        entries.length === 0
    ) {
        return (
            <EmptyAnalytics
                title="No harvest breakdown available"
                description="No validated harvest records are available for the selected filters."
                icon="mdi:basket-outline"
            />
        )
    }


    return (
        <div className="space-y-6">

            {entries.map(
                ([unit, rows]) => {

                    const chartData =
                        [...rows]
                            .sort(
                                (
                                    a,
                                    b
                                ) =>
                                    b.quantity -
                                    a.quantity
                            )
                            .slice(
                                0,
                                10
                            )

                    const height =
                        Math.max(
                            300,
                            chartData.length *
                                50
                        )

                    return (
                        <div
                            key={unit}
                            className="rounded-2xl border border-gray-100 bg-gray-50/60 p-4 sm:p-5"
                        >

                            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

                                <div>
                                    <h4 className="font-bold text-gray-900">
                                        Harvest by Crop
                                    </h4>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Quantities recorded in{' '}
                                        <strong>
                                            {
                                                unit
                                            }
                                        </strong>
                                    </p>
                                </div>

                                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-green-700 shadow-sm">
                                    Top{' '}
                                    {
                                        chartData.length
                                    }{' '}
                                    crops
                                </span>

                            </div>


                            <div
                                className="w-full"
                                style={{
                                    height,
                                }}
                            >

                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >

                                    <BarChart
                                        data={
                                            chartData
                                        }
                                        layout="vertical"
                                        margin={{
                                            top: 5,
                                            right: 20,
                                            left: 10,
                                            bottom: 5,
                                        }}
                                    >

                                        <CartesianGrid
                                            strokeDasharray="4 4"
                                            horizontal={
                                                false
                                            }
                                            stroke="#e5e7eb"
                                        />

                                        <XAxis
                                            type="number"
                                            axisLine={
                                                false
                                            }
                                            tickLine={
                                                false
                                            }
                                            tickFormatter={
                                                formatNumber
                                            }
                                            tick={{
                                                fill: '#6b7280',
                                                fontSize: 11,
                                            }}
                                        />

                                        <YAxis
                                            type="category"
                                            dataKey="crop"
                                            axisLine={
                                                false
                                            }
                                            tickLine={
                                                false
                                            }
                                            width={
                                                105
                                            }
                                            tick={{
                                                fill: '#374151',
                                                fontSize: 10,
                                            }}
                                        />

                                        <Tooltip
                                            content={
                                                <HarvestCropTooltip />
                                            }
                                        />

                                        <Bar
                                            dataKey="quantity"
                                            name={`Quantity (${unit})`}
                                            fill="#15803d"
                                            radius={[
                                                0,
                                                7,
                                                7,
                                                0,
                                            ]}
                                            maxBarSize={
                                                30
                                            }
                                        />

                                    </BarChart>

                                </ResponsiveContainer>

                            </div>

                        </div>
                    )
                }
            )}

        </div>
    )
}
function MortalityCauseTooltip({
    active,
    payload,
}) {
    if (
        !active ||
        !Array.isArray(payload) ||
        payload.length === 0
    ) {
        return null
    }

    const item =
        payload[0]?.payload ?? {}

    return (
        <div className="min-w-[180px] rounded-xl border border-gray-200 bg-white p-4 shadow-lg">

            <p className="font-semibold text-gray-900">
                {item.cause ??
                    'Unspecified'}
            </p>

            <p className="mt-2 text-sm text-gray-600">
                {formatNumber(
                    item.records
                )}{' '}
                mortality record
                {Number(
                    item.records
                ) === 1
                    ? ''
                    : 's'}
            </p>

        </div>
    )
}


function MortalityByCauseChart({
    data = [],
}) {
    const chartData =
        useMemo(
            () =>
                [...data]
                    .map(
                        (
                            item
                        ) => ({
                            cause:
                                item.cause ??
                                'Unspecified',
                            records:
                                Number(
                                    item.records ??
                                        0
                                ),
                        })
                    )
                    .filter(
                        (
                            item
                        ) =>
                            item.records >
                            0
                    )
                    .sort(
                        (
                            a,
                            b
                        ) =>
                            b.records -
                            a.records
                    )
                    .slice(
                        0,
                        10
                    ),
            [data]
        )


    if (
        chartData.length === 0
    ) {
        return (
            <EmptyAnalytics
                title="No mortality cause data"
                description="No validated mortality incidents are available for the selected filters."
                icon="mdi:alert-decagram-outline"
            />
        )
    }


    const height =
        Math.max(
            300,
            chartData.length * 52
        )


    return (
        <div
            className="w-full"
            style={{
                height,
            }}
        >

            <ResponsiveContainer
                width="100%"
                height="100%"
            >

                <BarChart
                    data={chartData}
                    layout="vertical"
                    margin={{
                        top: 5,
                        right: 20,
                        left: 10,
                        bottom: 5,
                    }}
                >

                    <CartesianGrid
                        strokeDasharray="4 4"
                        horizontal={false}
                        stroke="#e5e7eb"
                    />

                    <XAxis
                        type="number"
                        allowDecimals={
                            false
                        }
                        axisLine={false}
                        tickLine={false}
                        tick={{
                            fill: '#6b7280',
                            fontSize: 11,
                        }}
                    />

                    <YAxis
                        type="category"
                        dataKey="cause"
                        axisLine={false}
                        tickLine={false}
                        width={125}
                        tick={{
                            fill: '#374151',
                            fontSize: 10,
                        }}
                    />

                    <Tooltip
                        content={
                            <MortalityCauseTooltip />
                        }
                    />

                    <Bar
                        dataKey="records"
                        name="Mortality Records"
                        fill="#dc2626"
                        radius={[
                            0,
                            7,
                            7,
                            0,
                        ]}
                        maxBarSize={30}
                    />

                </BarChart>

            </ResponsiveContainer>

        </div>
    )
}


function InventoryTrendTooltip({
    active,
    payload,
    label,
}) {
    if (
        !active ||
        !Array.isArray(payload) ||
        payload.length === 0
    ) {
        return null
    }

    return (
        <div className="min-w-[200px] rounded-xl border border-gray-200 bg-white p-4 shadow-lg">

            <p className="font-semibold text-gray-900">
                {formatDate(label)}
            </p>

            <div className="mt-3 space-y-2">

                {payload.map(
                    (item) => (
                        <div
                            key={
                                item.dataKey
                            }
                            className="flex items-center justify-between gap-5 text-sm"
                        >
                            <span className="text-gray-500">
                                {
                                    item.name
                                }
                            </span>

                            <span className="font-semibold text-gray-900">
                                {formatNumber(
                                    item.value
                                )}
                            </span>
                        </div>
                    )
                )}

            </div>

        </div>
    )
}


function InventoryMovementTrend({
    data = [],
}) {
    const chartData =
        useMemo(() => {
            const grouped = {}

            data.forEach(
                (item) => {
                    const period =
                        item.period

                    if (
                        !period
                    ) {
                        return
                    }

                    if (
                        !grouped[
                            period
                        ]
                    ) {
                        grouped[
                            period
                        ] = {
                            period,
                            IN: 0,
                            OUT: 0,
                            RETURN: 0,
                        }
                    }

                    const type =
                        String(
                            item.movement_type ??
                                ''
                        )
                            .toUpperCase()

                    if (
                        [
                            'IN',
                            'OUT',
                            'RETURN',
                        ].includes(
                            type
                        )
                    ) {
                        grouped[
                            period
                        ][
                            type
                        ] += Number(
                            item.records ??
                                0
                        )
                    }
                }
            )

            return Object
                .values(grouped)
                .sort(
                    (
                        a,
                        b
                    ) =>
                        String(
                            a.period
                        ).localeCompare(
                            String(
                                b.period
                            )
                        )
                )
        }, [data])


    if (
        chartData.length === 0
    ) {
        return (
            <EmptyAnalytics
                title="No inventory movement trend"
                description="No inventory movement records are available for the selected date range and filters."
                icon="mdi:warehouse"
            />
        )
    }


    return (
        <div className="h-[340px] w-full sm:h-[400px]">

            <ResponsiveContainer
                width="100%"
                height="100%"
            >

                <LineChart
                    data={chartData}
                    margin={{
                        top: 15,
                        right: 20,
                        left: 5,
                        bottom: 10,
                    }}
                >

                    <CartesianGrid
                        strokeDasharray="4 4"
                        vertical={false}
                        stroke="#e5e7eb"
                    />

                    <XAxis
                        dataKey="period"
                        tickFormatter={
                            formatShortDate
                        }
                        axisLine={false}
                        tickLine={false}
                        minTickGap={24}
                        tick={{
                            fill: '#6b7280',
                            fontSize: 11,
                        }}
                        dy={8}
                    />

                    <YAxis
                        allowDecimals={
                            false
                        }
                        axisLine={false}
                        tickLine={false}
                        width={55}
                        tick={{
                            fill: '#6b7280',
                            fontSize: 11,
                        }}
                    />

                    <Tooltip
                        content={
                            <InventoryTrendTooltip />
                        }
                    />

                    <Legend
                        verticalAlign="top"
                        align="right"
                        height={38}
                        wrapperStyle={{
                            fontSize:
                                '12px',
                        }}
                    />

                    <Line
                        type="monotone"
                        dataKey="IN"
                        name="Inventory IN"
                        stroke="#15803d"
                        strokeWidth={3}
                        dot={{
                            r: 3,
                        }}
                    />

                    <Line
                        type="monotone"
                        dataKey="OUT"
                        name="Inventory OUT"
                        stroke="#ea580c"
                        strokeWidth={3}
                        dot={{
                            r: 3,
                        }}
                    />

                    <Line
                        type="monotone"
                        dataKey="RETURN"
                        name="Inventory RETURN"
                        stroke="#2563eb"
                        strokeWidth={3}
                        dot={{
                            r: 3,
                        }}
                    />

                </LineChart>

            </ResponsiveContainer>

        </div>
    )
}


function UnitBreakdown({
    title,
    items = [],
    quantityKey = 'quantity',
}) {
    if (
        !Array.isArray(items) ||
        items.length === 0
    ) {
        return (
            <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                <p className="font-semibold text-gray-800">
                    {title}
                </p>

                <p className="mt-2 text-sm text-gray-500">
                    No quantity data available.
                </p>
            </div>
        )
    }

    return (
        <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4 sm:p-5">

            <h4 className="font-semibold text-gray-900">
                {title}
            </h4>

            <div className="mt-4 space-y-3">

                {items.map(
                    (
                        item,
                        index
                    ) => (
                        <div
                            key={`${item.unit}-${index}`}
                            className="flex items-center justify-between gap-4 rounded-xl bg-white px-4 py-3"
                        >

                            <div>
                                <p className="text-xs text-gray-500">
                                    Unit
                                </p>

                                <p className="mt-0.5 font-semibold text-gray-900">
                                    {
                                        item.unit
                                    }
                                </p>
                            </div>

                            <div className="text-right">
                                <p className="font-bold text-gray-900">
                                    {formatNumber(
                                        item[
                                            quantityKey
                                        ]
                                    )}
                                </p>

                                {'records' in
                                    item && (
                                    <p className="mt-0.5 text-xs text-gray-500">
                                        {formatNumber(
                                            item.records
                                        )}{' '}
                                        records
                                    </p>
                                )}
                            </div>

                        </div>
                    )
                )}

            </div>

        </div>
    )
}


function InventoryQuantityBreakdown({
    data = [],
}) {
    const grouped =
        useMemo(() => {
            return {
                IN: data.filter(
                    (
                        item
                    ) =>
                        item.movement_type ===
                        'IN'
                ),
                OUT: data.filter(
                    (
                        item
                    ) =>
                        item.movement_type ===
                        'OUT'
                ),
                RETURN:
                    data.filter(
                        (
                            item
                        ) =>
                            item.movement_type ===
                            'RETURN'
                    ),
            }
        }, [data])


    return (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

            <UnitBreakdown
                title="Inventory IN Quantities"
                items={
                    grouped.IN
                }
            />

            <UnitBreakdown
                title="Inventory OUT Quantities"
                items={
                    grouped.OUT
                }
            />

            <UnitBreakdown
                title="Inventory RETURN Quantities"
                items={
                    grouped.RETURN
                }
            />

        </div>
    )
}
export default function DirectorAnalytics({
    director = {},
    filters = {},
    filterOptions = {},
    analyticsSummary = {},

    productionTrends = [],

    harvestSummary = {},
    harvestByCrop = [],
    harvestByCategory = [],

    mortalitySummary = {},
    mortalityByCause = [],
    mortalityByCrop = [],

    inventorySummary = {},
    inventoryTrend = [],
    inventoryByCrop = [],
}) {

    const [dateFrom, setDateFrom] =
        useState(
            filters.date_from ?? ''
        )

    const [dateTo, setDateTo] =
        useState(
            filters.date_to ?? ''
        )

    const [category, setCategory] =
        useState(
            filters.category ?? ''
        )

    const [cropId, setCropId] =
        useState(
            filters.crop_id ?? ''
        )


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


    const applyFilters = () => {
        router.get(
            '/director/analytics',
            {
                date_from:
                    dateFrom,
                date_to:
                    dateTo,
                category,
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


    const resetFilters = () => {
        router.get(
            '/director/analytics',
            {},
            {
                preserveScroll: true,
                replace: true,
            }
        )
    }


    const harvestRecordCount =
        Number(
            harvestSummary.recordCount ??
                0
        )


    const harvestTotalsByUnit =
        Array.isArray(
            harvestSummary.totalsByUnit
        )
            ? harvestSummary.totalsByUnit
            : []


    const highestPeriods =
        Array.isArray(
            harvestSummary.highestPeriods
        )
            ? harvestSummary.highestPeriods
            : []


    const mortalityRecordCount =
        Number(
            mortalitySummary.recordCount ??
                0
        )


    const affectedCropCount =
        Number(
            mortalitySummary.affectedCropCount ??
                0
        )


    const mortalityTotalsByUnit =
        Array.isArray(
            mortalitySummary.totalsByUnit
        )
            ? mortalitySummary.totalsByUnit
            : []


    const topMortalityCause =
        mortalitySummary.topCause ??
        null


    const inventoryRecordCount =
        Number(
            inventorySummary.recordCount ??
                0
        )


    const inventoryInCount =
        Number(
            inventorySummary.inCount ??
                0
        )


    const inventoryOutCount =
        Number(
            inventorySummary.outCount ??
                0
        )


    const inventoryReturnCount =
        Number(
            inventorySummary.returnCount ??
                0
        )


    const inventoryTotalsByMovement =
        Array.isArray(
            inventorySummary.totalsByMovement
        )
            ? inventorySummary.totalsByMovement
            : []


    return (
        <>

            <Head title="Descriptive Analytics" />


            <ManagementLayout
                user={director}
                role="Director"
                subtitle="Executive Management"
                menuTitle="Director Menu"
                activePage="analytics"
                menuItems={directorMenu}
                storageKey="agrimonitor-director-sidebar-scroll"
            >

                <div className="space-y-6">


                    {/* HERO */}
                    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7">

                        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[38px] border-white/5" />

                        <div className="relative max-w-4xl">

                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">

                                <Icon
                                    icon="mdi:chart-box-outline"
                                    width="17"
                                />

                                Descriptive Analytics

                            </div>

                            <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
                                Crop Production Analytics
                            </h1>

                            <p className="mt-2 max-w-3xl text-sm leading-6 text-green-100 sm:text-base">
                                Review crop production trends,
                                harvest summaries, crop mortality
                                summaries, and inventory summaries
                                using validated AgriMonitor records.
                            </p>

                        </div>

                    </section>



                    {/* FILTERS */}
                    <section className="rounded-3xl border border-green-100 bg-white p-4 shadow-sm sm:p-6">

                        <div className="mb-4 flex items-center gap-2">

                            <Icon
                                icon="mdi:filter-outline"
                                width="19"
                                className="text-green-700"
                            />

                            <div>
                                <h2 className="font-bold text-gray-900">
                                    Analytics Filters
                                </h2>

                                <p className="mt-0.5 text-sm text-gray-500">
                                    Select a date range and optional crop filters.
                                </p>
                            </div>

                        </div>


                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                            <div>

                                <label className="mb-1.5 block text-xs font-semibold text-gray-500">
                                    Date From
                                </label>

                                <input
                                    type="date"
                                    value={
                                        dateFrom
                                    }
                                    max={
                                        dateTo ||
                                        undefined
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setDateFrom(
                                            event
                                                .target
                                                .value
                                        )
                                    }
                                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                                />

                            </div>


                            <div>

                                <label className="mb-1.5 block text-xs font-semibold text-gray-500">
                                    Date To
                                </label>

                                <input
                                    type="date"
                                    value={
                                        dateTo
                                    }
                                    min={
                                        dateFrom ||
                                        undefined
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setDateTo(
                                            event
                                                .target
                                                .value
                                        )
                                    }
                                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                                />

                            </div>


                            <div>

                                <label className="mb-1.5 block text-xs font-semibold text-gray-500">
                                    Commodity Category
                                </label>

                                <select
                                    value={
                                        category
                                    }
                                    onChange={(
                                        event
                                    ) => {
                                        setCategory(
                                            event
                                                .target
                                                .value
                                        )

                                        setCropId(
                                            ''
                                        )
                                    }}
                                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                                >
                                    <option value="">
                                        All Categories
                                    </option>

                                    {categories.map(
                                        (
                                            item
                                        ) => (
                                            <option
                                                key={
                                                    item
                                                }
                                                value={
                                                    item
                                                }
                                            >
                                                {
                                                    item
                                                }
                                            </option>
                                        )
                                    )}

                                </select>

                            </div>


                            <div>

                                <label className="mb-1.5 block text-xs font-semibold text-gray-500">
                                    Crop
                                </label>

                                <select
                                    value={
                                        cropId
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setCropId(
                                            event
                                                .target
                                                .value
                                        )
                                    }
                                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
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


                        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-end">

                            <button
                                type="button"
                                onClick={
                                    resetFilters
                                }
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-100 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
                            >
                                <Icon
                                    icon="mdi:filter-remove-outline"
                                    width="18"
                                />

                                Reset Filters
                            </button>


                            <button
                                type="button"
                                onClick={
                                    applyFilters
                                }
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800"
                            >
                                <Icon
                                    icon="mdi:check"
                                    width="18"
                                />

                                Apply Filters
                            </button>

                        </div>

                    </section>



                    {/* OBJECTIVE 1.3.1 */}
                    <CropProductionTrendChart
                        data={
                            productionTrends
                        }
                    />



                    {/* OBJECTIVE 1.3.2 */}
                    <section className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

                        <SectionHeading
                            title="Harvest Summaries"
                            description="Descriptive summaries show harvest activity, quantities, averages, peak periods, and crop-level output without combining incompatible units."
                            icon="mdi:basket-outline"
                            iconClassName="bg-emerald-600 text-white"
                        />


                        <div className="space-y-6 p-4 sm:p-6">

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                                <SummaryCard
                                    title="Harvest Records"
                                    value={
                                        formatNumber(
                                            harvestRecordCount
                                        )
                                    }
                                    description="Validated harvest entries within the selected date range."
                                    icon="mdi:file-check-outline"
                                    iconClassName="bg-green-100 text-green-700"
                                    valueClassName="text-green-700"
                                />

                                <SummaryCard
                                    title="Units Represented"
                                    value={
                                        formatNumber(
                                            harvestTotalsByUnit.length
                                        )
                                    }
                                    description="Measurement units are summarized separately to avoid combining incompatible quantities."
                                    icon="mdi:ruler-square"
                                    iconClassName="bg-blue-100 text-blue-700"
                                    valueClassName="text-blue-700"
                                />

                                <SummaryCard
                                    title="Crops with Harvest"
                                    value={
                                        formatNumber(
                                            new Set(
                                                harvestByCrop.map(
                                                    (
                                                        item
                                                    ) =>
                                                        item.crop_id
                                                )
                                            ).size
                                        )
                                    }
                                    description="Number of crops with validated harvest records under the current filters."
                                    icon="mdi:sprout-outline"
                                    iconClassName="bg-emerald-100 text-emerald-700"
                                    valueClassName="text-emerald-700"
                                />

                                <SummaryCard
                                    title="Peak Harvest Periods"
                                    value={
                                        formatNumber(
                                            highestPeriods.length
                                        )
                                    }
                                    description="Highest recorded harvest period identified separately for every measurement unit."
                                    icon="mdi:calendar-star"
                                    iconClassName="bg-amber-100 text-amber-700"
                                    valueClassName="text-amber-700"
                                />

                            </div>


                            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

                                <UnitBreakdown
                                    title="Harvest Totals by Unit"
                                    items={
                                        harvestTotalsByUnit
                                    }
                                    quantityKey="total_quantity"
                                />


                                <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4 sm:p-5">

                                    <h4 className="font-semibold text-gray-900">
                                        Highest Harvest Period by Unit
                                    </h4>

                                    {highestPeriods.length >
                                    0 ? (
                                        <div className="mt-4 space-y-3">

                                            {highestPeriods.map(
                                                (
                                                    item,
                                                    index
                                                ) => (
                                                    <div
                                                        key={`${item.unit}-${index}`}
                                                        className="flex flex-col gap-2 rounded-xl bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                                                    >

                                                        <div>
                                                            <p className="font-semibold text-gray-900">
                                                                {
                                                                    item.unit
                                                                }
                                                            </p>

                                                            <p className="mt-0.5 text-xs text-gray-500">
                                                                {
                                                                    formatDate(
                                                                        item.period
                                                                    )
                                                                }
                                                            </p>
                                                        </div>

                                                        <p className="text-lg font-bold text-green-700">
                                                            {formatNumber(
                                                                item.quantity
                                                            )}{' '}
                                                            {
                                                                item.unit
                                                            }
                                                        </p>

                                                    </div>
                                                )
                                            )}

                                        </div>
                                    ) : (
                                        <p className="mt-3 text-sm text-gray-500">
                                            No peak harvest period is available.
                                        </p>
                                    )}

                                </div>

                            </div>


                            <div>

                                <div className="mb-4">

                                    <h4 className="font-bold text-gray-900">
                                        Harvest Output by Crop
                                    </h4>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Crop quantities are compared only with records using the same measurement unit.
                                    </p>

                                </div>

                                <HarvestByCropCharts
                                    data={
                                        harvestByCrop
                                    }
                                />

                            </div>

                        </div>

                    </section>



                    {/* OBJECTIVE 1.3.3 */}
                    <section className="overflow-hidden rounded-3xl border border-red-100 bg-white shadow-sm">

                        <SectionHeading
                            title="Crop Mortality Summaries"
                            description="Mortality analytics describe the number of incidents, affected crops, recorded causes, and quantities while preserving the original unit of measurement."
                            icon="mdi:alert-decagram-outline"
                            iconClassName="bg-red-600 text-white"
                        />


                        <div className="space-y-6 p-4 sm:p-6">

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                                <SummaryCard
                                    title="Mortality Records"
                                    value={
                                        formatNumber(
                                            mortalityRecordCount
                                        )
                                    }
                                    description="Validated crop mortality incidents in the selected date range."
                                    icon="mdi:file-alert-outline"
                                    iconClassName="bg-red-100 text-red-700"
                                    valueClassName="text-red-700"
                                />

                                <SummaryCard
                                    title="Affected Crops"
                                    value={
                                        formatNumber(
                                            affectedCropCount
                                        )
                                    }
                                    description="Number of crops with at least one validated mortality incident."
                                    icon="mdi:sprout-outline"
                                    iconClassName="bg-orange-100 text-orange-700"
                                    valueClassName="text-orange-700"
                                />

                                <SummaryCard
                                    title="Recorded Causes"
                                    value={
                                        formatNumber(
                                            mortalityByCause.length
                                        )
                                    }
                                    description="Distinct mortality causes recorded under the current filters."
                                    icon="mdi:clipboard-alert-outline"
                                    iconClassName="bg-amber-100 text-amber-700"
                                    valueClassName="text-amber-700"
                                />

                                <SummaryCard
                                    title="Most Recorded Cause"
                                    value={
                                        topMortalityCause?.cause ??
                                        'No Data'
                                    }
                                    description={
                                        topMortalityCause
                                            ? `${formatNumber(
                                                  topMortalityCause.records
                                              )} mortality record${
                                                  Number(
                                                      topMortalityCause.records
                                                  ) === 1
                                                      ? ''
                                                      : 's'
                                              }`
                                            : 'No mortality cause is available.'
                                    }
                                    icon="mdi:alert-circle-outline"
                                    iconClassName="bg-rose-100 text-rose-700"
                                    valueClassName="text-rose-700"
                                />

                            </div>


                            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[0.8fr_1.2fr]">

                                <UnitBreakdown
                                    title="Mortality Quantities by Unit"
                                    items={
                                        mortalityTotalsByUnit
                                    }
                                    quantityKey="quantity"
                                />


                                <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4 sm:p-5">

                                    <div className="mb-4">

                                        <h4 className="font-bold text-gray-900">
                                            Mortality Records by Cause
                                        </h4>

                                        <p className="mt-1 text-sm text-gray-500">
                                            Causes are compared using record counts so incompatible quantity units are not combined.
                                        </p>

                                    </div>

                                    <MortalityByCauseChart
                                        data={
                                            mortalityByCause
                                        }
                                    />

                                </div>

                            </div>

                        </div>

                    </section>



                    {/* OBJECTIVE 1.3.4 */}
                    <section className="overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-sm">

                        <SectionHeading
                            title="Inventory Summaries"
                            description="Inventory analytics summarize all IN, OUT, and RETURN movements instead of showing outbound activity alone."
                            icon="mdi:warehouse"
                            iconClassName="bg-blue-600 text-white"
                        />


                        <div className="space-y-6 p-4 sm:p-6">

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                                <SummaryCard
                                    title="Inventory Records"
                                    value={
                                        formatNumber(
                                            inventoryRecordCount
                                        )
                                    }
                                    description="All inventory movement records within the selected date range."
                                    icon="mdi:warehouse"
                                    iconClassName="bg-slate-100 text-slate-700"
                                    valueClassName="text-slate-700"
                                />

                                <SummaryCard
                                    title="Inventory IN"
                                    value={
                                        formatNumber(
                                            inventoryInCount
                                        )
                                    }
                                    description="Recorded inbound inventory movements."
                                    icon="mdi:package-variant-plus"
                                    iconClassName="bg-green-100 text-green-700"
                                    valueClassName="text-green-700"
                                />

                                <SummaryCard
                                    title="Inventory OUT"
                                    value={
                                        formatNumber(
                                            inventoryOutCount
                                        )
                                    }
                                    description="Recorded outbound inventory movements."
                                    icon="mdi:package-variant-minus"
                                    iconClassName="bg-orange-100 text-orange-700"
                                    valueClassName="text-orange-700"
                                />

                                <SummaryCard
                                    title="Inventory RETURN"
                                    value={
                                        formatNumber(
                                            inventoryReturnCount
                                        )
                                    }
                                    description="Recorded inventory return movements."
                                    icon="mdi:package-variant-closed-check"
                                    iconClassName="bg-blue-100 text-blue-700"
                                    valueClassName="text-blue-700"
                                />

                            </div>


                            <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4 sm:p-5">

                                <div className="mb-4">

                                    <h4 className="font-bold text-gray-900">
                                        Inventory Movement Trend
                                    </h4>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Daily IN, OUT, and RETURN activity is displayed using movement record counts.
                                    </p>

                                </div>

                                <InventoryMovementTrend
                                    data={
                                        inventoryTrend
                                    }
                                />

                            </div>


                            <InventoryQuantityBreakdown
                                data={
                                    inventoryTotalsByMovement
                                }
                            />

                        </div>

                    </section>



                    {/* DATA NOTE */}
                    <section className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-4 text-sm leading-6 text-blue-900">

                        <div className="flex items-start gap-3">

                            <Icon
                                icon="mdi:information-outline"
                                width="21"
                                className="mt-0.5 shrink-0 text-blue-700"
                            />

                            <p>
                                Analytics are based on validated records within the selected date range. Quantities recorded using different units such as kilograms, pieces, and nuts are summarized separately and are not added together.
                            </p>

                        </div>

                    </section>


                </div>

            </ManagementLayout>

        </>
    )
}