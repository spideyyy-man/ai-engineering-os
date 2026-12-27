/** One number with its name. Lay several out in a grid. */
export function StatTile({ label, value, sub }: { label: string; value: string; sub?: string }) {
    return (
        <div>
            <p className="font-display text-4xl font-bold leading-none tracking-tight text-foreground">{value}</p>
            <p className="mt-2 text-base text-foreground">{label}</p>
            {sub && <p className="text-sm text-foreground-muted">{sub}</p>}
        </div>
    );
}
