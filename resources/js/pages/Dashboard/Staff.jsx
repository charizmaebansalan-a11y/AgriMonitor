import { Icon } from '@iconify/react'
import { router, Link } from '@inertiajs/react'
import { useState } from 'react'

import ManagementSidebar from '../../components/ManagementSidebar'
import { staffMenu } from '../../components/managementMenus'

export default function Staff({
    staff = {},
    taskCounts = {},
    tasks = [],
    workSummary = {},
}) {
    const [taskFilter, setTaskFilter] = useState('All')
    const [sidebarOpen, setSidebarOpen] = useState(false)

    const getGreeting = () => {
        const hour = new Date().getHours()

        if (hour < 12) {
            return 'Good morning'
        }

        if (hour < 18) {
            return 'Good afternoon'
        }

        return 'Good evening'
    }

    const currentDate = new Date().toLocaleDateString(
        undefined,
        {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        }
    )

    const filteredTasks =
        taskFilter === 'All'
            ? tasks
            : tasks.filter(
                  (task) => task.status === taskFilter
              )

    const categoryColors = {
        Fruit: 'bg-yellow-100 text-yellow-700 border-yellow-200',
        Vegetable: 'bg-green-100 text-green-700 border-green-200',
        Seedling: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        Seeds: 'bg-amber-100 text-amber-700 border-amber-200',
        'Organic Input': 'bg-lime-100 text-lime-700 border-lime-200',
        Rubber: 'bg-stone-100 text-stone-700 border-stone-200',
        'Forage Crop': 'bg-teal-100 text-teal-700 border-teal-200',
        Coconut: 'bg-cyan-100 text-cyan-700 border-cyan-200',
        Default: 'bg-gray-100 text-gray-700 border-gray-200',
    }

    const getCropAvatar = (crop) => {
        return crop
            ? crop.charAt(0).toUpperCase()
            : '?'
    }

    const getStatusStyle = (status) => {
        if (status === 'Pending') {
            return 'border border-amber-100 bg-amber-50 text-amber-700'
        }

        if (status === 'In Progress') {
            return 'border border-blue-100 bg-blue-50 text-blue-700'
        }

        if (status === 'Rejected') {
            return 'border border-red-100 bg-red-50 text-red-700'
        }

        return 'border border-green-100 bg-green-50 text-green-700'
    }

    const getTaskTypeStyle = (type) => {
        if (type === 'Harvest') {
            return {
                icon: 'mdi:basket-outline',
                className:
                    'bg-amber-50 text-amber-700 border-amber-100',
            }
        }

        if (type === 'Mortality') {
            return {
                icon: 'mdi:alert-decagram-outline',
                className:
                    'bg-red-50 text-red-700 border-red-100',
            }
        }

        return {
            icon: 'mdi:sprout-outline',
            className:
                'bg-emerald-50 text-emerald-700 border-emerald-100',
        }
    }

    const getReminder = () => {
        if (Number(taskCounts.rejected ?? 0) > 0) {
            return {
                title: 'Correction Required',
                message:
                    Number(taskCounts.rejected) === 1
                        ? 'You have 1 rejected production entry that requires correction.'
                        : `You have ${taskCounts.rejected} rejected production entries that require correction.`,
                icon: 'mdi:alert-circle-outline',
                wrapper: 'border-red-100 bg-red-50',
                iconBox: 'bg-red-100 text-red-700',
                titleColor: 'text-red-800',
                messageColor: 'text-red-700',
            }
        }

        if (Number(taskCounts.toEncode ?? 0) > 0) {
            return {
                title: 'Pending Work',
                message: `You have ${taskCounts.toEncode} assigned task(s) waiting to be started or encoded.`,
                icon: 'mdi:clipboard-clock-outline',
                wrapper: 'border-amber-100 bg-amber-50',
                iconBox: 'bg-amber-100 text-amber-700',
                titleColor: 'text-amber-800',
                messageColor: 'text-amber-700',
            }
        }

        if (Number(taskCounts.inProgress ?? 0) > 0) {
            return {
                title: 'Tasks In Progress',
                message: `You currently have ${taskCounts.inProgress} task(s) in progress.`,
                icon: 'mdi:progress-clock',
                wrapper: 'border-blue-100 bg-blue-50',
                iconBox: 'bg-blue-100 text-blue-700',
                titleColor: 'text-blue-800',
                messageColor: 'text-blue-700',
            }
        }

        return {
            title: 'Work Queue Updated',
            message:
                'There are no pending tasks requiring immediate action.',
            icon: 'mdi:check-circle-outline',
            wrapper: 'border-green-100 bg-green-50',
            iconBox: 'bg-green-100 text-green-700',
            titleColor: 'text-green-800',
            messageColor: 'text-green-700',
        }
    }

    const reminder = getReminder()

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
                activePage="dashboard"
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
                        <Icon icon="mdi:menu" width="25" />
                    </button>

                    <img
                        src="/images/agrimonitor-logo.png"
                        alt="AgriMonitor logo"
                        className="h-10 w-10 shrink-0 object-contain drop-shadow-sm"
                    />

                    <div className="min-w-0">

                        <p className="truncate text-sm font-semibold text-gray-800">
                            AgriMonitor
                        </p>

                        <p className="truncate text-xs text-gray-500">
                            Staff Dashboard
                        </p>

                    </div>

                </div>

                <section className="w-full min-w-0 space-y-6 px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8 xl:px-10">

                    {/* HERO */}
                    <div className="relative min-w-0 overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-4 text-white shadow-lg sm:p-7 lg:p-8">

                        <div className="pointer-events-none absolute -right-12 -top-14 opacity-10">
                            <Icon
                                icon="mdi:account-hard-hat-outline"
                                className="h-48 w-48 sm:h-56 sm:w-56"
                            />
                        </div>

                        <div className="relative z-10 flex min-w-0 flex-col gap-6 2xl:flex-row 2xl:items-center 2xl:justify-between">

                            <div className="min-w-0 max-w-2xl">

                                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">

                                    <Icon
                                        icon="mdi:view-dashboard-outline"
                                        width="17"
                                        className="shrink-0"
                                    />

                                    Department Staff

                                </div>

                                <h1 className="mt-4 break-words text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">
                                    {getGreeting()},{' '}
                                    {staff.name || 'Staff'}
                                </h1>

                                <p className="mt-3 max-w-2xl text-sm leading-6 text-green-100 sm:text-base">
                                    Review your assigned production tasks,
                                    submit planting, harvest, mortality
                                    records, and monitor your recent work.
                                </p>

                                <div className="mt-5 inline-flex max-w-full items-center gap-2 rounded-xl bg-black/10 px-3 py-2 text-xs font-medium text-green-50 sm:text-sm">

                                    <Icon
                                        icon="mdi:calendar-outline"
                                        width="17"
                                        className="shrink-0"
                                    />

                                    <span className="min-w-0 break-words">
                                        {currentDate}
                                    </span>

                                </div>

                            </div>

                            <div className="grid w-full min-w-0 grid-cols-2 gap-3 2xl:w-auto 2xl:min-w-[330px]">

                                <div className="min-w-0 rounded-2xl bg-white/10 p-3 ring-1 ring-white/10 sm:p-4">

                                    <p className="break-words text-xs text-green-200">
                                        Assigned Tasks
                                    </p>

                                    <p className="mt-2 break-words text-xl font-bold sm:text-2xl">
                                        {Number(
                                            taskCounts.assigned ?? 0
                                        ).toLocaleString()}
                                    </p>

                                </div>

                                <div className="min-w-0 rounded-2xl bg-white/10 p-3 ring-1 ring-white/10 sm:p-4">

                                    <p className="break-words text-xs text-green-200">
                                        My Submissions
                                    </p>

                                    <p className="mt-2 break-words text-xl font-bold sm:text-2xl">
                                        {Number(
                                            (workSummary.plantingSubmitted ?? 0) +
                                            (workSummary.harvestSubmitted ?? 0) +
                                            (workSummary.mortalitySubmitted ?? 0)
                                        ).toLocaleString()}
                                    </p>

                                </div>

                            </div>

                        </div>

                    </div>

                    {/* REMINDER */}
                    <div className={`flex min-w-0 items-start gap-3 rounded-2xl border p-4 sm:gap-4 sm:p-5 ${reminder.wrapper}`}>

                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${reminder.iconBox}`}>

                            <Icon
                                icon={reminder.icon}
                                width="24"
                            />

                        </div>

                        <div className="min-w-0 flex-1">

                            <h3 className={`break-words font-semibold ${reminder.titleColor}`}>
                                {reminder.title}
                            </h3>

                            <p className={`mt-1 break-words text-sm leading-6 ${reminder.messageColor}`}>
                                {reminder.message}
                            </p>

                        </div>

                    </div>

                    {/* TASK SUMMARY */}
                    <div className="grid min-w-0 grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-5">

                        <DashboardCard
                            title="Assigned"
                            value={taskCounts.assigned ?? 0}
                            icon="mdi:clipboard-list-outline"
                            tone="green"
                        />

                        <DashboardCard
                            title="To Encode"
                            value={taskCounts.toEncode ?? 0}
                            icon="mdi:file-document-edit-outline"
                            tone="amber"
                        />

                        <DashboardCard
                            title="In Progress"
                            value={taskCounts.inProgress ?? 0}
                            icon="mdi:progress-clock"
                            tone="blue"
                        />

                        <DashboardCard
                            title="Completed Today"
                            value={taskCounts.completedToday ?? 0}
                            icon="mdi:check-circle-outline"
                            tone="emerald"
                        />

                        <DashboardCard
                            title="Rejected"
                            value={taskCounts.rejected ?? 0}
                            icon="mdi:alert-circle-outline"
                            tone="red"
                            className="min-[360px]:col-span-2 xl:col-span-1"
                        />

                    </div>

                    {/* MAIN GRID */}
                    <div className="grid w-full min-w-0 grid-cols-1 gap-6 2xl:grid-cols-3">

                        {/* ASSIGNED TASKS */}
                        <div className="min-w-0 overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm 2xl:col-span-2">

                            <div className="border-b border-green-100 bg-gradient-to-r from-green-50 via-white to-white p-4 sm:p-6">

                                <div className="flex min-w-0 flex-col gap-4">

                                    <div className="min-w-0">

                                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">
                                            Assigned Work
                                        </p>

                                        <h2 className="mt-1 break-words text-xl font-bold text-gray-900">
                                            Recent Production Tasks
                                        </h2>

                                        <p className="mt-1 text-sm leading-6 text-gray-500">
                                            View and continue your assigned crop production tasks.
                                        </p>

                                    </div>

                                    <div className="w-full min-w-0 max-w-full overflow-x-auto pb-1">

                                        <div className="flex min-w-max gap-2">

                                            {[
                                                'All',
                                                'Pending',
                                                'In Progress',
                                                'Rejected',
                                                'Done',
                                            ].map((filter) => (

                                                <button
                                                    key={filter}
                                                    type="button"
                                                    onClick={() =>
                                                        setTaskFilter(filter)
                                                    }
                                                    className={`min-h-10 shrink-0 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium transition ${
                                                        taskFilter === filter
                                                            ? 'bg-green-700 text-white'
                                                            : 'bg-gray-100 text-gray-600 hover:bg-green-50 hover:text-green-700'
                                                    }`}
                                                >
                                                    {filter}
                                                </button>

                                            ))}

                                        </div>

                                    </div>

                                </div>

                            </div>

                            <div className="max-h-[40rem] min-w-0 space-y-3 overflow-y-auto p-3 sm:p-6">

                                {filteredTasks.length > 0 ? (

                                    filteredTasks.map((task) => {
                                        const taskType =
                                            getTaskTypeStyle(task.task_type)

                                        return (
                                            <div
                                                key={task.id}
                                                className="min-w-0 rounded-2xl border border-gray-100 p-3 transition hover:border-green-100 hover:bg-green-50/40 sm:p-4"
                                            >

                                                <div className="flex min-w-0 flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">

                                                    <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-4">

                                                        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border text-base font-bold sm:h-12 sm:w-12 ${
                                                            categoryColors[task.category] ||
                                                            categoryColors.Default
                                                        }`}>
                                                            {getCropAvatar(task.crop)}
                                                        </div>

                                                        <div className="min-w-0 flex-1">

                                                            <div className="flex min-w-0 flex-wrap items-center gap-2">

                                                                <h3 className="min-w-0 break-words font-semibold text-gray-900">
                                                                    {task.title}
                                                                </h3>

                                                                <span className={`inline-flex max-w-full items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${taskType.className}`}>

                                                                    <Icon
                                                                        icon={taskType.icon}
                                                                        width="14"
                                                                        className="shrink-0"
                                                                    />

                                                                    {task.task_type}

                                                                </span>

                                                            </div>

                                                            <p className="mt-1 break-words text-sm leading-5 text-gray-500">
                                                                {task.description}
                                                            </p>

                                                            <div className="mt-2 flex min-w-0 flex-wrap gap-x-4 gap-y-1 break-words text-xs text-gray-400">

                                                                <span className="min-w-0">
                                                                    Crop:{' '}
                                                                    <strong className="font-medium text-gray-600">
                                                                        {task.crop}
                                                                    </strong>
                                                                </span>

                                                                <span className="min-w-0">
                                                                    Due:{' '}
                                                                    <strong className="font-medium text-gray-600">
                                                                        {task.due}
                                                                    </strong>
                                                                </span>

                                                                <span className="min-w-0">
                                                                    Role:{' '}
                                                                    <strong className="font-medium text-gray-600">
                                                                        {task.assignment_role}
                                                                    </strong>
                                                                </span>

                                                            </div>

                                                        </div>

                                                    </div>

                                                    <div className="flex min-w-0 flex-wrap items-center gap-2 xl:justify-end">

                                                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(task.status)}`}>
                                                            {task.status}
                                                        </span>

                                                        {task.assignment_role === 'Encoder' &&
                                                            task.status === 'Pending' && (

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        router.post(
                                                                            `/staff/tasks/${task.id}/start`
                                                                        )
                                                                    }
                                                                    className="min-h-11 w-full rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
                                                                >
                                                                    Start Task
                                                                </button>

                                                            )}

                                                        {task.assignment_role === 'Encoder' &&
                                                            task.status === 'In Progress' && (

                                                                <Link
                                                                    href={`/staff/production-entries?task=${task.id}`}
                                                                    className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-green-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-800 sm:w-auto"
                                                                >
                                                                    Encode Entry
                                                                </Link>

                                                            )}

                                                        {task.assignment_role === 'Team Member' &&
                                                            task.status === 'Pending' && (

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        router.post(
                                                                            `/staff/tasks/${task.id}/start`
                                                                        )
                                                                    }
                                                                    className="min-h-11 w-full rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
                                                                >
                                                                    Start Task
                                                                </button>

                                                            )}

                                                        {task.assignment_role === 'Team Member' &&
                                                            task.status === 'In Progress' && (

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        router.post(
                                                                            `/staff/tasks/${task.id}/complete`
                                                                        )
                                                                    }
                                                                    className="min-h-11 w-full rounded-xl bg-green-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-800 sm:w-auto"
                                                                >
                                                                    Complete Task
                                                                </button>

                                                            )}

                                                        {task.status === 'Rejected' &&
                                                            task.rejected_entry_id && (

                                                                <Link
                                                                    href={`/staff/production-entries?correct=${task.rejected_entry_id}`}
                                                                    className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 sm:w-auto"
                                                                >
                                                                    Correct Entry
                                                                </Link>

                                                            )}

                                                    </div>

                                                </div>

                                            </div>
                                        )
                                    })

                                ) : (

                                    <div className="py-14 text-center">

                                        <Icon
                                            icon="mdi:clipboard-search-outline"
                                            width="34"
                                            className="mx-auto text-gray-300"
                                        />

                                        <p className="mt-3 font-medium text-gray-500">
                                            No matching tasks found.
                                        </p>

                                    </div>

                                )}

                            </div>

                            <div className="border-t border-gray-100 p-4 text-right sm:p-5">

                                <Link
                                    href="/staff/tasks"
                                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-green-50 px-4 py-2.5 text-sm font-semibold text-green-700 transition hover:bg-green-100 sm:w-auto"
                                >

                                    View All Tasks

                                    <Icon
                                        icon="mdi:arrow-right"
                                        width="17"
                                        className="shrink-0"
                                    />

                                </Link>

                            </div>

                        </div>

                        {/* RIGHT SIDE */}
                        <div className="w-full min-w-0 space-y-6">

                            {/* SUBMISSION SUMMARY */}
                            <div className="min-w-0 overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">

                                <div className="border-b border-green-100 bg-green-50/60 p-4 sm:p-5">

                                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">
                                        Production Records
                                    </p>

                                    <h2 className="mt-1 break-words text-lg font-bold text-gray-900">
                                        My Submission Summary
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Production records you have submitted.
                                    </p>

                                </div>

                                <div className="min-w-0 space-y-3 p-4 sm:p-5">

                                    <SubmissionRow
                                        icon="mdi:sprout-outline"
                                        label="Planting"
                                        value={workSummary.plantingSubmitted ?? 0}
                                        tone="green"
                                    />

                                    <SubmissionRow
                                        icon="mdi:basket-outline"
                                        label="Harvest"
                                        value={workSummary.harvestSubmitted ?? 0}
                                        tone="amber"
                                    />

                                    <SubmissionRow
                                        icon="mdi:alert-decagram-outline"
                                        label="Mortality"
                                        value={workSummary.mortalitySubmitted ?? 0}
                                        tone="red"
                                    />

                                </div>

                                <div className="border-t border-gray-100 p-4">

                                    <Link
                                        href="/staff/submissions"
                                        className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-green-800"
                                    >

                                        <Icon
                                            icon="mdi:history"
                                            width="18"
                                            className="shrink-0"
                                        />

                                        View My Submissions

                                    </Link>

                                </div>

                            </div>

                            {/* VALIDATION SUMMARY */}
                            <div className="min-w-0 overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">

                                <div className="border-b border-gray-100 p-4 sm:p-5">

                                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">
                                        Validation Status
                                    </p>

                                    <h2 className="mt-1 break-words text-lg font-bold text-gray-900">
                                        Submission Status
                                    </h2>

                                </div>

                                <div className="grid min-w-0 grid-cols-1 gap-2 p-4 min-[360px]:grid-cols-3 sm:gap-3 sm:p-5">

                                    <StatusMiniCard
                                        label="Pending"
                                        value={workSummary.pendingValidation ?? 0}
                                        className="bg-amber-50 text-amber-700"
                                    />

                                    <StatusMiniCard
                                        label="Validated"
                                        value={workSummary.validated ?? 0}
                                        className="bg-green-50 text-green-700"
                                    />

                                    <StatusMiniCard
                                        label="Rejected"
                                        value={workSummary.rejected ?? 0}
                                        className="bg-red-50 text-red-700"
                                    />

                                </div>

                            </div>

                        </div>

                    </div>

                </section>

            </main>

        </div>
    )
}

/*
|--------------------------------------------------------------------------
| DASHBOARD CARD
|--------------------------------------------------------------------------
*/

function DashboardCard({
    title,
    value,
    icon,
    tone,
    className = '',
}) {
    const styles = {
        green: 'bg-green-50 text-green-700',
        amber: 'bg-amber-50 text-amber-700',
        blue: 'bg-blue-50 text-blue-700',
        emerald: 'bg-emerald-50 text-emerald-700',
        red: 'bg-red-50 text-red-700',
    }

    return (
        <div className={`w-full min-w-0 rounded-2xl border border-green-100 bg-white p-3 shadow-sm sm:p-5 ${className}`}>

            <div className="flex min-w-0 items-start justify-between gap-2 sm:gap-3">

                <div className="min-w-0 flex-1">

                    <p className="break-words text-xs font-medium text-gray-500">
                        {title}
                    </p>

                    <p className="mt-2 break-words text-xl font-bold text-gray-900 sm:text-2xl">
                        {Number(value ?? 0).toLocaleString()}
                    </p>

                </div>

                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 ${
                    styles[tone] || styles.green
                }`}>

                    <Icon
                        icon={icon}
                        width="21"
                    />

                </div>

            </div>

        </div>
    )
}

