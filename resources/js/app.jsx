import '../css/app.css'
import { createInertiaApp } from '@inertiajs/react'
import { createRoot } from 'react-dom/client'
import './components/localIcons'

const pages = import.meta.glob('./pages/**/*.jsx')

createInertiaApp({
    resolve: async (name) => {
        const page = pages[`./pages/${name}.jsx`]

        if (!page) {
            throw new Error(`Page not found: ${name}`)
        }

        return await page()
    },

    setup({ el, App, props }) {
        createRoot(el).render(
            <App {...props} />
        )
    },
})