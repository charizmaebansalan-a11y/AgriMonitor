import { router, usePage, Link } from '@inertiajs/react'
import { Icon } from '@iconify/react'
import { useEffect, useMemo, useState } from 'react'

import ManagementSidebar from '../../components/ManagementSidebar'
import { staffMenu } from '../../components/managementMenus'

export default function StaffProductionEntries({
    staff = {},
    crops = [],
    selectedTask = null,
    correctingEntry = null,
}) {
    const { errors = {}, flash = {} } = usePage().props

    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [showSuccess, setShowSuccess] = useState(false)

    /*
    |--------------------------------------------------------------------------
    | MODE
    |--------------------------------------------------------------------------
    */

    const isCorrection = Boolean(correctingEntry)
    const isTaskEntry = Boolean(selectedTask)
    const isLocked = isCorrection || isTaskEntry

    /*
    |--------------------------------------------------------------------------
    | INITIAL FORM
    |--------------------------------------------------------------------------
    */

    const getInitialForm = () => ({
        task_assignment_id:
            selectedTask?.assignment_id ?? '',

        corrects_entry_id:
            correctingEntry?.id ?? '',

        crop_id:
            selectedTask?.crop_id ??
            correctingEntry?.crop_id ??
            '',

        entry_type:
            selectedTask?.entry_type ??
            correctingEntry?.entry_type ??
            'Planting',

        quantity:
            correctingEntry?.quantity ?? '',

        unit:
            selectedTask?.unit ??
            correctingEntry?.unit ??
            '',

        cause:
            correctingEntry?.cause ?? '',

        entry_date:
            correctingEntry?.entry_date ??
            new Date().toISOString().slice(0, 10),

        remarks:
            correctingEntry?.remarks ?? '',
    })

    const [form, setForm] = useState(getInitialForm())

    const [selectedCategory, setSelectedCategory] = useState(
        selectedTask?.category ??
        correctingEntry?.category ??
        ''
    )

    /*
    |--------------------------------------------------------------------------
    | SYNC TASK / CORRECTION
    |--------------------------------------------------------------------------
    */

    useEffect(() => {
        if (selectedTask) {
            setSelectedCategory(
                selectedTask.category ?? ''
            )

            setForm({
                task_assignment_id:
                    selectedTask.assignment_id ?? '',

                corrects_entry_id: '',

                crop_id:
                    selectedTask.crop_id ?? '',

                entry_type:
                    selectedTask.entry_type ?? 'Planting',

                quantity: '',

                unit:
                    selectedTask.unit ?? '',

                cause: '',

                entry_date:
                    new Date().toISOString().slice(0, 10),

                remarks: '',
            })
        }
    }, [selectedTask])

    useEffect(() => {
        if (correctingEntry) {
            setSelectedCategory(
                correctingEntry.category ?? ''
            )

            setForm({
                task_assignment_id: '',

                corrects_entry_id:
                    correctingEntry.id ?? '',

                crop_id:
                    correctingEntry.crop_id ?? '',

                entry_type:
                    correctingEntry.entry_type ?? 'Planting',

                quantity:
                    correctingEntry.quantity ?? '',

                unit:
                    correctingEntry.unit ?? '',

                cause:
                    correctingEntry.cause ?? '',

                entry_date:
                    correctingEntry.entry_date ??
                    new Date().toISOString().slice(0, 10),

                remarks:
                    correctingEntry.remarks ?? '',
            })
        }
    }, [correctingEntry])

    /*
    |--------------------------------------------------------------------------
    | CROP OPTIONS
    |--------------------------------------------------------------------------
    */

    const sortedCrops = useMemo(
        () =>
            [...crops].sort(
                (a, b) => a.name.localeCompare(b.name)
            ),
        [crops]
    )

    const categories = useMemo(
        () =>
            [
                ...new Set(
                    sortedCrops
                        .map((crop) => crop.category)
                        .filter(Boolean)
                ),
            ].sort((a, b) => a.localeCompare(b)),
        [sortedCrops]
    )

    const filteredCrops = useMemo(
        () =>
            selectedCategory
                ? sortedCrops.filter(
                      (crop) =>
                          crop.category === selectedCategory
                  )
                : sortedCrops,
        [sortedCrops, selectedCategory]
    )

    /*
    |--------------------------------------------------------------------------
    | FORM HANDLERS
    |--------------------------------------------------------------------------
    */

    const handleCategoryChange = (event) => {
        if (isLocked) {
            return
        }

        const category = event.target.value

        setSelectedCategory(category)

        setForm((current) => ({
            ...current,
            crop_id: '',
            unit: '',
        }))
    }

    const handleCropChange = (event) => {
        if (isLocked) {
            return
        }

        const cropId = event.target.value

        const selectedCrop = crops.find(
            (crop) => String(crop.id) === String(cropId)
        )

        setForm((current) => ({
            ...current,
            crop_id: cropId,
            unit: selectedCrop?.unit ?? '',
        }))
    }

    const selectEntryType = (entryType) => {
        if (isLocked) {
            return
        }

        setForm((current) => ({
            ...current,

            entry_type: entryType,

            cause:
                entryType === 'Mortality'
                    ? current.cause
                    : '',
        }))
    }

    /*
    |--------------------------------------------------------------------------
    | SUBMIT
    |--------------------------------------------------------------------------
    */

    const submit = (event) => {
        event.preventDefault()

        if (isSubmitting) {
            return
        }

        setIsSubmitting(true)

        const urlTaskId = new URLSearchParams(
            window.location.search
        ).get('task')

        const payload = {
            ...form,

            task_assignment_id:
                selectedTask?.assignment_id ??
                form.task_assignment_id ??
                urlTaskId ??
                '',
        }

        router.post(
            '/staff/production-entries',
            payload,
            {
                preserveScroll: true,

                onSuccess: () => {
                    setShowSuccess(true)
                    setSelectedCategory('')

                    setForm({
                        task_assignment_id: '',
                        corrects_entry_id: '',
                        crop_id: '',
                        entry_type: 'Planting',
                        quantity: '',
                        unit: '',
                        cause: '',

                        entry_date:
                            new Date()
                                .toISOString()
                                .slice(0, 10),

                        remarks: '',
                    })

                    window.setTimeout(() => {
                        setShowSuccess(false)
                    }, 2500)
                },

                onFinish: () => {
                    setIsSubmitting(false)
                },
            }
        )
    }

    /*
    |--------------------------------------------------------------------------
    | ENTRY TYPE CONFIG
    |--------------------------------------------------------------------------
    */

    const entryTypes = [
        {
            type: 'Planting',
            title: 'Planting Activity',
            description:
                'Record completed crop planting activities.',
            icon: 'mdi:sprout-outline',
            selectedClass:
                'border-green-600 bg-green-50 text-green-800',
            iconClass:
                'bg-green-100 text-green-700',
        },

        {
            type: 'Harvest',
            title: 'Harvest Activity',
            description:
                'Record harvested crop quantities.',
            icon: 'mdi:basket-outline',
            selectedClass:
                'border-amber-500 bg-amber-50 text-amber-800',
            iconClass:
                'bg-amber-100 text-amber-700',
        },

        {
            type: 'Mortality',
            title: 'Mortality Incident',
            description:
                'Record crop losses and their identified cause.',
            icon: 'mdi:alert-decagram-outline',
            selectedClass:
                'border-red-500 bg-red-50 text-red-800',
            iconClass:
                'bg-red-100 text-red-700',
        },
    ]

    /*
    |--------------------------------------------------------------------------
    | ERROR HELPER
    |--------------------------------------------------------------------------
    */

    const FieldError = ({ name }) => {
        if (!errors[name]) {
            return null
        }

        return (
            <p className="mt-1.5 break-words text-xs font-medium text-red-600">
                {errors[name]}
            </p>
        )
    }

    return (
        <div className="flex min-h-screen w-full min-w-0 overflow-x-hidden bg-[#f6faf6] text-gray-800">

            {/* MOBILE OVERLAY */}
            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
                />
            )}

            {/* SHARED SIDEBAR */}
            <ManagementSidebar
                user={staff}
                role={staff.role || 'Department Staff'}
                subtitle="Crop Production"
                menuTitle="Staff Menu"
                activePage="production"
                menuItems={staffMenu}
                storageKey="agrimonitor-staff-sidebar-scroll"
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
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-800 transition hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                        <Icon
                            icon="mdi:menu"
                            width="25"
                        />
                    </button>

                    <img
                        src="/images/agrimonitor-logo.png"
                        alt="AgriMonitor logo"
                        className="h-10 w-10 shrink-0 object-contain"
                    />

                    <div className="min-w-0">

                        <p className="truncate text-sm font-semibold text-gray-800">
                            AgriMonitor
                        </p>

                        <p className="truncate text-xs text-gray-500">
                            Production Entries
                        </p>

                    </div>

                </div>

                <section className="w-full min-w-0 space-y-6 px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8 xl:px-10">

                    {/* HERO */}
                    <div className="relative min-w-0 overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-4 text-white shadow-lg sm:p-7 lg:p-8">

                        <div className="pointer-events-none absolute -right-8 -top-12 opacity-10">

                            <Icon
                                icon="mdi:file-document-edit-outline"
                                className="h-44 w-44 sm:h-52 sm:w-52"
                            />

                        </div>

                        <div className="relative z-10 min-w-0 max-w-3xl">

                            <div className="inline-flex max-w-full items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">

                                <Icon
                                    icon="mdi:sprout-outline"
                                    width="17"
                                    className="shrink-0"
                                />

                                Production Recording

                            </div>

                            <h1 className="mt-4 break-words text-2xl font-bold sm:text-3xl">
                                Production Entries
                            </h1>

                            <p className="mt-2 max-w-2xl break-words text-sm leading-6 text-green-100 sm:text-base">
                                Record planting activities,
                                harvest activities, and crop
                                mortality incidents for validation
                                by the Crop Department Head.
                            </p>

                        </div>

                    </div>

                    {/* SUCCESS */}
                    {(showSuccess || flash?.success) && (

                        <div className="flex min-w-0 items-start gap-3 rounded-2xl border border-green-100 bg-green-50 p-4">

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">

                                <Icon
                                    icon="mdi:check-circle-outline"
                                    width="22"
                                />

                            </div>

                            <div className="min-w-0 flex-1">

                                <p className="font-semibold text-green-800">
                                    Entry Submitted
                                </p>

                                <p className="mt-1 break-words text-sm leading-5 text-green-700">
                                    {flash?.success ||
                                        'The production entry was submitted successfully and is awaiting validation.'}
                                </p>

                            </div>

                        </div>

                    )}

                    {/* CORRECTION NOTICE */}
                    {correctingEntry && (

                        <div className="min-w-0 rounded-2xl border border-red-100 bg-red-50 p-4 sm:p-5">

                            <div className="flex min-w-0 items-start gap-3">

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700">

                                    <Icon
                                        icon="mdi:alert-circle-outline"
                                        width="22"
                                    />

                                </div>

                                <div className="min-w-0 flex-1">

                                    <p className="break-words font-semibold text-red-800">
                                        Correct Rejected Entry
                                    </p>

                                    <p className="mt-1 break-words text-sm leading-6 text-red-700">
                                        Review the validation feedback below,
                                        correct the required information, and
                                        submit the corrected record for another review.
                                    </p>

                                    <div className="mt-3 min-w-0 rounded-xl border border-red-100 bg-white/70 px-3 py-3 sm:px-4">

                                        <p className="break-words text-xs font-semibold uppercase tracking-wide text-red-600">
                                            Validation Feedback
                                        </p>

                                        <p className="mt-1 break-words text-sm text-gray-700">
                                            {correctingEntry.rejection_reason ||
                                                'Please review and correct the submitted information.'}
                                        </p>

                                    </div>

                                </div>

                            </div>

                        </div>

                    )}

                    {/* ASSIGNED TASK NOTICE */}
                    {selectedTask && !correctingEntry && (

                        <div className="min-w-0 rounded-2xl border border-blue-100 bg-blue-50 p-4 sm:p-5">

                            <div className="flex min-w-0 items-start gap-3">

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">

                                    <Icon
                                        icon="mdi:clipboard-check-outline"
                                        width="22"
                                    />

                                </div>

                                <div className="min-w-0 flex-1">

                                    <p className="break-words font-semibold text-blue-800">
                                        Assigned Task Entry
                                    </p>

                                    <p className="mt-1 break-words text-sm leading-6 text-blue-700">
                                        This production entry is linked to your
                                        assigned task. The crop and activity type
                                        are locked to ensure that the submitted
                                        record matches the assignment.
                                    </p>

                                    <div className="mt-3 flex min-w-0 flex-wrap gap-x-6 gap-y-2 break-words text-sm">

                                        <span className="min-w-0">
                                            Task:{' '}

                                            <strong>
                                                {selectedTask.title ||
                                                    'Assigned Task'}
                                            </strong>
                                        </span>

                                        <span className="min-w-0">
                                            Crop:{' '}

                                            <strong>
                                                {selectedTask.crop}
                                            </strong>
                                        </span>

                                        <span className="min-w-0">
                                            Activity:{' '}

                                            <strong>
                                                {selectedTask.entry_type}
                                            </strong>
                                        </span>

                                    </div>

                                </div>

                            </div>

                        </div>

                    )}

                                        {/* FORM */}
                    <form
                        onSubmit={submit}
                        className="w-full min-w-0 overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm"
                    >

                        {/* FORM HEADER */}
                        <div className="border-b border-green-100 bg-gradient-to-r from-green-50 via-white to-white p-4 sm:p-6">

                            <div className="flex min-w-0 items-start gap-3">

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-100 text-green-700">

                                    <Icon
                                        icon={
                                            correctingEntry
                                                ? 'mdi:file-document-refresh-outline'
                                                : 'mdi:file-document-edit-outline'
                                        }
                                        width="23"
                                    />

                                </div>

                                <div className="min-w-0 flex-1">

                                    <p className="break-words text-xs font-semibold uppercase tracking-[0.16em] text-green-700">

                                        {correctingEntry
                                            ? 'Correction Submission'
                                            : 'Production Record'}

                                    </p>

                                    <h2 className="mt-1 break-words text-xl font-bold text-gray-900">

                                        {correctingEntry
                                            ? 'Correct Production Entry'
                                            : 'Record Production Activity'}

                                    </h2>

                                    <p className="mt-1 break-words text-sm leading-6 text-gray-500">
                                        Complete the required production information
                                        before submitting the record for validation.
                                    </p>

                                </div>

                            </div>

                        </div>

                        <div className="min-w-0 space-y-7 p-3 sm:p-6 lg:p-7">

                            {/* ACTIVITY TYPE */}
                            <div className="min-w-0">

                                <FormLabel
                                    label="Production Activity"
                                    required
                                />

                                <p className="mb-3 text-xs leading-5 text-gray-400">
                                    Select the activity represented by this production record.
                                </p>

                                <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-3">

                                    {entryTypes.map((entryType) => {
                                        const selected =
                                            form.entry_type === entryType.type

                                        return (

                                            <button
                                                key={entryType.type}
                                                type="button"
                                                disabled={isLocked}
                                                onClick={() =>
                                                    selectEntryType(entryType.type)
                                                }
                                                className={`flex w-full min-w-0 items-start gap-3 rounded-2xl border-2 p-3 text-left transition sm:p-4 ${
                                                    selected
                                                        ? entryType.selectedClass
                                                        : 'border-gray-100 bg-white text-gray-700 hover:border-green-200 hover:bg-green-50/30'
                                                } ${
                                                    isLocked
                                                        ? 'cursor-not-allowed opacity-80'
                                                        : ''
                                                }`}
                                            >

                                                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${entryType.iconClass}`}>

                                                    <Icon
                                                        icon={entryType.icon}
                                                        width="21"
                                                    />

                                                </div>

                                                <div className="min-w-0 flex-1">

                                                    <p className="break-words font-semibold">
                                                        {entryType.title}
                                                    </p>

                                                    <p className="mt-1 break-words text-xs leading-5 opacity-70">
                                                        {entryType.description}
                                                    </p>

                                                </div>

                                            </button>

                                        )
                                    })}

                                </div>

                                <FieldError name="entry_type" />

                            </div>

                            {/* CROP INFORMATION */}
                            <div className="min-w-0">

                                <SectionTitle
                                    icon="mdi:sprout-outline"
                                    title="Crop Information"
                                    description="Identify the crop associated with this production activity."
                                />

                                <div className="mt-4 grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">

                                    <FormField>

                                        <FormLabel
                                            label="Commodity Category"
                                            required
                                        />

                                        <select
                                            value={selectedCategory}
                                            disabled={isLocked}
                                            onChange={handleCategoryChange}
                                            className={inputClass(
                                                isLocked,
                                                Boolean(errors.category)
                                            )}
                                        >

                                            <option value="">
                                                Select category
                                            </option>

                                            {categories.map((category) => (

                                                <option
                                                    key={category}
                                                    value={category}
                                                >
                                                    {category}
                                                </option>

                                            ))}

                                        </select>

                                    </FormField>

                                    <FormField>

                                        <FormLabel
                                            label="Crop"
                                            required
                                        />

                                        <select
                                            value={form.crop_id}
                                            disabled={
                                                isLocked ||
                                                !selectedCategory
                                            }
                                            onChange={handleCropChange}
                                            className={inputClass(
                                                isLocked ||
                                                    !selectedCategory,
                                                Boolean(errors.crop_id)
                                            )}
                                        >

                                            <option value="">
                                                {selectedCategory
                                                    ? 'Select crop'
                                                    : 'Select category first'}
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

                                        <FieldError name="crop_id" />

                                    </FormField>

                                </div>

                            </div>

                            {/* PRODUCTION DETAILS */}
                            <div className="min-w-0">

                                <SectionTitle
                                    icon="mdi:clipboard-text-outline"
                                    title="Production Details"
                                    description="Enter the quantity, activity date, and supporting information."
                                />

                                <div className="mt-4 grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">

                                    {/* QUANTITY */}
                                    <FormField>

                                        <FormLabel
                                            label={
                                                form.entry_type === 'Mortality'
                                                    ? 'Affected Quantity'
                                                    : form.entry_type === 'Harvest'
                                                    ? 'Harvest Quantity'
                                                    : 'Planting Quantity'
                                            }
                                            required
                                        />

                                        <input
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            inputMode="decimal"
                                            value={form.quantity}
                                            onChange={(event) =>
                                                setForm((current) => ({
                                                    ...current,
                                                    quantity: event.target.value,
                                                }))
                                            }
                                            placeholder="Enter quantity"
                                            className={inputClass(
                                                false,
                                                Boolean(errors.quantity)
                                            )}
                                        />

                                        <FieldError name="quantity" />

                                    </FormField>

                                    {/* UNIT */}
                                    <FormField>

                                        <FormLabel
                                            label="Unit"
                                            required
                                        />

                                        <input
                                            type="text"
                                            readOnly
                                            value={form.unit}
                                            placeholder="Auto-filled from crop"
                                            className={inputClass(
                                                true,
                                                Boolean(errors.unit)
                                            )}
                                        />

                                        <FieldError name="unit" />

                                    </FormField>

                                    {/* ACTIVITY DATE */}
                                    <FormField>

                                        <FormLabel
                                            label="Activity Date"
                                            required
                                        />

                                        <input
                                            type="date"
                                            value={form.entry_date}
                                            onChange={(event) =>
                                                setForm((current) => ({
                                                    ...current,
                                                    entry_date: event.target.value,
                                                }))
                                            }
                                            className={inputClass(
                                                false,
                                                Boolean(errors.entry_date)
                                            )}
                                        />

                                        <FieldError name="entry_date" />

                                    </FormField>

                                    {/* MORTALITY CAUSE */}
                                    {form.entry_type === 'Mortality' && (

                                        <FormField>

                                            <FormLabel
                                                label="Cause of Mortality"
                                            />

                                            <input
                                                type="text"
                                                value={form.cause}
                                                onChange={(event) =>
                                                    setForm((current) => ({
                                                        ...current,
                                                        cause: event.target.value,
                                                    }))
                                                }
                                                placeholder="e.g. pest damage, disease, weather"
                                                className={inputClass(
                                                    false,
                                                    Boolean(errors.cause)
                                                )}
                                            />

                                            <FieldError name="cause" />

                                        </FormField>

                                    )}

                                </div>

                                {/* REMARKS */}
                                <div className="mt-4 min-w-0">

                                    <FormLabel label="Remarks" />

                                    <textarea
                                        rows="4"
                                        value={form.remarks}
                                        onChange={(event) =>
                                            setForm((current) => ({
                                                ...current,
                                                remarks: event.target.value,
                                            }))
                                        }
                                        placeholder="Add relevant notes about this production activity..."
                                        className={`${inputClass(
                                            false,
                                            Boolean(errors.remarks)
                                        )} resize-none`}
                                    />

                                    <FieldError name="remarks" />

                                </div>

                            </div>

                            {/* VALIDATION NOTE */}
                            <div className="min-w-0 rounded-2xl border border-blue-100 bg-blue-50 px-3 py-4 sm:px-4">

                                <div className="flex min-w-0 items-start gap-3">

                                    <Icon
                                        icon="mdi:information-outline"
                                        width="21"
                                        className="mt-0.5 shrink-0 text-blue-700"
                                    />

                                    <div className="min-w-0 flex-1">

                                        <p className="break-words text-sm font-semibold text-blue-800">
                                            Validation Process
                                        </p>

                                        <p className="mt-1 break-words text-sm leading-6 text-blue-700">
                                            Submitted records are saved with a
                                            Pending status and reviewed by the
                                            Crop Department Head. If a record
                                            requires correction, the validation
                                            feedback will be available under
                                            My Submissions.
                                        </p>

                                    </div>

                                </div>

                            </div>

                            {/* ACTIONS */}
                            <div className="flex min-w-0 flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">

                                <Link
                                    href={
                                        correctingEntry
                                            ? '/staff/submissions'
                                            : selectedTask
                                            ? '/staff/tasks'
                                            : '/staff/dashboard'
                                    }
                                    className="inline-flex min-h-12 w-full min-w-0 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-center text-sm font-semibold text-gray-600 transition hover:bg-gray-50 sm:w-auto sm:px-5"
                                >

                                    <Icon
                                        icon="mdi:arrow-left"
                                        width="18"
                                        className="shrink-0"
                                    />

                                    <span className="min-w-0 break-words">
                                        {correctingEntry
                                            ? 'Back to My Submissions'
                                            : selectedTask
                                            ? 'Back to My Tasks'
                                            : 'Cancel'}
                                    </span>

                                </Link>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="inline-flex min-h-12 w-full min-w-0 items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:px-6"
                                >

                                    {isSubmitting ? (

                                        <>
                                            <Icon
                                                icon="mdi:loading"
                                                width="18"
                                                className="shrink-0 animate-spin"
                                            />

                                            Submitting...
                                        </>

                                    ) : correctingEntry ? (

                                        <>
                                            <Icon
                                                icon="mdi:file-document-refresh-outline"
                                                width="18"
                                                className="shrink-0"
                                            />

                                            Submit Corrected Entry
                                        </>

                                    ) : (

                                        <>
                                            <Icon
                                                icon="mdi:send-outline"
                                                width="18"
                                                className="shrink-0"
                                            />

                                            Submit for Validation
                                        </>

                                    )}

                                </button>

                            </div>

                        </div>

                    </form>

                                        {/* QUICK LINK */}
                    <div className="flex w-full min-w-0 flex-col gap-3 rounded-2xl border border-green-100 bg-white p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">

                        <div className="flex min-w-0 flex-1 items-start gap-3">

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">

                                <Icon
                                    icon="mdi:history"
                                    width="21"
                                />

                            </div>

                            <div className="min-w-0 flex-1">

                                <p className="break-words font-semibold text-gray-800">
                                    Need to review an earlier submission?
                                </p>

                                <p className="mt-1 break-words text-sm text-gray-500">
                                    View your complete Planting, Harvest,
                                    and Mortality submission history and validation status.
                                </p>

                            </div>

                        </div>

                        <Link
                            href="/staff/submissions"
                            className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-green-50 px-4 py-2.5 text-center text-sm font-semibold text-green-700 transition hover:bg-green-100 sm:w-auto"
                        >

                            My Submissions

                            <Icon
                                icon="mdi:arrow-right"
                                width="17"
                                className="shrink-0"
                            />

                        </Link>

                    </div>

                </section>

            </main>

        </div>
    )
}

/*
|--------------------------------------------------------------------------
| INPUT STYLE
|--------------------------------------------------------------------------
*/

function inputClass(
    disabled = false,
    hasError = false
) {
    return `block min-h-12 w-full min-w-0 max-w-full rounded-xl border px-3 py-3 text-base outline-none transition sm:px-4 sm:text-sm ${
        disabled
            ? 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-500'
            : hasError
            ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-2 focus:ring-red-100'
            : 'border-gray-200 bg-white focus:border-green-500 focus:ring-2 focus:ring-green-100'
    }`
}

/*
|--------------------------------------------------------------------------
| FORM FIELD
|--------------------------------------------------------------------------
*/

function FormField({ children }) {
    return (
        <div className="w-full min-w-0 max-w-full">
            {children}
        </div>
    )
}

/*
|--------------------------------------------------------------------------
| LABEL
|--------------------------------------------------------------------------
*/

function FormLabel({
    label,
    required = false,
}) {
    return (
        <label className="mb-2 block break-words text-sm font-semibold text-gray-700">

            {label}

            {required && (
                <span className="ml-1 text-red-500">
                    *
                </span>
            )}

        </label>
    )
}

/*
|--------------------------------------------------------------------------
| SECTION TITLE
|--------------------------------------------------------------------------
*/

function SectionTitle({
    icon,
    title,
    description,
}) {
    return (
        <div className="flex min-w-0 items-start gap-3">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">

                <Icon
                    icon={icon}
                    width="19"
                />

            </div>

            <div className="min-w-0 flex-1">

                <h3 className="break-words font-bold text-gray-900">
                    {title}
                </h3>

                <p className="mt-1 break-words text-xs leading-5 text-gray-500">
                    {description}
                </p>

            </div>

        </div>
    )
}