
import { addIcon } from '@iconify/react'

import dashboard from '@iconify-icons/mdi/view-dashboard-outline'
import cash from '@iconify-icons/mdi/cash-multiple'
import sprout from '@iconify-icons/mdi/sprout-outline'
import basket from '@iconify-icons/mdi/basket-outline'
import warehouse from '@iconify-icons/mdi/warehouse'
import chartLine from '@iconify-icons/mdi/chart-line'
import monitor from '@iconify-icons/mdi/monitor-dashboard'
import reports from '@iconify-icons/mdi/file-chart-outline'
import accounts from '@iconify-icons/mdi/account-group-outline'
import search from '@iconify-icons/mdi/clipboard-text-search-outline'
import analytics from '@iconify-icons/mdi/chart-box-outline'
import validation from '@iconify-icons/mdi/clipboard-check-outline'
import tasks from '@iconify-icons/mdi/clipboard-list-outline'
import inventory from '@iconify-icons/mdi/swap-horizontal'
import clipboard from '@iconify-icons/mdi/clipboard-text-outline'
import documentEdit from '@iconify-icons/mdi/file-document-edit-outline'
import history from '@iconify-icons/mdi/history'
import settings from '@iconify-icons/mdi/cog-outline'
import logout from '@iconify-icons/mdi/logout'
import menu from '@iconify-icons/mdi/menu'
import close from '@iconify-icons/mdi/close'
import arrowDown from '@iconify-icons/mdi/arrow-down-bold-box-outline'
import arrowUp from '@iconify-icons/mdi/arrow-up-bold-box-outline'
import alert from '@iconify-icons/mdi/alert-decagram-outline'

const icons = {
    'mdi:view-dashboard-outline': dashboard,
    'mdi:cash-multiple': cash,
    'mdi:sprout-outline': sprout,
    'mdi:basket-outline': basket,
    'mdi:warehouse': warehouse,
    'mdi:chart-line': chartLine,
    'mdi:monitor-dashboard': monitor,
    'mdi:file-chart-outline': reports,
    'mdi:account-group-outline': accounts,
    'mdi:clipboard-text-search-outline': search,
    'mdi:chart-box-outline': analytics,
    'mdi:clipboard-check-outline': validation,
    'mdi:clipboard-list-outline': tasks,
    'mdi:swap-horizontal': inventory,
    'mdi:clipboard-text-outline': clipboard,
    'mdi:file-document-edit-outline': documentEdit,
    'mdi:history': history,
    'mdi:cog-outline': settings,
    'mdi:logout': logout,
    'mdi:menu': menu,
    'mdi:close': close,
    'mdi:arrow-down-bold-box-outline': arrowDown,
    'mdi:arrow-up-bold-box-outline': arrowUp,
    'mdi:alert-decagram-outline': alert,
}

Object.entries(icons).forEach(([name, data]) => {
    addIcon(name, data)
})
