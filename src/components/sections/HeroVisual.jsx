import { BarChart3, Bot, CheckCircle2, FileText, LayoutGrid, Sparkles, Workflow, Zap } from 'lucide-react';
import Icon from '../ui/Icon';

const SIDEBAR_ICONS = [LayoutGrid, Bot, FileText, BarChart3, Workflow];
const CHART_BARS = [42, 58, 49, 71, 63, 86, 78];

/**
 * Illustrative product mockup for the hero, built with markup so it adapts to dark mode.
 * Exposed to assistive tech as a single image with a descriptive label.
 */
export default function HeroVisual() {
  return (
    <div
      role="img"
      aria-label="Illustration of the aiTransform dashboard: an AI assistant summarizing sales data next to a growing revenue chart"
      className="relative mx-auto w-full max-w-xl animate-fade-in-up [animation-delay:150ms] lg:max-w-none"
    >
      <div aria-hidden="true">
        <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-tr from-primary-200/70 via-transparent to-accent-200/70 blur-2xl dark:from-primary-800/30 dark:to-accent-800/20" />

        {/* App window */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-primary-900/10 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/40">
          <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
            <span className="h-3 w-3 rounded-full bg-red-400" />
            <span className="h-3 w-3 rounded-full bg-amber-400" />
            <span className="h-3 w-3 rounded-full bg-emerald-400" />
            <span className="ml-4 h-6 flex-1 truncate rounded-md bg-white px-3 text-[11px] leading-6 text-slate-500 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:ring-slate-700">
              app.aitransform.com
            </span>
          </div>

          <div className="flex">
            {/* Sidebar */}
            <div className="hidden flex-col gap-3 border-r border-slate-200 p-3 dark:border-slate-800 sm:flex">
              {SIDEBAR_ICONS.map((SidebarIcon, index) => (
                <span
                  key={index}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                    index === 1
                      ? 'bg-primary-600 text-white'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  <Icon icon={SidebarIcon} size="sm" />
                </span>
              ))}
            </div>

            {/* Main panel */}
            <div className="flex-1 space-y-4 p-5">
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-primary-600 px-4 py-3 text-sm text-white">
                Summarize last quarter&apos;s sales and suggest three growth actions.
              </div>

              <div className="flex gap-3">
                <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-accent-500 text-white">
                  <Icon icon={Sparkles} size="sm" />
                </span>
                <div className="flex-1 space-y-2 rounded-2xl rounded-tl-sm bg-slate-100 p-4 dark:bg-slate-800">
                  <div className="h-2.5 w-11/12 rounded-full bg-slate-300 dark:bg-slate-600" />
                  <div className="h-2.5 w-4/5 rounded-full bg-slate-300 dark:bg-slate-600" />
                  <div className="h-2.5 w-2/3 rounded-full bg-slate-300 dark:bg-slate-600" />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="mb-3 flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-600 dark:text-slate-400">Revenue growth</span>
                  <span className="text-accent-700 dark:text-accent-300">Trending up</span>
                </div>
                <div className="flex h-28 items-end gap-2">
                  {CHART_BARS.map((height, index) => (
                    <span
                      key={index}
                      style={{ height: `${height}%` }}
                      className={`flex-1 rounded-t-md ${
                        index === CHART_BARS.length - 2
                          ? 'bg-gradient-to-t from-primary-600 to-accent-500'
                          : 'bg-primary-200 dark:bg-primary-900'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Floating status cards */}
        <div className="absolute -bottom-6 -left-4 hidden animate-float items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg dark:border-slate-700 dark:bg-slate-800 sm:flex">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-50 text-accent-700 dark:bg-accent-500/10 dark:text-accent-300">
            <Icon icon={CheckCircle2} />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Report ready</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">Generated by AI</p>
          </div>
        </div>

        <div className="absolute -right-4 -top-6 hidden animate-float items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg [animation-delay:1.5s] dark:border-slate-700 dark:bg-slate-800 sm:flex">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-300">
            <Icon icon={Zap} />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Workflow automated</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">Running on autopilot</p>
          </div>
        </div>
      </div>
    </div>
  );
}
