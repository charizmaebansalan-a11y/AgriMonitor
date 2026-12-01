import {
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from 'react'

import { router } from '@inertiajs/react'
import { Icon } from '@iconify/react'


export default function CropHeadTaskManagement({
    cropHead = {},
    categories = [],
    crops = [],
    staff = [],
    tasks = [],
}) {
    const [sidebarOpen, setSidebarOpen] =
        useState(false)

    const [selectedCategory, setSelectedCategory] =
        useState('')

    const [isSubmitting, setIsSubmitting] =
        useState(false)

    const [successMessage, setSuccessMessage] =
        useState('')

    const [taskToCancel, setTaskToCancel] =
        useState(null)

    const [taskToDelete, setTaskToDelete] =
        useState(null)

    const [editingTask, setEditingTask] =
        useState(null)

    const [editCategory, setEditCategory] =
        useState('')


    const [search, setSearch] =
        useState('')

    const [statusFilter, setStatusFilter] =
        useState('')

    const [typeFilter, setTypeFilter] =
        useState('')


    const [form, setForm] =
        useState({
            crop_id: '',
            task_type: 'Planting',
            due_date: '',
            encoder_id: '',
            team_members: [],
        })


    const [editForm, setEditForm] =
        useState({
            crop_id: '',
            task_type: 'Planting',
            due_date: '',
            encoder_id: '',
            team_members: [],
        })


    const sidebarNavRef =
        useRef(null)


    /*
    |--------------------------------------------------------------------------
    | CREATE FORM OPTIONS
    |--------------------------------------------------------------------------
    */

    const filteredCrops =
        selectedCategory
            ? crops.filter(
                  (crop) =>
                      crop.category ===
                      selectedCategory
              )
            : crops


    const availableTeamMembers =
        staff.filter(
            (person) =>
                String(person.id) !==
                String(
                    form.encoder_id
                )
        )


    /*
    |--------------------------------------------------------------------------
    | EDIT FORM OPTIONS
    |--------------------------------------------------------------------------
    */

    const editFilteredCrops =
        editCategory
            ? crops.filter(
                  (crop) =>
                      crop.category ===
                      editCategory
              )
            : crops


    const editAvailableTeamMembers =
        staff.filter(
            (person) =>
                String(person.id) !==
                String(
                    editForm.encoder_id
                )
        )


    /*
    |--------------------------------------------------------------------------
    | FILTERED TASK RECORDS
    |--------------------------------------------------------------------------
    */

    const filteredTasks =
        useMemo(() => {
            const keyword =
                search
                    .trim()
                    .toLowerCase()

            return tasks.filter(
                (task) => {
                    const matchesSearch =
                        !keyword ||
                        task.crop
                            ?.toLowerCase()
                            .includes(
                                keyword
                            ) ||
                        task.category
                            ?.toLowerCase()
                            .includes(
                                keyword
                            ) ||
                        task.encoder
                            ?.toLowerCase()
                            .includes(
                                keyword
                            ) ||
                        task.task_type
                            ?.toLowerCase()
                            .includes(
                                keyword
                            )

                    const matchesStatus =
                        !statusFilter ||
                        task.status ===
                            statusFilter

                    const matchesType =
                        !typeFilter ||
                        task.task_type ===
                            typeFilter

                    return (
                        matchesSearch &&
                        matchesStatus &&
                        matchesType
                    )
                }
            )
        }, [
            tasks,
            search,
            statusFilter,
            typeFilter,
        ])


    /*
    |--------------------------------------------------------------------------
    | SUMMARY
    |--------------------------------------------------------------------------
    */

    const openTaskCount =
        tasks.filter(
            (task) =>
                task.status === 'Open'
        ).length


    const inProgressTaskCount =
        tasks.filter(
            (task) =>
                task.status ===
                    'In Progress' ||
                task.status ===
                    'For Validation'
        ).length


    const completedTaskCount =
        tasks.filter(
            (task) =>
                task.status ===
                'Completed'
        ).length


    /*
    |--------------------------------------------------------------------------
    | HELPERS
    |--------------------------------------------------------------------------
    */

    const showSuccess =
        (message) => {
            setSuccessMessage(
                message
            )

            setTimeout(
                () => {
                    setSuccessMessage(
                        ''
                    )
                },
                2500
            )
        }


    const resetCreateForm =
        () => {
            setSelectedCategory(
                ''
            )

            setForm({
                crop_id: '',
                task_type:
                    'Planting',
                due_date: '',
                encoder_id: '',
                team_members: [],
            })
        }


    const handleTeamMemberToggle =
        (staffId) => {
            const exists =
                form.team_members.includes(
                    String(staffId)
                )

            setForm({
                ...form,

                team_members:
                    exists
                        ? form.team_members.filter(
                              (
                                  id
                              ) =>
                                  String(
                                      id
                                  ) !==
                                  String(
                                      staffId
                                  )
                          )
                        : [
                              ...form.team_members,
                              String(
                                  staffId
                              ),
                          ],
            })
        }


    const handleEditTeamToggle =
        (staffId) => {
            const exists =
                editForm.team_members.includes(
                    String(staffId)
                )

            setEditForm({
                ...editForm,

                team_members:
                    exists
                        ? editForm.team_members.filter(
                              (
                                  id
                              ) =>
                                  String(
                                      id
                                  ) !==
                                  String(
                                      staffId
                                  )
                          )
                        : [
                              ...editForm.team_members,
                              String(
                                  staffId
                              ),
                          ],
            })
        }


    /*
    |--------------------------------------------------------------------------
    | CREATE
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

            router.post(
                '/crop-head/task-management/create',
                form,
                {
                    preserveScroll:
                        true,

                    onSuccess:
                        () => {
                            showSuccess(
                                'Task created successfully.'
                            )

                            resetCreateForm()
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
    | EDIT
    |--------------------------------------------------------------------------
    */

    const openEditTask =
        (task) => {
            setEditingTask(
                task
            )

            setEditCategory(
                task.category || ''
            )

            setEditForm({
                crop_id:
                    String(
                        task.crop_id ??
                            ''
                    ),

                task_type:
                    task.task_type ||
                    'Planting',

                due_date:
                    task.due_date ||
                    '',

                encoder_id:
                    String(
                        task.encoder_id ??
                            ''
                    ),

                team_members:
                    Array.isArray(
                        task.team_member_ids
                    )
                        ? task.team_member_ids.map(
                              String
                          )
                        : [],
            })
        }


    const closeEditTask =
        () => {
            setEditingTask(
                null
            )

            setEditCategory(
                ''
            )

            setEditForm({
                crop_id: '',
                task_type:
                    'Planting',
                due_date: '',
                encoder_id: '',
                team_members: [],
            })
        }


    const submitEdit =
        (event) => {
            event.preventDefault()

            if (!editingTask) {
                return
            }

            router.patch(
                `/crop-head/task-management/${editingTask.id}`,
                editForm,
                {
                    preserveScroll:
                        true,

                    onSuccess:
                        () => {
                            closeEditTask()

                            showSuccess(
                                'Task updated successfully.'
                            )
                        },
                }
            )
        }


    /*
    |--------------------------------------------------------------------------
    | DELETE
    |--------------------------------------------------------------------------
    */

    const confirmDeleteTask =
        () => {
            if (!taskToDelete) {
                return
            }

            router.delete(
                `/crop-head/task-management/${taskToDelete.id}`,
                {
                    preserveScroll:
                        true,

                    onSuccess:
                        () => {
                            setTaskToDelete(
                                null
                            )

                            showSuccess(
                                'Task deleted successfully.'
                            )
                        },
                }
            )
        }


    /*
    |--------------------------------------------------------------------------
    | TASK TYPE APPEARANCE
    |--------------------------------------------------------------------------
    */

    const taskTypeStyle =
        (taskType) => {
            if (
                taskType ===
                'Harvest'
            ) {
                return {
                    icon:
                        'mdi:basket-outline',

                    badge:
                        'border-amber-200 bg-amber-50 text-amber-700',

                    accent:
                        'bg-amber-500',
                }
            }

            if (
                taskType ===
                'Mortality'
            ) {
                return {
                    icon:
                        'mdi:alert-circle-outline',

                    badge:
                        'border-red-200 bg-red-50 text-red-700',

                    accent:
                        'bg-red-500',
                }
            }

            return {
                icon:
                    'mdi:sprout-outline',

                badge:
                    'border-emerald-200 bg-emerald-50 text-emerald-700',

                accent:
                    'bg-emerald-500',
            }
        }


    const statusStyle =
        (status) => {
            if (
                status ===
                'Completed'
            ) {
                return 'border border-green-200 bg-green-50 text-green-700'
            }

            if (
                status ===
                'Rejected'
            ) {
                return 'border border-red-200 bg-red-50 text-red-700'
            }

            if (
                status ===
                    'In Progress' ||
                status ===
                    'For Validation'
            ) {
                return 'border border-blue-200 bg-blue-50 text-blue-700'
            }

            if (
                status ===
                'Cancelled'
            ) {
                return 'border border-gray-200 bg-gray-100 text-gray-600'
            }

            return 'border border-amber-200 bg-amber-50 text-amber-700'
        }


    const selectedTaskType =
        taskTypeStyle(
            form.task_type
        )


    /*
    |--------------------------------------------------------------------------
    | SIDEBAR
    |--------------------------------------------------------------------------
    */

    const initials =
        cropHead.name
            ?.split(' ')
            .filter(Boolean)
            .map(
                (word) =>
                    word[0]
            )
            .slice(0, 2)
            .join('')
            .toUpperCase() ||
        'CH'


    const activePage =
        'tasks'


    const navClass =
        (page) =>
            `flex items-center gap-3 rounded-xl px-4 py-3 transition ${
                activePage === page
                    ? 'bg-green-600 text-white shadow-md'
                    : 'text-green-100 hover:bg-white/10'
            }`


    useLayoutEffect(() => {
        const nav =
            sidebarNavRef.current

        if (!nav) {
            return
        }

        const storageKey =
            'agrimonitor-crop-head-sidebar-scroll'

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
    }, [])
        return (
        <div className="flex min-h-screen overflow-x-hidden bg-[#f6faf6] text-gray-800">


            {/* SUCCESS */}
            {successMessage && (
                <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/30 px-4">

                    <div className="w-full max-w-[430px] rounded-3xl bg-white p-6 text-center shadow-2xl sm:p-8">

                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600">

                            <Icon
                                icon="mdi:check-circle"
                                width="58"
                            />

                        </div>

                        <h2 className="mt-5 text-2xl font-bold text-green-700">
                            Success
                        </h2>

                        <p className="mt-3 text-gray-600">
                            {successMessage}
                        </p>

                    </div>

                </div>
            )}



            {/* MOBILE OVERLAY */}
            {sidebarOpen && (
                <button
                    type="button"
                    onClick={() =>
                        setSidebarOpen(
                            false
                        )
                    }
                    aria-label="Close navigation menu"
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
                            className="h-12 w-12 shrink-0 object-contain"
                        />

                        <div className="min-w-0">

                            <h1 className="truncate text-2xl font-bold">
                                AgriMonitor
                            </h1>

                            <p className="truncate text-sm text-green-200">
                                Crop Department
                            </p>

                        </div>

                    </div>

                </div>


                <div className="shrink-0 px-5 py-5">

                    <div className="rounded-2xl border border-white/10 bg-white/10 p-4">

                        <div className="flex items-center gap-3">

                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-green-800">
                                {initials}
                            </div>

                            <div className="min-w-0">

                                <h2 className="truncate font-semibold">
                                    {cropHead.name}
                                </h2>

                                <p className="truncate text-xs text-green-200">
                                    {cropHead.email}
                                </p>

                                <p className="mt-1 truncate text-xs text-green-300">
                                    Crop Department Head
                                </p>

                            </div>

                        </div>

                    </div>

                </div>


                <nav
                    ref={
                        sidebarNavRef
                    }
                    onClick={(
                        event
                    ) => {
                        if (
                            event.target.closest(
                                'a'
                            )
                        ) {
                            setSidebarOpen(
                                false
                            )
                        }
                    }}
                    className="min-h-0 flex-1 space-y-2 overflow-y-auto px-5"
                >

                    <p className="mb-3 text-xs uppercase tracking-widest text-green-300">
                        Crop Head Menu
                    </p>


                    <SidebarLink
                        href="/crop-head/dashboard"
                        icon="mdi:view-dashboard-outline"
                        label="Dashboard"
                        className={
                            navClass(
                                'dashboard'
                            )
                        }
                    />

                    <SidebarLink
                        href="/crop-head/staff-accounts"
                        icon="mdi:account-group-outline"
                        label="Staff Account Management"
                        className={
                            navClass(
                                'staff-accounts'
                            )
                        }
                    />

                    <SidebarLink
                        href="/crop-head/validation"
                        icon="mdi:clipboard-check-outline"
                        label="Validation"
                        className={
                            navClass(
                                'validation'
                            )
                        }
                    />

                    <SidebarLink
                        href="/crop-head/task-management"
                        icon="mdi:clipboard-list-outline"
                        label="Task Management"
                        className={
                            navClass(
                                'tasks'
                            )
                        }
                    />

                    <SidebarLink
                        href="/crop-head/inventory-movement"
                        icon="mdi:swap-horizontal"
                        label="Inventory Movement"
                        className={
                            navClass(
                                'inventory'
                            )
                        }
                    />
{/*
                    <SidebarLink
                        href="/crop-head/descriptive-analytics"
                        icon="mdi:chart-box-outline"
                        label="Analytics"
                        className={
                            navClass(
                                'analytics'
                            )
                        }
                    />
*/}
                    <SidebarLink
                        href="/crop-head/reports"
                        icon="mdi:file-chart-outline"
                        label="Reports"
                        className={
                            navClass(
                                'reports'
                            )
                        }
                    />

                    <SidebarLink
                        href="/crop-head/forecast-results"
                        icon="mdi:chart-line"
                        label="Forecast Results"
                        className={
                            navClass(
                                'forecast'
                            )
                        }
                    />

                    <SidebarLink
                        href="/account/settings"
                        icon="mdi:cog-outline"
                        label="Account Settings"
                        className={
                            navClass(
                                'settings'
                            )
                        }
                    />

                </nav>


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


                {/* MOBILE BAR */}
                <div className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-green-100 bg-white/95 px-4 backdrop-blur lg:hidden">

                    <button
                        type="button"
                        onClick={() =>
                            setSidebarOpen(
                                true
                            )
                        }
                        aria-label="Open navigation menu"
                        className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700"
                    >
                        <Icon
                            icon="mdi:menu"
                            width="24"
                        />
                    </button>

                    <img
                        src="/images/agrimonitor-logo.png"
                        alt="AgriMonitor logo"
                        className="h-10 w-10"
                    />

                    <div>
                        <p className="font-semibold">
                            AgriMonitor
                        </p>

                        <p className="text-xs text-gray-500">
                            Task Management
                        </p>
                    </div>

                </div>



                <div className="space-y-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">


                    {/* HERO */}
                    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7">

                        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[38px] border-white/5" />

                        <div className="relative max-w-3xl">

                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">

                                <Icon
                                    icon="mdi:clipboard-list-outline"
                                    width="17"
                                />

                                Field Operations

                            </div>

                            <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
                                Production Task Management
                            </h1>

                            <p className="mt-2 max-w-3xl text-sm leading-6 text-green-100 sm:text-base">
                                Create, review, update,
                                delete, and cancel field
                                production tasks assigned to
                                Crop Department Staff.
                            </p>

                        </div>

                    </section>



                    {/* SUMMARY */}
                    <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">

                        <SummaryCard
                            title="Total Tasks"
                            value={
                                tasks.length
                            }
                            icon="mdi:clipboard-list-outline"
                            iconClass="bg-green-50 text-green-700"
                            valueClass="text-gray-900"
                        />

                        <SummaryCard
                            title="Open"
                            value={
                                openTaskCount
                            }
                            icon="mdi:clock-outline"
                            iconClass="bg-amber-50 text-amber-700"
                            valueClass="text-amber-700"
                        />

                        <SummaryCard
                            title="In Progress"
                            value={
                                inProgressTaskCount
                            }
                            icon="mdi:progress-clock"
                            iconClass="bg-blue-50 text-blue-700"
                            valueClass="text-blue-700"
                        />

                        <SummaryCard
                            title="Completed"
                            value={
                                completedTaskCount
                            }
                            icon="mdi:check-decagram-outline"
                            iconClass="bg-emerald-50 text-emerald-700"
                            valueClass="text-emerald-700"
                        />

                    </section>



                    {/* CREATE */}
                    <section className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

                        <div className="border-b border-green-100 bg-gradient-to-r from-green-50 to-white p-5 sm:p-6">

                            <div className="flex items-center gap-3">

                                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-green-100 text-green-700">
                                    <Icon
                                        icon="mdi:clipboard-plus-outline"
                                        width="24"
                                    />
                                </div>

                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">
                                        Create Production Task
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Assign a planting,
                                        harvest, or mortality
                                        activity.
                                    </p>
                                </div>

                            </div>

                        </div>


                        <form
                            onSubmit={
                                submit
                            }
                            className="space-y-6 p-5 sm:p-6"
                        >

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">


                                <SelectField
                                    label="Crop Category"
                                    value={
                                        selectedCategory
                                    }
                                    onChange={(
                                        event
                                    ) => {
                                        setSelectedCategory(
                                            event
                                                .target
                                                .value
                                        )

                                        setForm({
                                            ...form,
                                            crop_id:
                                                '',
                                        })
                                    }}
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
                                </SelectField>


                                <SelectField
                                    label="Crop"
                                    value={
                                        form.crop_id
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setForm({
                                            ...form,
                                            crop_id:
                                                event
                                                    .target
                                                    .value,
                                        })
                                    }
                                    required
                                >
                                    <option value="">
                                        Select crop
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
                                </SelectField>


                                <SelectField
                                    label="Task Type"
                                    value={
                                        form.task_type
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setForm({
                                            ...form,
                                            task_type:
                                                event
                                                    .target
                                                    .value,
                                        })
                                    }
                                    required
                                >
                                    <option value="Planting">
                                        Planting
                                    </option>

                                    <option value="Harvest">
                                        Harvest
                                    </option>

                                    <option value="Mortality">
                                        Mortality
                                    </option>
                                </SelectField>


                                <InputField
                                    label="Due Date"
                                    type="date"
                                    value={
                                        form.due_date
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setForm({
                                            ...form,
                                            due_date:
                                                event
                                                    .target
                                                    .value,
                                        })
                                    }
                                    required
                                />


                                <SelectField
                                    label="Responsible Encoder"
                                    value={
                                        form.encoder_id
                                    }
                                    onChange={(
                                        event
                                    ) => {
                                        const encoderId =
                                            event
                                                .target
                                                .value

                                        setForm({
                                            ...form,

                                            encoder_id:
                                                encoderId,

                                            team_members:
                                                form.team_members.filter(
                                                    (
                                                        id
                                                    ) =>
                                                        String(
                                                            id
                                                        ) !==
                                                        String(
                                                            encoderId
                                                        )
                                                ),
                                        })
                                    }}
                                    required
                                >

                                    <option value="">
                                        Select encoder
                                    </option>

                                    {staff.map(
                                        (
                                            person
                                        ) => (
                                            <option
                                                key={
                                                    person.id
                                                }
                                                value={
                                                    person.id
                                                }
                                            >
                                                {
                                                    person.name
                                                }
                                            </option>
                                        )
                                    )}

                                </SelectField>

                            </div>


                            {/* ACTIVITY BUTTONS */}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

                                {[
                                    {
                                        name:
                                            'Planting',
                                        icon:
                                            'mdi:sprout-outline',
                                        text:
                                            'Record planting activity.',
                                        className:
                                            'border-emerald-200 bg-emerald-50 text-emerald-700',
                                    },
                                    {
                                        name:
                                            'Harvest',
                                        icon:
                                            'mdi:basket-outline',
                                        text:
                                            'Record harvested crop output.',
                                        className:
                                            'border-amber-200 bg-amber-50 text-amber-700',
                                    },
                                    {
                                        name:
                                            'Mortality',
                                        icon:
                                            'mdi:alert-circle-outline',
                                        text:
                                            'Record crop mortality incidents.',
                                        className:
                                            'border-red-200 bg-red-50 text-red-700',
                                    },
                                ].map(
                                    (
                                        item
                                    ) => (

                                        <button
                                            key={
                                                item.name
                                            }
                                            type="button"
                                            onClick={() =>
                                                setForm({
                                                    ...form,
                                                    task_type:
                                                        item.name,
                                                })
                                            }
                                            className={`rounded-2xl border p-3 text-left transition ${
                                                form.task_type ===
                                                item.name
                                                    ? `${item.className} ring-2 ring-current/10`
                                                    : 'border-gray-100 bg-gray-50 text-gray-600 hover:border-gray-200'
                                            }`}
                                        >

                                            <div className="flex items-center gap-2">

                                                <Icon
                                                    icon={
                                                        item.icon
                                                    }
                                                    width="19"
                                                />

                                                <span className="font-bold">
                                                    {
                                                        item.name
                                                    }
                                                </span>

                                            </div>

                                            <p className="mt-1 text-xs leading-5 opacity-80">
                                                {
                                                    item.text
                                                }
                                            </p>

                                        </button>

                                    )
                                )}

                            </div>



                            {/* TEAM */}
                            <div>

                                <div className="mb-3 flex items-center justify-between">

                                    <div>
                                        <h3 className="font-bold text-gray-900">
                                            Supporting Field Team
                                        </h3>

                                        <p className="mt-1 text-sm text-gray-500">
                                            Optional additional staff members.
                                        </p>
                                    </div>

                                    <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                                        {form.team_members.length}{' '}
                                        selected
                                    </span>

                                </div>


                                {availableTeamMembers.length >
                                0 ? (

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">

                                        {availableTeamMembers.map(
                                            (
                                                person
                                            ) => {

                                                const selected =
                                                    form.team_members.includes(
                                                        String(
                                                            person.id
                                                        )
                                                    )

                                                return (
                                                    <StaffChoice
                                                        key={
                                                            person.id
                                                        }
                                                        person={
                                                            person
                                                        }
                                                        selected={
                                                            selected
                                                        }
                                                        onChange={() =>
                                                            handleTeamMemberToggle(
                                                                person.id
                                                            )
                                                        }
                                                    />
                                                )
                                            }
                                        )}

                                    </div>

                                ) : (

                                    <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
                                        No additional staff members available.
                                    </p>

                                )}

                            </div>


                            <div className="flex justify-end">

                                <button
                                    type="submit"
                                    disabled={
                                        isSubmitting
                                    }
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800 disabled:bg-gray-400 sm:w-auto"
                                >
                                    <Icon
                                        icon={
                                            isSubmitting
                                                ? 'mdi:loading'
                                                : 'mdi:clipboard-plus-outline'
                                        }
                                        width="20"
                                        className={
                                            isSubmitting
                                                ? 'animate-spin'
                                                : ''
                                        }
                                    />

                                    {isSubmitting
                                        ? 'Creating Task...'
                                        : 'Create Task'}
                                </button>

                            </div>

                        </form>

                    </section>
                                        {/* TASK RECORDS */}
                    <section className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

                        <div className="border-b border-green-100 bg-gradient-to-r from-green-50 to-white p-5 sm:p-6">

                            <h2 className="text-xl font-bold text-gray-900">
                                Production Task Records
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Review and manage existing
                                production tasks.
                            </p>

                        </div>


                        {/* FILTERS */}
                        <div className="grid grid-cols-1 gap-3 border-b border-gray-100 p-4 sm:p-5 lg:grid-cols-[1fr_200px_200px_auto]">

                            <div className="relative">

                                <Icon
                                    icon="mdi:magnify"
                                    width="20"
                                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="search"
                                    value={
                                        search
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setSearch(
                                            event
                                                .target
                                                .value
                                        )
                                    }
                                    placeholder="Search crop, category, activity, or encoder..."
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                                />

                            </div>


                            <select
                                value={
                                    typeFilter
                                }
                                onChange={(
                                    event
                                ) =>
                                    setTypeFilter(
                                        event
                                            .target
                                            .value
                                    )
                                }
                                className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                            >
                                <option value="">
                                    All Activities
                                </option>
                                <option value="Planting">
                                    Planting
                                </option>
                                <option value="Harvest">
                                    Harvest
                                </option>
                                <option value="Mortality">
                                    Mortality
                                </option>
                            </select>


                            <select
                                value={
                                    statusFilter
                                }
                                onChange={(
                                    event
                                ) =>
                                    setStatusFilter(
                                        event
                                            .target
                                            .value
                                    )
                                }
                                className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                            >
                                <option value="">
                                    All Statuses
                                </option>
                                <option value="Open">
                                    Open
                                </option>
                                <option value="In Progress">
                                    In Progress
                                </option>
                                <option value="For Validation">
                                    For Validation
                                </option>
                                <option value="Completed">
                                    Completed
                                </option>
                                <option value="Rejected">
                                    Rejected
                                </option>
                                <option value="Cancelled">
                                    Cancelled
                                </option>
                            </select>


                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('')
                                    setTypeFilter('')
                                    setStatusFilter('')
                                }}
                                className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-100"
                            >
                                Reset
                            </button>

                        </div>


                        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 px-5 py-3">

                            <p className="text-sm text-gray-500">
                                Displayed tasks
                            </p>

                            <span className="rounded-lg bg-white px-3 py-1 text-sm font-bold text-green-700 shadow-sm">
                                {filteredTasks.length}
                            </span>

                        </div>


                        {/* TABLE */}
                        <div className="max-h-[42rem] overflow-auto">

                            <table className="w-full min-w-[1200px] text-sm">

                                <thead className="sticky top-0 z-10 bg-[#edf7ef] text-green-900">

                                    <tr>
                                        <th className="px-4 py-3 text-left">
                                            Crop
                                        </th>
                                        <th className="px-4 py-3 text-left">
                                            Category
                                        </th>
                                        <th className="px-4 py-3 text-left">
                                            Activity
                                        </th>
                                        <th className="px-4 py-3 text-left">
                                            Encoder
                                        </th>
                                        <th className="px-4 py-3 text-left">
                                            Field Team
                                        </th>
                                        <th className="px-4 py-3 text-left">
                                            Due Date
                                        </th>
                                        <th className="px-4 py-3 text-left">
                                            Status
                                        </th>
                                        <th className="px-4 py-3 text-center">
                                            Actions
                                        </th>
                                    </tr>

                                </thead>


                                <tbody className="divide-y divide-gray-100">

                                    {filteredTasks.length >
                                    0 ? (

                                        filteredTasks.map(
                                            (
                                                task
                                            ) => {

                                                const type =
                                                    taskTypeStyle(
                                                        task.task_type
                                                    )

                                                return (
                                                    <tr
                                                        key={
                                                            task.id
                                                        }
                                                        className="hover:bg-green-50/30"
                                                    >

                                                        <td className="relative px-4 py-4">

                                                            <span
                                                                className={`absolute bottom-2 left-0 top-2 w-1 rounded-r-full ${type.accent}`}
                                                            />

                                                            <p className="font-semibold text-gray-900">
                                                                {
                                                                    task.crop
                                                                }
                                                            </p>

                                                        </td>

                                                        <td className="px-4 py-4 text-gray-600">
                                                            {
                                                                task.category
                                                            }
                                                        </td>

                                                        <td className="px-4 py-4">

                                                            <span
                                                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${type.badge}`}
                                                            >
                                                                <Icon
                                                                    icon={
                                                                        type.icon
                                                                    }
                                                                    width="15"
                                                                />

                                                                {
                                                                    task.task_type
                                                                }
                                                            </span>

                                                        </td>

                                                        <td className="px-4 py-4 font-medium text-gray-700">
                                                            {
                                                                task.encoder
                                                            }
                                                        </td>

                                                        <td className="px-4 py-4 text-gray-600">

                                                            {task.team_members?.length >
                                                            0
                                                                ? task.team_members.join(
                                                                      ', '
                                                                  )
                                                                : 'None'}

                                                        </td>

                                                        <td className="whitespace-nowrap px-4 py-4 text-gray-700">
                                                            {
                                                                task.due_date
                                                            }
                                                        </td>

                                                        <td className="px-4 py-4">

                                                            <span
                                                                className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                                                                    task.status
                                                                )}`}
                                                            >
                                                                {
                                                                    task.status
                                                                }
                                                            </span>

                                                        </td>

                                                        <td className="px-4 py-4">

                                                            {task.status ===
                                                            'Open' ? (

                                                                <div className="flex justify-center gap-2">

                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            openEditTask(
                                                                                task
                                                                            )
                                                                        }
                                                                        className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                                                                    >
                                                                        Edit
                                                                    </button>

                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setTaskToCancel(
                                                                                task
                                                                            )
                                                                        }
                                                                        className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                                                                    >
                                                                        Cancel
                                                                    </button>

                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setTaskToDelete(
                                                                                task
                                                                            )
                                                                        }
                                                                        className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                                                                    >
                                                                        Delete
                                                                    </button>

                                                                </div>

                                                            ) : (

                                                                <span className="block text-center text-xs text-gray-400">
                                                                    No action
                                                                </span>

                                                            )}

                                                        </td>

                                                    </tr>
                                                )
                                            }
                                        )

                                    ) : (

                                        <tr>
                                            <td
                                                colSpan="8"
                                                className="px-6 py-16 text-center text-gray-400"
                                            >
                                                No production tasks found.
                                            </td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </section>

                </div>

            </main>



            {/* EDIT MODAL */}
            {editingTask && (
                <ModalShell
                    title="Edit Production Task"
                    description="Update this open task before staff begin submitting records."
                    icon="mdi:clipboard-edit-outline"
                    iconClass="bg-blue-50 text-blue-700"
                    onClose={
                        closeEditTask
                    }
                >

                    <form
                        onSubmit={
                            submitEdit
                        }
                        className="space-y-5"
                    >

                        <SelectField
                            label="Crop Category"
                            value={
                                editCategory
                            }
                            onChange={(
                                event
                            ) => {
                                setEditCategory(
                                    event
                                        .target
                                        .value
                                )

                                setEditForm({
                                    ...editForm,
                                    crop_id:
                                        '',
                                })
                            }}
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
                        </SelectField>


                        <SelectField
                            label="Crop"
                            value={
                                editForm.crop_id
                            }
                            onChange={(
                                event
                            ) =>
                                setEditForm({
                                    ...editForm,
                                    crop_id:
                                        event
                                            .target
                                            .value,
                                })
                            }
                            required
                        >
                            <option value="">
                                Select crop
                            </option>

                            {editFilteredCrops.map(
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
                        </SelectField>


                        <SelectField
                            label="Task Type"
                            value={
                                editForm.task_type
                            }
                            onChange={(
                                event
                            ) =>
                                setEditForm({
                                    ...editForm,
                                    task_type:
                                        event
                                            .target
                                            .value,
                                })
                            }
                            required
                        >
                            <option value="Planting">
                                Planting
                            </option>
                            <option value="Harvest">
                                Harvest
                            </option>
                            <option value="Mortality">
                                Mortality
                            </option>
                        </SelectField>


                        <InputField
                            label="Due Date"
                            type="date"
                            value={
                                editForm.due_date
                            }
                            onChange={(
                                event
                            ) =>
                                setEditForm({
                                    ...editForm,
                                    due_date:
                                        event
                                            .target
                                            .value,
                                })
                            }
                            required
                        />


                        <SelectField
                            label="Responsible Encoder"
                            value={
                                editForm.encoder_id
                            }
                            onChange={(
                                event
                            ) => {
                                const encoderId =
                                    event
                                        .target
                                        .value

                                setEditForm({
                                    ...editForm,
                                    encoder_id:
                                        encoderId,

                                    team_members:
                                        editForm.team_members.filter(
                                            (
                                                id
                                            ) =>
                                                String(
                                                    id
                                                ) !==
                                                String(
                                                    encoderId
                                                )
                                        ),
                                })
                            }}
                            required
                        >

                            <option value="">
                                Select encoder
                            </option>

                            {staff.map(
                                (
                                    person
                                ) => (
                                    <option
                                        key={
                                            person.id
                                        }
                                        value={
                                            person.id
                                        }
                                    >
                                        {
                                            person.name
                                        }
                                    </option>
                                )
                            )}

                        </SelectField>


                        <div>

                            <p className="mb-3 text-sm font-semibold text-gray-700">
                                Supporting Field Team
                            </p>

                            <div className="grid max-h-56 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">

                                {editAvailableTeamMembers.map(
                                    (
                                        person
                                    ) => (
                                        <StaffChoice
                                            key={
                                                person.id
                                            }
                                            person={
                                                person
                                            }
                                            selected={
                                                editForm.team_members.includes(
                                                    String(
                                                        person.id
                                                    )
                                                )
                                            }
                                            onChange={() =>
                                                handleEditTeamToggle(
                                                    person.id
                                                )
                                            }
                                        />
                                    )
                                )}

                            </div>

                        </div>


                        <ModalActions
                            onCancel={
                                closeEditTask
                            }
                            submitText="Save Changes"
                        />

                    </form>

                </ModalShell>
            )}



            {/* CANCEL */}
            {taskToCancel && (
                <ConfirmationModal
                    title="Cancel Production Task?"
                    description={`This will cancel the ${taskToCancel.task_type} task for ${taskToCancel.crop}. The record will remain in task history.`}
                    icon="mdi:close-circle-outline"
                    buttonText="Yes, Cancel Task"
                    buttonClass="bg-amber-600 hover:bg-amber-700"
                    onCancel={() =>
                        setTaskToCancel(
                            null
                        )
                    }
                    onConfirm={() =>
                        router.post(
                            `/crop-head/task-management/${taskToCancel.id}/cancel`,
                            {},
                            {
                                preserveScroll:
                                    true,

                                onSuccess:
                                    () => {
                                        setTaskToCancel(
                                            null
                                        )

                                        showSuccess(
                                            'Task cancelled successfully.'
                                        )
                                    },
                            }
                        )
                    }
                />
            )}



            {/* DELETE */}
            {taskToDelete && (
                <ConfirmationModal
                    title="Delete Production Task?"
                    description={`This will permanently delete the open ${taskToDelete.task_type} task for ${taskToDelete.crop}. Use Cancel instead if you want to keep the task in the historical record.`}
                    icon="mdi:trash-can-outline"
                    buttonText="Yes, Delete Task"
                    buttonClass="bg-red-600 hover:bg-red-700"
                    onCancel={() =>
                        setTaskToDelete(
                            null
                        )
                    }
                    onConfirm={
                        confirmDeleteTask
                    }
                />
            )}

        </div>
    )
}



function SidebarLink({
    href,
    icon,
    label,
    className,
}) {
    return (
        <a
            href={href}
            className={className}
        >
            <Icon
                icon={icon}
                width="21"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                {label}
            </span>
        </a>
    )
}



function SummaryCard({
    title,
    value,
    icon,
    iconClass,
    valueClass,
}) {
    return (
        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">

            <div className="flex items-center justify-between gap-3">

                <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        {title}
                    </p>

                    <p className={`mt-1 text-2xl font-bold ${valueClass}`}>
                        {value}
                    </p>
                </div>

                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClass}`}>
                    <Icon
                        icon={icon}
                        width="23"
                    />
                </div>

            </div>

        </div>
    )
}



function SelectField({
    label,
    children,
    ...props
}) {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                {label}
            </label>

            <select
                {...props}
                className="w-full rounded-xl border border-gray-200 bg-[#fbfdfb] px-3 py-3 text-sm outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
            >
                {children}
            </select>
        </div>
    )
}



function InputField({
    label,
    ...props
}) {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                {label}
            </label>

            <input
                {...props}
                className="w-full rounded-xl border border-gray-200 bg-[#fbfdfb] px-3 py-3 text-sm outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
            />
        </div>
    )
}



function StaffChoice({
    person,
    selected,
    onChange,
}) {
    return (
        <label
            className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                selected
                    ? 'border-violet-300 bg-violet-50'
                    : 'border-gray-200 bg-white hover:bg-gray-50'
            }`}
        >

            <input
                type="checkbox"
                checked={
                    selected
                }
                onChange={
                    onChange
                }
                className="h-4 w-4 accent-violet-600"
            />

            <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-800">
                    {person.name}
                </p>

                <p className="truncate text-xs text-gray-400">
                    {person.email}
                </p>
            </div>

        </label>
    )
}



