import { useState } from "react";
import { router } from "@inertiajs/react";
import { Icon } from "@iconify/react";
import { useLayoutEffect, useRef } from 'react'

export default function CropHeadValidation({ cropHead, entries = [] }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [selectedEntry, setSelectedEntry] = useState(null);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectionReason, setRejectionReason] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [rejectError, setRejectError] = useState("");

    const openReviewModal = (entry) => {
        setSelectedEntry(entry);
        setShowReviewModal(true);
    };

    const closeModals = () => {
        setSelectedEntry(null);
        setShowReviewModal(false);
        setShowRejectModal(false);
        setRejectionReason("");
        setRejectError("");
    };

    const showSuccess = (message) => {
        setSuccessMessage(message);

        setTimeout(() => {
            setSuccessMessage("");
        }, 2500);
    };

    const validateEntry = () => {
        if (!selectedEntry || isSubmitting) return;

        setIsSubmitting(true);

        router.post(`/crop-head/validation/${selectedEntry.id}/validate`, {}, {
            preserveScroll: true,
            onSuccess: () => {
                closeModals();
                showSuccess("Entry validated successfully.");
            },
            onFinish: () => {
                setIsSubmitting(false);
            },
        });
    };

    const openRejectModal = () => {
        setShowReviewModal(false);
        setShowRejectModal(true);
    };

    const rejectEntry = () => {
        if (!selectedEntry || isSubmitting) return;
        if (!rejectionReason.trim()) {
    setRejectError("Correction remarks are required.");
    return;
}

        setIsSubmitting(true);

        router.post(`/crop-head/validation/${selectedEntry.id}/reject`,
            {
                rejection_reason: rejectionReason,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    closeModals();
                    showSuccess("Entry rejected successfully. Correction remarks saved.");
                },
                onFinish: () => {
                    setIsSubmitting(false);
                },
            }
        );
    };
    const isChanged = (oldValue, newValue) => {
    return String(oldValue ?? "-") !== String(newValue ?? "-");
};

const comparisonRows = (entry) => {
    if (!entry?.original_entry) return [];

    return [
        {
            field: "Quantity",
            previous: `${entry.original_entry.quantity} ${entry.original_entry.unit}`,
            current: `${entry.quantity} ${entry.unit}`,
        },
        {
            field: "Entry Date",
            previous: entry.original_entry.entry_date,
            current: entry.entry_date,
        },
        {
            field: "Cause",
            previous: entry.original_entry.cause || "-",
            current: entry.cause || "-",
        },
        {
            field: "Remarks",
            previous: entry.original_entry.remarks || "-",
            current: entry.remarks || "-",
        },
    ];
};

const initials =
    cropHead.name
        ?.split(" ")
        .filter(Boolean)
        .map(word => word[0])
        .slice(0,2)
        .join("")
        .toUpperCase() || "CH";

const activePage = 'validation'

