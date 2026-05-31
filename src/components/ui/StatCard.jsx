import React, { useEffect, useState } from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';

export const StatCard = ({ title, value, delta, icon: Icon, color = "primary", href, loading = false }) => {
  const [displayValue, setDisplayValue] = useState(0);

  // Smooth count-up animation for numeric values
  useEffect(() => {
    if (loading || typeof value !== 'number') {
      setDisplayValue(value);
      return;
    }

    let start = 0;
    const end = value;
    if (end === 0) return;

    const duration = 800; // ms
    const increment = end / (duration / 16); // ~60fps
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        clearInterval(timer);
        setDisplayValue(end);
      } else {
        setDisplayValue(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [value, loading]);

  const CardWrapper = href ? Link : 'div';

  const colorStyles = {
    primary: "border-primary/10 hover:border-primary/30",
    accent: "border-accent/20 hover:border-accent/40",
    success: "border-success/15 hover:border-success/35",
    danger: "border-danger/15 hover:border-danger/35",
  };

  const isNumeric = typeof value === 'number';
  const displayString = isNumeric ? displayValue.toLocaleString('en-IN') : value;

  const content = (
    <div className={cn(
      "interactive-card p-6 flex items-start justify-between relative overflow-hidden",
      colorStyles[color],
      href && "cursor-pointer"
    )}>
      {/* Decorative accent highlight */}
      <div className={cn(
        "absolute top-0 left-0 right-0 h-[3px]",
        color === 'primary' && "bg-primary",
        color === 'accent' && "bg-accent",
        color === 'success' && "bg-success",
        color === 'danger' && "bg-danger"
      )} />

      <div className="space-y-3">
        <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">{title}</span>
        
        {loading ? (
          <div className="h-8 w-24 bg-border/50 animate-pulse rounded-md" />
        ) : (
          <div className="flex items-baseline space-x-2">
            <h3 className="text-2xl font-heading text-text-primary">{displayString}</h3>
            {delta && (
              <span className={cn(
                "inline-flex items-center text-xs font-medium px-1.5 py-0.5 rounded",
                delta.type === 'up' ? "text-success bg-green-50" : "text-danger bg-red-50"
              )}>
                {delta.type === 'up' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                <span>{delta.value}</span>
              </span>
            )}
          </div>
        )}
      </div>

      <div className={cn(
        "p-3 rounded-radius-sm",
        color === 'primary' && "bg-blue-50 text-primary",
        color === 'accent' && "bg-amber-50 text-accent",
        color === 'success' && "bg-emerald-50 text-success",
        color === 'danger' && "bg-rose-50 text-danger"
      )}>
        {Icon && <Icon size={22} />}
      </div>
    </div>
  );

  return href ? <CardWrapper to={href} className="block no-underline">{content}</CardWrapper> : content;
};

export default StatCard;
