import { Eye, EyeOff, Lock } from "lucide-react";
import { useState } from "react";

function PasswordInput({ label, ...inputProps }) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
        {label}
      </span>
      <span className="mt-2 flex items-center gap-3 rounded-md border border-slate-300 bg-white px-3 py-3 transition focus-within:border-teal-600 focus-within:ring-4 focus-within:ring-teal-100 dark:border-white/15 dark:bg-slate-950 dark:focus-within:border-teal-300 dark:focus-within:ring-teal-300/20">
        <Lock className="size-5 shrink-0 text-slate-500 dark:text-slate-400" />
        <input
          {...inputProps}
          type={isVisible ? "text" : "password"}
          className="min-w-0 flex-1 bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
        />
        <button
          type="button"
          onClick={() => setIsVisible((currentValue) => !currentValue)}
          className="rounded p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          aria-label={isVisible ? "Hide password" : "Show password"}
        >
          {isVisible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
        </button>
      </span>
    </label>
  );
}

export default PasswordInput;