function ModalShell({
    title,
    description,
    icon,
    iconClass,
    onClose,
    children,
}) {
    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/45 px-4 py-6">

            <div className="my-auto w-full max-w-xl rounded-3xl bg-white p-5 shadow-2xl sm:p-6">

                <div className="mb-6 flex items-start justify-between gap-4">

                    <div className="flex items-start gap-3">

                        <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${iconClass}`}>
                            <Icon
                                icon={icon}
                                width="24"
                            />
                        </div>

                        <div>
                            <h2 className="text-xl font-bold text-gray-900">
                                {title}
                            </h2>

                            <p className="mt-1 text-sm leading-6 text-gray-500">
                                {description}
                            </p>
                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={
                            onClose
                        }
                        className="rounded-xl p-2 text-gray-400 hover:bg-gray-100"
                    >
                        <Icon
                            icon="mdi:close"
                            width="22"
                        />
                    </button>

                </div>

                {children}

            </div>

        </div>
    )
}



function ModalActions({
    onCancel,
    submitText,
}) {
    return (
        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">

            <button
                type="button"
                onClick={
                    onCancel
                }
                className="rounded-xl bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200"
            >
                Cancel
            </button>

            <button
                type="submit"
                className="rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
            >
                {submitText}
            </button>

        </div>
    )
}



function ConfirmationModal({
    title,
    description,
    icon,
    buttonText,
    buttonClass,
    onCancel,
    onConfirm,
}) {
    return (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/45 px-4 py-6">

            <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                    <Icon
                        icon={icon}
                        width="26"
                    />
                </div>

                <h2 className="mt-4 text-xl font-bold text-gray-900">
                    {title}
                </h2>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                    {description}
                </p>

                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                    <button
                        type="button"
                        onClick={
                            onCancel
                        }
                        className="rounded-xl bg-gray-100 px-5 py-2.5 font-semibold text-gray-700 hover:bg-gray-200"
                    >
                        Keep Task
                    </button>

                    <button
                        type="button"
                        onClick={
                            onConfirm
                        }
                        className={`rounded-xl px-5 py-2.5 font-semibold text-white transition ${buttonClass}`}
                    >
                        {buttonText}
                    </button>

                </div>

            </div>

        </div>
    )
}