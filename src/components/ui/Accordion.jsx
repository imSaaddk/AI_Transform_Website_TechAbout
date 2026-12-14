import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Icon from './Icon';

/**
 * Accessible accordion (WAI-ARIA disclosure pattern).
 * Only one panel is open at a time.
 *
 * @param {{ items: { id: string, title: string, content: React.ReactNode }[], defaultOpenId?: string }} props
 */
export default function Accordion({ items, defaultOpenId = null, className = '' }) {
  const [openId, setOpenId] = useState(defaultOpenId);
  const baseId = useId();

  return (
    <div
      className={`divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900 ${className}`}
    >
      {items.map((item) => {
        const isOpen = openId === item.id;
        const buttonId = `${baseId}-button-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;

        return (
          <div key={item.id}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="focus-ring flex w-full items-center justify-between gap-4 rounded-2xl px-6 py-5 text-left text-base font-semibold text-slate-900 transition-colors hover:text-primary-700 dark:text-white dark:hover:text-primary-300"
              >
                <span>{item.title}</span>
                <Icon
                  icon={ChevronDown}
                  className={`flex-none text-slate-500 transition-transform duration-300 dark:text-slate-400 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </h3>
            {/* grid-rows trick animates height from 0 to auto */}
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={`grid transition-all duration-300 ease-out ${
                isOpen ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-6 pb-6 leading-relaxed text-slate-600 dark:text-slate-400">{item.content}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
