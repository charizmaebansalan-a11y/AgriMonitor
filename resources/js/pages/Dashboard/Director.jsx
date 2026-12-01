import { Icon } from '@iconify/react'

import ManagementLayout from '../../components/ManagementLayout'
import StatCard from '../../components/StatCard'
import { directorMenu } from '../../components/managementMenus'


export default function Director({
    director = {},
    dashboardStats = {},
    recentProductionRecords = [],
    recentInventoryMovements = [],
}) {

    const formatQuantity = (value) => {
        return Number(
            value ?? 0
        ).toLocaleString(
            undefined,
            {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2,
            }
        )
    }


    const formatDate = (value) => {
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


    const getGreeting = () => {
        const hour =
            new Date().getHours()

        if (hour < 12) {
            return 'Good morning'
        }

        if (hour < 18) {
            return 'Good afternoon'
        }

        return 'Good evening'
    }


    const currentDate =
        new Date().toLocaleDateString(
            undefined,
            {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
            }
        )


    const entryBadgeClass = (
        type
    ) => {
        if (
            type === 'Planting'
        ) {
            return 'bg-emerald-50 text-emerald-700'
        }

        if (
            type === 'Harvest'
        ) {
            return 'bg-green-50 text-green-700'
        }

        if (
            type === 'Mortality'
        ) {
            return 'bg-red-50 text-red-700'
        }

        return 'bg-gray-100 text-gray-700'
    }


    const inventoryBadgeClass = (
        type
    ) => {
        const normalized =
            String(
                type ?? ''
            ).toUpperCase()

        if (
            [
                'IN',
                'STOCK IN',
                'STOCK_IN',
                'INBOUND',
            ].includes(
                normalized
            )
        ) {
            return 'bg-green-50 text-green-700'
        }

        if (
            [
                'RETURN',
                'RETURNED',
            ].includes(
                normalized
            )
        ) {
            return 'bg-blue-50 text-blue-700'
        }

        if (
            [
                'OUT',
                'STOCK OUT',
                'STOCK-OUT',
                'STOCK_OUT',
                'OUTBOUND',
                'RELEASED',
            ].includes(
                normalized
            )
        ) {
            return 'bg-orange-50 text-orange-700'
        }

        return 'bg-gray-100 text-gray-700'
    }


    const quickLinks = [
        {
            title:
                'User Management',
            description:
                'Manage authorized system accounts.',
            href:
                '/director/users',
            icon:
                'mdi:account-group-outline',
            className:
                'bg-blue-50 text-blue-700',
        },
        {
            title:
                'Production Monitoring',
            description:
                'Review planting, harvest, mortality, inventory, and pricing records.',
            href:
                '/director/production-monitoring',
            icon:
                'mdi:sprout-outline',
            className:
                'bg-green-50 text-green-700',
        },
        {
            title:
                'Descriptive Analytics',
            description:
                'Review production trends and operational summaries.',
            href:
                '/director/analytics',
            icon:
                'mdi:chart-box-outline',
            className:
                'bg-emerald-50 text-emerald-700',
        },
        {
            title:
                'Forecast Results',
            description:
                'View generated harvest forecast results.',
            href:
                '/director/forecast-results',
            icon:
                'mdi:chart-timeline-variant',
            className:
                'bg-violet-50 text-violet-700',
        },
        {
            title:
                'Reports',
            description:
                'Access available management reports.',
            href:
                '/director/reports',
            icon:
                'mdi:file-chart-outline',
            className:
                'bg-amber-50 text-amber-700',
        },
    ]


    return (
        <ManagementLayout
            user={director}
            role="Director"
            subtitle="Executive Management"
            menuTitle="Director Menu"
            activePage="dashboard"
            menuItems={directorMenu}
            storageKey="agrimonitor-director-sidebar-scroll"
        >

            <div className="space-y-6">


                {/* HERO */}
                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7 lg:p-8">

                    <div className="pointer-events-none absolute -right-14 -top-16 h-60 w-60 rounded-full border-[40px] border-white/5" />


                    <div className="relative z-10 max-w-3xl">

                        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100 ring-1 ring-white/10">

                            <span className="h-2 w-2 rounded-full bg-green-300" />

                            Executive Overview

                        </div>


                        <h1 className="mt-4 text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">

                            {getGreeting()},{' '}

                            {director.name ||
                                'Director'}

                        </h1>


                        <p className="mt-3 max-w-2xl text-sm leading-6 text-green-100 sm:text-base">

                            Review the latest AgriMonitor
                            production records, inventory
                            activity, system users, and
                            available management modules.

                        </p>


                        <div className="mt-5 inline-flex items-center gap-2 rounded-xl bg-black/10 px-3 py-2 text-xs font-medium text-green-50 sm:text-sm">

                            <Icon
                                icon="mdi:calendar-outline"
                                width="17"
                            />

                            {currentDate}

                        </div>

                    </div>

                </section>



                {/* CURRENT MONTH SUMMARY */}
                <section>

                    <div className="mb-4">

                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">
                            Current Overview
                        </p>

                        <h2 className="mt-1 text-xl font-bold text-gray-900">
                            {dashboardStats.currentMonth}{' '}
                            {dashboardStats.currentYear}
                        </h2>

                    </div>


                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">

                        <StatCard
                            title="System Users"
                            value={
                                Number(
                                    dashboardStats
                                        .totalUsers ??
                                        0
                                ).toLocaleString()
                            }
                            subtitle="Registered AgriMonitor accounts"
                            icon="mdi:account-group-outline"
                            colorClass="text-blue-700"
                            iconBackgroundClass="bg-blue-50"
                        />


                        <StatCard
                            title="Planting Activities"
                            value={
                                formatQuantity(
                                    dashboardStats
                                        .plantingThisMonth ??
                                        0
                                )
                            }
                            subtitle="Validated planting records this month"
                            icon="mdi:sprout-outline"
                            colorClass="text-emerald-700"
                            iconBackgroundClass="bg-emerald-50"
                        />


                        <StatCard
                            title="Harvest Records"
                            value={
                                formatQuantity(
                                    dashboardStats
                                        .harvestThisMonth ??
                                        0
                                )
                            }
                            subtitle="Validated harvest records this month"
                            icon="mdi:basket-outline"
                            colorClass="text-green-700"
                            iconBackgroundClass="bg-green-50"
                        />


                        <StatCard
                            title="Crop Mortality"
                            value={
                                formatQuantity(
                                    dashboardStats
                                        .mortalityThisMonth ??
                                        0
                                )
                            }
                            subtitle="Validated mortality records this month"
                            icon="mdi:alert-decagram-outline"
                            colorClass="text-red-700"
                            iconBackgroundClass="bg-red-50"
                        />


                        <StatCard
                            title="Inventory Movements"
                            value={
                                formatQuantity(
                                    dashboardStats
                                        .inventoryMovementsThisMonth ??
                                        0
                                )
                            }
                            subtitle="Inventory movement records this month"
                            icon="mdi:warehouse"
                            colorClass="text-orange-700"
                            iconBackgroundClass="bg-orange-50"
                        />


                        <StatCard
                            title="Forecast Results"
                            value={
                                formatQuantity(
                                    dashboardStats
                                        .forecastRecords ??
                                        0
                                )
                            }
                            subtitle="Available harvest forecast records"
                            icon="mdi:chart-timeline-variant"
                            colorClass="text-violet-700"
                            iconBackgroundClass="bg-violet-50"
                        />

                    </div>

                </section>



                {/* RECENT MONITORING */}
                <section className="grid grid-cols-1 gap-6 2xl:grid-cols-2">


                    {/* RECENT PRODUCTION RECORDS */}
                    <div className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

                        <div className="border-b border-green-100 bg-gradient-to-r from-green-50 to-white p-4 sm:p-6">

                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">
                                Production Monitoring
                            </p>

                            <h2 className="mt-1 text-xl font-bold text-gray-900">
                                Recent Validated Records
                            </h2>

                            <p className="mt-1 text-sm leading-6 text-gray-500">
                                Latest validated planting,
                                harvest, and crop mortality
                                records.
                            </p>

                        </div>


                        <div className="p-4 sm:p-6">

                            <div className="max-h-[34rem] overflow-auto rounded-2xl border border-gray-100">

                                <table className="w-full min-w-[850px] text-sm">

                                    <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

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
                                                Encoded By
                                            </th>

                                        </tr>

                                    </thead>


                                    <tbody>

                                        {recentProductionRecords.length >
                                        0 ? (

                                            recentProductionRecords.map(
                                                (
                                                    entry
                                                ) => (

                                                    <tr
                                                        key={
                                                            entry.id
                                                        }
                                                        className="border-b border-gray-100 transition hover:bg-green-50/40"
                                                    >

                                                        <td className="whitespace-nowrap px-4 py-4 text-gray-600">
                                                            {formatDate(
                                                                entry.entry_date
                                                            )}
                                                        </td>

                                                        <td className="px-4 py-4">

                                                            <span
                                                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${entryBadgeClass(
                                                                    entry.entry_type
                                                                )}`}
                                                            >
                                                                {
                                                                    entry.entry_type
                                                                }
                                                            </span>

                                                        </td>

                                                        <td className="px-4 py-4 font-semibold text-gray-800">
                                                            {
                                                                entry.crop
                                                            }
                                                        </td>

                                                        <td className="px-4 py-4 text-gray-600">
                                                            {
                                                                entry.category
                                                            }
                                                        </td>

                                                        <td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-gray-800">
                                                            {formatQuantity(
                                                                entry.quantity
                                                            )}{' '}
                                                            {
                                                                entry.unit
                                                            }
                                                        </td>

                                                        <td className="px-4 py-4 text-gray-600">
                                                            {
                                                                entry.encoded_by
                                                            }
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
                                                    No validated production
                                                    records available.
                                                </td>

                                            </tr>

                                        )}

                                    </tbody>

                                </table>

                            </div>

                        </div>

                    </div>



                    {/* RECENT INVENTORY */}
                    <div className="overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-sm">

                        <div className="border-b border-blue-100 bg-gradient-to-r from-blue-50 to-white p-4 sm:p-6">

                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">
                                Inventory Monitoring
                            </p>

                            <h2 className="mt-1 text-xl font-bold text-gray-900">
                                Recent Inventory Movements
                            </h2>

                            <p className="mt-1 text-sm leading-6 text-gray-500">
                                Latest recorded inventory
                                IN, OUT, and RETURN activity.
                            </p>

                        </div>


                        <div className="p-4 sm:p-6">

                            <div className="max-h-[34rem] overflow-auto rounded-2xl border border-gray-100">

                                <table className="w-full min-w-[760px] text-sm">

                                    <thead className="sticky top-0 z-10 bg-blue-50 text-blue-800">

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

                                            <th className="px-4 py-3 text-right">
                                                Quantity
                                            </th>

                                            <th className="px-4 py-3 text-left">
                                                Recorded By
                                            </th>

                                        </tr>

                                    </thead>


                                    <tbody>

                                        {recentInventoryMovements.length >
                                        0 ? (

                                            recentInventoryMovements.map(
                                                (
                                                    item
                                                ) => (

                                                    <tr
                                                        key={
                                                            item.id
                                                        }
                                                        className="border-b border-gray-100 transition hover:bg-blue-50/40"
                                                    >

                                                        <td className="whitespace-nowrap px-4 py-4 text-gray-600">
                                                            {formatDate(
                                                                item.movement_date
                                                            )}
                                                        </td>

                                                        <td className="px-4 py-4">

                                                            <span
                                                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${inventoryBadgeClass(
                                                                    item.movement_type
                                                                )}`}
                                                            >
                                                                {
                                                                    item.movement_type
                                                                }
                                                            </span>

                                                        </td>

                                                        <td className="px-4 py-4 font-semibold text-gray-800">
                                                            {
                                                                item.crop
                                                            }
                                                        </td>

                                                        <td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-gray-800">
                                                            {formatQuantity(
                                                                item.quantity
                                                            )}{' '}
                                                            {
                                                                item.unit
                                                            }
                                                        </td>

                                                        <td className="px-4 py-4 text-gray-600">
                                                            {
                                                                item.recorded_by
                                                            }
                                                        </td>

                                                    </tr>

                                                )
                                            )

                                        ) : (

                                            <tr>

                                                <td
                                                    colSpan="5"
                                                    className="px-4 py-12 text-center text-gray-400"
                                                >
                                                    No inventory movement
                                                    records available.
                                                </td>

                                            </tr>

                                        )}

                                    </tbody>

                                </table>

                            </div>

                        </div>

                    </div>

                </section>



                {/* QUICK ACCESS */}
                <section>

                    <div className="mb-4">

                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">
                            Navigation
                        </p>

                        <h2 className="mt-1 text-xl font-bold text-gray-900">
                            Quick Access
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Open the main Director monitoring
                            and management modules.
                        </p>

                    </div>


                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

                        {quickLinks.map(
                            (
                                item
                            ) => (

                                <a
                                    key={
                                        item.title
                                    }
                                    href={
                                        item.href
                                    }
                                    className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-green-200 hover:shadow-md"
                                >

                                    <div className="flex items-start gap-4">

                                        <div
                                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${item.className}`}
                                        >
                                            <Icon
                                                icon={
                                                    item.icon
                                                }
                                                width="25"
                                            />
                                        </div>


                                        <div className="min-w-0 flex-1">

                                            <div className="flex items-start justify-between gap-3">

                                                <h3 className="font-bold text-gray-900">
                                                    {
                                                        item.title
                                                    }
                                                </h3>

                                                <Icon
                                                    icon="mdi:arrow-right"
                                                    width="20"
                                                    className="shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-green-700"
                                                />

                                            </div>

                                            <p className="mt-2 text-sm leading-6 text-gray-500">
                                                {
                                                    item.description
                                                }
                                            </p>

                                        </div>

                                    </div>

                                </a>

                            )
                        )}

                    </div>

                </section>


                {/* INFORMATION NOTE */}
                <section className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-4 text-sm leading-6 text-blue-900">

                    <div className="flex items-start gap-3">

                        <Icon
                            icon="mdi:information-outline"
                            width="21"
                            className="mt-0.5 shrink-0 text-blue-700"
                        />

                        <p>
                            The Director dashboard provides a
                            high-level executive overview.
                            Detailed crop production trends,
                            harvest summaries, crop mortality
                            summaries, and inventory summaries
                            are available in the Descriptive
                            Analytics module.
                        </p>

                    </div>

                </section>

            </div>

        </ManagementLayout>
    )
}