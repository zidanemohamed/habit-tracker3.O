export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-gray-300 px-6 py-12 text-center dark:border-surface-700">
      {Icon && (
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400 dark:bg-surface-800 dark:text-gray-500">
          <Icon size={22} />
        </span>
      )}
      <div>
        <p className="font-medium text-gray-700 dark:text-gray-200">{title}</p>
        {message && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{message}</p>}
      </div>
      {action}
    </div>
  );
}
