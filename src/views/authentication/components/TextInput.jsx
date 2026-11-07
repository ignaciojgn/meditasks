function TextInput({ label, icon: Icon, ...inputProps }) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
        {label}
      </span>
      <span className="mt-2 flex items-center gap-3 rounded-md border border-slate-300 bg-white px-3 py-3 transition focus-within:border-teal-600 focus-within:ring-4 focus-within:ring-teal-100 dark:border-white/15 dark:bg-slate-950 dark:focus-within:border-teal-300 dark:focus-within:ring-teal-300/20">
        {Icon && <Icon className="size-5 shrink-0 text-slate-500 dark:text-slate-400" />}
        <input
          {...inputProps}
          className="min-w-0 flex-1 bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
        />
      </span>
    </label>
  );
}

export default TextInput;
