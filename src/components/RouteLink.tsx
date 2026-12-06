import type { MouseEvent, ReactNode } from 'react';
import { Link } from 'react-router';
import type { PageRoute } from '../data/nouvrixData';
import { routeToPath } from '../routes';

interface RouteLinkProps {
  route: PageRoute;
  onNavigate: (route: PageRoute) => void;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
  'aria-current'?: 'page';
}

/**
 * A real anchor (crawlable, middle-click / open-in-new-tab friendly) whose plain
 * left-click is routed through the app's `onNavigate`, so page-level state
 * handling stays identical to the previous button-based navigation.
 */
export function RouteLink({ route, onNavigate, className, children, onClick, ...rest }: RouteLinkProps) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.();
    const modified = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;
    if (modified || e.defaultPrevented) return;
    e.preventDefault();
    onNavigate(route);
  };

  return (
    <Link to={routeToPath(route)} className={className} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
