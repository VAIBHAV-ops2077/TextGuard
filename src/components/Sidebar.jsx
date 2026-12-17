import {
  Activity,
  BarChart3,
  BookOpen,
  FileSearch,
  LayoutDashboard,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';

const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    description: 'Upload or paste texts',
    icon: LayoutDashboard,
  },
  {
    id: 'results',
    label: 'Analysis Results',
    description: 'Similarity & matches',
    icon: BarChart3,
  },
  {
    id: 'algorithms',
    label: 'Algorithm Info',
    description: 'Suffix Array & Kasai LCP',
    icon: BookOpen,
  },
];

export default function Sidebar({
  activePage,
  onNavigate,
  hasResults,
  backendStatus,
  onRetryHealth,
}) {
  return (
    <aside className="relative z-10 w-full lg:w-72 lg:min-h-screen bg-white/45 backdrop-blur-md border-b lg:border-b-0 lg:border-r border-white/60 shadow-sm flex flex-col justify-between shrink-0">
      <div>
        {/* Brand Header */}
        <div className="px-6 py-5 border-b border-slate-200/50 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-none">
              TextGuard
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Plagiarism Similarity Scanner
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="p-4 flex lg:flex-col gap-2 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all duration-150 shrink-0 lg:w-full ${
                  isActive
                    ? 'bg-indigo-50/80 text-indigo-700 border border-indigo-200/70 shadow-sm'
                    : 'text-slate-600 hover:bg-white/50 hover:text-slate-900 border border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-indigo-600' : 'text-slate-400'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold truncate">
                      {item.label}
                    </span>
                    {item.id === 'results' && hasResults && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-violet-100 text-violet-700">
                        Ready
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 hidden lg:block truncate">
                    {item.description}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer / API Health & DSA Badge */}
      <div className="hidden lg:block p-4 border-t border-slate-200/50 space-y-3">
        <div className="rounded-xl bg-white/40 backdrop-blur-sm border border-white/60 p-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-slate-500" />
              <span className="text-xs font-semibold text-slate-700">
                Flask API Status
              </span>
            </div>
            <button
              type="button"
              onClick={onRetryHealth}
              title="Refresh backend status"
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-white transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                backendStatus === 'online'
                  ? 'bg-emerald-500'
                  : backendStatus === 'checking'
                    ? 'bg-amber-400'
                    : 'bg-rose-500'
              }`}
            />
            <span className="text-xs text-slate-600 font-medium">
              {backendStatus === 'online'
                ? 'Connected (/api)'
                : backendStatus === 'checking'
                  ? 'Checking connection...'
                  : 'Offline – start backend'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 px-2 text-[11px] text-slate-400">
          <FileSearch className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
          <span>DSA III · Prefix Doubling & Kasai LCP</span>
        </div>
      </div>
    </aside>
  );
}
