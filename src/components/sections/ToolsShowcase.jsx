import { useDeferredValue, useId, useMemo, useState } from 'react';
import { Search, SearchX } from 'lucide-react';
import Button from '../ui/Button';
import Icon from '../ui/Icon';
import Section from '../ui/Section';
import ToolCard from '../tools/ToolCard';
import { inputClass } from '../ui/formStyles';
import { toolCategories, tools } from '../../data/tools';

const ALL = 'All';

/** Searchable, filterable grid of every AI tool on the platform. */
export default function ToolsShowcase() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(ALL);
  const deferredQuery = useDeferredValue(query);
  const searchId = useId();

  const filteredTools = useMemo(() => {
    const term = deferredQuery.trim().toLowerCase();
    return tools.filter((tool) => {
      const matchesCategory = category === ALL || tool.category === category;
      const matchesQuery =
        !term || `${tool.name} ${tool.description} ${tool.category}`.toLowerCase().includes(term);
      return matchesCategory && matchesQuery;
    });
  }, [deferredQuery, category]);

  const clearFilters = () => {
    setQuery('');
    setCategory(ALL);
  };

  return (
    <Section
      id="tools"
      eyebrow="AI tools"
      title="Every AI tool your team needs, in one place"
      description="Explore our growing library of AI tools. Search by name or filter by category to find the right tool for the job."
      muted
    >
      <div className="mb-8 flex flex-col gap-5">
        {/* Search */}
        <div className="relative mx-auto w-full max-w-xl">
          <label htmlFor={searchId} className="sr-only">
            Search AI tools
          </label>
          <Icon
            icon={Search}
            size="sm"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
          />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tools, e.g. “writer” or “image”"
            className={`${inputClass(false)} h-12 pl-11`}
          />
        </div>

        {/* Category filter */}
        <div role="group" aria-label="Filter tools by category" className="flex flex-wrap justify-center gap-2">
          {toolCategories.map((item) => {
            const active = category === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(item)}
                className={`focus-ring rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'bg-white text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 hover:ring-slate-400 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mb-6 text-center text-sm text-slate-600 dark:text-slate-400" role="status" aria-live="polite">
        Showing {filteredTools.length} of {tools.length} tools
      </p>

      {filteredTools.length > 0 ? (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredTools.map((tool) => (
            <li key={tool.id}>
              <ToolCard tool={tool} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-dashed border-slate-300 px-6 py-16 text-center dark:border-slate-700">
          <Icon icon={SearchX} size="lg" className="text-slate-500 dark:text-slate-400" />
          <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">No tools found</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Try a different search term or category.
          </p>
          <Button variant="secondary" size="sm" className="mt-6" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      )}
    </Section>
  );
}
