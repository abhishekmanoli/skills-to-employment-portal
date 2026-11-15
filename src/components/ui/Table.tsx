import React from 'react';
import { Database } from 'lucide-react';
import { cn } from '../../utils/cn';

export const Table: React.FC<React.TableHTMLAttributes<HTMLTableElement>> = ({
  className,
  children,
  ...props
}) => {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-neutral-200 bg-white">
      <table className={cn('w-full text-left text-xs sm:text-sm border-collapse', className)} {...props}>
        {children}
      </table>
    </div>
  );
};

export const TableHeader: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({
  className,
  children,
  ...props
}) => {
  return (
    <thead
      className={cn('bg-neutral-50/80 border-b border-neutral-200 text-xs font-medium text-neutral-500', className)}
      {...props}
    >
      {children}
    </thead>
  );
};

export const TableBody: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({
  className,
  children,
  ...props
}) => {
  return (
    <tbody className={cn('divide-y divide-neutral-100', className)} {...props}>
      {children}
    </tbody>
  );
};

export const TableRow: React.FC<React.HTMLAttributes<HTMLTableRowElement> & { isSelected?: boolean }> = ({
  className,
  isSelected,
  children,
  ...props
}) => {
  return (
    <tr
      className={cn(
        'transition-colors hover:bg-neutral-50/70',
        isSelected && 'bg-neutral-50',
        className
      )}
      {...props}
    >
      {children}
    </tr>
  );
};

export const TableHead: React.FC<React.ThHTMLAttributes<HTMLTableCellElement>> = ({
  className,
  children,
  ...props
}) => {
  return (
    <th className={cn('px-4 py-3 font-medium select-none', className)} {...props}>
      {children}
    </th>
  );
};

export const TableCell: React.FC<React.TdHTMLAttributes<HTMLTableCellElement>> = ({
  className,
  children,
  ...props
}) => {
  return (
    <td className={cn('px-4 py-3 text-neutral-800 align-middle', className)} {...props}>
      {children}
    </td>
  );
};

export const TableEmptyState: React.FC<{
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}> = ({
  title = 'No records found',
  description = 'There is currently no data matching your criteria.',
  icon,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-10 text-center">
      <div className="w-10 h-10 rounded-lg bg-neutral-100 text-neutral-400 flex items-center justify-center mb-2.5">
        {icon || <Database className="w-5 h-5" />}
      </div>
      <h4 className="text-sm font-semibold text-neutral-900">{title}</h4>
      <p className="text-xs text-neutral-500 mt-0.5 max-w-sm">{description}</p>
      {action && <div className="mt-3.5">{action}</div>}
    </div>
  );
};
