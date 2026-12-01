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

export default function BusinessHeadInventory({
    businessHead = {},
    inventoryRecords = [],
    inventoryStats = {},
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
        useState(1150)

    const categoryOptions = useMemo(() => {
        const supplied =
            filterOptions.categories ?? []

        if (supplied.length > 0) {
            return supplied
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
    }, [inventoryRecords])

    const syncFromTop = (event) => {
        if (!tableScrollRef.current) {
            return
        }

        tableScrollRef.current.scrollLeft =
            event.currentTarget.scrollLeft
    }

    const syncFromTable = (event) => {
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
        nextMovementType =
            filters.movement_type ?? '',
    } = {}) => {
        router.get(
            '/business-head/inventory',
            {
                search: nextSearch,
                year: nextYear,
                month: nextMonth,
                category: nextCategory,
                crop_id: nextCropId,
                movement_type: nextMovementType,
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
            '/business-head/inventory',
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        )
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

    const normalizeMovement = (type) => {
        const value = String(type ?? '')
            .trim()
            .toUpperCase()

        const stockInValues = [
            'IN',
            'STOCK IN',
            'STOCK-IN',
            'STOCK_IN',
            'INBOUND',
            'RECEIVED',
        ]

        const stockOutValues = [
            'OUT',
            'STOCK OUT',
            'STOCK-OUT',
            'STOCK_OUT',
            'OUTBOUND',
            'RELEASED',
        ]

        if (stockInValues.includes(value)) {
            return {
                label: 'Stock In',
                icon: 'mdi:arrow-down-bold-box-outline',
                className:
                    'bg-green-50 text-green-700',
            }
        }

        if (stockOutValues.includes(value)) {
            return {
                label: 'Stock Out',
                icon: 'mdi:arrow-up-bold-box-outline',
                className:
                    'bg-orange-50 text-orange-700',
            }
        }

        return {
            label: type || 'Other',
            icon: 'mdi:swap-horizontal',
            className:
                'bg-blue-50 text-blue-700',
        }
    }

    return (
        <ManagementLayout
            user={businessHead}
            role="Business Office Head"
            subtitle="Business Office"
            menuTitle="Business Office Menu"
            activePage="inventory"
            menuItems={businessOfficeMenu}
            pageTitle="Inventory Records"
            pageSubtitle="Review recorded crop inventory movements and stock release activity."
            portalTitle="Business Office Head Portal"
            storageKey="agrimonitor-business-head-sidebar-scroll"
        >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Movement Records"
                    value={Number(
                        inventoryStats.recordCount ?? 0
                    ).toLocaleString()}
                    subtitle="Records matching the current filters"
                    icon="mdi:clipboard-list-outline"
                    colorClass="text-slate-700"
                    iconBackgroundClass="bg-slate-50"
                />

                <StatCard
                    title="Stock In Records"
                    value={formatQuantity(
                        inventoryStats.totalStockIn ?? 0
                    )}
                    subtitle="Recorded incoming inventory movements"
                    icon="mdi:package-down"
                    colorClass="text-green-700"
                    iconBackgroundClass="bg-green-50"
                />

                <StatCard
                    title="Stock Out Records"
                    value={formatQuantity(
                        inventoryStats.totalStockOut ?? 0
                    )}
                    subtitle="Recorded outbound inventory movements"
                    icon="mdi:package-up"
                    colorClass="text-orange-700"
                    iconBackgroundClass="bg-orange-50"
                />

                <StatCard
                    title="Net Movement Records"
                    value={formatQuantity(
                        inventoryStats.netMovement ?? 0
                    )}
                    subtitle="Difference between stock-in and stock-out movement records"
                    icon="mdi:scale-balance"
                    colorClass="text-blue-700"
                    iconBackgroundClass="bg-blue-50"
                />
            </div>

            <div className="mt-6 rounded-3xl border border-green-100 bg-white p-4 shadow-sm sm:p-6">
                <div className="mb-5">
                    <h2 className="text-xl font-semibold">
                        Filter Inventory Records
                    </h2>

                    <p className="mt-1 text-sm leading-6 text-gray-500">
                        Search and filter movements by
                        commodity category, crop,
                        movement type, month, or year.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-6">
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
                            placeholder="Search records..."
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
                            All Categories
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
                        value={
                            filters.movement_type ?? ''
                        }
                        onChange={(event) =>
                            applyFilters({
                                nextMovementType:
                                    event.target.value,
                            })
                        }
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                    >
                        <option value="">
                            All Movement Types
                        </option>

                        {(
                            filterOptions.movementTypes ??
                            []
                        ).map((type) => (
                            <option
                                key={type}
                                value={type}
                            >
                                {normalizeMovement(type).label}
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
                        Inventory Movement History
                    </h2>

                    <p className="mt-1 text-sm leading-6 text-gray-500">
                        View recorded incoming and
                        outgoing crop inventory
                        movements.
                    </p>
                </div>

                <div className="overflow-hidden rounded-2xl border border-gray-100">
                    <div
                        ref={topScrollRef}
                        onScroll={syncFromTop}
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
                        onScroll={syncFromTable}
                        className="max-h-[42rem] overflow-auto"
                    >
                        <table
                            ref={tableContentRef}
                            className="w-full min-w-[1150px] text-sm"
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
                                        Movement Type
                                    </th>

                                    <th className="px-4 py-3 text-left">
                                        Quantity
                                    </th>

                                    <th className="px-4 py-3 text-left">
                                        Source Record
                                    </th>

                                    <th className="px-4 py-3 text-left">
                                        Recorded By
                                    </th>

                                    <th className="px-4 py-3 text-left">
                                        Remarks
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {inventoryRecords.length >
                                0 ? (
                                    inventoryRecords.map(
                                        (record) => {
                                            const movement =
                                                normalizeMovement(
                                                    record.movement_type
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
                                                            record.movement_date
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
                                                        <span
                                                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${movement.className}`}
                                                        >
                                                            <Icon
                                                                icon={
                                                                    movement.icon
                                                                }
                                                                width="16"
                                                            />

                                                            {
                                                                movement.label
                                                            }
                                                        </span>
                                                    </td>

                                                    <td className="whitespace-nowrap px-4 py-4 font-semibold">
                                                        {formatQuantity(
                                                            record.quantity
                                                        )}{' '}
                                                        {
                                                            record.unit
                                                        }
                                                    </td>

                                                    <td className="whitespace-nowrap px-4 py-4">
                                                        {record.production_entry_id
                                                            ? `Production Entry #${record.production_entry_id}`
                                                            : 'Manual Inventory Record'}
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        {
                                                            record.recorded_by
                                                        }
                                                    </td>

                                                    <td className="max-w-[260px] px-4 py-4 text-gray-500">
                                                        {record.remarks ||
                                                            'No remarks'}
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
                                            No inventory
                                            movement records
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