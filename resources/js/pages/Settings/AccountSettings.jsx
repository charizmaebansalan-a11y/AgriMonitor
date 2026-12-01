import { Icon } from '@iconify/react'
import {
    Head,
    useForm,
} from '@inertiajs/react'
import { useState } from 'react'

import ManagementLayout from '../../components/ManagementLayout'

import {
    businessOfficeMenu,
    directorMenu,
} from '../../components/managementMenus'


/*
|--------------------------------------------------------------------------
| CROP DEPARTMENT HEAD MENU
|--------------------------------------------------------------------------
|
| Local menu only for Crop Head pages for now.
| Director and Business Office Head remain in managementMenus.js.
|
*/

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
    },
    */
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


export default function AccountSettings({
    account = {},
}) {
    const role =
        account?.role || ''


    const isDirector =
        role === 'Director'


    const isCropHead =
        role ===
        'Crop Department Head'


    const isBusinessHead =
        role ===
        'Business Office Head'


    /*
    |--------------------------------------------------------------------------
    | EMAIL FORM
    |--------------------------------------------------------------------------
    */

    const emailForm =
        useForm({
            email:
                account?.email ||
                '',
        })


    /*
    |--------------------------------------------------------------------------
    | PASSWORD FORM
    |--------------------------------------------------------------------------
    */

    const passwordForm =
        useForm({
            current_password:
                '',

            password:
                '',

            password_confirmation:
                '',
        })


    /*
    |--------------------------------------------------------------------------
    | ROLE LAYOUT CONFIGURATION
    |--------------------------------------------------------------------------
    */

    const layoutConfig =
        isDirector
            ? {
                  role:
                      'Director',

                  subtitle:
                      'Executive Management',

                  menuTitle:
                      'Director Menu',

                  menuItems:
                      directorMenu,

                  storageKey:
                      'agrimonitor-director-sidebar-scroll',
              }
            : isCropHead
              ? {
                    role:
                        'Crop Department Head',

                    subtitle:
                        'Crop Department',

                    menuTitle:
                        'Crop Head Menu',

                    menuItems:
                        cropHeadMenu,

                    storageKey:
                        'agrimonitor-crop-head-sidebar-scroll',
                }
              : isBusinessHead
                ? {
                      role:
                          'Business Office Head',

                      subtitle:
                          'Business Office',

                      menuTitle:
                          'Business Office Menu',

                      menuItems:
                          businessOfficeMenu,

                      storageKey:
                          'agrimonitor-business-head-sidebar-scroll',
                  }
                : {
                      role:
                          role ||
                          'Department Staff',

                      subtitle:
                          'Crop Production',

                      menuTitle:
                          'Staff Menu',

                      /*
                      |--------------------------------------------------------------------------
                      | STAFF MENU
                      |--------------------------------------------------------------------------
                      |
                      | Staff pages are still using their existing sidebar structure.
                      | We will revise Staff when we reach that role.
                      |
                      */

                      menuItems: [
    {
        page: 'dashboard',
        label: 'Dashboard',
        href: '/staff/dashboard',
        icon: 'mdi:view-dashboard-outline',
    },
    {
        page: 'tasks',
        label: 'My Tasks',
        href: '/staff/tasks',
        icon: 'mdi:clipboard-text-outline',
    },
    {
        page: 'production',
        label: 'Production Entries',
        href: '/staff/production-entries',
        icon: 'mdi:file-document-edit-outline',
    },
    {
        page: 'submissions',
        label: 'My Submissions',
        href: '/staff/submissions',
        icon: 'mdi:history',
    },
],

                      storageKey:
                          'agrimonitor-staff-sidebar-scroll',
                  }


    /*
    |--------------------------------------------------------------------------
    | UPDATE EMAIL
    |--------------------------------------------------------------------------
    */

    const submitEmail =
        (event) => {
            event.preventDefault()

            emailForm.clearErrors()

            emailForm.patch(
                '/account/settings/email',
                {
                    preserveScroll:
                        true,
                }
            )
        }


    /*
    |--------------------------------------------------------------------------
    | UPDATE PASSWORD
    |--------------------------------------------------------------------------
    */

    const submitPassword =
        (event) => {
            event.preventDefault()

            passwordForm.clearErrors()

            passwordForm.patch(
                '/account/settings/password',
                {
                    preserveScroll:
                        true,

                    onSuccess:
                        () => {
                            passwordForm.reset(
                                'current_password',
                                'password',
                                'password_confirmation'
                            )
                        },
                }
            )
        }


    return (
        <>

            <Head title="Account Settings" />


            <ManagementLayout
                user={account}
                role={
                    layoutConfig.role
                }
                subtitle={
                    layoutConfig.subtitle
                }
                menuTitle={
                    layoutConfig.menuTitle
                }
                activePage="settings"
                menuItems={
                    layoutConfig.menuItems
                }
                storageKey={
                    layoutConfig.storageKey
                }
            >

                <div className="space-y-6">


                    {/* HERO */}
                    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7">

                        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[38px] border-white/5" />


                        <div className="relative max-w-3xl">

                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">

                                <Icon
                                    icon="mdi:cog-outline"
                                    width="17"
                                />

                                Account Management

                            </div>


                            <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
                                Account Settings
                            </h1>


                            <p className="mt-2 max-w-2xl text-sm leading-6 text-green-100 sm:text-base">
                                Review your account
                                information and securely
                                update your sign-in email
                                and password.
                            </p>

                        </div>

                    </section>



                    {/* PROFILE + EMAIL */}
                    <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">


                        {/* PROFILE */}
                        <div className="rounded-3xl border border-green-100 bg-white p-5 shadow-sm sm:p-6">

                            <SectionTitle
                                icon="mdi:account-circle-outline"
                                iconClass="bg-green-50 text-green-700"
                                title="Profile Information"
                                subtitle="Your account name and assigned system role."
                            />


                            <div className="space-y-4">

                                <FormField
                                    label="Full Name"
                                    value={
                                        account?.name ||
                                        ''
                                    }
                                    disabled
                                />


                                <FormField
                                    label="Role"
                                    value={
                                        role
                                    }
                                    disabled
                                />

                            </div>

                        </div>



                        {/* CHANGE EMAIL */}
                        <form
                            onSubmit={
                                submitEmail
                            }
                            noValidate
                            className="rounded-3xl border border-green-100 bg-white p-5 shadow-sm sm:p-6"
                        >

                            <SectionTitle
                                icon="mdi:email-outline"
                                iconClass="bg-blue-50 text-blue-700"
                                title="Change Email"
                                subtitle="Update the email address used to sign in to AgriMonitor."
                            />


                            <FormField
                                label="Email Address"
                                type="email"
                                value={
                                    emailForm
                                        .data
                                        .email
                                }
                                onChange={(
                                    event
                                ) =>
                                    emailForm.setData(
                                        'email',
                                        event
                                            .target
                                            .value
                                    )
                                }
                                error={
                                    emailForm
                                        .errors
                                        .email
                                }
                            />


                            <div className="mt-5 flex justify-stretch sm:justify-end">

                                <button
                                    type="submit"
                                    disabled={
                                        emailForm.processing
                                    }
                                    className="w-full rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                                >

                                    {emailForm.processing
                                        ? 'Saving...'
                                        : 'Save Email'}

                                </button>

                            </div>

                        </form>

                    </section>



                    {/* CHANGE PASSWORD */}
                    <form
                        onSubmit={
                            submitPassword
                        }
                        noValidate
                        className="rounded-3xl border border-green-100 bg-white p-5 shadow-sm sm:p-6"
                    >

                        <SectionTitle
                            icon="mdi:lock-outline"
                            iconClass="bg-amber-50 text-amber-700"
                            title="Change Password"
                            subtitle="Enter your current password before setting a new password."
                        />


                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">


                            {/* CURRENT PASSWORD */}
                            <FormField
                                label="Current Password"
                                type="password"
                                value={
                                    passwordForm
                                        .data
                                        .current_password
                                }
                                onChange={(
                                    event
                                ) =>
                                    passwordForm.setData(
                                        'current_password',
                                        event
                                            .target
                                            .value
                                    )
                                }
                                error={
                                    passwordForm
                                        .errors
                                        .current_password
                                }
                            />



                            {/* NEW PASSWORD */}
                            <FormField
                                label="New Password"
                                type="password"
                                value={
                                    passwordForm
                                        .data
                                        .password
                                }
                                onChange={(
                                    event
                                ) =>
                                    passwordForm.setData(
                                        'password',
                                        event
                                            .target
                                            .value
                                    )
                                }
                                error={
                                    passwordForm
                                        .errors
                                        .password
                                }
                            />



                            {/* CONFIRM PASSWORD */}
                            <FormField
                                label="Confirm New Password"
                                type="password"
                                value={
                                    passwordForm
                                        .data
                                        .password_confirmation
                                }
                                onChange={(
                                    event
                                ) =>
                                    passwordForm.setData(
                                        'password_confirmation',
                                        event
                                            .target
                                            .value
                                    )
                                }
                                error={
                                    passwordForm
                                        .errors
                                        .password_confirmation
                                }
                            />

                        </div>


                        <div className="mt-5 flex justify-stretch sm:justify-end">

                            <button
                                type="submit"
                                disabled={
                                    passwordForm.processing
                                }
                                className="w-full rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                            >

                                {passwordForm.processing
                                    ? 'Saving...'
                                    : 'Update Password'}

                            </button>

                        </div>

                    </form>

                </div>

            </ManagementLayout>

        </>
    )
}



