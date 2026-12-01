import { Icon } from '@iconify/react'
import {
    Head,
    useForm,
    usePage,
} from '@inertiajs/react'
import { useMemo, useState } from 'react'

import ManagementLayout from '../../components/ManagementLayout'

const cropHeadMenu = [
    {
        page: 'dashboard',
        label: 'Dashboard',
        href: '/crop-head/dashboard',
        icon: 'mdi:view-dashboard-outline',
    },
    {
        page: 'staff-accounts',
        label: 'Staff Account Management',
        href: '/crop-head/staff-accounts',
        icon: 'mdi:account-group-outline',
    },
    {
        page: 'validation',
        label: 'Validation',
        href: '/crop-head/validation',
        icon: 'mdi:clipboard-check-outline',
    },
    {
        page: 'tasks',
        label: 'Task Management',
        href: '/crop-head/task-management',
        icon: 'mdi:clipboard-list-outline',
    },
    {
        page: 'inventory',
        label: 'Inventory Movement',
        href: '/crop-head/inventory-movement',
        icon: 'mdi:swap-horizontal',
    },
   /*
    {
        page: 'analytics',
        label: 'Analytics',
        href: '/crop-head/descriptive-analytics',
        icon: 'mdi:chart-box-outline',
    },*/
    
    {
        page: 'reports',
        label: 'Reports',
        href: '/crop-head/reports',
        icon: 'mdi:file-chart-outline',
    },
    {
        page: 'forecast',
        label: 'Forecast Results',
        href: '/crop-head/forecast-results',
        icon: 'mdi:chart-line',
    },
]


