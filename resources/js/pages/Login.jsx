import { useEffect, useState } from 'react'
import { router } from '@inertiajs/react'
import {
    AlertCircle,
    Eye,
    EyeOff,
    Lock,
    Mail,
    ShieldCheck,
} from 'lucide-react'

export default function Login({ login_error }) {
    const [values, setValues] = useState({
        email: '',
        password: '',
    })

    const [showPassword, setShowPassword] = useState(false)
    const [processing, setProcessing] = useState(false)
    const [loginError, setLoginError] = useState('')

    const submit = (event) => {
        event.preventDefault()
        setLoginError('')

        const email = values.email.trim()
        const password = values.password.trim()

        if (!email) {
            setLoginError('Please enter your email address.')
            return
        }

        if (!email.endsWith('@agrimonitor.com')) {
            setLoginError('Please enter a valid email address.')
            return
        }

        if (!password) {
            setLoginError('Please enter your password.')
            return
        }

        setProcessing(true)

        router.post(
            '/login',
            {
                email,
                password,
            },
            {
                preserveScroll: true,

                onError: (errors) => {
                    setLoginError(
                        errors.email ||
                            errors.password ||
                            errors.role ||
                            'Unable to sign in. Please check your account details.'
                    )
                },

                onFinish: () => {
                    setProcessing(false)
                },
            }
        )
    }

    useEffect(() => {
        if (login_error) {
            setLoginError(login_error)
        }
    }, [login_error])

    return (
        <main className="relative min-h-screen w-full min-w-0 overflow-x-hidden bg-[#edf6ee]">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
            >
                <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-green-200/50 blur-3xl" />

                <div className="absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-emerald-100/70 blur-3xl" />
            </div>

            <div className="relative mx-auto flex min-h-screen w-full min-w-0 max-w-[1500px] items-center justify-center px-3 py-4 sm:px-6 sm:py-8 lg:px-10">
                <section className="grid w-full min-w-0 max-w-[1180px] grid-cols-1 overflow-hidden rounded-2xl border border-green-100 bg-white shadow-2xl sm:rounded-[30px] lg:min-h-[680px] lg:grid-cols-[1.1fr_0.9fr]">
                    {/* Desktop agriculture image */}
                    <div className="relative hidden min-h-[680px] overflow-hidden bg-white lg:block">
                        <div className="absolute inset-y-0 left-0 right-[-85px] overflow-hidden rounded-r-[180px]">
                            <img
                                src="/images/mbrlc-agriculture.jpg"
                                alt="Mindanao Baptist Rural Life Center agricultural activities"
                                className="h-full w-full object-cover object-center"
                            />

                            <div className="absolute inset-0 bg-gradient-to-t from-[#064e3b]/90 via-[#064e3b]/20 to-transparent" />
                        </div>

                        <div className="absolute inset-x-0 bottom-0 z-10 p-10 xl:p-12">
                            <div className="max-w-lg text-white">
                                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-green-100">
                                    Crop Production Monitoring
                                </p>

                                <h2 className="mt-4 text-4xl font-bold leading-tight xl:text-5xl">
                                    Better records.
                                    <br />
                                    Better farm decisions.
                                </h2>
                                <p className="mt-5 max-w-md text-sm leading-7 text-green-50/90 xl:text-base">
                                    A centralized system for crop production
                                    activities, validated records, inventory
                                    movement, analytics, and harvest output
                                    forecasting.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Login side */}
                    <div className="relative flex w-full min-w-0 items-center justify-center bg-[#064e3b] px-4 py-6 sm:px-8 sm:py-8 md:px-12 lg:min-h-0 lg:px-12 xl:px-16">
                        <div className="mx-auto w-full min-w-0 max-w-md">
                            {/* Mobile agriculture banner */}
                            <div className="relative mb-6 overflow-hidden rounded-3xl border border-white/10 lg:hidden">
                                <img
                                    src="/images/mbrlc-agriculture.jpg"
                                    alt="Mindanao Baptist Rural Life Center agricultural activities"
                                    className="h-40 w-full object-cover object-center sm:h-52"
                                />

                                <div className="absolute inset-0 bg-gradient-to-t from-[#064e3b]/85 to-transparent" />
                            </div>

                            <div className="mb-7 text-center">
                                <img
                                    src="/images/agrimonitor-logo.png"
                                    alt="Mindanao Baptist Rural Life Center Foundation logo"
                                    className="mx-auto h-24 w-24 object-contain drop-shadow-md sm:h-28 sm:w-28"
                                />

                                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.24em] text-green-300">
                                    Welcome back!
                                </p>

                                <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
                                    AgriMonitor
                                </h1>

                                <p className="mt-2 text-sm leading-6 text-green-100 sm:text-base">
                                    Crop Production Monitoring System
                                </p>

                                <p className="mt-1 text-xs text-green-300 sm:text-sm">
                                    Mindanao Baptist Rural Life Center
                                </p>
                            </div>

                            {loginError && (
                                <div
                                    role="alert"
                                    className="mb-5 flex gap-3 rounded-2xl border border-red-300/30 bg-red-50 px-4 py-3.5 text-red-700 shadow-sm"
                                >
                                    <AlertCircle
                                        size={20}
                                        className="mt-0.5 shrink-0"
                                    />

                                    <div className="min-w-0">
                                        <p className="font-semibold">
                                            Sign in failed
                                        </p>

                                        <p className="mt-1 text-sm leading-5">
                                            {loginError}
                                        </p>
                                    </div>
                                </div>
                            )}

                            <form
                                onSubmit={submit}
                                className="space-y-5"
                                noValidate
                            >
                                <div>
                                    <label
                                        htmlFor="email"
                                        className="mb-2 block text-sm font-medium text-green-50"
                                    >
                                        Email Address
                                    </label>

                                    <div className="flex min-h-14 items-center rounded-2xl border border-white/15 bg-white px-4 shadow-sm transition focus-within:border-green-300 focus-within:ring-4 focus-within:ring-green-300/15">
                                        <Mail
                                            size={20}
                                            className="mr-3 shrink-0 text-green-700"
                                        />

                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            autoComplete="email"
                                            inputMode="email"
                                            placeholder="name@agrimonitor.com"
                                            className="min-w-0 flex-1 bg-transparent py-4 text-base text-gray-800 outline-none placeholder:text-gray-400"
                                            value={values.email}
                                            onChange={(event) =>
                                                setValues({
                                                    ...values,
                                                    email: event.target.value,
                                                })
                                            }
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="password"
                                        className="mb-2 block text-sm font-medium text-green-50"
                                    >
                                        Password
                                    </label>

                                    <div className="flex min-h-14 items-center rounded-2xl border border-white/15 bg-white px-4 shadow-sm transition focus-within:border-green-300 focus-within:ring-4 focus-within:ring-green-300/15">
                                        <Lock
                                            size={20}
                                            className="mr-3 shrink-0 text-green-700"
                                        />

                                        <input
                                            id="password"
                                            name="password"
                                            type={
                                                showPassword
                                                    ? 'text'
                                                    : 'password'
                                            }
                                            autoComplete="current-password"
                                            placeholder="Enter your password"
                                            className="min-w-0 flex-1 bg-transparent py-4 text-base text-gray-800 outline-none placeholder:text-gray-400"
                                            value={values.password}
                                            onChange={(event) =>
                                                setValues({
                                                    ...values,
                                                    password:
                                                        event.target.value,
                                                })
                                            }
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword(
                                                    (current) => !current
                                                )
                                            }
                                            className="ml-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-gray-400 transition hover:bg-green-50 hover:text-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                                            aria-label={
                                                showPassword
                                                    ? 'Hide password'
                                                    : 'Show password'
                                            }
                                        >
                                            {showPassword ? (
                                                <EyeOff size={20} />
                                            ) : (
                                                <Eye size={20} />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-green-500 px-5 py-3.5 text-base font-semibold text-white shadow-lg shadow-black/15 transition hover:bg-green-400 focus:outline-none focus:ring-4 focus:ring-green-300/30 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {processing && (
                                        <span
                                            aria-hidden="true"
                                            className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white"
                                        />
                                    )}

                                    <span>
                                        {processing
                                            ? 'Signing in...'
                                            : 'Sign In'}
                                    </span>
                                </button>
                            </form>

                            <div className="mt-7 flex items-center justify-center gap-2 text-center text-xs leading-5 text-green-200 lg:justify-start">
                                <ShieldCheck
                                    size={17}
                                    className="shrink-0 text-green-300"
                                />

                                <span>
                                    Secure access for authorized personnel only
                                </span>
                            </div>

                            <p className="mt-5 text-center text-[11px] text-green-300/80 lg:text-left">
                                © 2026 AgriMonitor · Mindanao Baptist Rural Life
                                Center
                            </p>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    )
}