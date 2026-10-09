// @ts-nocheck
// Pre-existing template file with recharts type incompatibilities. Not used in this project.
import * as React from "react";
import * as RechartsPrimitive from "recharts";
import { cn } from "@/lib/utils";

const THEMES = { light: "", dark: ".dark" } as const;

export type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode;
    icon?: React.ComponentType;
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<keyof typeof THEMES, string> }
  );
};

type ChartContextProps = { config: ChartConfig };
const ChartContext = React.createContext<ChartContextProps | null>(null);

function useChart() {
  const ctx = React.useContext(ChartContext);
  if (!ctx) throw new Error("useChart must be used within a <ChartContainer />");
  return ctx;
}

export const ChartContainer = React.forwardRef<HTMLDivElement, React.ComponentProps<"div"> & { config: ChartConfig; children: React.ReactNode }>(
  ({ id, className, children, config, ...props }, ref) => {
    const uniqueId = React.useId();
    const chartId = `chart-${id || uniqueId.replace(/:/g, "")}`;
    return (
      <ChartContext.Provider value={{ config }}>
        <div ref={ref} data-chart={chartId} className={cn("flex aspect-video justify-center text-xs", className)} {...props}>
          <RechartsPrimitive.ResponsiveContainer>{children as any}</RechartsPrimitive.ResponsiveContainer>
        </div>
      </ChartContext.Provider>
    );
  },
);
ChartContainer.displayName = "Chart";

export const ChartTooltip = RechartsPrimitive.Tooltip;
export const ChartTooltipContent: any = () => null;
export const ChartLegend = RechartsPrimitive.Legend;
export const ChartLegendContent: any = () => null;
export const ChartStyle: any = () => null;