export default function CropHeadStaffManagement({
    cropHead = {},
    staffAccounts = [],
}) {
    const {
        flash = {},
        errors = {},
    } = usePage().props


    const [search, setSearch] =
        useState('')

    const [statusFilter, setStatusFilter] =
        useState('')

    const [showCreateModal, setShowCreateModal] =
        useState(false)

    const [editingStaff, setEditingStaff] =
        useState(null)

    const [resettingStaff, setResettingStaff] =
        useState(null)

    const [statusStaff, setStatusStaff] =
        useState(null)

    const [showCreatePassword, setShowCreatePassword] =
        useState(false)

    const [showResetPassword, setShowResetPassword] =
        useState(false)


    const createStaffForm = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    })


    const editStaffForm = useForm({
        name: '',
        email: '',
    })


    const resetStaffPasswordForm = useForm({
        password: '',
        password_confirmation: '',
    })


    const staffStatusForm =
        useForm({})


    const filteredStaffAccounts =
        useMemo(() => {
            const keyword =
                search
                    .trim()
                    .toLowerCase()

            return staffAccounts.filter(
                (staff) => {
                    const matchesSearch =
                        !keyword ||
                        staff.name
                            ?.toLowerCase()
                            .includes(
                                keyword
                            ) ||
                        staff.email
                            ?.toLowerCase()
                            .includes(
                                keyword
                            )

                    const matchesStatus =
                        !statusFilter ||
                        (
                            statusFilter ===
                            'active' &&
                            staff.is_active
                        ) ||
                        (
                            statusFilter ===
                            'inactive' &&
                            !staff.is_active
                        )

                    return (
                        matchesSearch &&
                        matchesStatus
                    )
                }
            )
        }, [
            staffAccounts,
            search,
            statusFilter,
        ])


    const openCreateModal =
        () => {
            createStaffForm.reset()
            createStaffForm.clearErrors()

            setShowCreatePassword(
                false
            )

            setShowCreateModal(
                true
            )
        }


    const closeCreateModal =
        () => {
            setShowCreateModal(
                false
            )

            setShowCreatePassword(
                false
            )

            createStaffForm.reset()
            createStaffForm.clearErrors()
        }


    const submitCreateStaff =
        (event) => {
            event.preventDefault()

            createStaffForm.clearErrors()

            createStaffForm.post(
                '/account/settings/staff',
                {
                    preserveScroll:
                        true,

                    onSuccess:
                        () => {
                            closeCreateModal()
                        },
                }
            )
        }


    const openEditStaff =
        (staff) => {
            setEditingStaff(
                staff
            )

            editStaffForm.clearErrors()

            editStaffForm.setData({
                name:
                    staff.name || '',
                email:
                    staff.email || '',
            })
        }


    const closeEditStaff =
        () => {
            setEditingStaff(
                null
            )

            editStaffForm.reset()
            editStaffForm.clearErrors()
        }


    const submitEditStaff =
        (event) => {
            event.preventDefault()

            if (!editingStaff) {
                return
            }

            editStaffForm.clearErrors()

            editStaffForm.patch(
                `/account/settings/staff/${editingStaff.id}`,
                {
                    preserveScroll:
                        true,

                    onSuccess:
                        () => {
                            closeEditStaff()
                        },
                }
            )
        }


    const openResetPassword =
        (staff) => {
            setResettingStaff(
                staff
            )

            setShowResetPassword(
                false
            )

            resetStaffPasswordForm.reset()
            resetStaffPasswordForm.clearErrors()
        }


    const closeResetPassword =
        () => {
            setResettingStaff(
                null
            )

            setShowResetPassword(
                false
            )

            resetStaffPasswordForm.reset()
            resetStaffPasswordForm.clearErrors()
        }


    const submitResetPassword =
        (event) => {
            event.preventDefault()

            if (!resettingStaff) {
                return
            }

            resetStaffPasswordForm.clearErrors()

            resetStaffPasswordForm.patch(
                `/account/settings/staff/${resettingStaff.id}/password`,
                {
                    preserveScroll:
                        true,

                    onSuccess:
                        () => {
                            closeResetPassword()
                        },
                }
            )
        }


    const confirmStatusChange =
        () => {
            if (!statusStaff) {
                return
            }

            staffStatusForm.patch(
                `/account/settings/staff/${statusStaff.id}/status`,
                {
                    preserveScroll:
                        true,

                    onSuccess:
                        () => {
                            setStatusStaff(
                                null
                            )
                        },
                }
            )
        }


    const resetFilters =
        () => {
            setSearch('')
            setStatusFilter('')
        }


    return (
        <>

            <Head title="Staff Account Management" />


            <ManagementLayout
                user={cropHead}
                role="Crop Department Head"
                subtitle="Crop Department"
                menuTitle="Crop Head Menu"
                activePage="staff-accounts"
                menuItems={cropHeadMenu}
                storageKey="agrimonitor-crop-head-sidebar-scroll"
            >

                <div className="space-y-6">


                    {/* SUCCESS */}
                    {flash?.success && (
                        <div className="flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-green-800">

                            <Icon
                                icon="mdi:check-circle-outline"
                                width="22"
                                className="shrink-0"
                            />

                            <p className="text-sm font-medium">
                                {flash.success}
                            </p>

                        </div>
                    )}


                    {/* ERROR */}
                    {(flash?.error ||
                        errors?.status) && (

                        <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-red-700">

                            <Icon
                                icon="mdi:alert-circle-outline"
                                width="22"
                                className="shrink-0"
                            />

                            <p className="text-sm font-medium">
                                {flash?.error ||
                                    errors?.status}
                            </p>

                        </div>

                    )}



                    {/* HERO */}
                    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7">

                        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[38px] border-white/5" />


                        <div className="relative max-w-3xl">

                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">

                                <Icon
                                    icon="mdi:account-group-outline"
                                    width="17"
                                />

                                Staff Administration

                            </div>


                            <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
                                Staff Account Management
                            </h1>


                            <p className="mt-2 max-w-3xl text-sm leading-6 text-green-100 sm:text-base">
                                Create and manage Crop
                                Department Staff accounts,
                                login credentials, and access
                                status.
                            </p>

                        </div>

                    </section>



                    {/* DIRECTORY */}
                    <section className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">


                        {/* HEADER */}
                        <div className="border-b border-green-100 bg-gradient-to-r from-green-50 via-emerald-50/60 to-white px-5 py-5 sm:px-6">

                            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                                <div className="flex items-start gap-4">

                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-green-100 text-green-700">

                                        <Icon
                                            icon="mdi:account-multiple-outline"
                                            width="27"
                                        />

                                    </div>


                                    <div>
                                        <h2 className="mt-1 text-xl font-bold text-gray-900 sm:text-2xl">
                                            Registered Staff Accounts
                                        </h2>

                                        <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-500">
                                            View and manage
                                            authorized Crop
                                            Department Staff.
                                        </p>

                                    </div>

                                </div>


                                <button
                                    type="button"
                                    onClick={
                                        openCreateModal
                                    }
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800 sm:w-auto"
                                >

                                    <Icon
                                        icon="mdi:account-plus-outline"
                                        width="20"
                                    />

                                    Add Staff Account

                                </button>

                            </div>

                        </div>



                        {/* FILTERS */}
                        <div className="border-b border-gray-100 bg-white px-5 py-5 sm:px-6">

                            <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(280px,1fr)_220px_auto]">


                                {/* SEARCH */}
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
                                        placeholder="Search staff name or email..."
                                        className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                                    />

                                </div>



                                {/* STATUS */}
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
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-700 outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                                >

                                    <option value="">
                                        All Statuses
                                    </option>

                                    <option value="active">
                                        Active
                                    </option>

                                    <option value="inactive">
                                        Inactive
                                    </option>

                                </select>



                                {/* RESET */}
                                <button
                                    type="button"
                                    onClick={
                                        resetFilters
                                    }
                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
                                >

                                    <Icon
                                        icon="mdi:refresh"
                                        width="19"
                                    />

                                    Reset

                                </button>

                            </div>

                        </div>



                        {/* INFO */}
                        <div className="flex flex-col gap-2 border-b border-gray-100 bg-gray-50/60 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">

                            <p className="text-sm text-gray-500">
                                Manage staff account
                                information, passwords, and
                                access status.
                            </p>


                            <div className="inline-flex w-fit items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-sm shadow-sm ring-1 ring-gray-100">

                                <span className="text-gray-500">
                                    Displayed:
                                </span>

                                <span className="font-bold text-green-700">
                                    {
                                        filteredStaffAccounts.length
                                    }
                                </span>

                            </div>

                        </div>



                        {/* RESPONSIVE TABLE */}
                        <div className="p-4 sm:p-6">

                            <div className="max-h-[42rem] overflow-auto rounded-2xl border border-gray-200">

                                <table className="w-full min-w-[820px] text-sm">

                                    <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

                                        <tr>

                                            <th className="px-4 py-3 text-left font-semibold">
                                                Staff Account
                                            </th>

                                            <th className="px-4 py-3 text-left font-semibold">
                                                Status
                                            </th>

                                            <th className="px-4 py-3 text-left font-semibold">
                                                Created
                                            </th>

                                            <th className="px-4 py-3 text-center font-semibold">
                                                Actions
                                            </th>

                                        </tr>

                                    </thead>


                                    <tbody className="divide-y divide-gray-100">

                                        {filteredStaffAccounts.length >
                                        0 ? (

                                            filteredStaffAccounts.map(
                                                (
                                                    staff
                                                ) => (

                                                    <tr
                                                        key={
                                                            staff.id
                                                        }
                                                        className="transition hover:bg-green-50/40"
                                                    >

                                                        <td className="px-4 py-4">

                                                            <div className="flex items-center gap-3">

                                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-green-800">
                                                                    {getInitials(
                                                                        staff.name
                                                                    )}
                                                                </div>

                                                                <div className="min-w-0">

                                                                    <p className="font-semibold text-gray-900">
                                                                        {
                                                                            staff.name
                                                                        }
                                                                    </p>

                                                                    <p className="mt-1 text-xs text-gray-500">
                                                                        {
                                                                            staff.email
                                                                        }
                                                                    </p>

                                                                </div>

                                                            </div>

                                                        </td>


                                                        <td className="px-4 py-4">

                                                            <span
                                                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                                                                    staff.is_active
                                                                        ? 'bg-green-50 text-green-700'
                                                                        : 'bg-red-50 text-red-700'
                                                                }`}
                                                            >

                                                                <span
                                                                    className={`h-1.5 w-1.5 rounded-full ${
                                                                        staff.is_active
                                                                            ? 'bg-green-500'
                                                                            : 'bg-red-500'
                                                                    }`}
                                                                />

                                                                {staff.is_active
                                                                    ? 'Active'
                                                                    : 'Inactive'}

                                                            </span>

                                                        </td>


                                                        <td className="whitespace-nowrap px-4 py-4 text-gray-500">
                                                            {staff.created_at ??
                                                                '—'}
                                                        </td>


                                                        <td className="px-4 py-4">

                                                            <div className="flex justify-center gap-2">

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        openEditStaff(
                                                                            staff
                                                                        )
                                                                    }
                                                                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                                                                >
                                                                    <Icon
                                                                        icon="mdi:pencil-outline"
                                                                        width="16"
                                                                    />

                                                                    Edit
                                                                </button>


                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        openResetPassword(
                                                                            staff
                                                                        )
                                                                    }
                                                                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
                                                                >
                                                                    <Icon
                                                                        icon="mdi:lock-reset"
                                                                        width="16"
                                                                    />

                                                                    Reset Password
                                                                </button>


                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setStatusStaff(
                                                                            staff
                                                                        )
                                                                    }
                                                                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                                                                        staff.is_active
                                                                            ? 'bg-red-50 text-red-700 hover:bg-red-100'
                                                                            : 'bg-green-50 text-green-700 hover:bg-green-100'
                                                                    }`}
                                                                >

                                                                    <Icon
                                                                        icon={
                                                                            staff.is_active
                                                                                ? 'mdi:account-off-outline'
                                                                                : 'mdi:account-check-outline'
                                                                        }
                                                                        width="16"
                                                                    />

                                                                    {staff.is_active
                                                                        ? 'Deactivate'
                                                                        : 'Activate'}

                                                                </button>

                                                            </div>

                                                        </td>

                                                    </tr>

                                                )
                                            )

                                        ) : (

                                            <tr>

                                                <td
                                                    colSpan="4"
                                                    className="px-6 py-16 text-center"
                                                >

                                                    <Icon
                                                        icon="mdi:account-search-outline"
                                                        width="31"
                                                        className="mx-auto text-gray-300"
                                                    />

                                                    <p className="mt-3 font-semibold text-gray-600">
                                                        No staff accounts found
                                                    </p>

                                                    <p className="mt-1 text-sm text-gray-400">
                                                        Try changing the search or status filter.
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



                {/* CREATE STAFF MODAL */}
                {showCreateModal && (

                    <ModalShell
                        title="Create Staff Account"
                        description="Register a Crop Department Staff account."
                        icon="mdi:account-plus-outline"
                        iconClass="bg-green-50 text-green-700"
                        onClose={
                            closeCreateModal
                        }
                    >

                        <form
                            onSubmit={
                                submitCreateStaff
                            }
                            className="space-y-5"
                            noValidate
                        >

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                                <FormInput
                                    label="Full Name"
                                    value={
                                        createStaffForm
                                            .data
                                            .name
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        createStaffForm.setData(
                                            'name',
                                            event
                                                .target
                                                .value
                                        )
                                    }
                                    error={
                                        createStaffForm
                                            .errors
                                            .name
                                    }
                                />


                                <FormInput
                                    label="Email Address"
                                    type="email"
                                    value={
                                        createStaffForm
                                            .data
                                            .email
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        createStaffForm.setData(
                                            'email',
                                            event
                                                .target
                                                .value
                                        )
                                    }
                                    error={
                                        createStaffForm
                                            .errors
                                            .email
                                    }
                                />


                                <PasswordInput
                                    label="Temporary Password"
                                    visible={
                                        showCreatePassword
                                    }
                                    onToggle={() =>
                                        setShowCreatePassword(
                                            (
                                                current
                                            ) =>
                                                !current
                                        )
                                    }
                                    value={
                                        createStaffForm
                                            .data
                                            .password
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        createStaffForm.setData(
                                            'password',
                                            event
                                                .target
                                                .value
                                        )
                                    }
                                    error={
                                        createStaffForm
                                            .errors
                                            .password
                                    }
                                />


                                <PasswordInput
                                    label="Confirm Password"
                                    visible={
                                        showCreatePassword
                                    }
                                    onToggle={() =>
                                        setShowCreatePassword(
                                            (
                                                current
                                            ) =>
                                                !current
                                        )
                                    }
                                    value={
                                        createStaffForm
                                            .data
                                            .password_confirmation
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        createStaffForm.setData(
                                            'password_confirmation',
                                            event
                                                .target
                                                .value
                                        )
                                    }
                                    error={
                                        createStaffForm
                                            .errors
                                            .password_confirmation
                                    }
                                />

                            </div>


                            <ModalActions
                                onCancel={
                                    closeCreateModal
                                }
                                processing={
                                    createStaffForm.processing
                                }
                                submitText="Create Staff Account"
                                processingText="Creating..."
                            />

                        </form>

                    </ModalShell>

                )}



                {/* EDIT */}
                {editingStaff && (

                    <ModalShell
                        title="Edit Staff Account"
                        description="Update the staff member’s name and email address."
                        icon="mdi:account-edit-outline"
                        iconClass="bg-blue-50 text-blue-700"
                        onClose={
                            closeEditStaff
                        }
                    >

                        <form
                            onSubmit={
                                submitEditStaff
                            }
                            className="space-y-5"
                            noValidate
                        >

                            <FormInput
                                label="Full Name"
                                value={
                                    editStaffForm
                                        .data
                                        .name
                                }
                                onChange={(
                                    event
                                ) =>
                                    editStaffForm.setData(
                                        'name',
                                        event
                                            .target
                                            .value
                                    )
                                }
                                error={
                                    editStaffForm
                                        .errors
                                        .name
                                }
                            />


                            <FormInput
                                label="Email Address"
                                type="email"
                                value={
                                    editStaffForm
                                        .data
                                        .email
                                }
                                onChange={(
                                    event
                                ) =>
                                    editStaffForm.setData(
                                        'email',
                                        event
                                            .target
                                            .value
                                    )
                                }
                                error={
                                    editStaffForm
                                        .errors
                                        .email
                                }
                            />


                            <ModalActions
                                onCancel={
                                    closeEditStaff
                                }
                                processing={
                                    editStaffForm.processing
                                }
                                submitText="Save Changes"
                                processingText="Saving..."
                            />

                        </form>

                    </ModalShell>

                )}



                {/* RESET PASSWORD */}
                {resettingStaff && (

                    <ModalShell
                        title="Reset Staff Password"
                        description={`Set a new password for ${resettingStaff.name}.`}
                        icon="mdi:lock-reset"
                        iconClass="bg-amber-50 text-amber-700"
                        onClose={
                            closeResetPassword
                        }
                    >

                        <form
                            onSubmit={
                                submitResetPassword
                            }
                            className="space-y-5"
                            noValidate
                        >

                            <PasswordInput
                                label="New Password"
                                visible={
                                    showResetPassword
                                }
                                onToggle={() =>
                                    setShowResetPassword(
                                        (
                                            current
                                        ) =>
                                            !current
                                    )
                                }
                                value={
                                    resetStaffPasswordForm
                                        .data
                                        .password
                                }
                                onChange={(
                                    event
                                ) =>
                                    resetStaffPasswordForm.setData(
                                        'password',
                                        event
                                            .target
                                            .value
                                    )
                                }
                                error={
                                    resetStaffPasswordForm
                                        .errors
                                        .password
                                }
                            />


                            <PasswordInput
                                label="Confirm New Password"
                                visible={
                                    showResetPassword
                                }
                                onToggle={() =>
                                    setShowResetPassword(
                                        (
                                            current
                                        ) =>
                                            !current
                                    )
                                }
                                value={
                                    resetStaffPasswordForm
                                        .data
                                        .password_confirmation
                                }
                                onChange={(
                                    event
                                ) =>
                                    resetStaffPasswordForm.setData(
                                        'password_confirmation',
                                        event
                                            .target
                                            .value
                                    )
                                }
                                error={
                                    resetStaffPasswordForm
                                        .errors
                                        .password_confirmation
                                }
                            />


                            <ModalActions
                                onCancel={
                                    closeResetPassword
                                }
                                processing={
                                    resetStaffPasswordForm.processing
                                }
                                submitText="Reset Password"
                                processingText="Resetting..."
                            />

                        </form>

                    </ModalShell>

                )}



                {/* STATUS */}
                {statusStaff && (

                    <div className="fixed inset-0 z-[140] flex items-center justify-center bg-black/45 px-4 py-6">

                        <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">

                            <div
                                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                                    statusStaff.is_active
                                        ? 'bg-red-50 text-red-700'
                                        : 'bg-green-50 text-green-700'
                                }`}
                            >

                                <Icon
                                    icon={
                                        statusStaff.is_active
                                            ? 'mdi:account-off-outline'
                                            : 'mdi:account-check-outline'
                                    }
                                    width="26"
                                />

                            </div>


                            <h2 className="mt-5 text-xl font-bold text-gray-900">
                                {statusStaff.is_active
                                    ? 'Deactivate Staff Account?'
                                    : 'Activate Staff Account?'}
                            </h2>


                            <p className="mt-2 text-sm leading-6 text-gray-500">

                                {statusStaff.is_active
                                    ? `${statusStaff.name} will no longer be able to sign in until the account is reactivated.`
                                    : `${statusStaff.name} will regain access using the existing login credentials.`}

                            </p>


                            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                                <button
                                    type="button"
                                    onClick={() =>
                                        setStatusStaff(
                                            null
                                        )
                                    }
                                    disabled={
                                        staffStatusForm.processing
                                    }
                                    className="rounded-xl bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-200 disabled:opacity-60"
                                >
                                    Cancel
                                </button>


                                <button
                                    type="button"
                                    onClick={
                                        confirmStatusChange
                                    }
                                    disabled={
                                        staffStatusForm.processing
                                    }
                                    className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition disabled:opacity-60 ${
                                        statusStaff.is_active
                                            ? 'bg-red-600 hover:bg-red-700'
                                            : 'bg-green-700 hover:bg-green-800'
                                    }`}
                                >

                                    {staffStatusForm.processing
                                        ? 'Processing...'
                                        : statusStaff.is_active
                                          ? 'Yes, Deactivate'
                                          : 'Yes, Activate'}

                                </button>

                            </div>

                        </div>

                    </div>

                )}

            </ManagementLayout>

        </>
    )
}



