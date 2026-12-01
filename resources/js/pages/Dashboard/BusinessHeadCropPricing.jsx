import { useMemo, useState } from 'react'
import { Icon } from '@iconify/react'
import {
    router,
    useForm,
} from '@inertiajs/react'

import ManagementLayout from '../../components/ManagementLayout'
import { businessOfficeMenu } from '../../components/managementMenus'


const months = [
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

function formatRecordedDateTime(value) {
    if (!value) return '—'

    const match = String(value).match(
        /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/
    )

    if (!match) return String(value)

    const [, year, month, day, hour, minute] = match

    const date = new Date(
        Number(year),
        Number(month) - 1,
        Number(day),
        Number(hour),
        Number(minute)
    )

    if (Number.isNaN(date.getTime())) return String(value)

    return new Intl.DateTimeFormat('en-PH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    }).format(date)
}

export default function BusinessHeadCropPricing({
    businessHead = {},
    pricingRecords = [],
    crops = [],
    years = [],
    filters = {},
    cropUnits = [],
}) {
    const [createCategory, setCreateCategory] =
        useState('')

    const [editCategory, setEditCategory] =
        useState('')

    const [useCustomEditUnit, setUseCustomEditUnit] = useState(false)

    const [editingRecord, setEditingRecord] =
        useState(null)

    const [showNewCropModal, setShowNewCropModal] =
    useState(false)

    const [useCustomUnit, setUseCustomUnit] = 
       useState(false)

    const [useCustomCategory, setUseCustomCategory] =
    useState(false)

    const [deletingRecord, setDeletingRecord] =
        useState(null)

    const [deleteProcessing, setDeleteProcessing] =
        useState(false)

    const [search, setSearch] =
        useState(filters.search ?? '')

    const [dateFrom, setDateFrom] = useState(filters.date_from ?? '')
const [dateTo, setDateTo] = useState(filters.date_to ?? '')
const [dateError, setDateError] = useState('')

    const [
        selectedCategory,
        setSelectedCategory,
    ] = useState(
        filters.category ?? ''
    )


    const createForm = useForm({
        crop_id: '',
        month:
            months[
                new Date().getMonth()
            ],
        year:
            new Date().getFullYear(),
        price_per_unit: '',
        unit: '',
        remarks: '',
    })


    const editForm = useForm({
        crop_id: '',
        month: '',
        year: '',
        price_per_unit: '',
        unit: '',
        remarks: '',
    })

    const newCropForm = useForm({
    name: '',
    category: '',
    unit: '',
    month: months[new Date().getMonth()],
    year: new Date().getFullYear(),
    price_per_unit: '',
    remarks: '',
})


    /*
    |--------------------------------------------------------------------------
    | OPTIONS
    |--------------------------------------------------------------------------
    */

    const categoryOptions =
        useMemo(() => {
            return [
                ...new Set(
                    crops
                        .map(
                            (crop) =>
                                crop.category
                        )
                        .filter(Boolean)
                ),
            ].sort()
        }, [crops])


    const createCrops =
        useMemo(() => {
            if (!createCategory) {
                return []
            }

            return crops
                .filter(
                    (crop) =>
                        crop.category ===
                        createCategory
                )
                .sort(
                    (a, b) =>
                        a.name.localeCompare(
                            b.name
                        )
                )
        }, [
            crops,
            createCategory,
        ])


    const editCrops =
        useMemo(() => {
            if (!editCategory) {
                return []
            }

            return crops
                .filter(
                    (crop) =>
                        crop.category ===
                        editCategory
                )
                .sort(
                    (a, b) =>
                        a.name.localeCompare(
                            b.name
                        )
                )
        }, [
            crops,
            editCategory,
        ])


    /*
    |--------------------------------------------------------------------------
    | CREATE
    |--------------------------------------------------------------------------
    */

    const submitCreate = (
        event
    ) => {
        event.preventDefault()

        createForm.clearErrors()

        createForm.post(
            '/business-head/crop-pricing',
            {
                preserveScroll: true,

                onSuccess: () => {
                    setCreateCategory(
                        ''
                    )

                    createForm.setData({
                        crop_id: '',

                        month:
                            months[
                                new Date().getMonth()
                            ],

                        year:
                            new Date().getFullYear(),

                        price_per_unit:
                            '',

                        unit:
                            '',

                        remarks:
                            '',
                    })
                },
            }
        )
    }

const submitNewCrop = (event) => {
    event.preventDefault()

    newCropForm.clearErrors()

    const requiredFields = {
        name: 'Crop Name',
        category: 'Commodity Category',
        unit: 'Unit of Measurement',
        month: 'Effective Month',
        year: 'Effective Year',
        price_per_unit: 'Initial Price per Unit',
    }

    const errors = {}

    Object.entries(requiredFields).forEach(([field, label]) => {
        const value = newCropForm.data[field]

        if (
            value === null ||
            value === undefined ||
            String(value).trim() === ''
        ) {
            errors[field] = `${label} is required.`
        }
    })

    if (
        !errors.price_per_unit &&
        (
            !Number.isFinite(Number(newCropForm.data.price_per_unit)) ||
            Number(newCropForm.data.price_per_unit) <= 0
        )
    ) {
        errors.price_per_unit =
            'Please enter a valid price greater than zero.'
    }

    if (Object.keys(errors).length > 0) {
        newCropForm.setError(errors)
        return
    }

    newCropForm.post(
        '/business-head/crop-pricing/new-crop',
        {
            preserveScroll: true,

            onSuccess: () => {
    setShowNewCropModal(false)
    newCropForm.reset()
    newCropForm.clearErrors()
    setUseCustomUnit(false)
    setUseCustomCategory(false)
},
        }
    )
}
    /*
    |--------------------------------------------------------------------------
    | EDIT
    |--------------------------------------------------------------------------
    */

    const openEdit = (
        record
    ) => {
        setEditingRecord(
            record
        )

        setEditCategory(
            record.category ||
                ''
        )

                editForm.clearErrors()

        const existingUnit = String(record.unit ?? '').trim()

        const isMasterUnit = cropUnits.some(
            (unit) => String(unit).trim() === existingUnit
        )

        setUseCustomEditUnit(
            existingUnit !== '' && !isMasterUnit
        )

        editForm.setData({

            crop_id:
                String(
                    record.crop_id
                ),

            month:
                record.month,

            year:
                String(
                    record.year
                ),

            price_per_unit:
                String(
                    record.price_per_unit
                ),

            unit:
                record.unit ||
                '',

            remarks:
                record.remarks ||
                '',
        })
    }


    const closeEdit = () => {
        setEditingRecord(
            null
        )

        setEditCategory(
            ''
        )

        editForm.reset()
        editForm.clearErrors()
        setUseCustomEditUnit(false)
    }


    const submitEdit = (
        event
    ) => {
        event.preventDefault()

        if (!editingRecord) {
            return
        }

        editForm.patch(
            `/business-head/crop-pricing/${editingRecord.id}`,
            {
                preserveScroll: true,

                onSuccess:
                    () => {
                        closeEdit()
                    },
            }
        )
    }


    /*
    |--------------------------------------------------------------------------
    | DELETE
    |--------------------------------------------------------------------------
    */

    const openDelete = (
        record
    ) => {
        setDeletingRecord(
            record
        )
    }


    const closeDelete = () => {
        if (
            deleteProcessing
        ) {
            return
        }

        setDeletingRecord(
            null
        )
    }


    const confirmDelete = () => {
        if (
            !deletingRecord ||
            deleteProcessing
        ) {
            return
        }

        setDeleteProcessing(
            true
        )

        router.delete(
            `/business-head/crop-pricing/${deletingRecord.id}`,
            {
                preserveScroll:
                    true,

                onSuccess:
                    () => {
                        setDeletingRecord(
                            null
                        )
                    },

                onFinish:
                    () => {
                        setDeleteProcessing(
                            false
                        )
                    },
            }
        )
    }


   const applyFilters = () => {
    if (dateFrom && dateTo && dateFrom > dateTo) {
        setDateError('From Date cannot be later than To Date.')
        return
    }

    setDateError('')

    router.get(
        '/business-head/crop-pricing',
        {
            search,
            date_from: dateFrom,
            date_to: dateTo,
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
    setDateFrom('')
    setDateTo('')
    setDateError('')

    router.get(
        '/business-head/crop-pricing',
        {},
        {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        }
    )
}


    return (
        <ManagementLayout
            user={businessHead}
            role="Business Office Head"
            subtitle="Business Office"
            menuTitle="Business Office Menu"
            activePage="pricing"
            menuItems={
                businessOfficeMenu
            }
            storageKey="agrimonitor-business-head-sidebar-scroll"
        >

            <div className="space-y-6">


                {/* HERO */}
                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7">

                    <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[38px] border-white/5" />

                    <div className="pointer-events-none absolute right-8 top-5 opacity-[0.08]">
                        <Icon
                            icon="mdi:cash-multiple"
                            width="170"
                        />
                    </div>


                    <div className="relative z-10 max-w-3xl">

                        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">
                            <Icon
                                icon="mdi:cash-edit"
                                width="17"
                            />

                            Crop Pricing
                        </div>


                        <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
                            Crop Pricing Management
                        </h1>


                        <p className="mt-2 max-w-3xl text-sm leading-6 text-green-100 sm:text-base">
                            Create, review, update, and maintain crop pricing
                            records used for harvest valuation and business
                            reporting.
                        </p>

                    </div>

                </section>



                {/* POLICY */}
                <section className="rounded-2xl border border-blue-100 bg-blue-50/70 shadow-sm">

                    <div className="flex items-start gap-3 px-4 py-4 sm:px-5">

                        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                            <Icon
                                icon="mdi:information-outline"
                                width="22"
                            />
                        </div>


                        <div className="min-w-0">

                            <p className="text-sm font-semibold text-blue-900">
                                Pricing Policy
                            </p>

                            <p className="mt-1 text-sm leading-6 text-blue-800">
                                Record a new crop price only when the applicable
                                price changes. The most recent price remains
                                effective until a newer price is recorded.
                                Historical prices are retained for harvest
                                valuation and business reporting.
                            </p>

                        </div>

                    </div>

                </section>



                {/* MAIN */}
                <div className="flex justify-end">
    <button
        type="button"
        onClick={() => setShowNewCropModal(true)}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
    >
        <Icon icon="mdi:plus-circle-outline" width="20" />
        Add New Crop
    </button>
</div>
                <div className="grid grid-cols-1 gap-6 2xl:grid-cols-[420px_minmax(0,1fr)]">


                    {/* CREATE FORM */}
                    <form
                        onSubmit={
                            submitCreate
                        }
                        className="h-fit overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm"
                    >

                        <div className="border-b border-emerald-100 bg-emerald-50/80 px-5 py-5 sm:px-6">

                            <div className="flex items-start gap-3">

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">

                                    <Icon
                                        icon="mdi:cash-plus"
                                        width="23"
                                    />

                                </div>


                                <div>

                                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
                                        Pricing Management
                                    </p>

                                    <h2 className="mt-1 text-xl font-bold text-gray-900">
                                        Set Crop Price
                                    </h2>

                                    <p className="mt-1 text-sm leading-6 text-gray-500">
                                        Record a new applicable price when a crop&apos;s
                                        market value changes.
                                    </p>

                                </div>

                            </div>

                        </div>


                        <div className="p-4 sm:p-6">

                            <div className="space-y-4">

                                <FormSelect
                                    label="Commodity Category"
                                    value={
                                        createCategory
                                    }
                                    onChange={(
                                        event
                                    ) => {
                                        const category =
                                            event
                                                .target
                                                .value

                                        setCreateCategory(
                                            category
                                        )

                                        createForm.setData({
                                            ...createForm.data,

                                            crop_id:
                                                '',

                                            unit:
                                                '',
                                        })
                                    }}
                                >

                                    <option value="">
                                        Select category
                                    </option>

                                    {categoryOptions.map(
                                        (
                                            category
                                        ) => (

                                            <option
                                                key={
                                                    category
                                                }
                                                value={
                                                    category
                                                }
                                            >
                                                {
                                                    category
                                                }
                                            </option>

                                        )
                                    )}

                                </FormSelect>



                                <FormSelect
                                    label="Crop"
                                    value={
                                        createForm
                                            .data
                                            .crop_id
                                    }
                                    disabled={
                                        !createCategory
                                    }
                                    onChange={(
                                        event
                                    ) => {
                                        const cropId =
                                            event
                                                .target
                                                .value

                                        const selectedCrop =
                                            crops.find(
                                                (
                                                    crop
                                                ) =>
                                                    String(
                                                        crop.id
                                                    ) ===
                                                    String(
                                                        cropId
                                                    )
                                            )

                                        createForm.setData({
                                            ...createForm.data,

                                            crop_id:
                                                cropId,

                                            unit:
                                                selectedCrop
                                                    ?.unit ||
                                                '',
                                        })
                                    }}
                                    error={
                                        createForm
                                            .errors
                                            .crop_id
                                    }
                                >

                                    <option value="">
                                        {createCategory
                                            ? 'Select crop'
                                            : 'Select category first'}
                                    </option>


                                    {createCrops.map(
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

                                </FormSelect>



                                <div>

                                    <p className="mb-2 text-sm font-semibold text-gray-700">
                                        Effective Period
                                    </p>


                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                        <FormSelect
                                            label="Month"
                                            value={
                                                createForm
                                                    .data
                                                    .month
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                createForm.setData(
                                                    'month',

                                                    event
                                                        .target
                                                        .value
                                                )
                                            }
                                            error={
                                                createForm
                                                    .errors
                                                    .month
                                            }
                                        >

                                            {months.map(
                                                (
                                                    month
                                                ) => (

                                                    <option
                                                        key={
                                                            month
                                                        }
                                                        value={
                                                            month
                                                        }
                                                    >
                                                        {
                                                            month
                                                        }
                                                    </option>

                                                )
                                            )}

                                        </FormSelect>


                                        <FormInput
                                            label="Year"
                                            type="number"
                                            min="2000"
                                            max="2100"
                                            value={
                                                createForm
                                                    .data
                                                    .year
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                createForm.setData(
                                                    'year',

                                                    event
                                                        .target
                                                        .value
                                                )
                                            }
                                            error={
                                                createForm
                                                    .errors
                                                    .year
                                            }
                                        />

                                    </div>

                                </div>



                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                    <FormInput
                                        label="Price per Unit"
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={
                                            createForm
                                                .data
                                                .price_per_unit
                                        }
                                        onChange={(
                                            event
                                        ) =>
                                            createForm.setData(
                                                'price_per_unit',

                                                event
                                                    .target
                                                    .value
                                            )
                                        }
                                        error={
                                            createForm
                                                .errors
                                                .price_per_unit
                                        }
                                        prefix="₱"
                                    />


                                    <FormInput
                                        label="Unit"
                                        value={
                                            createForm
                                                .data
                                                .unit
                                        }
                                        readOnly
                                        placeholder="Auto-filled"
                                        error={
                                            createForm
                                                .errors
                                                .unit
                                        }
                                    />

                                </div>


                                <FormTextarea
                                    label="Remarks"
                                    value={
                                        createForm
                                            .data
                                            .remarks
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        createForm.setData(
                                            'remarks',

                                            event
                                                .target
                                                .value
                                        )
                                    }
                                    placeholder="Optional pricing notes..."
                                    error={
                                        createForm
                                            .errors
                                            .remarks
                                    }
                                />


                                <button
                                    type="submit"
                                    disabled={
                                        createForm.processing
                                    }
                                    className="w-full rounded-xl bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {createForm.processing
                                        ? 'Saving Crop Price...'
                                        : 'Save Crop Price'}
                                </button>

                            </div>

                        </div>

                    </form>



                    {/* RECORDS COLUMN */}
                    <div className="min-w-0">


                        {/* PRICE RECORDS */}
                        <section className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm">

                            {/* TABLE HEADER */}
                            <div className="flex flex-col gap-4 border-b border-emerald-100 bg-emerald-50/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">

                                <div className="flex items-start gap-3">

                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">

                                        <Icon
                                            icon="mdi:history"
                                            width="22"
                                        />

                                    </div>


                                    <div>

                                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
                                            Price History
                                        </p>

                                        <h2 className="mt-1 text-xl font-bold text-gray-900">
                                            Crop Price Records
                                        </h2>

                                        <p className="mt-1 text-sm leading-6 text-gray-500">
                                            Review, filter, edit, or delete recorded
                                            crop pricing entries.
                                        </p>

                                    </div>

                                </div>


                                <div className="w-fit rounded-2xl border border-emerald-100 bg-white px-4 py-2 shadow-sm">

                                    <p className="text-xs font-medium text-gray-500">
                                        Displayed Records
                                    </p>

                                    <p className="mt-0.5 text-xl font-bold text-emerald-700">
                                        {pricingRecords.length.toLocaleString()}
                                    </p>

                                </div>

                            </div>



                          {/* FILTERS INSIDE TABLE CARD */}
<div className="border-b border-gray-100 bg-white p-4 sm:p-6">

    <div className="mb-4 flex items-center gap-2">
        <Icon
            icon="mdi:filter-variant"
            width="19"
            className="text-gray-500"
        />
        <p className="text-sm font-semibold text-gray-700">
            Filter Records
        </p>
    </div>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

        <div>
            <label className="mb-2 block text-sm font-medium text-gray-600">
                From Date
            </label>
            <input
                type="date"
                value={dateFrom}
                max={dateTo || undefined}
                onChange={(event) => {
                    setDateFrom(event.target.value)
                    setDateError('')
                }}
                className="w-full min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />
        </div>

        <div>
            <label className="mb-2 block text-sm font-medium text-gray-600">
                To Date
            </label>
            <input
                type="date"
                value={dateTo}
                min={dateFrom || undefined}
                onChange={(event) => {
                    setDateTo(event.target.value)
                    setDateError('')
                }}
                className="w-full min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />
        </div>

    </div>

    {dateError && (
        <p className="mt-3 text-sm text-red-600">
            {dateError}
        </p>
    )}

    <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-end">

        <div className="min-w-0 flex-1">
            <label className="mb-2 block text-sm font-medium text-gray-600">
                Search Records
            </label>

            <div className="relative">
                <Icon
                    icon="mdi:magnify"
                    width="20"
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                    type="search"
                    value={search}
                    onChange={(event) =>
                        setSearch(event.target.value)
                    }
                    onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                            event.preventDefault()
                            applyFilters()
                        }
                    }}
                    placeholder="Search crop..."
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm text-gray-700 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                />
            </div>
        </div>

        <button
            type="button"
            onClick={applyFilters}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
        >
            <Icon icon="mdi:calendar-check-outline" width="19" />
            Apply Filters
        </button>

        <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-100 px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-200"
        >
            <Icon icon="mdi:filter-off-outline" width="19" />
            Clear
        </button>

    </div>
</div>


                            {/* TABLE */}
                            <div className="p-4 sm:p-6">

                                <div className="max-h-[42rem] overflow-auto rounded-2xl border border-gray-100">

                                    <table className="w-full min-w-[1150px] text-sm">

                                        <thead className="sticky top-0 z-10 bg-emerald-50 text-emerald-800 shadow-[0_1px_0_0_rgba(16,185,129,0.12)]">

                                            <tr>

                                                <th className="px-4 py-3 text-left">
                                                    Commodity Category
                                                </th>

                                                <th className="px-4 py-3 text-left">
                                                    Crop
                                                </th>

                                                <th className="px-4 py-3 text-left">
                                                    Effective Period
                                                </th>

                                                <th className="px-4 py-3 text-left">
                                                    Date & Time Recorded
                                                </th>

                                                <th className="px-4 py-3 text-left">
                                                    Price
                                                </th>

                                                <th className="px-4 py-3 text-left">
                                                    Remarks
                                                </th>

                                                <th className="px-4 py-3 text-left">
                                                    Encoded By
                                                </th>

                                                <th className="px-4 py-3 text-center">
                                                    Actions
                                                </th>

                                            </tr>

                                        </thead>


                                        <tbody>

                                            {pricingRecords.length >
                                            0 ? (

                                                pricingRecords.map(
                                                    (
                                                        record
                                                    ) => (

                                                        <tr
                                                            key={
                                                                record.id
                                                            }
                                                            className="border-b border-gray-100 transition hover:bg-emerald-50/50"
                                                        >

                                                            <td className="px-4 py-4">
                                                                {
                                                                    record.category
                                                                }
                                                            </td>


                                                            <td className="px-4 py-4 font-semibold text-gray-900">
                                                                {
                                                                    record.crop
                                                                }
                                                            </td>


                                                            <td className="whitespace-nowrap px-4 py-4">
                                                                {record.month} {record.year}
                                                            </td>

                                                            <td className="whitespace-nowrap px-4 py-4 text-gray-600">
                                                                {formatRecordedDateTime(record.created_at)}
                                                            </td>


                                                            <td className="whitespace-nowrap px-4 py-4 font-semibold text-green-700">
                                                                ₱
                                                                {Number(
                                                                    record.price_per_unit
                                                                ).toLocaleString(
                                                                    undefined,
                                                                    {
                                                                        minimumFractionDigits:
                                                                            2,

                                                                        maximumFractionDigits:
                                                                            2,
                                                                    }
                                                                )}
                                                                /
                                                                {
                                                                    record.unit
                                                                }
                                                            </td>


                                                            <td className="max-w-[230px] px-4 py-4 text-gray-500">
                                                                {record.remarks ||
                                                                    'No remarks'}
                                                            </td>


                                                            <td className="px-4 py-4 text-gray-700">
                                                                {
                                                                    record.encoded_by
                                                                }
                                                            </td>


                                                            <td className="px-4 py-4 text-center">

                                                                <div className="flex flex-wrap items-center justify-center gap-2">

                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            openEdit(
                                                                                record
                                                                            )
                                                                        }
                                                                        className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                                                                    >
                                                                        <Icon
                                                                            icon="mdi:pencil-outline"
                                                                            width="17"
                                                                        />

                                                                        Edit
                                                                    </button>


                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            openDelete(
                                                                                record
                                                                            )
                                                                        }
                                                                        className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                                                                    >
                                                                        <Icon
                                                                            icon="mdi:trash-can-outline"
                                                                            width="17"
                                                                        />

                                                                        Delete
                                                                    </button>

                                                                </div>

                                                            </td>

                                                        </tr>

                                                    )
                                                )

                                            ) : (

                                                <tr>

                                                    <td
                                                        colSpan="8"
                                                        className="px-4 py-14 text-center"
                                                    >

                                                        <Icon
                                                            icon="mdi:database-search-outline"
                                                            width="32"
                                                            className="mx-auto text-gray-300"
                                                        />

                                                        <p className="mt-3 font-medium text-gray-500">
                                                            No crop pricing records found.
                                                        </p>

                                                    </td>

                                                </tr>

                                            )}

                                        </tbody>

                                    </table>

                                </div>

                            </div>

                        </section>

                    </div>

                </div>


{/* ADD NEW CROP MODAL */}
{showNewCropModal && (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/45 px-4 py-6 backdrop-blur-[1px]">
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-crop-title"
            className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7"
        >
            <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                        Crop Registration
                    </p>
                    <h2
                        id="new-crop-title"
                        className="mt-1 text-xl font-bold text-gray-900"
                    >
                        Add New Crop
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Register a new crop and set its initial price.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        if (!newCropForm.processing) {
                            setShowNewCropModal(false)
                            newCropForm.clearErrors()
                        }
                    }}
                    aria-label="Close modal"
                    className="rounded-xl p-2 text-gray-400 hover:bg-gray-100"
                >
                    <Icon icon="mdi:close" width="22" />
                </button>
            </div>

            <form onSubmit={submitNewCrop} className="space-y-4">
                <FormInput
                    label="Crop Name"
                    value={newCropForm.data.name}
                    onChange={(e) =>
                        newCropForm.setData('name', e.target.value)
                    }
                    error={newCropForm.errors.name}
                />

                <div className="space-y-3">
    <FormSelect
        label="Commodity Category"
        value={
            useCustomCategory
                ? '__custom__'
                : newCropForm.data.category
        }
        onChange={(e) => {
            const value = e.target.value

            if (value === '__custom__') {
                setUseCustomCategory(true)
                newCropForm.setData('category', '')
            } else {
                setUseCustomCategory(false)
                newCropForm.setData('category', value)
            }

            newCropForm.clearErrors('category')
        }}
        options={[
            { value: '', label: 'Select category' },
            ...categoryOptions.map((category) => ({
                value: category,
                label: category,
            })),
            {
                value: '__custom__',
                label: 'Other (Specify Category)',
            },
        ]}
        error={
            !useCustomCategory
                ? newCropForm.errors.category
                : undefined
        }
    />

    {useCustomCategory && (
        <FormInput
            label="Specify Commodity Category"
            value={newCropForm.data.category}
            onChange={(e) =>
                newCropForm.setData(
                    'category',
                    e.target.value
                )
            }
            placeholder="Enter new category name"
            maxLength={255}
            required
            error={newCropForm.errors.category}
        />
    )}
</div>

                <div className="space-y-3">
    <FormSelect
        label="Unit of Measurement"
        value={useCustomUnit ? '__custom__' : newCropForm.data.unit}
        onChange={(e) => {
            const value = e.target.value

            if (value === '__custom__') {
                setUseCustomUnit(true)
                newCropForm.setData('unit', '')
            } else {
                setUseCustomUnit(false)
                newCropForm.setData('unit', value)
            }
        }}
        options={[
            { value: '', label: 'Select unit' },
            ...cropUnits
                .filter((unit) => unit && String(unit).trim())
                .map((unit) => ({
                    value: unit,
                    label: unit,
                })),
            {
                value: '__custom__',
                label: 'Other (Specify Unit)',
            },
        ]}
        error={newCropForm.errors.unit}
    />

    {useCustomUnit && (
        <FormInput
            label="Specify Unit of Measurement"
            value={newCropForm.data.unit}
            onChange={(e) =>
                newCropForm.setData('unit', e.target.value)
            }
            placeholder="e.g., bundle, sack, tray"
            maxLength={50}
            required
            error={newCropForm.errors.unit}
        />
    )}
</div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormSelect
                        label="Effective Month"
                        value={newCropForm.data.month}
                        onChange={(e) =>
                            newCropForm.setData('month', e.target.value)
                        }
                        options={months.map((month) => ({
                            value: month,
                            label: month,
                        }))}
                        error={newCropForm.errors.month}
                    />

                    <FormInput
                        label="Effective Year"
                        type="number"
                        min="2000"
                        max="2100"
                        value={newCropForm.data.year}
                        onChange={(e) =>
                            newCropForm.setData('year', e.target.value)
                        }
                        error={newCropForm.errors.year}
                    />
                </div>

                <FormInput
                    label="Initial Price per Unit"
                    type="number"
                    min="0.01"
                    step="0.01"
                    prefix="₱"
                    value={newCropForm.data.price_per_unit}
                    onChange={(e) =>
                        newCropForm.setData('price_per_unit', e.target.value)
                    }
                    error={newCropForm.errors.price_per_unit}
                />

                <FormTextarea
                    label="Remarks (Optional)"
                    value={newCropForm.data.remarks}
                    onChange={(e) =>
                        newCropForm.setData('remarks', e.target.value)
                    }
                    error={newCropForm.errors.remarks}
                />

                <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
                    <button
                        type="button"
                        disabled={newCropForm.processing}
                        onClick={() => {
                            setShowNewCropModal(false)
                            newCropForm.clearErrors()
                        }}
                        className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={newCropForm.processing}
                        className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                        {newCropForm.processing
                            ? 'Saving...'
                            : 'Save New Crop'}
                    </button>
                </div>
            </form>
        </div>
    </div>
)}
                {/* EDIT MODAL */}
                {editingRecord && (

                    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/45 px-4 py-6 backdrop-blur-[1px]">

                        <div className="my-auto w-full max-w-2xl rounded-3xl bg-white p-5 shadow-2xl sm:p-7">

                            <div className="mb-6 flex items-start justify-between gap-4">

                                <div>

                                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">
                                        Pricing Management
                                    </p>

                                    <h2 className="mt-1 text-xl font-bold text-gray-900">
                                        Edit Crop Price
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Update the selected crop price and its effective period.
                                    </p>

                                </div>


                                <button
                                    type="button"
                                    onClick={
                                        closeEdit
                                    }
                                    aria-label="Close modal"
                                    className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                                >

                                    <Icon
                                        icon="mdi:close"
                                        width="22"
                                    />

                                </button>

                            </div>


                            <form
                                onSubmit={
                                    submitEdit
                                }
                                className="space-y-4"
                            >

                                <FormSelect
                                    label="Commodity Category"
                                    value={
                                        editCategory
                                    }
                                    onChange={(
                                        event
                                    ) => {
                                        const category =
                                            event
                                                .target
                                                .value

                                        setEditCategory(
                                            category
                                        )

                                        editForm.setData({
                                            ...editForm.data,

                                            crop_id:
                                                '',

                                            unit:
                                                '',
                                        })
                                    }}
                                >

                                    <option value="">
                                        Select category
                                    </option>

                                    {categoryOptions.map(
                                        (
                                            category
                                        ) => (

                                            <option
                                                key={
                                                    category
                                                }
                                                value={
                                                    category
                                                }
                                            >
                                                {
                                                    category
                                                }
                                            </option>

                                        )
                                    )}

                                </FormSelect>


                                <FormSelect
                                    label="Crop"
                                    value={
                                        editForm
                                            .data
                                            .crop_id
                                    }
                                    disabled={
                                        !editCategory
                                    }
                                    onChange={(
                                        event
                                    ) => {
                                        const cropId =
                                            event
                                                .target
                                                .value

                                        const selectedCrop =
                                            crops.find(
                                                (
                                                    crop
                                                ) =>
                                                    String(
                                                        crop.id
                                                    ) ===
                                                    String(
                                                        cropId
                                                    )
                                            )

                                        editForm.setData({
                                            ...editForm.data,

                                            crop_id:
                                                cropId,

                                            unit:
                                                selectedCrop
                                                    ?.unit ||
                                                '',
                                        })
                                    }}
                                    error={
                                        editForm
                                            .errors
                                            .crop_id
                                    }
                                >

                                    <option value="">
                                        {editCategory
                                            ? 'Select crop'
                                            : 'Select category first'}
                                    </option>

                                    {editCrops.map(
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

                                </FormSelect>


                                <div>

                                    <p className="mb-2 text-sm font-semibold text-gray-700">
                                        Effective Period
                                    </p>


                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                        <FormSelect
                                            label="Month"
                                            value={
                                                editForm
                                                    .data
                                                    .month
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                editForm.setData(
                                                    'month',

                                                    event
                                                        .target
                                                        .value
                                                )
                                            }
                                            error={
                                                editForm
                                                    .errors
                                                    .month
                                            }
                                        >

                                            {months.map(
                                                (
                                                    month
                                                ) => (

                                                    <option
                                                        key={
                                                            month
                                                        }
                                                        value={
                                                            month
                                                        }
                                                    >
                                                        {
                                                            month
                                                        }
                                                    </option>

                                                )
                                            )}

                                        </FormSelect>


                                        <FormInput
                                            label="Year"
                                            type="number"
                                            min="2000"
                                            max="2100"
                                            value={
                                                editForm
                                                    .data
                                                    .year
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                editForm.setData(
                                                    'year',

                                                    event
                                                        .target
                                                        .value
                                                )
                                            }
                                            error={
                                                editForm
                                                    .errors
                                                    .year
                                            }
                                        />

                                    </div>

                                </div>


                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                    <FormInput
                                        label="Price per Unit"
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={
                                            editForm
                                                .data
                                                .price_per_unit
                                        }
                                        onChange={(
                                            event
                                        ) =>
                                            editForm.setData(
                                                'price_per_unit',

                                                event
                                                    .target
                                                    .value
                                            )
                                        }
                                        error={
                                            editForm
                                                .errors
                                                .price_per_unit
                                        }
                                        prefix="₱"
                                    />


<div className="space-y-3">
    <FormSelect
        label="Unit of Measurement"
        value={
            useCustomEditUnit
                ? '__custom__'
                : editForm.data.unit
        }
        onChange={(event) => {
            const value = event.target.value

            if (value === '__custom__') {
                setUseCustomEditUnit(true)
                editForm.setData('unit', '')
            } else {
                setUseCustomEditUnit(false)
                editForm.setData('unit', value)
            }

            editForm.clearErrors('unit')
        }}
        options={[
            {
                value: '',
                label: 'Select unit',
            },
            ...cropUnits
                .filter(
                    (unit) =>
                        unit && String(unit).trim()
                )
                .map((unit) => ({
                    value: unit,
                    label: unit,
                })),
            {
                value: '__custom__',
                label: 'Other (Specify Unit)',
            },
        ]}
        error={editForm.errors.unit}
        required
    />

    {useCustomEditUnit && (
        <FormInput
            label="Specify Unit of Measurement"
            value={editForm.data.unit}
            onChange={(event) =>
                editForm.setData('unit', event.target.value)
            }
            placeholder="e.g., bundle, sack, tray"
            maxLength={255}
            required
            error={editForm.errors.unit}
        />
    )}
</div>

                                </div>


                                <FormTextarea
                                    label="Remarks"
                                    value={
                                        editForm
                                            .data
                                            .remarks
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        editForm.setData(
                                            'remarks',

                                            event
                                                .target
                                                .value
                                        )
                                    }
                                    error={
                                        editForm
                                            .errors
                                            .remarks
                                    }
                                />


                                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">

                                    <button
                                        type="button"
                                        onClick={
                                            closeEdit
                                        }
                                        className="w-full rounded-xl bg-gray-100 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-200 sm:w-auto"
                                    >
                                        Cancel
                                    </button>


                                    <button
                                        type="submit"
                                        disabled={
                                            editForm.processing
                                        }
                                        className="w-full rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                                    >
                                        {editForm.processing
                                            ? 'Saving Changes...'
                                            : 'Save Changes'}
                                    </button>

                                </div>

                            </form>

                        </div>

                    </div>

                )}



                {/* DELETE CONFIRMATION MODAL */}
                {deletingRecord && (

                    <div
                        className="fixed inset-0 z-[110] flex items-center justify-center bg-black/45 px-4 py-6 backdrop-blur-[1px]"
                        onMouseDown={(
                            event
                        ) => {
                            if (
                                event.target ===
                                event.currentTarget
                            ) {
                                closeDelete()
                            }
                        }}
                    >

                        <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">

                            <div className="p-6 sm:p-7">

                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">

                                    <Icon
                                        icon="mdi:trash-can-outline"
                                        width="28"
                                    />

                                </div>


                                <h2 className="mt-5 text-xl font-bold text-gray-900">
                                    Delete Pricing Record?
                                </h2>


                                <p className="mt-2 text-sm leading-6 text-gray-500">
                                    You are about to permanently delete the pricing
                                    record for{' '}
                                    <strong className="text-gray-800">
                                        {
                                            deletingRecord.crop
                                        }
                                    </strong>{' '}
                                    effective{' '}
                                    <strong className="text-gray-800">
                                        {
                                            deletingRecord.month
                                        }{' '}
                                        {
                                            deletingRecord.year
                                        }
                                    </strong>.
                                </p>


                                <div className="mt-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3">

                                    <div className="flex items-start gap-2">

                                        <Icon
                                            icon="mdi:alert-circle-outline"
                                            width="19"
                                            className="mt-0.5 shrink-0 text-red-600"
                                        />

                                        <p className="text-sm leading-5 text-red-700">
                                            This action cannot be undone.
                                        </p>

                                    </div>

                                </div>

                            </div>


                            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4 sm:flex-row sm:justify-end">

                                <button
                                    type="button"
                                    disabled={
                                        deleteProcessing
                                    }
                                    onClick={
                                        closeDelete
                                    }
                                    className="w-full rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 sm:w-auto"
                                >
                                    Cancel
                                </button>


                                <button
                                    type="button"
                                    disabled={
                                        deleteProcessing
                                    }
                                    onClick={
                                        confirmDelete
                                    }
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                                >

                                    {deleteProcessing ? (

                                        <>
                                            <Icon
                                                icon="mdi:loading"
                                                width="18"
                                                className="animate-spin"
                                            />

                                            Deleting...
                                        </>

                                    ) : (

                                        <>
                                            <Icon
                                                icon="mdi:trash-can-outline"
                                                width="18"
                                            />

                                            Delete Record
                                        </>

                                    )}

                                </button>

                            </div>

                        </div>

                    </div>

                )}

            </div>

        </ManagementLayout>
    )
}



