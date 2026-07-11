import * as React from "react"
import { Slider as SliderPrimitive } from "@base-ui/react/slider"

import { cn } from "@/lib/utils"

/** Base UI Slider is typed as number OR array; we standardize on array values only for stable generics. */
export type SliderProps = SliderPrimitive.Root.Props<readonly number[]>

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  step = 1,
  onValueChange,
  onValueCommitted,
  ...props
}: SliderProps) {
  const controlled = value !== undefined

  const thumbCount = React.useMemo(() => {
    if (value?.length) return value.length
    if (defaultValue?.length) return defaultValue.length
    return 1
  }, [value, defaultValue])

  return (
    <SliderPrimitive.Root<readonly number[]>
      className={cn("relative w-full select-none pb-3 data-vertical:h-full", className)}
      data-slot="slider"
      {...(controlled
        ? { value, onValueChange, onValueCommitted }
        : { defaultValue, onValueChange, onValueCommitted })}
      min={min}
      max={max}
      step={step}
      thumbAlignment="center"
      {...props}
    >
      <SliderPrimitive.Control className="relative flex w-full touch-none items-center pt-3 select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:w-auto data-vertical:flex-col">
        <SliderPrimitive.Track
          data-slot="slider-track"
          className="relative h-2 w-full grow overflow-hidden rounded-full bg-neutral-200 select-none"
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            className="h-full rounded-full bg-primary transition-[width] duration-75 select-none"
          />
        </SliderPrimitive.Track>
        {Array.from({ length: thumbCount }, (_, index) => (
          <SliderPrimitive.Thumb
            data-slot="slider-thumb"
            key={index}
            className="relative z-[1] -mt-[14px] block size-4 shrink-0 cursor-grab rounded-full border border-neutral-300 bg-white shadow-sm outline-none hover:ring-2 hover:ring-primary-500/30 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 active:cursor-grabbing disabled:pointer-events-none disabled:opacity-50"
          />
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

export { Slider }
