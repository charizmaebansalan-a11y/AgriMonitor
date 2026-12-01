import { router } from '@inertiajs/react'
import { Icon } from '@iconify/react'

import {
    useLayoutEffect,
    useRef,
    useState,
} from 'react'


export default function StaffTasks({
    staff = {},
    tasks = [],
}) {
    const [sidebarOpen, setSidebarOpen] =
        useState(false)

    const [taskFilter, setTaskFilter] =
        useState('All')


    /*
    |--------------------------------------------------------------------------
    | COUNTS
    |--------------------------------------------------------------------------
    */

    const totalTasks =
        tasks.length

    const pendingTasks =
        tasks.filter(
            (task) =>
                task.status ===
                'Pending'
        ).length

    const inProgressTasks =
        tasks.filter(
            (task) =>
                task.status ===
                'In Progress'
        ).length

    const rejectedTasks =
        tasks.filter(
            (task) =>
                task.status ===
                'Rejected'
        ).length

    const completedTasks =
        tasks.filter(
            (task) =>
                task.status ===
                'Done'
        ).length


    /*
    |--------------------------------------------------------------------------
    | FILTER
    |--------------------------------------------------------------------------
    */

    const filteredTasks =
        taskFilter === 'All'
            ? tasks
            : tasks.filter(
                (task) =>
                    task.status ===
                    taskFilter
            )


    /*
    |--------------------------------------------------------------------------
    | HELPERS
    |--------------------------------------------------------------------------
    */

    const categoryColors = {
        Fruit:
            'bg-yellow-100 text-yellow-700 border-yellow-200',

        Vegetable:
            'bg-green-100 text-green-700 border-green-200',

        Seedling:
            'bg-emerald-100 text-emerald-700 border-emerald-200',

        Seeds:
            'bg-amber-100 text-amber-700 border-amber-200',

        'Organic Input':
            'bg-lime-100 text-lime-700 border-lime-200',

        Rubber:
            'bg-stone-100 text-stone-700 border-stone-200',

        'Forage Crop':
            'bg-teal-100 text-teal-700 border-teal-200',

        Coconut:
            'bg-cyan-100 text-cyan-700 border-cyan-200',

        Default:
            'bg-gray-100 text-gray-700 border-gray-200',
    }


    const getInitial =
        (crop) =>
            crop
                ? crop
                    .charAt(0)
                    .toUpperCase()
                : 'T'


    const getStatusStyle =
        (status) => {
            if (
                status ===
                'Pending'
            ) {
                return 'border-amber-100 bg-amber-50 text-amber-700'
            }

            if (
                status ===
                'In Progress'
            ) {
                return 'border-blue-100 bg-blue-50 text-blue-700'
            }

            if (
                status ===
                'Rejected'
            ) {
                return 'border-red-100 bg-red-50 text-red-700'
            }

            return 'border-green-100 bg-green-50 text-green-700'
        }


    const getTaskTypeStyle =
        (type) => {
            if (
                type ===
                'Harvest'
            ) {
                return {
                    icon:
                        'mdi:basket-outline',

                    className:
                        'border-amber-100 bg-amber-50 text-amber-700',
                }
            }

            if (
                type ===
                'Mortality'
            ) {
                return {
                    icon:
                        'mdi:alert-decagram-outline',

                    className:
                        'border-red-100 bg-red-50 text-red-700',
                }
            }

            return {
                icon:
                    'mdi:sprout-outline',

                className:
                    'border-green-100 bg-green-50 text-green-700',
            }
        }

    const roleStyle = (role) => {
    if (role === 'Encoder') {
        return 'border-green-100 bg-green-50 text-green-700'
    }

    return 'border-violet-100 bg-violet-50 text-violet-700'
}


const roleIcon = (role) => {
    return role === 'Encoder'
        ? 'mdi:file-document-edit-outline'
        : 'mdi:account-group-outline'
}


    /*
    |--------------------------------------------------------------------------
    | SIDEBAR
    |--------------------------------------------------------------------------
    */

    const activePage =
        'tasks'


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
                            My Tasks
                        </p>

                    </div>

                </div>



                <section className="space-y-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8 xl:px-10">


                    {/* HERO */}
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7 lg:p-8">

                        <div className="pointer-events-none absolute -right-8 -top-12 opacity-10">

                            <Icon
                                icon="mdi:clipboard-text-outline"
                                className="h-44 w-44 sm:h-52 sm:w-52"
                            />

                        </div>


                        <div className="relative z-10 max-w-3xl">

                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">

                                <Icon
                                    icon="mdi:clipboard-check-outline"
                                    width="17"
                                />

                                Assigned Production Tasks

                            </div>


                            <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
                                My Tasks
                            </h1>


                            <p className="mt-2 max-w-2xl text-sm leading-6 text-green-100 sm:text-base">
                                Review assigned planting,
                                harvest, and mortality tasks,
                                start pending work, and submit
                                required production entries.
                            </p>

                        </div>

                    </div>



                    {/* SUMMARY */}
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">

                        <TaskSummaryCard
                            title="All Tasks"
                            value={
                                totalTasks
                            }
                            icon="mdi:clipboard-list-outline"
                            tone="green"
                        />


                        <TaskSummaryCard
                            title="Pending"
                            value={
                                pendingTasks
                            }
                            icon="mdi:clock-outline"
                            tone="amber"
                        />


                        <TaskSummaryCard
                            title="In Progress"
                            value={
                                inProgressTasks
                            }
                            icon="mdi:progress-clock"
                            tone="blue"
                        />


                        <TaskSummaryCard
                            title="Rejected"
                            value={
                                rejectedTasks
                            }
                            icon="mdi:alert-circle-outline"
                            tone="red"
                        />


                        <TaskSummaryCard
                            title="Done"
                            value={
                                completedTasks
                            }
                            icon="mdi:check-circle-outline"
                            tone="emerald"
                            className="col-span-2 sm:col-span-1"
                        />

                    </div>



                    {/* TASK LIST */}
                    <section className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

                        <div className="border-b border-green-100 bg-gradient-to-r from-green-50 via-white to-white p-4 sm:p-6">

                            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                                <div>

                                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">
                                        Work Queue
                                    </p>

                                    <h2 className="mt-1 text-xl font-bold text-gray-900">
                                        Assigned Task List
                                    </h2>

                                    <p className="mt-1 text-sm leading-6 text-gray-500">
                                        View the status and required action for each assigned production task.
                                    </p>

                                </div>


                                <div className="w-full overflow-x-auto pb-1 lg:w-auto">

                                    <div className="flex min-w-max gap-2">

                                        {[
                                            'All',
                                            'Pending',
                                            'In Progress',
                                            'Rejected',
                                            'Done',
                                        ].map(
                                            (
                                                filter
                                            ) => (

                                                <button
                                                    key={
                                                        filter
                                                    }
                                                    type="button"
                                                    onClick={() =>
                                                        setTaskFilter(
                                                            filter
                                                        )
                                                    }
                                                    className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                                                        taskFilter ===
                                                        filter
                                                            ? 'bg-green-700 text-white shadow-sm'
                                                            : 'bg-gray-100 text-gray-600 hover:bg-green-50 hover:text-green-700'
                                                    }`}
                                                >
                                                    {
                                                        filter
                                                    }
                                                </button>

                                            )
                                        )}

                                    </div>

                                </div>

                            </div>

                        </div>


                        <div className="max-h-[46rem] space-y-3 overflow-y-auto p-4 sm:p-6">

                            {filteredTasks.length >
                            0 ? (

                                filteredTasks.map(
                                    (
                                        task
                                    ) => {
                                        const taskType =
                                            getTaskTypeStyle(
                                                task.task_type
                                            )


                                        return (

                                            <article
                                                key={
                                                    task.id
                                                }
                                                className="rounded-2xl border border-gray-100 p-4 transition hover:border-green-100 hover:bg-green-50/30 sm:p-5"
                                            >

                                                <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">

                                                    {/* DETAILS */}
                                                    <div className="flex min-w-0 items-start gap-3 sm:gap-4">

                                                        <div
                                                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border text-lg font-bold ${
                                                                categoryColors[
                                                                    task.category
                                                                ] ||
                                                                categoryColors.Default
                                                            }`}
                                                        >
                                                            {getInitial(
                                                                task.crop
                                                            )}
                                                        </div>


                                                        <div className="min-w-0">

                                                            <div className="flex flex-wrap items-center gap-2">

                                                                <h3 className="break-words font-bold text-gray-900">
                                                                    {
                                                                        task.title
                                                                    }
                                                                </h3>


                                                                <span
                                                                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${taskType.className}`}
                                                                >
                                                                    <Icon
                                                                        icon={
                                                                            taskType.icon
                                                                        }
                                                                        width="14"
                                                                    />

                                                                    {
                                                                        task.task_type
                                                                    }
                                                                </span>

                                                            </div>


                                                            <p className="mt-1 max-w-3xl break-words text-sm leading-6 text-gray-500">
                                                                {
                                                                    task.description
                                                                }
                                                            </p>


                                                            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-500">

                                                                <span className="inline-flex items-center gap-1">

                                                                    <Icon
                                                                        icon="mdi:sprout-outline"
                                                                        width="15"
                                                                    />

                                                                    Crop:{' '}

                                                                    <strong className="font-semibold text-gray-700">
                                                                        {
                                                                            task.crop
                                                                        }
                                                                    </strong>

                                                                </span>


                                                                <span className="inline-flex items-center gap-1">

                                                                    <Icon
                                                                        icon="mdi:shape-outline"
                                                                        width="15"
                                                                    />

                                                                    Category:{' '}

                                                                    <strong className="font-semibold text-gray-700">
                                                                        {
                                                                            task.category
                                                                        }
                                                                    </strong>

                                                                </span>


                                                                <span className="inline-flex items-center gap-1">

                                                                    <Icon
                                                                        icon="mdi:calendar-outline"
                                                                        width="15"
                                                                    />

                                                                    Due:{' '}

                                                                    <strong className="font-semibold text-gray-700">
                                                                        {
                                                                            task.due_date
                                                                        }
                                                                    </strong>

                                                                </span>


                                                                <span
                                                                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-semibold ${roleStyle(
                                                                        task.assignment_role
                                                                    )}`}
                                                                >

                                                                    <Icon
                                                                        icon={
                                                                            roleIcon(
                                                                                task.assignment_role
                                                                            )
                                                                        }
                                                                        width="14"
                                                                    />

                                                                    {
                                                                        task.assignment_role
                                                                    }

                                                                </span>

                                                            </div>


                                                            {task.remarks && (

                                                                <div className="mt-3 rounded-xl bg-gray-50 px-3 py-2 text-xs leading-5 text-gray-500">

                                                                    <strong className="text-gray-700">
                                                                        Remarks:
                                                                    </strong>{' '}

                                                                    {
                                                                        task.remarks
                                                                    }

                                                                </div>

                                                            )}

                                                        </div>

                                                    </div>



                                                    {/* STATUS + ACTIONS */}
                                                    <div className="flex flex-wrap items-center gap-2 xl:max-w-[310px] xl:justify-end">

                                                        <span
                                                            className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                                                                task.status
                                                            )}`}
                                                        >
                                                            {
                                                                task.status
                                                            }
                                                        </span>


                                                        {/* ENCODER - START */}
                                                        {task.assignment_role ===
                                                            'Encoder' &&
                                                            task.status ===
                                                                'Pending' && (

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        router.post(
                                                                            `/staff/tasks/${task.id}/start`
                                                                        )
                                                                    }
                                                                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                                                                >
                                                                    <Icon
                                                                        icon="mdi:play-outline"
                                                                        width="17"
                                                                    />

                                                                    Start Task
                                                                </button>

                                                            )}


                                                        {/* ENCODER - ENCODE */}
                                                        {task.assignment_role ===
                                                            'Encoder' &&
                                                            task.status ===
                                                                'In Progress' && (

                                                                <a
                                                                    href={`/staff/production-entries?task=${task.id}`}
                                                                    className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-800"
                                                                >
                                                                    <Icon
                                                                        icon="mdi:file-document-edit-outline"
                                                                        width="17"
                                                                    />

                                                                    Encode Entry
                                                                </a>

                                                            )}


                                                        {/* TEAM MEMBER - START */}
                                                        {task.assignment_role ===
                                                            'Team Member' &&
                                                            task.status ===
                                                                'Pending' && (

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        router.post(
                                                                            `/staff/tasks/${task.id}/start`
                                                                        )
                                                                    }
                                                                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                                                                >
                                                                    <Icon
                                                                        icon="mdi:play-outline"
                                                                        width="17"
                                                                    />

                                                                    Start Task
                                                                </button>

                                                            )}


                                                        {/* TEAM MEMBER - COMPLETE */}
                                                        {task.assignment_role ===
                                                            'Team Member' &&
                                                            task.status ===
                                                                'In Progress' && (

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        router.post(
                                                                            `/staff/tasks/${task.id}/complete`
                                                                        )
                                                                    }
                                                                    className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-800"
                                                                >
                                                                    <Icon
                                                                        icon="mdi:check"
                                                                        width="17"
                                                                    />

                                                                    Complete Task
                                                                </button>

                                                            )}


                                                        {/* REJECTED */}
                                                        {task.status ===
                                                            'Rejected' &&
                                                            task.rejected_entry_id && (

                                                                <a
                                                                    href={`/staff/production-entries?correct=${task.rejected_entry_id}`}
                                                                    className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                                                                >
                                                                    <Icon
                                                                        icon="mdi:pencil-outline"
                                                                        width="17"
                                                                    />

                                                                    Correct Entry
                                                                </a>

                                                            )}


                                                        {/* DONE */}
                                                        {task.status ===
                                                            'Done' && (

                                                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-green-50 px-3 py-2 text-xs font-semibold text-green-700">

                                                                <Icon
                                                                    icon="mdi:check-circle-outline"
                                                                    width="16"
                                                                />

                                                                Completed

                                                            </span>

                                                        )}

                                                    </div>

                                                </div>

                                            </article>

                                        )
                                    }
                                )

                            ) : (

                                <div className="py-16 text-center">

                                    <Icon
                                        icon="mdi:clipboard-search-outline"
                                        width="36"
                                        className="mx-auto text-gray-300"
                                    />

                                    <p className="mt-3 font-semibold text-gray-500">
                                        No matching assigned tasks
                                    </p>

                                    <p className="mt-1 text-sm text-gray-400">
                                        Try another task status filter.
                                    </p>

                                </div>

                            )}

                        </div>

                    </section>

                </section>

            </main>

        </div>
    )
}



/*
|--------------------------------------------------------------------------
| TASK SUMMARY CARD
|--------------------------------------------------------------------------
*/

function TaskSummaryCard({
    title,
    value,
    icon,
    tone,
    className = '',
}) {
    const styles = {
        green:
            'bg-green-50 text-green-700',

        amber:
            'bg-amber-50 text-amber-700',

        blue:
            'bg-blue-50 text-blue-700',

        red:
            'bg-red-50 text-red-700',

        emerald:
            'bg-emerald-50 text-emerald-700',
    }


    return (
        <div
            className={`rounded-2xl border border-green-100 bg-white p-4 shadow-sm sm:p-5 ${className}`}
        >

            <div className="flex items-start justify-between gap-3">

                <div>

                    <p className="text-xs font-medium text-gray-500">
                        {title}
                    </p>

                    <p className="mt-2 text-2xl font-bold text-gray-900">
                        {Number(
                            value ??
                            0
                        ).toLocaleString()}
                    </p>

                </div>


                <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        styles[
                            tone
                        ] ||
                        styles.green
                    }`}
                >
                    <Icon
                        icon={
                            icon
                        }
                        width="21"
                    />
                </div>

            </div>

        </div>
    )
}