import {
    router,
    usePage,
} from '@inertiajs/react'

import { Icon } from '@iconify/react'

import {
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from 'react'


export default function StaffProductionEntries({
    staff = {},
    crops = [],
    selectedTask = null,
    correctingEntry = null,
}) {
    const {
        errors = {},
        flash = {},
    } = usePage().props


    const [sidebarOpen, setSidebarOpen] =
        useState(false)

    const [isSubmitting, setIsSubmitting] =
        useState(false)

    const [showSuccess, setShowSuccess] =
        useState(false)


    /*
    |--------------------------------------------------------------------------
    | MODE
    |--------------------------------------------------------------------------
    */

    const isCorrection =
        Boolean(correctingEntry)

    const isTaskEntry =
        Boolean(selectedTask)

    const isLocked =
        isCorrection ||
        isTaskEntry


    /*
    |--------------------------------------------------------------------------
    | INITIAL FORM
    |--------------------------------------------------------------------------
    */

    const getInitialForm = () => ({
        task_assignment_id:
            selectedTask?.assignment_id ??
            '',

        corrects_entry_id:
            correctingEntry?.id ??
            '',

        crop_id:
            selectedTask?.crop_id ??
            correctingEntry?.crop_id ??
            '',

        entry_type:
            selectedTask?.entry_type ??
            correctingEntry?.entry_type ??
            'Planting',

        quantity:
            correctingEntry?.quantity ??
            '',

        unit:
            selectedTask?.unit ??
            correctingEntry?.unit ??
            '',

        cause:
            correctingEntry?.cause ??
            '',

        entry_date:
            correctingEntry?.entry_date ??
            new Date()
                .toISOString()
                .slice(0, 10),

        remarks:
            correctingEntry?.remarks ??
            '',
    })


    const [form, setForm] =
        useState(
            getInitialForm()
        )


    const [
        selectedCategory,
        setSelectedCategory,
    ] = useState(
        selectedTask?.category ??
        correctingEntry?.category ??
        ''
    )


    /*
    |--------------------------------------------------------------------------
    | SYNC TASK / CORRECTION
    |--------------------------------------------------------------------------
    */

    useEffect(
        () => {
            if (selectedTask) {
                setSelectedCategory(
                    selectedTask.category ??
                    ''
                )

                setForm({
                    task_assignment_id:
                        selectedTask.assignment_id ??
                        '',

                    corrects_entry_id:
                        '',

                    crop_id:
                        selectedTask.crop_id ??
                        '',

                    entry_type:
                        selectedTask.entry_type ??
                        'Planting',

                    quantity:
                        '',

                    unit:
                        selectedTask.unit ??
                        '',

                    cause:
                        '',

                    entry_date:
                        new Date()
                            .toISOString()
                            .slice(
                                0,
                                10
                            ),

                    remarks:
                        '',
                })
            }
        },
        [selectedTask]
    )


    useEffect(
        () => {
            if (correctingEntry) {
                setSelectedCategory(
                    correctingEntry.category ??
                    ''
                )

                setForm({
                    task_assignment_id:
                        '',

                    corrects_entry_id:
                        correctingEntry.id ??
                        '',

                    crop_id:
                        correctingEntry.crop_id ??
                        '',

                    entry_type:
                        correctingEntry.entry_type ??
                        'Planting',

                    quantity:
                        correctingEntry.quantity ??
                        '',

                    unit:
                        correctingEntry.unit ??
                        '',

                    cause:
                        correctingEntry.cause ??
                        '',

                    entry_date:
                        correctingEntry.entry_date ??
                        new Date()
                            .toISOString()
                            .slice(
                                0,
                                10
                            ),

                    remarks:
                        correctingEntry.remarks ??
                        '',
                })
            }
        },
        [correctingEntry]
    )


    /*
    |--------------------------------------------------------------------------
    | CROP OPTIONS
    |--------------------------------------------------------------------------
    */

    const sortedCrops =
        useMemo(
            () =>
                [...crops].sort(
                    (
                        a,
                        b
                    ) =>
                        a.name.localeCompare(
                            b.name
                        )
                ),
            [crops]
        )


    const categories =
        useMemo(
            () =>
                [
                    ...new Set(
                        sortedCrops
                            .map(
                                (
                                    crop
                                ) =>
                                    crop.category
                            )
                            .filter(
                                Boolean
                            )
                    ),
                ].sort(
                    (
                        a,
                        b
                    ) =>
                        a.localeCompare(
                            b
                        )
                ),
            [sortedCrops]
        )


    const filteredCrops =
        useMemo(
            () =>
                selectedCategory
                    ? sortedCrops.filter(
                        (
                            crop
                        ) =>
                            crop.category ===
                            selectedCategory
                    )
                    : sortedCrops,
            [
                sortedCrops,
                selectedCategory,
            ]
        )


    /*
    |--------------------------------------------------------------------------
    | FORM HANDLERS
    |--------------------------------------------------------------------------
    */

    const handleCategoryChange =
        (event) => {
            if (isLocked) {
                return
            }

            const category =
                event.target.value

            setSelectedCategory(
                category
            )

            setForm(
                (
                    current
                ) => ({
                    ...current,

                    crop_id:
                        '',

                    unit:
                        '',
                })
            )
        }


    const handleCropChange =
        (event) => {
            if (isLocked) {
                return
            }

            const cropId =
                event.target.value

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

            setForm(
                (
                    current
                ) => ({
                    ...current,

                    crop_id:
                        cropId,

                    unit:
                        selectedCrop?.unit ??
                        '',
                })
            )
        }


    const selectEntryType =
        (entryType) => {
            if (isLocked) {
                return
            }

            setForm(
                (
                    current
                ) => ({
                    ...current,

                    entry_type:
                        entryType,

                    cause:
                        entryType ===
                        'Mortality'
                            ? current.cause
                            : '',
                })
            )
        }


    /*
    |--------------------------------------------------------------------------
    | SUBMIT
    |--------------------------------------------------------------------------
    */

    const submit =
        (event) => {
            event.preventDefault()

            if (isSubmitting) {
                return
            }

            setIsSubmitting(
                true
            )


            const urlTaskId =
                new URLSearchParams(
                    window.location.search
                ).get(
                    'task'
                )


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
                    preserveScroll:
                        true,

                    onSuccess:
                        () => {
                            setShowSuccess(
                                true
                            )

                            setSelectedCategory(
                                ''
                            )

                            setForm({
                                task_assignment_id:
                                    '',

                                corrects_entry_id:
                                    '',

                                crop_id:
                                    '',

                                entry_type:
                                    'Planting',

                                quantity:
                                    '',

                                unit:
                                    '',

                                cause:
                                    '',

                                entry_date:
                                    new Date()
                                        .toISOString()
                                        .slice(
                                            0,
                                            10
                                        ),

                                remarks:
                                    '',
                            })


                            window.setTimeout(
                                () => {
                                    setShowSuccess(
                                        false
                                    )
                                },
                                2500
                            )
                        },

                    onFinish:
                        () => {
                            setIsSubmitting(
                                false
                            )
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
            type:
                'Planting',

            title:
                'Planting Activity',

            description:
                'Record completed crop planting activities.',

            icon:
                'mdi:sprout-outline',

            selectedClass:
                'border-green-600 bg-green-50 text-green-800',

            iconClass:
                'bg-green-100 text-green-700',
        },

        {
            type:
                'Harvest',

            title:
                'Harvest Activity',

            description:
                'Record harvested crop quantities.',

            icon:
                'mdi:basket-outline',

            selectedClass:
                'border-amber-500 bg-amber-50 text-amber-800',

            iconClass:
                'bg-amber-100 text-amber-700',
        },

        {
            type:
                'Mortality',

            title:
                'Mortality Incident',

            description:
                'Record crop losses and their identified cause.',

            icon:
                'mdi:alert-decagram-outline',

            selectedClass:
                'border-red-500 bg-red-50 text-red-800',

            iconClass:
                'bg-red-100 text-red-700',
        },
    ]


    /*
    |--------------------------------------------------------------------------
    | SIDEBAR
    |--------------------------------------------------------------------------
    */

    const activePage =
        'production'


    const navClass =
        (page) =>
            `flex items-center gap-3 rounded-xl px-4 py-3 transition ${
                activePage === page
                    ? 'bg-green-600 text-white shadow-md'
                    : 'text-green-100 hover:bg-white/10'
            }`


    const sidebarNavRef =
        useRef(null)


    useLayoutEffect(
        () => {
            const nav =
                sidebarNavRef.current

            if (!nav) {
                return
            }

            const storageKey =
                'agrimonitor-staff-sidebar-scroll'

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
        },
        []
    )


    /*
    |--------------------------------------------------------------------------
    | ERROR HELPER
    |--------------------------------------------------------------------------
    */

    const FieldError = ({
        name,
    }) => {
        if (!errors[name]) {
            return null
        }

        return (
            <p className="mt-1.5 text-xs font-medium text-red-600">
                {errors[name]}
            </p>
        )
    }


    return (
        <div className="flex min-h-screen overflow-x-hidden bg-[#f6faf6] text-gray-800">


            {/* MOBILE OVERLAY */}
            {sidebarOpen && (

                <button
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={() =>
                        setSidebarOpen(
                            false
                        )
                    }
                    className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
                />

            )}



            {/* SIDEBAR */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-[280px] max-w-[85vw] flex-col overflow-hidden bg-[#064e3b] text-white shadow-2xl transition-transform duration-300 ease-in-out ${
                    sidebarOpen
                        ? 'translate-x-0'
                        : '-translate-x-full'
                } lg:z-40 lg:max-w-none lg:translate-x-0 lg:shadow-none`}
            >

                {/* BRAND */}
                <div className="relative shrink-0 border-b border-white/10 px-5 py-6 sm:px-7 sm:py-7">

                    <button
                        type="button"
                        onClick={() =>
                            setSidebarOpen(
                                false
                            )
                        }
                        aria-label="Close navigation menu"
                        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 lg:hidden"
                    >
                        <Icon
                            icon="mdi:close"
                            width="24"
                        />
                    </button>


                    <div className="flex items-center gap-3 pr-10 lg:pr-0">

                        <img
                            src="/images/agrimonitor-logo.png"
                            alt="AgriMonitor logo"
                            className="h-12 w-12 shrink-0 object-contain drop-shadow-sm"
                        />


                        <div>

                            <h1 className="text-2xl font-bold leading-tight">
                                AgriMonitor
                            </h1>

                            <p className="text-sm text-green-200">
                                Crop Production
                            </p>

                        </div>

                    </div>

                </div>



                {/* PROFILE */}
                <div className="shrink-0 px-5 py-5">

                    <div className="rounded-2xl border border-white/10 bg-white/10 p-4">

                        <div className="flex items-center gap-3">

                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-green-800">
                                {staff.initials}
                            </div>


                            <div className="min-w-0">

                                <h2 className="truncate font-semibold text-white">
                                    {staff.name}
                                </h2>

                                <p className="truncate text-xs text-green-200">
                                    {staff.email}
                                </p>

                                <p className="mt-1 text-xs text-green-300">
                                    {staff.role}
                                </p>

                            </div>

                        </div>

                    </div>

                </div>



                {/* NAV */}
                <nav
                    ref={
                        sidebarNavRef
                    }
                    className="min-h-0 flex-1 space-y-2 overflow-y-auto px-5"
                >

                    <p className="mb-3 text-xs uppercase tracking-widest text-green-300">
                        Staff Menu
                    </p>


                    <a
                        href="/staff/dashboard"
                        onClick={() =>
                            setSidebarOpen(
                                false
                            )
                        }
                        className={
                            navClass(
                                'dashboard'
                            )
                        }
                    >
                        <Icon
                            icon="mdi:view-dashboard-outline"
                            width="21"
                        />

                        <span className="text-sm font-medium">
                            Dashboard
                        </span>
                    </a>


                    <a
                        href="/staff/tasks"
                        onClick={() =>
                            setSidebarOpen(
                                false
                            )
                        }
                        className={
                            navClass(
                                'tasks'
                            )
                        }
                    >
                        <Icon
                            icon="mdi:clipboard-text-outline"
                            width="21"
                        />

                        <span className="text-sm font-medium">
                            My Tasks
                        </span>
                    </a>


                    <a
                        href="/staff/production-entries"
                        onClick={() =>
                            setSidebarOpen(
                                false
                            )
                        }
                        className={
                            navClass(
                                'production'
                            )
                        }
                    >
                        <Icon
                            icon="mdi:file-document-edit-outline"
                            width="21"
                        />

                        <span className="text-sm font-medium">
                            Production Entries
                        </span>
                    </a>


                    <a
                        href="/staff/submissions"
                        onClick={() =>
                            setSidebarOpen(
                                false
                            )
                        }
                        className={
                            navClass(
                                'submissions'
                            )
                        }
                    >
                        <Icon
                            icon="mdi:history"
                            width="21"
                        />

                        <span className="text-sm font-medium">
                            My Submissions
                        </span>
                    </a>


                    <a
                        href="/account/settings"
                        onClick={() =>
                            setSidebarOpen(
                                false
                            )
                        }
                        className={
                            navClass(
                                'settings'
                            )
                        }
                    >
                        <Icon
                            icon="mdi:cog-outline"
                            width="21"
                        />

                        <span className="text-sm font-medium">
                            Account Settings
                        </span>
                    </a>

                </nav>



                {/* LOGOUT */}
                <div className="shrink-0 px-5 pb-6 pt-4">

                    <a
                        href="/logout"
                        className="flex items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-green-100 transition hover:bg-red-50 hover:text-red-600"
                    >
                        <Icon
                            icon="mdi:logout"
                            width="20"
                        />

                        <span className="text-sm font-medium">
                            Logout
                        </span>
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
                        aria-label="Open navigation menu"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-800"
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



                <section className="space-y-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8 xl:px-10">


                    {/* HERO */}
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7 lg:p-8">

                        <div className="pointer-events-none absolute -right-8 -top-12 opacity-10">

                            <Icon
                                icon="mdi:file-document-edit-outline"
                                className="h-44 w-44 sm:h-52 sm:w-52"
                            />

                        </div>


                        <div className="relative z-10 max-w-3xl">

                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">

                                <Icon
                                    icon="mdi:sprout-outline"
                                    width="17"
                                />

                                Production Recording

                            </div>


                            <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
                                Production Entries
                            </h1>


                            <p className="mt-2 max-w-2xl text-sm leading-6 text-green-100 sm:text-base">
                                Record planting activities,
                                harvest activities, and crop
                                mortality incidents for validation
                                by the Crop Department Head.
                            </p>

                        </div>

                    </div>



                    {/* SUCCESS */}
                    {(showSuccess ||
                        flash?.success) && (

                        <div className="flex items-start gap-3 rounded-2xl border border-green-100 bg-green-50 p-4">

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">

                                <Icon
                                    icon="mdi:check-circle-outline"
                                    width="22"
                                />

                            </div>


                            <div>

                                <p className="font-semibold text-green-800">
                                    Entry Submitted
                                </p>

                                <p className="mt-1 text-sm leading-5 text-green-700">
                                    {flash?.success ||
                                        'The production entry was submitted successfully and is awaiting validation.'}
                                </p>

                            </div>

                        </div>

                    )}



                    {/* CORRECTION NOTICE */}
                    {correctingEntry && (

                        <div className="rounded-2xl border border-red-100 bg-red-50 p-4 sm:p-5">

                            <div className="flex items-start gap-3">

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700">

                                    <Icon
                                        icon="mdi:alert-circle-outline"
                                        width="22"
                                    />

                                </div>


                                <div className="min-w-0">

                                    <p className="font-semibold text-red-800">
                                        Correct Rejected Entry
                                    </p>


                                    <p className="mt-1 text-sm leading-6 text-red-700">
                                        Review the validation feedback below,
                                        correct the required information, and
                                        submit the corrected record for another review.
                                    </p>


                                    <div className="mt-3 rounded-xl border border-red-100 bg-white/70 px-4 py-3">

                                        <p className="text-xs font-semibold uppercase tracking-wide text-red-600">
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
                    {selectedTask &&
                        !correctingEntry && (

                        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 sm:p-5">

                            <div className="flex items-start gap-3">

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">

                                    <Icon
                                        icon="mdi:clipboard-check-outline"
                                        width="22"
                                    />

                                </div>


                                <div className="min-w-0">

                                    <p className="font-semibold text-blue-800">
                                        Assigned Task Entry
                                    </p>

                                    <p className="mt-1 text-sm leading-6 text-blue-700">
                                        This production entry is linked to your
                                        assigned task. The crop and activity type
                                        are locked to ensure that the submitted
                                        record matches the assignment.
                                    </p>


                                    <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">

                                        <span>
                                            Task:{' '}

                                            <strong>
                                                {selectedTask.title ||
                                                    'Assigned Task'}
                                            </strong>
                                        </span>


                                        <span>
                                            Crop:{' '}

                                            <strong>
                                                {selectedTask.crop}
                                            </strong>
                                        </span>


                                        <span>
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
                        onSubmit={
                            submit
                        }
                        className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm"
                    >

                        {/* FORM HEADER */}
                        <div className="border-b border-green-100 bg-gradient-to-r from-green-50 via-white to-white p-4 sm:p-6">

                            <div className="flex items-start gap-3">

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


                                <div>

                                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">

                                        {correctingEntry
                                            ? 'Correction Submission'
                                            : 'Production Record'}

                                    </p>


                                    <h2 className="mt-1 text-xl font-bold text-gray-900">

                                        {correctingEntry
                                            ? 'Correct Production Entry'
                                            : 'Record Production Activity'}

                                    </h2>


                                    <p className="mt-1 text-sm leading-6 text-gray-500">
                                        Complete the required production information
                                        before submitting the record for validation.
                                    </p>

                                </div>

                            </div>

                        </div>



                        <div className="space-y-7 p-4 sm:p-6 lg:p-7">


                            {/* ACTIVITY TYPE */}
                            <div>

                                <FormLabel
                                    label="Production Activity"
                                    required
                                />


                                <p className="mb-3 text-xs leading-5 text-gray-400">
                                    Select the activity represented by this production record.
                                </p>


                                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">

                                    {entryTypes.map(
                                        (
                                            entryType
                                        ) => {
                                            const selected =
                                                form.entry_type ===
                                                entryType.type


                                            return (

                                                <button
                                                    key={
                                                        entryType.type
                                                    }
                                                    type="button"
                                                    disabled={
                                                        isLocked
                                                    }
                                                    onClick={() =>
                                                        selectEntryType(
                                                            entryType.type
                                                        )
                                                    }
                                                    className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition ${
                                                        selected
                                                            ? entryType.selectedClass
                                                            : 'border-gray-100 bg-white text-gray-700 hover:border-green-200 hover:bg-green-50/30'
                                                    } ${
                                                        isLocked
                                                            ? 'cursor-not-allowed opacity-80'
                                                            : ''
                                                    }`}
                                                >

                                                    <div
                                                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${entryType.iconClass}`}
                                                    >
                                                        <Icon
                                                            icon={
                                                                entryType.icon
                                                            }
                                                            width="21"
                                                        />
                                                    </div>


                                                    <div>

                                                        <p className="font-semibold">
                                                            {
                                                                entryType.title
                                                            }
                                                        </p>

                                                        <p className="mt-1 text-xs leading-5 opacity-70">
                                                            {
                                                                entryType.description
                                                            }
                                                        </p>

                                                    </div>

                                                </button>

                                            )
                                        }
                                    )}

                                </div>


                                <FieldError
                                    name="entry_type"
                                />

                            </div>



                            {/* CROP INFORMATION */}
                            <div>

                                <SectionTitle
                                    icon="mdi:sprout-outline"
                                    title="Crop Information"
                                    description="Identify the crop associated with this production activity."
                                />


                                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">

                                    <FormField>

                                        <FormLabel
                                            label="Commodity Category"
                                            required
                                        />


                                        <select
                                            value={
                                                selectedCategory
                                            }
                                            disabled={
                                                isLocked
                                            }
                                            onChange={
                                                handleCategoryChange
                                            }
                                            className={inputClass(
                                                isLocked,
                                                Boolean(
                                                    errors.category
                                                )
                                            )}
                                        >
                                            <option value="">
                                                Select category
                                            </option>

                                            {categories.map(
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

                                        </select>

                                    </FormField>


                                    <FormField>

                                        <FormLabel
                                            label="Crop"
                                            required
                                        />


                                        <select
                                            value={
                                                form.crop_id
                                            }
                                            disabled={
                                                isLocked ||
                                                !selectedCategory
                                            }
                                            onChange={
                                                handleCropChange
                                            }
                                            className={inputClass(
                                                isLocked ||
                                                !selectedCategory,
                                                Boolean(
                                                    errors.crop_id
                                                )
                                            )}
                                        >

                                            <option value="">
                                                {selectedCategory
                                                    ? 'Select crop'
                                                    : 'Select category first'}
                                            </option>


                                            {filteredCrops.map(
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


                                        <FieldError
                                            name="crop_id"
                                        />

                                    </FormField>

                                </div>

                            </div>



                            {/* PRODUCTION DETAILS */}
                            <div>

                                <SectionTitle
                                    icon="mdi:clipboard-text-outline"
                                    title="Production Details"
                                    description="Enter the quantity, activity date, and supporting information."
                                />


                                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">

                                    <FormField>

                                        <FormLabel
                                            label={
                                                form.entry_type ===
                                                'Mortality'
                                                    ? 'Affected Quantity'
                                                    : form.entry_type ===
                                                      'Harvest'
                                                    ? 'Harvest Quantity'
                                                    : 'Planting Quantity'
                                            }
                                            required
                                        />


                                        <input
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            value={
                                                form.quantity
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                setForm(
                                                    (
                                                        current
                                                    ) => ({
                                                        ...current,

                                                        quantity:
                                                            event.target.value,
                                                    })
                                                )
                                            }
                                            placeholder="Enter quantity"
                                            className={inputClass(
                                                false,
                                                Boolean(
                                                    errors.quantity
                                                )
                                            )}
                                        />


                                        <FieldError
                                            name="quantity"
                                        />

                                    </FormField>


                                    <FormField>

                                        <FormLabel
                                            label="Unit"
                                            required
                                        />


                                        <input
                                            type="text"
                                            readOnly
                                            value={
                                                form.unit
                                            }
                                            placeholder="Auto-filled from crop"
                                            className={inputClass(
                                                true,
                                                Boolean(
                                                    errors.unit
                                                )
                                            )}
                                        />


                                        <FieldError
                                            name="unit"
                                        />

                                    </FormField>


                                    <FormField>

                                        <FormLabel
                                            label="Activity Date"
                                            required
                                        />


                                        <input
                                            type="date"
                                            value={
                                                form.entry_date
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                setForm(
                                                    (
                                                        current
                                                    ) => ({
                                                        ...current,

                                                        entry_date:
                                                            event.target.value,
                                                    })
                                                )
                                            }
                                            className={inputClass(
                                                false,
                                                Boolean(
                                                    errors.entry_date
                                                )
                                            )}
                                        />


                                        <FieldError
                                            name="entry_date"
                                        />

                                    </FormField>


                                    {form.entry_type ===
                                        'Mortality' && (

                                        <FormField>

                                            <FormLabel
                                                label="Cause of Mortality"
                                            />


                                            <input
                                                type="text"
                                                value={
                                                    form.cause
                                                }
                                                onChange={(
                                                    event
                                                ) =>
                                                    setForm(
                                                        (
                                                            current
                                                        ) => ({
                                                            ...current,

                                                            cause:
                                                                event.target.value,
                                                        })
                                                    )
                                                }
                                                placeholder="e.g. pest damage, disease, weather"
                                                className={inputClass(
                                                    false,
                                                    Boolean(
                                                        errors.cause
                                                    )
                                                )}
                                            />


                                            <FieldError
                                                name="cause"
                                            />

                                        </FormField>

                                    )}

                                </div>


                                <div className="mt-4">

                                    <FormLabel
                                        label="Remarks"
                                    />


                                    <textarea
                                        rows="4"
                                        value={
                                            form.remarks
                                        }
                                        onChange={(
                                            event
                                        ) =>
                                            setForm(
                                                (
                                                    current
                                                ) => ({
                                                    ...current,

                                                    remarks:
                                                        event.target.value,
                                                })
                                            )
                                        }
                                        placeholder="Add relevant notes about this production activity..."
                                        className={`${inputClass(
                                            false,
                                            Boolean(
                                                errors.remarks
                                            )
                                        )} resize-none`}
                                    />


                                    <FieldError
                                        name="remarks"
                                    />

                                </div>

                            </div>



                            {/* VALIDATION NOTE */}
                            <div className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-4">

                                <div className="flex items-start gap-3">

                                    <Icon
                                        icon="mdi:information-outline"
                                        width="21"
                                        className="mt-0.5 shrink-0 text-blue-700"
                                    />


                                    <div>

                                        <p className="text-sm font-semibold text-blue-800">
                                            Validation Process
                                        </p>

                                        <p className="mt-1 text-sm leading-6 text-blue-700">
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
                            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">

                                <a
                                    href={
                                        correctingEntry
                                            ? '/staff/submissions'
                                            : selectedTask
                                            ? '/staff/tasks'
                                            : '/staff/dashboard'
                                    }
                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                                >
                                    <Icon
                                        icon="mdi:arrow-left"
                                        width="18"
                                    />

                                    {correctingEntry
                                        ? 'Back to My Submissions'
                                        : selectedTask
                                        ? 'Back to My Tasks'
                                        : 'Cancel'}
                                </a>


                                <button
                                    type="submit"
                                    disabled={
                                        isSubmitting
                                    }
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                                >

                                    {isSubmitting ? (

                                        <>
                                            <Icon
                                                icon="mdi:loading"
                                                width="18"
                                                className="animate-spin"
                                            />

                                            Submitting...
                                        </>

                                    ) : correctingEntry ? (

                                        <>
                                            <Icon
                                                icon="mdi:file-document-refresh-outline"
                                                width="18"
                                            />

                                            Submit Corrected Entry
                                        </>

                                    ) : (

                                        <>
                                            <Icon
                                                icon="mdi:send-outline"
                                                width="18"
                                            />

                                            Submit for Validation
                                        </>

                                    )}

                                </button>

                            </div>

                        </div>

                    </form>


                    {/* QUICK LINK */}
                    <div className="flex flex-col gap-3 rounded-2xl border border-green-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">

                        <div className="flex items-start gap-3">

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">

                                <Icon
                                    icon="mdi:history"
                                    width="21"
                                />

                            </div>


                            <div>

                                <p className="font-semibold text-gray-800">
                                    Need to review an earlier submission?
                                </p>

                                <p className="mt-1 text-sm text-gray-500">
                                    View your complete Planting, Harvest,
                                    and Mortality submission history and validation status.
                                </p>

                            </div>

                        </div>


                        <a
                            href="/staff/submissions"
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-green-50 px-4 py-2.5 text-sm font-semibold text-green-700 transition hover:bg-green-100"
                        >
                            My Submissions

                            <Icon
                                icon="mdi:arrow-right"
                                width="17"
                            />
                        </a>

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
    return `w-full rounded-xl border px-4 py-3 text-sm outline-none transition ${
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

function FormField({
    children,
}) {
    return (
        <div>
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
        <label className="mb-2 block text-sm font-semibold text-gray-700">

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
        <div className="flex items-start gap-3">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">

                <Icon
                    icon={
                        icon
                    }
                    width="19"
                />

            </div>


            <div>

                <h3 className="font-bold text-gray-900">
                    {title}
                </h3>

                <p className="mt-1 text-xs leading-5 text-gray-500">
                    {description}
                </p>

            </div>

        </div>
    )
}