import { useState } from 'react'
import { Icon } from '@iconify/react'

import ManagementSidebar from './ManagementSidebar'
import ManagementNotification from './ManagementNotification'

export default function ManagementLayout({
    user = {},
    role = '',
    subtitle = 'Management System',
    menuTitle = 'Main Menu',
    activePage = '',
    menuItems = [],
    storageKey = 'agrimonitor-management-sidebar-scroll',
    children,
}) {
    const [sidebarOpen, setSidebarOpen] = useState(false)

    return (
        <div className="flex min-h-screen overflow-x-hidden bg-[#f6faf6] text-gray-800">

            {/* MOBILE SIDEBAR OVERLAY */}
            {sidebarOpen && (
                <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close navigation menu"
                    className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
                />
            )}


            {/* SIDEBAR */}
            <ManagementSidebar
                user={user}
                role={role}
                subtitle={subtitle}
                menuTitle={menuTitle}
                activePage={activePage}
                menuItems={menuItems}
                storageKey={storageKey}
                sidebarOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />


            {/* MAIN CONTENT */}
            <main className="min-h-screen min-w-0 flex-1 lg:ml-[280px]">

                {/* MOBILE / TABLET MENU BUTTON ONLY */}
                <div className="sticky top-0 z-30 flex h-16 items-center border-b border-green-100 bg-white/95 px-4 backdrop-blur lg:hidden">

                    <button
                        type="button"
                        onClick={() =>
                            setSidebarOpen(true)
                        }
                        aria-label="Open navigation menu"
                        className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-800 transition hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                        <Icon
                            icon="mdi:menu"
                            width="25"
                        />
                    </button>

                </div>


                {/* PAGE CONTENT */}
                <section className="px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">

                    <ManagementNotification />

                    {children}

                </section>

            </main>

        </div>
    )
}