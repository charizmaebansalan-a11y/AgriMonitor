import { Icon } from '@iconify/react'

import {
    router,
    useForm,
    usePage,
} from '@inertiajs/react'

import { useState } from 'react'

import ManagementLayout from '../../components/ManagementLayout'
import { directorMenu } from '../../components/managementMenus'


export default function DirectorUserManagement({
    director = {},
    users = [],
    roles = [],
    userStats = {},
    filters = {},
}) {
    const { flash = {}, errors = {} } = usePage().props

    const [search, setSearch] = useState(
        filters.search ?? ''
    )

    const [showCreateModal, setShowCreateModal] =
        useState(false)

    const [editingUser, setEditingUser] =
        useState(null)

    const [statusUser, setStatusUser] =
        useState(null)

    const [showCreatePassword, setShowCreatePassword] =
        useState(false)

    const [showEditPassword, setShowEditPassword] =
        useState(false)


    const createForm = useForm({
        name: '',
        email: '',
        role_id: '',
        password: '',
        password_confirmation: '',
        is_active: true,
    })


    const editForm = useForm({
        name: '',
        email: '',
        role_id: '',
        password: '',
        password_confirmation: '',
    })


    const applyFilters = ({
        nextSearch = search,
        nextRoleId = filters.role_id ?? '',
        nextStatus = filters.status ?? '',
    } = {}) => {
        router.get(
            '/director/users',
            {
                search: nextSearch,
                role_id: nextRoleId,
                status: nextStatus,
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

        router.get(
            '/director/users',
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        )
    }


    const openCreateModal = () => {
        createForm.clearErrors()

        createForm.setData({
            name: '',
            email: '',
            role_id: '',
            password: '',
            password_confirmation: '',
            is_active: true,
        })

        setShowCreatePassword(false)
        setShowCreateModal(true)
    }


    const closeCreateModal = () => {
        setShowCreateModal(false)
        setShowCreatePassword(false)

        createForm.reset()
        createForm.clearErrors()
    }


    const submitCreate = (event) => {
        event.preventDefault()
        createForm.clearErrors()

        createForm.post('/director/users', {
            preserveScroll: true,

            onSuccess: () => {
                createForm.reset()

                createForm.setData({
                    name: '',
                    email: '',
                    role_id: '',
                    password: '',
                    password_confirmation: '',
                    is_active: true,
                })

                setShowCreatePassword(false)
                setShowCreateModal(false)
            },
        })
    }


    const openEdit = (user) => {
        setEditingUser(user)
        setShowEditPassword(false)

        editForm.clearErrors()

        editForm.setData({
            name: user.name ?? '',
            email: user.email ?? '',
            role_id: String(user.role_id ?? ''),
            password: '',
            password_confirmation: '',
        })
    }


    const closeEdit = () => {
        setEditingUser(null)
        setShowEditPassword(false)

        editForm.reset()
        editForm.clearErrors()
    }


    const submitEdit = (event) => {
        event.preventDefault()

        if (!editingUser) {
            return
        }

        editForm.patch(
            `/director/users/${editingUser.id}`,
            {
                preserveScroll: true,

                onSuccess: () => {
                    closeEdit()
                },
            }
        )
    }


    const confirmToggleStatus = () => {
        if (!statusUser) {
            return
        }

        router.patch(
            `/director/users/${statusUser.id}/toggle-status`,
            {},
            {
                preserveScroll: true,

                onSuccess: () => {
                    setStatusUser(null)
                },
            }
        )
    }


    return (
        <ManagementLayout
            user={director}
            role="Director"
            subtitle="Executive Management"
            menuTitle="Director Menu"
            activePage="users"
            menuItems={directorMenu}
            pageTitle="User Management"
            pageSubtitle="Manage authorized AgriMonitor user accounts and system access."
            portalTitle="Director Portal"
            storageKey="agrimonitor-director-sidebar-scroll"
        >

            {/* SUCCESS MESSAGE */}
            {flash?.success && (
                <div className="mb-6 flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-green-800">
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


            {/* STATUS ERROR */}
            {errors?.status && (
                <div className="mb-6 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-red-700">
                    <Icon
                        icon="mdi:alert-circle-outline"
                        width="22"
                        className="shrink-0"
                    />

                    <p className="text-sm font-medium">
                        {errors.status}
                    </p>
                </div>
            )}


            {/* MAIN USER DIRECTORY */}
            <section className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm">

                {/* HEADER */}
                <div className="border-b border-emerald-100 bg-gradient-to-r from-emerald-50 via-green-50/60 to-white px-5 py-5 sm:px-6">

                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                        <div className="flex items-start gap-4">

                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                                <Icon
                                    icon="mdi:account-group-outline"
                                    width="27"
                                />
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
                                    User Directory
                                </p>

                                <h2 className="mt-1 text-xl font-bold text-gray-900 sm:text-2xl">
                                    Registered User Accounts
                                </h2>

                                <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-500">
                                    View and manage authorized accounts,
                                    assigned roles, and system access.
                                </p>
                            </div>

                        </div>


                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800 sm:w-auto"
                        >
                            <Icon
                                icon="mdi:account-plus-outline"
                                width="20"
                            />

                            Add User Account
                        </button>

                    </div>

                </div>


                {/* FILTERS */}
                <div className="border-b border-gray-100 bg-white px-5 py-5 sm:px-6">

                    <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(260px,1fr)_220px_190px_auto]">

                        {/* SEARCH */}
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
                                    setSearch(event.target.value)
                                }
                                onKeyDown={(event) => {
                                    if (event.key === 'Enter') {
                                        applyFilters()
                                    }
                                }}
                                placeholder="Search name, email, or role..."
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                            />

                        </div>


                        {/* ROLE FILTER */}
                        <select
                            value={filters.role_id ?? ''}
                            onChange={(event) =>
                                applyFilters({
                                    nextRoleId:
                                        event.target.value,
                                })
                            }
                            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-700 outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-100"
                        >
                            <option value="">
                                All Roles
                            </option>

                            {roles.map((role) => (
                                <option
                                    key={role.id}
                                    value={role.id}
                                >
                                    {role.name}
                                </option>
                            ))}
                        </select>


                        {/* STATUS FILTER */}
                        <select
                            value={filters.status ?? ''}
                            onChange={(event) =>
                                applyFilters({
                                    nextStatus:
                                        event.target.value,
                                })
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


                        {/* FILTER BUTTONS */}
                        <div className="flex gap-2">

                            <button
                                type="button"
                                onClick={() =>
                                    applyFilters()
                                }
                                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-800 lg:flex-none"
                            >
                                <Icon
                                    icon="mdi:filter-outline"
                                    width="18"
                                />

                                Search
                            </button>


                            <button
                                type="button"
                                onClick={resetFilters}
                                aria-label="Reset filters"
                                title="Reset filters"
                                className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-600 transition hover:bg-gray-100"
                            >
                                <Icon
                                    icon="mdi:refresh"
                                    width="20"
                                />
                            </button>

                        </div>

                    </div>

                </div>


                {/* TABLE INFO */}
                <div className="flex flex-col gap-2 border-b border-gray-100 bg-gray-50/60 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">

                    <p className="text-sm text-gray-500">
                        Manage account details, roles, and access status.
                    </p>

                    <div className="inline-flex w-fit items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-sm shadow-sm ring-1 ring-gray-100">

                        <span className="text-gray-500">
                            Displayed:
                        </span>

                        <span className="font-bold text-green-700">
                            {users.length.toLocaleString()}
                        </span>

                    </div>

                </div>


                {/* TABLE */}
                <div className="p-4 sm:p-6">

                    <div className="max-h-[42rem] overflow-auto rounded-2xl border border-gray-200">

                        <table className="w-full min-w-[950px] text-sm">

                            <thead className="sticky top-0 z-10 bg-green-50 text-green-800">

                                <tr>
                                    <th className="px-4 py-3 text-left font-semibold">
                                        User
                                    </th>

                                    <th className="px-4 py-3 text-left font-semibold">
                                        Role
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


                            <tbody>

                                {users.length > 0 ? (

                                    users.map((user) => (

                                        <tr
                                            key={user.id}
                                            className="border-b border-gray-100 transition last:border-b-0 hover:bg-green-50/40"
                                        >

                                            {/* USER */}
                                            <td className="px-4 py-4">

                                                <div className="flex items-center gap-3">

                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-green-800">
                                                        {getInitials(
                                                            user.name
                                                        )}
                                                    </div>


                                                    <div className="min-w-0">

                                                        <p className="font-semibold text-gray-800">

                                                            {user.name}

                                                            {user.is_current_user && (
                                                                <span className="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-semibold text-green-700">
                                                                    You
                                                                </span>
                                                            )}

                                                        </p>

                                                        <p className="mt-1 text-xs text-gray-500">
                                                            {user.email}
                                                        </p>

                                                    </div>

                                                </div>

                                            </td>


                                            {/* ROLE */}
                                            <td className="px-4 py-4">

                                                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                                                    {user.role_name}
                                                </span>

                                            </td>


                                            {/* STATUS */}
                                            <td className="px-4 py-4">

                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                                                        user.is_active
                                                            ? 'bg-green-50 text-green-700'
                                                            : 'bg-red-50 text-red-700'
                                                    }`}
                                                >

                                                    <span
                                                        className={`h-1.5 w-1.5 rounded-full ${
                                                            user.is_active
                                                                ? 'bg-green-500'
                                                                : 'bg-red-500'
                                                        }`}
                                                    />

                                                    {user.is_active
                                                        ? 'Active'
                                                        : 'Inactive'}

                                                </span>

                                            </td>


                                            {/* CREATED */}
                                            <td className="whitespace-nowrap px-4 py-4 text-gray-500">

                                                {user.created_at
                                                    ? user.created_at.slice(
                                                          0,
                                                          10
                                                      )
                                                    : '—'}

                                            </td>


                                            {/* ACTIONS */}
                                            <td className="px-4 py-4">

                                                <div className="flex justify-center gap-2">

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEdit(
                                                                user
                                                            )
                                                        }
                                                        className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                                                    >

                                                        <Icon
                                                            icon="mdi:pencil-outline"
                                                            width="16"
                                                        />

                                                        Edit

                                                    </button>


                                                    <button
                                                        type="button"
                                                        disabled={
                                                            user.is_current_user
                                                        }
                                                        onClick={() =>
                                                            setStatusUser(
                                                                user
                                                            )
                                                        }
                                                        className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                                                            user.is_active
                                                                ? 'bg-red-50 text-red-700 hover:bg-red-100'
                                                                : 'bg-green-50 text-green-700 hover:bg-green-100'
                                                        }`}
                                                    >

                                                        <Icon
                                                            icon={
                                                                user.is_active
                                                                    ? 'mdi:account-off-outline'
                                                                    : 'mdi:account-check-outline'
                                                            }
                                                            width="16"
                                                        />

                                                        {user.is_active
                                                            ? 'Deactivate'
                                                            : 'Activate'}

                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    ))

                                ) : (

                                    <tr>

                                        <td
                                            colSpan="5"
                                            className="px-6 py-16 text-center"
                                        >

                                            <div className="mx-auto flex max-w-sm flex-col items-center">

                                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">

                                                    <Icon
                                                        icon="mdi:account-search-outline"
                                                        width="28"
                                                    />

                                                </div>

                                                <p className="mt-4 font-semibold text-gray-700">
                                                    No user accounts found
                                                </p>

                                                <p className="mt-1 text-sm text-gray-400">
                                                    Try changing your search or filter criteria.
                                                </p>

                                            </div>

                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

            </section>


          


            {/* CREATE USER MODAL */}
            {showCreateModal && (

                <div className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/45 px-4 py-6">

                    <div className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl">

                        {/* MODAL HEADER */}
                        <div className="bg-gradient-to-r from-emerald-700 to-green-700 px-5 py-5 text-white sm:px-7">

                            <div className="flex items-start justify-between gap-4">

                                <div className="flex items-start gap-4">

                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">

                                        <Icon
                                            icon="mdi:account-plus-outline"
                                            width="27"
                                        />

                                    </div>


                                    <div>

                                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-100">
                                            Account Administration
                                        </p>

                                        <h2 className="mt-1 text-xl font-bold">
                                            Create User Account
                                        </h2>

                                        <p className="mt-1 text-sm leading-6 text-emerald-100">
                                            Register an authorized user and assign the appropriate system role.
                                        </p>

                                    </div>

                                </div>


                                <button
                                    type="button"
                                    onClick={closeCreateModal}
                                    aria-label="Close modal"
                                    className="rounded-xl p-2 text-white/80 transition hover:bg-white/10 hover:text-white"
                                >
                                    <Icon
                                        icon="mdi:close"
                                        width="23"
                                    />
                                </button>

                            </div>

                        </div>


                        {/* CREATE FORM */}
                        <form
                            onSubmit={submitCreate}
                            className="p-5 sm:p-7"
                            noValidate
                        >

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                                <FormInput
                                    label="Full Name"
                                    value={createForm.data.name}
                                    onChange={(event) =>
                                        createForm.setData(
                                            'name',
                                            event.target.value
                                        )
                                    }
                                    error={createForm.errors.name}
                                    placeholder="Enter full name"
                                />


                                <FormInput
                                    label="Email Address"
                                    type="email"
                                    value={createForm.data.email}
                                    onChange={(event) =>
                                        createForm.setData(
                                            'email',
                                            event.target.value
                                        )
                                    }
                                    error={createForm.errors.email}
                                    placeholder="user@example.com"
                                />


                                <FormSelect
                                    label="System Role"
                                    value={createForm.data.role_id}
                                    onChange={(event) =>
                                        createForm.setData(
                                            'role_id',
                                            event.target.value
                                        )
                                    }
                                    error={createForm.errors.role_id}
                                >

                                    <option value="">
                                        Select role
                                    </option>

                                    {roles.map((role) => (
                                        <option
                                            key={role.id}
                                            value={role.id}
                                        >
                                            {role.name}
                                        </option>
                                    ))}

                                </FormSelect>


                                <div className="flex items-end">

                                    <label className="flex min-h-[50px] w-full cursor-pointer items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 px-4 py-3 transition hover:bg-emerald-50">

                                        <input
                                            type="checkbox"
                                            checked={
                                                createForm.data.is_active
                                            }
                                            onChange={(event) =>
                                                createForm.setData(
                                                    'is_active',
                                                    event.target.checked
                                                )
                                            }
                                            className="h-4 w-4 accent-green-700"
                                        />

                                        <div>
                                            <p className="text-sm font-semibold text-gray-800">
                                                Activate account
                                            </p>

                                            <p className="text-xs text-gray-500">
                                                Allow immediate system access.
                                            </p>
                                        </div>

                                    </label>

                                </div>


                                <PasswordInput
                                    label="Temporary Password"
                                    visible={showCreatePassword}
                                    onToggle={() =>
                                        setShowCreatePassword(
                                            (current) =>
                                                !current
                                        )
                                    }
                                    value={
                                        createForm.data.password
                                    }
                                    onChange={(event) =>
                                        createForm.setData(
                                            'password',
                                            event.target.value
                                        )
                                    }
                                    error={
                                        createForm.errors.password
                                    }
                                />


                                <PasswordInput
                                    label="Confirm Password"
                                    visible={showCreatePassword}
                                    onToggle={() =>
                                        setShowCreatePassword(
                                            (current) =>
                                                !current
                                        )
                                    }
                                    value={
                                        createForm.data
                                            .password_confirmation
                                    }
                                    onChange={(event) =>
                                        createForm.setData(
                                            'password_confirmation',
                                            event.target.value
                                        )
                                    }
                                    error={
                                        createForm.errors
                                            .password_confirmation
                                    }
                                />

                            </div>


                            <div className="mt-7 flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">

                                <button
                                    type="button"
                                    onClick={closeCreateModal}
                                    className="rounded-xl bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
                                >
                                    Cancel
                                </button>


                                <button
                                    type="submit"
                                    disabled={
                                        createForm.processing
                                    }
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                                >

                                    {createForm.processing ? (
                                        <>
                                            <Icon
                                                icon="mdi:loading"
                                                width="18"
                                                className="animate-spin"
                                            />

                                            Creating Account...
                                        </>
                                    ) : (
                                        <>
                                            <Icon
                                                icon="mdi:account-plus-outline"
                                                width="18"
                                            />

                                            Create User Account
                                        </>
                                    )}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}
                        {/* EDIT USER MODAL */}
            {editingUser && (

                <div className="fixed inset-0 z-[130] flex items-center justify-center overflow-y-auto bg-black/45 px-4 py-6">

                    <div className="my-auto w-full max-w-2xl rounded-3xl bg-white p-5 shadow-2xl sm:p-7">

                        <div className="mb-6 flex items-start justify-between gap-4">

                            <div>

                                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-green-700">
                                    Account Administration
                                </p>

                                <h2 className="mt-1 text-xl font-bold text-gray-900">
                                    Edit User Account
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Update account details, assigned role, or password.
                                </p>

                            </div>


                            <button
                                type="button"
                                onClick={closeEdit}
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
                            onSubmit={submitEdit}
                            className="space-y-5"
                            noValidate
                        >

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                                <FormInput
                                    label="Full Name"
                                    value={
                                        editForm.data.name
                                    }
                                    onChange={(event) =>
                                        editForm.setData(
                                            'name',
                                            event.target.value
                                        )
                                    }
                                    error={
                                        editForm.errors.name
                                    }
                                />


                                <FormInput
                                    label="Email Address"
                                    type="email"
                                    value={
                                        editForm.data.email
                                    }
                                    onChange={(event) =>
                                        editForm.setData(
                                            'email',
                                            event.target.value
                                        )
                                    }
                                    error={
                                        editForm.errors.email
                                    }
                                />


                                <div className="md:col-span-2">

                                    <FormSelect
                                        label="System Role"
                                        value={
                                            editForm.data.role_id
                                        }
                                        disabled={
                                            editingUser?.is_current_user
                                        }
                                        onChange={(event) =>
                                            editForm.setData(
                                                'role_id',
                                                event.target.value
                                            )
                                        }
                                        error={
                                            editForm.errors.role_id
                                        }
                                    >

                                        <option value="">
                                            Select role
                                        </option>

                                        {editingUser?.is_current_user && (
                                            <option value="1">
                                                Director
                                            </option>
                                        )}

                                        {roles.map((role) => (
                                            <option
                                                key={role.id}
                                                value={role.id}
                                            >
                                                {role.name}
                                            </option>
                                        ))}

                                    </FormSelect>

                                </div>

                            </div>


                            <div className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-800">

                                <div className="flex gap-3">

                                    <Icon
                                        icon="mdi:information-outline"
                                        width="21"
                                        className="mt-0.5 shrink-0"
                                    />

                                    <p>
                                        Leave the password fields blank to keep the current password.
                                    </p>

                                </div>

                            </div>


                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                                <PasswordInput
                                    label="New Password"
                                    visible={
                                        showEditPassword
                                    }
                                    onToggle={() =>
                                        setShowEditPassword(
                                            (current) =>
                                                !current
                                        )
                                    }
                                    value={
                                        editForm.data.password
                                    }
                                    onChange={(event) =>
                                        editForm.setData(
                                            'password',
                                            event.target.value
                                        )
                                    }
                                    error={
                                        editForm.errors.password
                                    }
                                />


                                <PasswordInput
                                    label="Confirm New Password"
                                    visible={
                                        showEditPassword
                                    }
                                    onToggle={() =>
                                        setShowEditPassword(
                                            (current) =>
                                                !current
                                        )
                                    }
                                    value={
                                        editForm.data
                                            .password_confirmation
                                    }
                                    onChange={(event) =>
                                        editForm.setData(
                                            'password_confirmation',
                                            event.target.value
                                        )
                                    }
                                    error={
                                        editForm.errors
                                            .password_confirmation
                                    }
                                />

                            </div>


                            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">

                                <button
                                    type="button"
                                    onClick={closeEdit}
                                    className="rounded-xl bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
                                >
                                    Cancel
                                </button>


                                <button
                                    type="submit"
                                    disabled={
                                        editForm.processing
                                    }
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                                >

                                    {editForm.processing ? (
                                        <>
                                            <Icon
                                                icon="mdi:loading"
                                                width="18"
                                                className="animate-spin"
                                            />

                                            Saving Changes...
                                        </>
                                    ) : (
                                        <>
                                            <Icon
                                                icon="mdi:content-save-outline"
                                                width="18"
                                            />

                                            Save Changes
                                        </>
                                    )}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}


            {/* ACTIVATE / DEACTIVATE MODAL */}
            {statusUser && (

                <div className="fixed inset-0 z-[140] flex items-center justify-center bg-black/45 px-4 py-6">

                    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">

                        <div
                            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                                statusUser.is_active
                                    ? 'bg-red-50 text-red-700'
                                    : 'bg-green-50 text-green-700'
                            }`}
                        >

                            <Icon
                                icon={
                                    statusUser.is_active
                                        ? 'mdi:account-off-outline'
                                        : 'mdi:account-check-outline'
                                }
                                width="26"
                            />

                        </div>


                        <h2 className="mt-5 text-xl font-bold text-gray-900">

                            {statusUser.is_active
                                ? 'Deactivate User Account?'
                                : 'Activate User Account?'}

                        </h2>


                        <p className="mt-2 text-sm leading-6 text-gray-500">

                            {statusUser.is_active
                                ? `${statusUser.name} will no longer be permitted to access AgriMonitor. Historical records will remain available.`
                                : `${statusUser.name} will regain access to AgriMonitor using the existing login credentials.`}

                        </p>


                        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                            <button
                                type="button"
                                onClick={() =>
                                    setStatusUser(null)
                                }
                                className="rounded-xl bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
                            >
                                Cancel
                            </button>


                            <button
                                type="button"
                                onClick={
                                    confirmToggleStatus
                                }
                                className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition ${
                                    statusUser.is_active
                                        ? 'bg-red-600 hover:bg-red-700'
                                        : 'bg-green-700 hover:bg-green-800'
                                }`}
                            >

                                {statusUser.is_active
                                    ? 'Yes, Deactivate'
                                    : 'Yes, Activate'}

                            </button>

                        </div>

                    </div>

                </div>

            )}

        </ManagementLayout>
    )
}


function getInitials(name) {
    return String(name ?? 'U')
        .split(' ')
        .filter(Boolean)
        .map((word) => word[0])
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


function FormSelect({
    label,
    error,
    children,
    ...selectProps
}) {
    return (
        <div>

            <label className="mb-2 block text-sm font-semibold text-gray-700">
                {label}
            </label>

            <select
                {...selectProps}
                className={`w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 ${
                    error
                        ? 'border-red-300 bg-red-50 focus:ring-2 focus:ring-red-100'
                        : 'border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100'
                }`}
            >

                {children}

            </select>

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
                    onClick={onToggle}
                    aria-label={
                        visible
                            ? 'Hide password'
                            : 'Show password'
                    }
                    className="absolute inset-y-0 right-3 flex items-center text-gray-400 transition hover:text-gray-700"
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