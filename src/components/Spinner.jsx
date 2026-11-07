function Spinner({ label = "Cargando" }) {
  return (
    <div className="grid min-h-48 w-full place-items-center">
      <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm dark:border-white/10 dark:bg-slate-900 dark:text-slate-200">
        <span className="size-4 animate-spin rounded-full border-2 border-slate-300 border-t-teal-600 dark:border-slate-700 dark:border-t-teal-300" />
        {label}
      </div>
    </div>
  );
}

export default Spinner;