/*
|--------------------------------------------------------------------------
| SUBMISSION ROW
|--------------------------------------------------------------------------
*/

function SubmissionRow({
    icon,
    label,
    value,
    tone,
}) {
    const styles = {
        green: 'bg-green-50 text-green-700',
        amber: 'bg-amber-50 text-amber-700',
        red: 'bg-red-50 text-red-700',
    }

    return (
        <div className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-gray-100 p-3">

            <div className="flex min-w-0 items-center gap-3">

                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${styles[tone]}`}>

                    <Icon
                        icon={icon}
                        width="19"
                    />

                </div>

                <span className="min-w-0 break-words text-sm font-medium text-gray-700">
                    {label}
                </span>

            </div>

            <span className="min-w-0 break-words text-right font-bold text-gray-900">
                {Number(value ?? 0).toLocaleString()}
            </span>

        </div>
    )
}

/*
|--------------------------------------------------------------------------
| STATUS MINI CARD
|--------------------------------------------------------------------------
*/

function StatusMiniCard({
    label,
    value,
    className,
}) {
    return (
        <div className={`min-w-0 rounded-2xl p-2 text-center sm:p-3 ${className}`}>

            <p className="break-words text-lg font-bold sm:text-xl">
                {Number(value ?? 0).toLocaleString()}
            </p>

            <p className="mt-1 break-words text-[11px] font-medium">
                {label}
            </p>

        </div>
    )
}