function getInitials(name) {
    return String(
        name ?? 'S'
    )
        .split(' ')
        .filter(Boolean)
        .map(
            (word) =>
                word[0]
        )
        .slice(0, 2)
        .join('')
        .toUpperCase()
}



function FormInput({
    label,
    error,
    ...inputProps
}) {
    return (
        <div>

            <label className="mb-2 block text-sm font-semibold text-gray-700">
                {label}
            </label>

            <input
                {...inputProps}
                className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition ${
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



function PasswordInput({
    label,
    visible,
    onToggle,
    error,
    ...inputProps
}) {
    return (
        <div>

            <label className="mb-2 block text-sm font-semibold text-gray-700">
                {label}
            </label>


            <div className="relative">

                <input
                    {...inputProps}
                    type={
                        visible
                            ? 'text'
                            : 'password'
                    }
                    className={`w-full rounded-xl border py-3 pl-4 pr-12 text-sm outline-none transition ${
                        error
                            ? 'border-red-300 bg-red-50 focus:ring-2 focus:ring-red-100'
                            : 'border-gray-200 bg-white focus:border-green-500 focus:ring-2 focus:ring-green-100'
                    }`}
                />


                <button
                    type="button"
                    onClick={
                        onToggle
                    }
                    className="absolute inset-y-0 right-3 flex items-center text-gray-400 transition hover:text-green-700"
                >

                    <Icon
                        icon={
                            visible
                                ? 'mdi:eye-off-outline'
                                : 'mdi:eye-outline'
                        }
                        width="21"
                    />

                </button>

            </div>


            {error && (
                <p className="mt-2 text-sm text-red-600">
                    {error}
                </p>
            )}

        </div>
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
        <div className="fixed inset-0 z-[130] flex items-center justify-center overflow-y-auto bg-black/45 px-4 py-6">

            <div className="my-auto w-full max-w-lg rounded-3xl bg-white p-5 shadow-2xl sm:p-7">

                <div className="mb-6 flex items-start justify-between gap-4">

                    <div className="flex items-start gap-3">

                        <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${iconClass}`}
                        >
                            <Icon
                                icon={icon}
                                width="25"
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
                        className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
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
    processing,
    submitText,
    processingText,
}) {
    return (
        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">

            <button
                type="button"
                onClick={
                    onCancel
                }
                disabled={
                    processing
                }
                className="rounded-xl bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-200 disabled:opacity-60"
            >
                Cancel
            </button>


            <button
                type="submit"
                disabled={
                    processing
                }
                className="rounded-xl bg-green-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {processing
                    ? processingText
                    : submitText}
            </button>

        </div>
    )
}