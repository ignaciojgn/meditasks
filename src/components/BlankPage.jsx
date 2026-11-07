import { useLocation } from "react-router-dom";

// The empty canvas every view starts with. The page name already shows in the
// top bar, so this is just an empty area. Replace it with the real content.
function BlankPage() {
  const { pathname } = useLocation();

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8">
      <div className="grid min-h-72 flex-1 place-items-center rounded-lg border-2 border-dashed border-slate-300 p-6 text-center dark:border-white/15">
        <div>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Página en blanco</p>
          <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">{pathname}</p>
        </div>
      </div>
    </section>
  );
}

export default BlankPage;