/*
|--------------------------------------------------------------------------
| INPUT
|--------------------------------------------------------------------------
*/

function FormInput({
    label,
    prefix,
    error,
    ...inputProps
}) {
    return (
        <div>

            <label className="mb-2 block text-sm font-medium text-gray-600">
                {label}
            </label>


            <div className="relative">

                {prefix && (

                    <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-gray-500">
                        {prefix}
                    </span>

                )}


                <input
                    {...inputProps}
                    className={`w-full rounded-xl border py-3 pr-4 outline-none transition ${
                        prefix
                            ? 'pl-9'
                            : 'pl-4'
                    } ${
                        inputProps.readOnly
                            ? 'cursor-not-allowed bg-gray-50 text-gray-500'
                            : ''
                    } ${
                        error
                            ? 'border-red-300 bg-red-50 focus:ring-2 focus:ring-red-100'
                            : 'border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100'
                    }`}
                />

            </div>


            {error && (
                <p className="mt-2 text-sm text-red-600">
                    {error}
                </p>
            )}

        </div>
    )
}



/*
|--------------------------------------------------------------------------
| SELECT
|--------------------------------------------------------------------------
*/

function FormSelect({
    label,
    error,
    children,
    options,
    ...selectProps
}) {
    return (
        <div className="min-w-0">
            <label className="mb-2 block text-sm font-medium text-gray-600">
                {label}
            </label>

            <select
                {...selectProps}
                className={`w-full min-w-0 rounded-xl border bg-white px-4 py-3 text-sm text-gray-700 outline-none transition disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 ${
                    error
                        ? 'border-red-300 bg-red-50 focus:ring-2 focus:ring-red-100'
                        : 'border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100'
                }`}
            >
                {options
                    ? options.map((option) => (
                          <option
                              key={String(option.value)}
                              value={option.value}
                          >
                              {option.label}
                          </option>
                      ))
                    : children}
            </select>

            {error && (
                <p className="mt-2 text-sm text-red-600">
                    {error}
                </p>
            )}
        </div>
    )
}



/*
|--------------------------------------------------------------------------
| TEXTAREA
|--------------------------------------------------------------------------
*/

function FormTextarea({
    label,
    error,
    ...textareaProps
}) {
    return (
        <div>

            <label className="mb-2 block text-sm font-medium text-gray-600">
                {label}
            </label>


            <textarea
                {...textareaProps}
                rows="4"
                className={`w-full resize-none rounded-xl border px-4 py-3 outline-none transition ${
                    error
                        ? 'border-red-300 bg-red-50 focus:ring-2 focus:ring-red-100'
                        : 'border-gray-200 bg-white focus:border-green-500 focus:ring-2 focus:ring-green-100'
                }`}
            />


            {error && (
                <p className="mt-2 text-sm text-red-600">
                    {error}
                </p>
            )}

        </div>
    )
}