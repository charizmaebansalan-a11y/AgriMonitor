import {
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react'
import { Icon } from '@iconify/react'
import { router } from '@inertiajs/react'
import ManagementLayout from '../../components/ManagementLayout'
import StatCard from '../../components/StatCard'
import { businessOfficeMenu } from '../../components/managementMenus'

const months = [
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
]

export default function BusinessHeadHarvestRecords({
    businessHead = {},
    harvestRecords = [],
    harvestStats = {},
    filterOptions = {},
    filters = {},
}) {
    const [search, setSearch] = useState(
        filters.search ?? ''
    )

    const [category, setCategory] = useState(
        filters.category ?? ''
    )

    const topScrollRef = useRef(null)
    const tableScrollRef = useRef(null)
    const tableContentRef = useRef(null)

    const [tableWidth, setTableWidth] =
        useState(1250)

    const categoryOptions = useMemo(() => {
        const controllerCategories =
            filterOptions.categories ?? []

        if (controllerCategories.length > 0) {
            return controllerCategories
        }

        return [
            ...new Set(
                (filterOptions.crops ?? [])
                    .map((crop) => crop.category)
                    .filter(Boolean)
            ),
        ].sort()
    }, [
        filterOptions.categories,
        filterOptions.crops,
    ])

    const filteredCrops = useMemo(() => {
        const crops = filterOptions.crops ?? []

        if (!category) {
            return crops
        }

        return crops.filter(
            (crop) => crop.category === category
        )
    }, [
        filterOptions.crops,
        category,
    ])

    useEffect(() => {
        const updateTableWidth = () => {
            if (!tableContentRef.current) {
                return
            }

            setTableWidth(
                tableContentRef.current.scrollWidth
            )
        }

        updateTableWidth()

        window.addEventListener(
            'resize',
            updateTableWidth
        )

        return () => {
            window.removeEventListener(
                'resize',
                updateTableWidth
            )
        }
    }, [harvestRecords])

    const syncFromTopScrollbar = (event) => {
        if (!tableScrollRef.current) {
            return
        }

        tableScrollRef.current.scrollLeft =
            event.currentTarget.scrollLeft
    }

    const syncFromTableScrollbar = (event) => {
        if (!topScrollRef.current) {
            return
        }

        topScrollRef.current.scrollLeft =
            event.currentTarget.scrollLeft
    }

    const applyFilters = ({
        nextSearch = search,
        nextYear = filters.year ?? '',
        nextMonth = filters.month ?? '',
        nextCategory = category,
        nextCropId = filters.crop_id ?? '',
    } = {}) => {
        router.get(
            '/business-head/harvest-records',
            {
                search: nextSearch,
                year: nextYear,
                month: nextMonth,
                category: nextCategory,
                crop_id: nextCropId,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        )
    }

    const resetFilters = () => {
        setSearch('')
        setCategory('')

        router.get(
            '/business-head/harvest-records',
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        )
    }

    const formatMoney = (value) => {
        if (
            value === null ||
            value === undefined ||
            value === ''
        ) {
            return null
        }

        return `₱${Number(value).toLocaleString(
            undefined,
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }
        )}`
    }

    const formatQuantity = (value) => {
        return Number(value ?? 0).toLocaleString(
            undefined,
            {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2,
            }
        )
    }

    const getPriceStatus = (record) => {
        if (
            record.price_per_unit !== null &&
            record.price_per_unit !== undefined
        ) {
            return {
                label: 'Priced',
                className:
                    'bg-green-50 text-green-700',
            }
        }

        return {
            label: 'Pricing Required',
            className:
                'bg-amber-50 text-amber-700',
        }
    }

    return (
        <ManagementLayout
            user={businessHead}
            role="Business Office Head"
            subtitle="Business Office"
            menuTitle="Business Office Menu"
            activePage="harvest"
            menuItems={businessOfficeMenu}
            pageTitle="Harvest Records"
            pageSubtitle="Review validated harvest records and their corresponding estimated business value."
            portalTitle="Business Office Head Portal"
            storageKey="agrimonitor-business-head-sidebar-scroll"
        >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Validated Harvest Records"
                    value={Number(
                        harvestStats.recordCount ?? 0
                    ).toLocaleString()}
                    subtitle="Records matching the current filters"
                    icon="mdi:basket-check-outline"
                    colorClass="text-green-700"
                    iconBackgroundClass="bg-green-50"
                />

                <StatCard
    title="Average Harvest Value"
    value={
        formatMoney(
            harvestStats.averageHarvestValue ??
                0
        ) ?? '₱0.00'
    }
    subtitle="Average estimated value per priced harvest record"
    icon="mdi:cash-check"
    colorClass="text-blue-700"
    iconBackgroundClass="bg-blue-50"
/>

                <StatCard
                    title="Estimated Harvest Value"
                    value={
                        formatMoney(
                            harvestStats.totalEstimatedValue ??
                                0
                        ) ?? '₱0.00'
                    }
                    subtitle="Harvest quantity multiplied by crop price"
                    icon="mdi:cash-multiple"
                    colorClass="text-emerald-700"
                    iconBackgroundClass="bg-emerald-50"
                />

                <StatCard
                    title="Harvest Records Without Applicable Price"
                    value={Number(
                        harvestStats.recordsWithoutPrice ??
                            0
                    ).toLocaleString()}
                    subtitle="Historical harvest records without a saved or applicable crop price."
                    icon="mdi:alert-circle-outline"
                    colorClass="text-orange-700"
                    iconBackgroundClass="bg-orange-50"
                />
            </div>

            <div className="mt-6 rounded-3xl border border-green-100 bg-white p-4 shadow-sm sm:p-6">
                <div className="mb-5">
                    <h2 className="text-xl font-semibold">
                        Filter Harvest Records
                    </h2>

                    <p className="mt-1 text-sm leading-6 text-gray-500">
                        Search and filter validated
                        harvest records by commodity
                        category, crop, month, or year.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
                    <div className="relative">
                        <Icon
                            icon="mdi:magnify"
                            width="20"
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="search"
                            value={search}
                            onChange={(event) =>
                                setSearch(
                                    event.target.value
                                )
                            }
                            onKeyDown={(event) => {
                                if (
                                    event.key === 'Enter'
                                ) {
                                    applyFilters()
                                }
                            }}
                            placeholder="Search crop or encoder..."
                            className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                        />
                    </div>

                    <select
                        value={category}
                        onChange={(event) => {
                            const nextCategory =
                                event.target.value

                            setCategory(nextCategory)

                            applyFilters({
                                nextCategory,
                                nextCropId: '',
                            })
                        }}
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                    >
                        <option value="">
                            All Commodity Categories
                        </option>

                        {categoryOptions.map(
                            (item) => (
                                <option
                                    key={item}
                                    value={item}
                                >
                                    {item}
                                </option>
                            )
                        )}
                    </select>

                    <select
                        value={filters.crop_id ?? ''}
                        onChange={(event) =>
                            applyFilters({
                                nextCropId:
                                    event.target.value,
                            })
                        }
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                    >
                        <option value="">
                            All Crops
                        </option>

                        {filteredCrops.map((crop) => (
                            <option
                                key={crop.id}
                                value={crop.id}
                            >
                                {crop.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.month ?? ''}
                        onChange={(event) =>
                            applyFilters({
                                nextMonth:
                                    event.target.value,
                            })
                        }
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                    >
                        <option value="">
                            All Months
                        </option>

                        {months.map(
                            ([value, label]) => (
                                <option
                                    key={value}
                                    value={value}
                                >
                                    {label}
                                </option>
                            )
                        )}
                    </select>

                    <select
                        value={filters.year ?? ''}
                        onChange={(event) =>
                            applyFilters({
                                nextYear:
                                    event.target.value,
                            })
                        }
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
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

                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={() => applyFilters()}
                        className="rounded-xl bg-green-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-800"
                    >
                        Apply Search
                    </button>

                    <button
                        type="button"
                        onClick={resetFilters}
                        className="rounded-xl bg-gray-100 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-200"
                    >
                        Reset Filters
                    </button>
                </div>
            </div>

            <div className="mt-6 rounded-3xl border border-green-100 bg-white p-4 shadow-sm sm:p-6">
                <div className="mb-5">
                    <h2 className="text-xl font-semibold">
                        Validated Harvest Records
                    </h2>

                    <p className="mt-1 text-sm leading-6 text-gray-500">
                        Estimated values are calculated
                        using the applicable crop price
                        for each harvest record.
                    </p>
                </div>

                <div className="overflow-hidden rounded-2xl border border-gray-100">
                    <div
                        ref={topScrollRef}
                        onScroll={
                            syncFromTopScrollbar
                        }
                        className="overflow-x-auto overflow-y-hidden border-b border-gray-100 bg-gray-50"
                    >
                        <div
                            style={{
                                width: `${tableWidth}px`,
                                height: '16px',
                            }}
                        />
                    </div>

                    <div
                        ref={tableScrollRef}
                        onScroll={
                            syncFromTableScrollbar
                        }
                        className="max-h-[42rem] overflow-auto"
                    >
                        <table
                            ref={tableContentRef}
                            className="w-full min-w-[1250px] text-sm"
                        >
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
                                        Harvest Quantity
                                    </th>

                                    <th className="px-4 py-3 text-left">
                                        Price per Unit
                                    </th>

                                    <th className="px-4 py-3 text-left">
                                        Estimated Value
                                    </th>

                                    <th className="px-4 py-3 text-left">
                                        Pricing Status
                                    </th>

                                    <th className="px-4 py-3 text-left">
                                        Encoded By
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {harvestRecords.length >
                                0 ? (
                                    harvestRecords.map(
                                        (record) => {
                                            const priceStatus =
                                                getPriceStatus(
                                                    record
                                                )

                                            return (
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
                                                            null &&
                                                        record.price_per_unit !==
                                                            undefined ? (
                                                            <span className="font-semibold text-green-700">
                                                                {formatMoney(
                                                                    record.price_per_unit
                                                                )}
                                                                /
                                                                {
                                                                    record.unit
                                                                }
                                                            </span>
                                                        ) : (
                                                            <span className="text-gray-400">
                                                                —
                                                            </span>
                                                        )}
                                                    </td>

                                                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-emerald-700">
                                                        {formatMoney(
                                                            record.total_value
                                                        ) ??
                                                            '—'}
                                                    </td>

                                                    <td className="whitespace-nowrap px-4 py-4">
                                                        <span
                                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${priceStatus.className}`}
                                                        >
                                                            {
                                                                priceStatus.label
                                                            }
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        {record.encoded_by ||
                                                            'Unknown Staff'}
                                                    </td>
                                                </tr>
                                            )
                                        }
                                    )
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="8"
                                            className="px-4 py-12 text-center text-gray-400"
                                        >
                                            No validated
                                            harvest records
                                            found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </ManagementLayout>
    )
}