/*
|--------------------------------------------------------------------------
| SECTION TITLE
|--------------------------------------------------------------------------
*/

function SectionTitle({
    icon,
    iconClass,
    title,
    subtitle,
}) {
    return (
        <div className="mb-5 flex items-start gap-3">

            <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${iconClass}`}
            >

                <Icon
                    icon={icon}
                    width="25"
                />

            </div>


            <div className="min-w-0">

                <h2 className="text-lg font-bold leading-tight text-gray-900">
                    {title}
                </h2>

                <p className="mt-1 break-words text-sm leading-5 text-gray-500">
                    {subtitle}
                </p>

            </div>

        </div>
    )
}



/*
|--------------------------------------------------------------------------
| FORM FIELD
|--------------------------------------------------------------------------
*/

function FormField({
    label,
    type = 'text',
    value,
    onChange,
    disabled = false,
    error,
}) {
    const [
        showPassword,
        setShowPassword,
    ] = useState(false)


    const isPassword =
        type === 'password'


    const inputType =
        isPassword &&
        showPassword
            ? 'text'
            : type


    return (
        <div>

            <label className="mb-2 block text-sm font-medium text-gray-600">
                {label}
            </label>


            <div className="relative">

                <input
                    type={inputType}
                    value={
                        value ?? ''
                    }
                    onChange={
                        onChange
                    }
                    disabled={
                        disabled
                    }
                    className={`w-full rounded-xl border px-4 py-3 outline-none transition ${
                        isPassword
                            ? 'pr-12'
                            : ''
                    } ${
                        disabled
                            ? 'cursor-not-allowed border-gray-200 bg-gray-50 text-gray-500'
                            : error
                              ? 'border-red-300 bg-red-50 focus:border-red-400 focus:ring-2 focus:ring-red-100'
                              : 'border-gray-200 bg-white focus:border-green-500 focus:ring-2 focus:ring-green-100'
                    }`}
                />


                {isPassword &&
                    !disabled && (

                        <button
                            type="button"
                            onClick={() =>
                                setShowPassword(
                                    (
                                        current
                                    ) =>
                                        !current
                                )
                            }
                            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-gray-400 transition hover:text-green-700"
                            aria-label={
                                showPassword
                                    ? `Hide ${label}`
                                    : `Show ${label}`
                            }
                            title={
                                showPassword
                                    ? 'Hide password'
                                    : 'Show password'
                            }
                        >

                            <Icon
                                icon={
                                    showPassword
                                        ? 'mdi:eye-off-outline'
                                        : 'mdi:eye-outline'
                                }
                                width="21"
                            />

                        </button>

                    )}

            </div>


            {error && (

                <p className="mt-2 text-sm text-red-600">
                    {error}
                </p>

            )}

        </div>
    )
}