const navClass = (page) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl transition ${
        activePage === page
            ? 'bg-green-600 text-white shadow-md'
            : 'text-green-100 hover:bg-white/10'
    }`

const sidebarNavRef = useRef(null)

useLayoutEffect(() => {
    const nav = sidebarNavRef.current

    if (!nav) {
        return
    }

    const storageKey = 'agrimonitor-crop-head-sidebar-scroll'
    const savedPosition = sessionStorage.getItem(storageKey)

    if (savedPosition !== null) {
        nav.scrollTop = Number(savedPosition)
    }

    const savePosition = () => {
        sessionStorage.setItem(
            storageKey,
            String(nav.scrollTop)
        )
    }

    nav.addEventListener('scroll', savePosition)

    return () => {
        savePosition()
        nav.removeEventListener('scroll', savePosition)
    }
}, [])


    return (
    <div className="flex min-h-screen overflow-x-hidden bg-[#f6faf6] text-gray-800">
        {/* SUCCESS POPUP */}
        {successMessage && (
            <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/30 px-4">
    <div className="w-full max-w-[430px] rounded-3xl bg-white p-6 text-center shadow-2xl sm:p-8">
                    <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
                        <Icon
                            icon="mdi:check-circle"
                            className="text-green-600"
                            width="58"
                        />
                    </div>

                    <h2 className="text-2xl font-bold text-green-700">
                        Success
                    </h2>

                    <p className="text-gray-600 mt-3">
                        {successMessage}
                    </p>

                </div>
            </div>
        )}

        {sidebarOpen && (
    <button
        type="button"
        onClick={() => setSidebarOpen(false)}
        aria-label="Close navigation menu"
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
    />
)}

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
        onClick={() => setSidebarOpen(false)}
        aria-label="Close navigation menu"
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 lg:hidden"
    >
        <Icon icon="mdi:close" width="24" />
    </button>

    <div className="flex items-center gap-3 pr-10 lg:pr-0">
        <div className="w-12 h-12 shrink-0 flex items-center justify-center">
    <img
        src="/images/agrimonitor-logo.png"
        alt="AgriMonitor logo"
        className="w-12 h-12 object-contain drop-shadow-sm"
    />
</div>

            <div className="min-w-0">
                <h1 className="text-2xl font-bold leading-tight">
                    AgriMonitor
                </h1>

                <p className="text-green-200 text-sm">
                    Crop Department
                </p>
            </div>
        </div>
    </div>

    <div className="px-5 py-5 shrink-0">
        <div className="bg-white/10 rounded-2xl p-4 border border-white/10">
            <div className="flex items-center gap-3">
                <div className="w-12 h-12 shrink-0 rounded-full bg-green-100 text-green-800 flex items-center justify-center font-bold">
                    {initials}
                </div>

                <div className="min-w-0">
                    <h2 className="font-semibold text-white truncate">
                        {cropHead.name}
                    </h2>

                    <p className="text-green-200 text-xs truncate">
                        {cropHead.email}
                    </p>

                    <p className="text-green-300 text-xs mt-1 truncate">
                        {cropHead.role}
                    </p>
                </div>
            </div>
        </div>
    </div>

    <nav
    ref={sidebarNavRef}
    onClick={(event) => {
        if (event.target.closest('a')) {
            setSidebarOpen(false)
        }
    }}
    className="flex-1 min-h-0 space-y-2 overflow-y-auto px-5"
>
        <p className="text-xs tracking-widest text-green-300 uppercase mb-3">
            Crop Head Menu
        </p>

        <a
            href="/crop-head/dashboard"
            className={navClass('dashboard')}
        >
            <Icon
                icon="mdi:view-dashboard-outline"
                width="21"
                height="21"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                Dashboard
            </span>
        </a>
<a
    href="/crop-head/staff-accounts"
    onClick={() => setSidebarOpen(false)}
    className={navClass('staff-accounts')}
>
    <Icon
        icon="mdi:account-group-outline"
        width="21"
        height="21"
        className="shrink-0"
    />

    <span className="text-sm font-medium">
        Staff Account Management
    </span>
</a>
        <a
            href="/crop-head/validation"
            className={navClass('validation')}
        >
            <Icon
                icon="mdi:clipboard-check-outline"
                width="21"
                height="21"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                Validation
            </span>
        </a>

        <a
            href="/crop-head/task-management"
            className={navClass('tasks')}
        >
            <Icon
                icon="mdi:clipboard-list-outline"
                width="21"
                height="21"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                Task Management
            </span>
        </a>

        <a
            href="/crop-head/inventory-movement"
            className={navClass('inventory')}
        >
            <Icon
                icon="mdi:swap-horizontal"
                width="21"
                height="21"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                Inventory Movement
            </span>
        </a>
{/*
        <a
            href="/crop-head/descriptive-analytics"
            className={navClass('analytics')}
        >
            <Icon
                icon="mdi:chart-box-outline"
                width="21"
                height="21"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                Analytics
            </span>
        </a>
*/}
<a
    href="/crop-head/reports"
    className={navClass('reports')}
>
    <Icon
        icon="mdi:file-chart-outline"
        width="21"
        height="21"
        className="shrink-0"
    />

    <span className="text-sm font-medium">
        Reports
    </span>
</a>

        <a
            href="/crop-head/forecast-results"
            className={navClass('forecast')}
        >
            <Icon
                icon="mdi:chart-line"
                width="21"
                height="21"
                className="shrink-0"
            />
            <span className="text-sm font-medium">
                Forecast Results
            </span>
        </a>

        <a
            href="/account/settings"
            className={navClass('settings')}
        >
            <Icon
                icon="mdi:cog-outline"
                width="21"
                height="21"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                Account Settings
            </span>
        </a>
    </nav>

    <div className="px-5 pb-6 pt-4 shrink-0">
        <a
            href="/logout"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-red-50 hover:text-red-600 transition text-green-100"
        >
            <Icon
                icon="mdi:logout"
                width="20"
                height="20"
                className="shrink-0"
            />

            <span className="text-sm font-medium">
                Logout
            </span>
        </a>
    </div>
</aside>

        {/* MAIN */}

        <main className="min-h-screen min-w-0 flex-1 lg:ml-[280px]">
<div className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-green-100 bg-white/95 px-4 backdrop-blur lg:hidden">
    <button
        type="button"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open navigation menu"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700 transition hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-green-500"
    >
        <Icon icon="mdi:menu" width="24" />
    </button>

    <img
        src="/images/agrimonitor-logo.png"
        alt="AgriMonitor logo"
        className="h-10 w-10 shrink-0 object-contain"
    />

    <div className="min-w-0">
        <p className="truncate font-semibold">
            AgriMonitor
        </p>

        <p className="truncate text-xs text-gray-500">
            Validation Queue
        </p>
    </div>
</div>

<div className="px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">

    <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-r from-[#064e3b] via-[#076b50] to-[#0f766e] p-5 text-white shadow-lg sm:p-7 lg:p-8">
        <div className="pointer-events-none absolute -right-8 -top-10 opacity-10">
            <Icon
                icon="mdi:clipboard-check-outline"
                className="h-44 w-44 sm:h-52 sm:w-52"
            />
        </div>

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-green-100 ring-1 ring-white/10">
                    <Icon
                        icon="mdi:shield-check-outline"
                        width="16"
                    />

                    Crop Head Review Workspace
                </div>

                <h1 className="text-2xl font-bold leading-tight sm:text-3xl">
                    Validation Queue
                </h1>

                <p className="mt-2 text-sm leading-6 text-green-100">
                    Review pending production records, verify corrections,
                    and approve or return entries that require changes.
                </p>
            </div>

            <div className="rounded-2xl bg-white/10 px-5 py-4 ring-1 ring-white/10">
                <p className="text-xs text-green-200">
                    Pending Review
                </p>

                <p className="mt-1 text-3xl font-bold">
                    {entries.length}
                </p>

                <p className="mt-1 text-xs text-green-200">
                    records awaiting validation
                </p>
            </div>
        </div>
    </div>

            <div className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">
    <div className="border-b border-green-100 bg-gradient-to-r from-green-50 via-white to-white px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">
                    Pending Records
                </p>

                <h2 className="mt-1 text-lg font-bold text-gray-800 sm:text-xl">
                    Staff Submissions for Review
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Review each entry before approving or returning it for correction.
                </p>
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-xl bg-green-50 px-3 py-2 text-sm font-semibold text-green-700">
                <Icon
                    icon="mdi:clipboard-text-clock-outline"
                    width="18"
                />

                {entries.length} pending
            </div>
        </div>
    </div>

    <div className="max-h-[38rem] overflow-auto">

        <table className="min-w-[1050px] w-full"> 

                    <thead className="sticky top-0 z-10 bg-green-50">
<tr>
                            <th className="text-left px-6 py-4">
                                Crop
                            </th>

                            <th className="text-left px-6 py-4">
                                Category
                            </th>

                            <th className="text-left px-6 py-4">
                                Entry Type
                            </th>

                            <th className="text-left px-6 py-4">
                                Quantity
                            </th>

                            <th className="text-left px-6 py-4">
                                Submitted By
                            </th>

                            <th className="text-left px-6 py-4">
                                Date
                            </th>

                            <th className="text-center px-6 py-4">
                                Action
                            </th>
                        </tr>
                    </thead>
 
                    <tbody>
                        {entries.length > 0 ? (
                            entries.map((entry) => (
                                <tr
                                    key={entry.id}
                                    className="border-t hover:bg-green-50/40 transition"
                                >
                                    <td className="px-6 py-4">
    <div className="font-medium">
        {entry.crop}
    </div>


    {entry.corrects_entry_id && (
        <div className="inline-flex items-center gap-1 mt-2 px-2 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium">
            <Icon icon="mdi:refresh" width="14" />
            Corrected Entry • Original #{entry.corrects_entry_id}
        </div>
    )}
</td>

                                    <td className="px-6 py-4">
                                        {entry.category}
                                    </td>

                                    <td className="px-6 py-4">
                                        {entry.entry_type}
                                    </td>

                                    <td className="px-6 py-4">
                                        {entry.quantity} {entry.unit}
                                    </td>

                                    <td className="px-6 py-4">
                                        {entry.submitted_by}
                                    </td>

                                    <td className="px-6 py-4">
                                        {entry.entry_date}
                                    </td>

                                    <td className="px-6 py-4 text-center">
                                        <button
    type="button"
    onClick={() => openReviewModal(entry)}
    className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800"
>
    <Icon
        icon="mdi:clipboard-search-outline"
        width="18"
    />

    Review
</button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
    <td
        colSpan="7"
        className="px-6 py-14"
    >
        <div className="mx-auto max-w-sm text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-300">
                <Icon
                    icon="mdi:clipboard-check-outline"
                    width="28"
                />
            </div>

            <p className="mt-4 font-semibold text-gray-500">
                Validation queue is clear
            </p>

            <p className="mt-1 text-sm leading-5 text-gray-400">
                New staff submissions will appear here when they are ready for review.
            </p>
        </div>
    </td>
</tr>
                        )}
                    </tbody>

                </table>
                </div>

            </div>
{/* REVIEW MODAL */}
{showReviewModal && selectedEntry && (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/40 px-3 py-4 sm:px-4">

        <div className="my-auto flex max-h-[94vh] w-full max-w-[900px] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">

            <div className="shrink-0 bg-gradient-to-r from-[#064e3b] to-[#0f766e] px-5 py-4 text-white sm:px-8 sm:py-5">
                <div className="flex items-center gap-3">
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
        <Icon
            icon="mdi:clipboard-search-outline"
            width="22"
        />
    </div>

    <div>
        <h2 className="text-xl font-bold sm:text-2xl">
            Review Entry
        </h2>

        <p className="mt-1 text-sm text-green-100">
            Check the submitted record before making a validation decision.
        </p>
    </div>
</div>

            
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">

                {selectedEntry.original_entry && (
                    <div className="mb-6 rounded-2xl border border-blue-200 bg-blue-50 p-4 sm:p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <Icon
                                icon="mdi:history"
                                className="text-blue-600"
                                width="22"
                            />

                            <h3 className="font-bold text-blue-800">
                                Previous Rejected Submission
                            </h3>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-6">
                            <div>
                                <p className="text-xs uppercase text-gray-500">
                                    Quantity
                                </p>

                                <p className="font-semibold">
                                    {selectedEntry.original_entry.quantity} {selectedEntry.original_entry.unit}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs uppercase text-gray-500">
                                    Entry Date
                                </p>

                                <p className="font-semibold">
                                    {selectedEntry.original_entry.entry_date}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs uppercase text-gray-500">
                                    Cause
                                </p>

                                <p className="font-semibold">
                                    {selectedEntry.original_entry.cause || "-"}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs uppercase text-gray-500">
                                    Staff Remarks
                                </p>

                                <p className="font-semibold">
                                    {selectedEntry.original_entry.remarks || "-"}
                                </p>
                            </div>
                        </div>

                        <div className="mt-5">
                            <p className="text-xs uppercase text-red-500">
                                Rejection Reason
                            </p>

                            <div className="mt-2 rounded-xl bg-red-100 text-red-700 p-4">
                                {selectedEntry.original_entry.rejection_reason || "No rejection reason recorded."}
                            </div>
                        </div>
                    </div>
                )}

                <div className="rounded-2xl border border-green-200 bg-green-50 p-4 sm:p-6">
                    <div className="flex items-center gap-2 mb-4">
                        <Icon
                            icon="mdi:refresh"
                            className="text-green-700"
                            width="22"
                        />
                        <h3 className="font-bold text-green-800">
                            Current Submission
                        </h3>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-6">
                        <div>
                            <p className="text-xs uppercase text-gray-500">
                                Quantity
                            </p>

                            <p className="font-semibold">
                                {selectedEntry.quantity} {selectedEntry.unit}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs uppercase text-gray-500">
                                Entry Date
                            </p>

                            <p className="font-semibold">
                                {selectedEntry.entry_date}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs uppercase text-gray-500">
                                Cause
                            </p>

                            <p className="font-semibold">
                                {selectedEntry.cause || "-"}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs uppercase text-gray-500">
                                Staff Remarks
                            </p>

                            <p className="font-semibold">
                                {selectedEntry.remarks || "-"}
                            </p>
                        </div>
                    </div>
                </div>
                {selectedEntry.original_entry && (
                    <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-4 sm:p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <Icon
                                icon="mdi:compare-horizontal"
                                className="text-gray-700"
                                width="22"
                            />

                            <h3 className="font-bold text-gray-800">
                                Changes Made
                            </h3>
                        </div>

                        <div className="overflow-x-auto rounded-xl border border-gray-100">
    <table className="min-w-[650px] w-full text-sm">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="text-left px-4 py-3">Field</th>
                                        <th className="text-left px-4 py-3">Previous</th>
                                        <th className="text-left px-4 py-3">Current</th>
                                        <th className="text-left px-4 py-3">Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {comparisonRows(selectedEntry).map((row) => {
                                        const changed = isChanged(row.previous, row.current);

                                        return (
                                            <tr key={row.field} className="border-t">
                                                <td className="px-4 py-3 font-medium">
                                                    {row.field}
                                                </td>

                                                <td className="px-4 py-3 text-gray-500">
                                                    {row.previous}
                                                </td>

                                                <td className="px-4 py-3 font-semibold text-gray-800">
                                                    {row.current}
                                                </td>

                                                <td className="px-4 py-3">
                                                    {changed ? (
                                                        <span className="px-3 py-1 rounded-full bg-green-50 text-green-700 text-xs font-semibold">
                                                            Changed
                                                        </span>
                                                    ) : (
                                                        <span className="px-3 py-1 rounded-full bg-red-50 text-red-700 text-xs font-semibold">
                                                            No Change
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                <div className="sticky bottom-0 mt-6 flex flex-col-reverse gap-3 border-t border-gray-100 bg-white py-4 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={closeModals}
                        className="w-full rounded-xl bg-gray-100 px-5 py-3 text-gray-700 hover:bg-gray-200 sm:w-auto"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={openRejectModal}
                        className="w-full rounded-xl bg-red-600 px-5 py-3 text-white hover:bg-red-700 sm:w-auto"
                    >
                        Reject
                    </button>

                    <button
                        type="button"
                        onClick={validateEntry}
                        disabled={isSubmitting}
                        className={`w-full rounded-xl px-5 py-3 text-white sm:w-auto ${
                            isSubmitting
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-green-700 hover:bg-green-800'
                        }`}
                    >
                        {isSubmitting ? 'Validating...' : 'Validate'}
                    </button>
                </div>

            </div>
        </div>
    </div>
)}
            {showRejectModal && selectedEntry && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/40 px-4 py-6">

                    <div className="my-auto w-full max-w-[560px] overflow-hidden rounded-3xl bg-white shadow-2xl">

                        <div className="bg-red-600 px-5 py-4 text-white sm:px-8 sm:py-5">
                            <h2 className="text-2xl font-bold">
                                Reject Entry
                            </h2>

                            <p className="text-red-100 text-sm mt-1">
                                Correction remarks are required before rejecting this record.
                            </p>
                        </div>

                        <div className="overflow-y-auto p-5 sm:p-8 lg:p-10">

                            <div className="mb-5 bg-gray-50 rounded-2xl p-4">
                                <p className="text-sm text-gray-500">
                                    Entry
                                </p>

                                <p className="font-semibold">
                                    {selectedEntry.crop} • {selectedEntry.entry_type} • {selectedEntry.quantity} {selectedEntry.unit}
                                </p>
                            </div>

                            <label className="text-sm font-medium text-gray-700">
                                Correction Remarks
                            </label>

                            <textarea
                                className="mt-2 w-full border border-gray-200 rounded-2xl px-4 py-3 h-36 resize-none focus:outline-none focus:ring-2 focus:ring-red-200"
                                placeholder="Example: Please verify the recorded quantity based on the field report."
                                value={rejectionReason}
                                onChange={(e) => {
    setRejectionReason(e.target.value)
    setRejectError("")
}}
                            />
                            {rejectError && (
    <p className="text-red-600 text-sm mt-2">
        {rejectError}
    </p>
)}

                            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowRejectModal(false)
                                        setShowReviewModal(true)
                                    }}
                                    className="px-5 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 w-full sm:w-auto"
                                >
                                    Back
                                </button>

                                <button
                                    type="button"
                                    onClick={rejectEntry}
                                    disabled={isSubmitting}
                                    className={`w-full rounded-xl px-5 py-3 text-white sm:w-auto ${
    isSubmitting
        ? 'cursor-not-allowed bg-gray-400'
        : 'bg-red-600 hover:bg-red-700'
}`}
                                >
                                    {isSubmitting ? 'Rejecting...' : 'Reject Entry'}
                                </button>

                            </div>

                        </div>

                    </div>

                </div>
                        )}

        </div>
        </main>

    </div>
)
}