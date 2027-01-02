import { forwardRef, type ReactNode } from "react";
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";
import { cn } from "./cn";
import { pixels, propStyle } from "./prop-style";

export interface ScrollAreaProps {
	/** Content rendered inside the scrollable viewport. */
	children: ReactNode;
	className?: string;
	/** Caps the viewport height; content beyond it scrolls. */
	maxHeight?: string | number;
}

export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(
	function ScrollArea({ children, className, maxHeight }, ref) {
		const own = propStyle({ "max-height": pixels(maxHeight) });
		return (
			<ScrollAreaPrimitive.Root
				ref={ref}
				type="auto"
				className={cn("teal-u-overflow-hidden", own.className, className)}
				style={own.style}
			>
				<ScrollAreaPrimitive.Viewport
					tabIndex={0}
					className="teal-focus-ring teal-focus-inset teal-u-size-full teal-u-max-h-[inherit]"
				>
					{children}
				</ScrollAreaPrimitive.Viewport>
				<ScrollAreaPrimitive.Scrollbar
					orientation="vertical"
					className="teal-u-flex teal-u-w-2 teal-u-p-0.5"
				>
					<ScrollAreaPrimitive.Thumb className="teal-u-flex-1 teal-u-rounded-full teal-fill teal-u-bg-on-surface/30 hover:teal-u-bg-on-surface/50" />
				</ScrollAreaPrimitive.Scrollbar>
				<ScrollAreaPrimitive.Scrollbar
					orientation="horizontal"
					className="teal-u-flex teal-u-h-2 teal-u-flex-col teal-u-p-0.5"
				>
					<ScrollAreaPrimitive.Thumb className="teal-u-flex-1 teal-u-rounded-full teal-fill teal-u-bg-on-surface/30 hover:teal-u-bg-on-surface/50" />
				</ScrollAreaPrimitive.Scrollbar>
				<ScrollAreaPrimitive.Corner />
			</ScrollAreaPrimitive.Root>
		);
	},
);
