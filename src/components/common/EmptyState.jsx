export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 rounded-2xl bg-[#FAF8F5] border border-dashed border-[#DED7CB]">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-white border border-[#E8E3DA] flex items-center justify-center text-[#789078] mb-4">
          <Icon size={22} strokeWidth={1.7} />
        </div>
      )}
      <h3 className="font-display text-lg text-[#1C221E]">{title}</h3>
      {description && <p className="text-sm text-[#77786F] max-w-sm mt-1.5">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
