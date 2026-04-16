type StatsCardProps = {
  title: string;
  value: string | number;
  icon: React.ElementType;
  description?: string;
  trend?: "up" | "down" | "neutral";
};

export function StatsCard({ title, value, icon: Icon, description }: StatsCardProps) {
  return (
    <div className="glass-card rounded-2xl p-6 transition-transform hover:-translate-y-1 hover:shadow-lg dark:hover:shadow-primary/5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-800 dark:text-white">
            {value}
          </p>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-6 w-6" />
        </div>
      </div>
      {description && (
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          {description}
        </p>
      )}
    </div>
  );
}
