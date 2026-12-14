import { useEffect, useState } from 'react'
import { Head, router, useForm } from '@inertiajs/react'
import { Icon } from '@iconify/react'

import ManagementLayout from '../../components/ManagementLayout'
import { businessOfficeMenu } from '../../components/managementMenus'

const URL = '/business-head/crop-master'

function countDependencies(crop) {
    const dependencies = crop.dependencies ?? {}

    return (
        Number(dependencies.production ?? 0) +
        Number(dependencies.inventory ?? 0) +
        Number(dependencies.pricing ?? 0)
    )
}

function EditCropModal({
    crop,
    categories,
    units,
    onClose,
}) {
    const form = useForm({
        name: crop.name ?? '',
        category: crop.category ?? '',
        unit: crop.unit ?? '',
    })

    const [customUnit, setCustomUnit] = useState(
        !units.includes(crop.unit) && crop.unit ? true : false
    )
    const [confirmOpen, setConfirmOpen] = useState(false)
    const [localError, setLocalError] = useState('')

    const unitChanged = form.data.unit.trim() !== String(crop.unit ?? '').trim()
const categoryChanged =
    form.data.category.trim() !== String(crop.category ?? '').trim()
    const hasDependencies = countDependencies(crop) > 0

    const validate = () => {
        if (
            !form.data.name.trim() ||
            !form.data.category.trim() ||
            !form.data.unit.trim()
        ) {
            setLocalError('All fields are required. Please complete every field.')
            return false
        }

        if (categoryChanged && hasDependencies) {
    setLocalError(
        'Category change is restricted because this crop has related records.'
    )
    return false
}

        setLocalError('')
        return true
    }

    const openConfirmation = (event) => {
        event.preventDefault()

        if (!validate()) return

        setConfirmOpen(true)
    }

  const saveChanges = () => {
    if (!validate()) {
        setConfirmOpen(false)
        return
    }

    const payload = {
    name: form.data.name.trim(),
    category: form.data.category.trim(),
    unit: form.data.unit.trim(),
    confirm_unit_correction: unitChanged && confirmOpen,
}

    const unchanged =
        payload.name === String(crop.name ?? '').trim() &&
        payload.category === String(crop.category ?? '').trim() &&
        payload.unit === String(crop.unit ?? '').trim()

    if (unchanged) {
        setConfirmOpen(false)
        onClose('No changes were made.')
        return
    }

    form.transform(() => payload)

    form.patch(`${URL}/${crop.id}`, {
        preserveScroll: true,

        onSuccess: () => {
            setConfirmOpen(false)
            onClose('Crop information updated successfully.')
        },

        onError: (errors) => {
            setConfirmOpen(false)

            if (errors.name?.includes('already been taken')) {
                setLocalError('This crop name already exists.')
            } else {
                setLocalError(
                    Object.values(errors)[0] ||
                    'Unable to save crop changes. Please try again.'
                )
            }
        },
    })
}

    useEffect(() => {
        const onEscape = (event) => {
            if (event.key === 'Escape' && !form.processing) {
                if (confirmOpen) setConfirmOpen(false)
                else onClose()
            }
        }

        window.addEventListener('keydown', onEscape)
        return () => window.removeEventListener('keydown', onEscape)
    }, [confirmOpen, form.processing, onClose])

    const fieldClass =
        'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm ' +
        'outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100'

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-6">
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Edit Crop"
                className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-2xl"
            >
                <div className="flex items-start justify-between border-b border-gray-100 p-5">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">
                            Edit Crop Information
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Update the selected crop master record.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={form.processing}
                        aria-label="Close"
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                    >
                        <Icon icon="mdi:close" width="22" />
                    </button>
                </div>

                <form onSubmit={openConfirmation} className="space-y-5 p-5">
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Crop Name <span className="text-red-600">*</span>
                        </label>
                        <input
                            required
                            maxLength={255}
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            className={fieldClass}
                            placeholder="Enter crop name"
                        />
                        {form.errors.name && (
                            <p className="mt-1 text-xs text-red-600">{form.errors.name}</p>
                        )}
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Category <span className="text-red-600">*</span>
                        </label>
                        <input
                            required
                            list="crop-master-categories"
                            maxLength={255}
                            value={form.data.category}
                            onChange={(e) => form.setData('category', e.target.value)}
                            className={fieldClass}
                            placeholder="Select or enter category"
                        />
                        <datalist id="crop-master-categories">
                            {categories.map((category) => (
                                <option key={category} value={category} />
                            ))}
                        </datalist>
                        {form.errors.category && (
                            <p className="mt-1 text-xs text-red-600">{form.errors.category}</p>
                        )}
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Unit of Measurement <span className="text-red-600">*</span>
                        </label>
                        <select
                            required
                            value={customUnit ? '__other__' : form.data.unit}
                            onChange={(e) => {
                                const other = e.target.value === '__other__'
                                setCustomUnit(other)
                                form.setData('unit', other ? '' : e.target.value)
                            }}
                            className={fieldClass}
                        >
                            <option value="" disabled>Select unit</option>
                            {units.map((unit) => (
                                <option key={unit} value={unit}>{unit}</option>
                            ))}
                            <option value="__other__">Other (Specify Unit)</option>
                        </select>

                        {customUnit && (
                            <input
                                required
                                maxLength={255}
                                value={form.data.unit}
                                onChange={(e) => form.setData('unit', e.target.value)}
                                className={`${fieldClass} mt-3`}
                                placeholder="Specify unit of measurement"
                            />
                        )}

                        {form.errors.unit && (
                            <p className="mt-1 text-xs text-red-600">{form.errors.unit}</p>
                        )}

                        {unitChanged && hasDependencies && (
    <p className="mt-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
        This correction will update related historical units.
        Quantities and prices will remain unchanged.
        Proceed only if the original unit was incorrectly recorded.
    </p>
)}
                    </div>

                    {localError && (
                        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                            {localError}
                        </p>
                    )}

                    <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={form.processing}
                            className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
                        >
                            Review Changes
                        </button>
                    </div>
                </form>
            </div>

            {confirmOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        aria-label="Confirm Crop Changes"
                        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
                    >
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-700">
                            <Icon icon="mdi:shield-check-outline" width="27" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900">
                            Confirm Crop Changes
                        </h3>
                        <p className="mt-2 text-sm text-gray-600">
                            {unitChanged && hasDependencies
    ? 'Confirm only if the original historical unit was incorrect. This is a unit correction, not a quantity or price conversion.'
    : 'Please review the information before saving.'}
                        </p>

                        <div className="mt-4 space-y-3 rounded-xl bg-gray-50 p-4 text-sm">
                            {[
                                ['Crop Name', crop.name, form.data.name],
                                ['Category', crop.category, form.data.category],
                                ['Unit', crop.unit, form.data.unit],
                            ].map(([label, before, after]) => (
                                <div key={label}>
                                    <p className="text-xs font-semibold text-gray-500">{label}</p>
                                    <p className="break-words text-gray-600">
                                        {before || '—'} →{' '}
                                        <span className="font-semibold text-gray-900">
                                            {after}
                                        </span>
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                disabled={form.processing}
                                onClick={() => setConfirmOpen(false)}
                                className="rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold"
                            >
                                Go Back
                            </button>
                            <button
                                type="button"
                                disabled={form.processing}
                                onClick={saveChanges}
                                className="rounded-xl bg-green-700 px-4 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
                            >
                                {form.processing ? 'Saving...' : 'Confirm & Save'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default function BusinessHeadCropMaster({
    businessHead = {},
    crops = [],
    categories = [],
    units = [],
    filters = {},
}) {
    const [search, setSearch] = useState(filters.search ?? '')
    const [editingCrop, setEditingCrop] = useState(null)
    const [notice, setNotice] = useState(null)

const closeEditor = (message = null) => {
    setEditingCrop(null)

    if (typeof message === 'string' && message.trim()) {
        setNotice({
            type: 'success',
            message,
        })
    }
}

    const applySearch = (event) => {
        event.preventDefault()

        router.get(
            URL,
            { search: search.trim() },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        )
    }

    const clearSearch = () => {
        setSearch('')
        router.get(URL, {}, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        })
    }

    return (
        <ManagementLayout
            user={businessHead}
            role="Business Office Head"
            subtitle="Crop Production Monitoring"
            menuTitle="Business Office Menu"
            activePage="crop-master"
            menuItems={businessOfficeMenu}
            storageKey="agrimonitor-business-head-sidebar-scroll"
        >
            <Head title="Crop Master List" />

            <div className="space-y-6">
                {notice && (
    <div
        role="status"
        className="flex items-start justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
    >
        <div className="flex items-center gap-2">
            <Icon icon="mdi:check-circle-outline" width="21" />
            <span>{notice.message}</span>
        </div>

        <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
            className="rounded p-1 hover:bg-green-100"
        >
            <Icon icon="mdi:close" width="18" />
        </button>
    </div>
)}
                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7">
                    <div className="pointer-events-none absolute -right-12 -top-20 h-52 w-52 rounded-full border-[35px] border-white/5" />

                    <div className="relative">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-green-100">
                            <Icon icon="mdi:sprout-outline" width="18" />
                            Crop Management
                        </div>
                        <h1 className="text-2xl font-bold sm:text-3xl">
                            Crop Master List
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm text-green-100">
                            View and maintain crop names, categories, and units of measurement.
                            Historical unit corrections require confirmation and dependency validation.
                        </p>
                    </div>
                </section>

                <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="border-b border-gray-100 p-4 sm:p-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900">
                                    Crop Records
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    {crops.length} matching crop records
                                </p>
                            </div>

                            <form onSubmit={applySearch} className="flex w-full max-w-md gap-2">
                                <div className="relative min-w-0 flex-1">
                                    <Icon
                                        icon="mdi:magnify"
                                        width="19"
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    />
                                    <input
                                        type="search"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search crop, category, unit..."
                                        className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-green-500"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="rounded-xl bg-green-700 px-4 text-sm font-semibold text-white hover:bg-green-800"
                                >
                                    Search
                                </button>
                                <button
                                    type="button"
                                    onClick={clearSearch}
                                    className="rounded-xl border border-gray-200 px-3 text-sm text-gray-600 hover:bg-gray-50"
                                >
                                    Clear
                                </button>
                            </form>
                        </div>
                    </div>

                    <div className="max-h-[42rem] overflow-auto">
                        <table className="w-full min-w-[850px] text-left text-sm">
                            <thead className="sticky top-0 z-10 bg-gray-50 text-xs uppercase tracking-wide text-gray-600">
                                <tr>
                                    <th className="px-5 py-4">Crop Name</th>
                                    <th className="px-5 py-4">Category</th>
                                    <th className="px-5 py-4">Unit</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Related Records</th>
                                    <th className="px-5 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {crops.map((crop) => (
                                    <tr key={crop.id} className="hover:bg-green-50/40">
                                        <td className="px-5 py-4 font-semibold text-gray-900">
                                            {crop.name}
                                        </td>
                                        <td className="px-5 py-4">{crop.category}</td>
                                        <td className="px-5 py-4">{crop.unit}</td>
                                        <td className="px-5 py-4">
                                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                crop.is_active
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-gray-100 text-gray-600'
                                            }`}>
                                                {crop.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            {countDependencies(crop).toLocaleString()}
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            <button
                                                type="button"
                                                onClick={() => setEditingCrop(crop)}
                                                className="inline-flex items-center gap-2 rounded-lg border border-green-200 px-3 py-2 font-semibold text-green-800 hover:bg-green-50"
                                            >
                                                <Icon icon="mdi:pencil-outline" width="17" />
                                                Edit
                                            </button>
                                        </td>
                                    </tr>
                                ))}

                                {crops.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-5 py-16 text-center text-gray-500">
                                            <Icon
                                                icon="mdi:magnify-close"
                                                width="32"
                                                className="mx-auto mb-3 text-gray-300"
                                            />
                                            No matching crop records found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>

            {editingCrop && (
    <EditCropModal
        key={editingCrop.id}
        crop={editingCrop}
        categories={categories}
        units={units}
        onClose={closeEditor}
    />
)}
        </ManagementLayout>
    )
}