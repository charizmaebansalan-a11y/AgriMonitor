export default function ChartCard({
    title,
    subtitle = '',
    children,
    heightClass = 'h-[280px] sm:h-[320px]',
}) {
    return (
        <div className="min-w-0 rounded-3xl border border-green-100 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold text-gray-800 sm:text-xl">
                {title}
            </h2>

            {subtitle && (
                <p className="mb-5 mt-1 text-sm leading-6 text-gray-500">
                    {subtitle}
                </p>
            )}

            <div className={heightClass}>
                {children}
            </div>
        </div>
    )
}