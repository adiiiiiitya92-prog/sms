import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

export const PageHeader = ({
  title,
  description,
  breadcrumbs = [], // [{ label: "Schools", path: "/super-admin/schools" }]
  children, // Slot for buttons, actions
}) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 border-b border-border mb-6 gap-4 select-none">
      
      <div className="space-y-1.5">
        {/* Breadcrumbs Row */}
        {breadcrumbs.length > 0 && (
          <nav className="flex items-center space-x-1.5 text-xs font-semibold text-text-muted">
            <Link to="/" className="hover:text-primary transition-colors flex items-center">
              <Home size={13} />
            </Link>
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={`crumb-${idx}`}>
                <ChevronRight size={12} className="text-text-muted/70" />
                {crumb.path ? (
                  <Link to={crumb.path} className="hover:text-primary transition-colors">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-text-secondary">{crumb.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}

        {/* Title */}
        <h1 className="text-xl font-heading font-bold text-text-primary tracking-tight md:text-2xl m-0 p-0">
          {title}
        </h1>

        {/* Subtitle / Description */}
        {description && (
          <p className="text-xs md:text-sm text-text-secondary leading-relaxed max-w-2xl">
            {description}
          </p>
        )}
      </div>

      {/* Buttons / CTA slot */}
      {children && (
        <div className="flex items-center space-x-3 flex-shrink-0 md:self-end">
          {children}
        </div>
      )}

    </div>
  );
};

export default PageHeader;
