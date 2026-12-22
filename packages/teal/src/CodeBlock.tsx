import {
	forwardRef,
	type HTMLAttributes,
} from "react";
import { Check, Copy } from "lucide-react";
import { IconButton } from "./Button";
import { cn } from "./cn";
import { wellClasses } from "./content-classes";
import { layerRuleClasses } from "./layer-classes";
import { useCopied } from "./use-copied";

export interface CodeBlockProps
	extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
	/** Source text to display. */
	code: string;
	/** Language name shown in the header; also used for the copy feedback. */
	language?: string;
	/** Renders a line-number gutter when true. */
	showLineNumbers?: boolean;
}

export const CodeBlock = forwardRef<HTMLDivElement, CodeBlockProps>(
	function CodeBlock(
		{ className, code, language, showLineNumbers = false, ...props },
		ref,
	) {
		const [copied, markCopied] = useCopied(2000);

		const copyCode = async () => {
			try {
				await navigator.clipboard.writeText(code);
			} catch {
				// Clipboard access can be denied; still give feedback so the UI feels responsive.
			}
			markCopied();
		};

		const lines = code.split("\n");

		return (
			<div
				ref={ref}
				className={cn(
					wellClasses,
					"teal-u-overflow-hidden teal-u-text-on-surface",
					className,
				)}
				{...props}
			>
				<div className={cn(layerRuleClasses, "teal-u-flex teal-u-items-center teal-u-justify-between teal-u-gap-2 teal-u-border-b teal-u-py-1 teal-u-ps-4 teal-u-pe-1.5")}>
					<span className="teal-u-text-xs teal-u-font-semibold teal-u-uppercase teal-u-tracking-wider teal-u-text-on-surface-variant">
						{language ?? "code"}
					</span>
					<IconButton
						size="sm"
						label={copied ? "Copied" : "Copy code"}
						onClick={copyCode}
					>
						{copied ? (
							<Check aria-hidden="true" />
						) : (
							<Copy aria-hidden="true" />
						)}
					</IconButton>
				</div>
				<pre
					tabIndex={0}
					// Code reads from left to right in every language.
					dir="ltr"
					className="teal-focus-ring teal-focus-inset teal-u-overflow-x-auto teal-u-rounded-b-xl teal-u-p-4 teal-u-font-mono teal-u-text-sm teal-u-leading-relaxed"
				>
					{showLineNumbers ? (
						lines.map((line, index) => (
							<div key={index} className="teal-u-flex teal-u-min-w-max">
								<span
									aria-hidden="true"
									className="teal-u-w-8 teal-u-shrink-0 teal-u-select-none teal-u-pe-4 teal-u-text-end teal-u-text-on-surface-variant"
								>
									{index + 1}
								</span>
								<code className="teal-u-whitespace-pre">{line}</code>
							</div>
						))
					) : (
						<code>{code}</code>
					)}
				</pre>
			</div>
		);
	},
);
