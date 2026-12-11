import { Link } from 'react-router';
import { CATEGORIES } from '../../content/insights/categories';
import type { CategoryId } from '../../content/insights/types';

interface CategoryFilterProps {
  active: CategoryId | null;
}

/**
 * Category filters are ordinary links (`/insights?category=…`), so they are keyboard accessible,
 * shareable and still work as plain navigation if JavaScript has not loaded.
 */
export function CategoryFilter({ active }: CategoryFilterProps) {
  const base =
    'inline-flex min-h-[44px] items-center rounded-full border px-4 font-label text-[14px] font-medium transition-colors outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary';
  const on = 'border-primary bg-primary text-on-primary';
  const off = 'border-outline bg-surface text-on-surface hover:border-outline-strong hover:bg-surface-container-low';
  return (
    <nav aria-label="Filter articles by category">
      <ul className="flex flex-wrap gap-2.5">
        <li>
          <Link to="/insights" aria-current={active === null ? 'true' : undefined} className={`${base} ${active === null ? on : off}`}>
            All
          </Link>
        </li>
        {CATEGORIES.map((c) => (
          <li key={c.id}>
            <Link
              to={`/insights?category=${c.id}`}
              aria-current={active === c.id ? 'true' : undefined}
              title={c.summary}
              className={`${base} ${active === c.id ? on : off}`}
            >
              {c.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
