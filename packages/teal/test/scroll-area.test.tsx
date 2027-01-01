import { render, screen } from "@testing-library/react";
import { ScrollArea } from "../src/ScrollArea";

describe("ScrollArea", () => {
	it("renders its children inside the viewport", () => {
		const { container } = render(
			<ScrollArea maxHeight={200}>
				<ul>
					<li>First entry</li>
					<li>Last entry</li>
				</ul>
			</ScrollArea>,
		);

		const viewport = container.querySelector(
			"[data-radix-scroll-area-viewport]",
		);
		expect(viewport).toHaveAttribute("tabindex", "0");
		expect(viewport).toHaveClass("teal-focus-ring");
		expect(viewport).toContainElement(screen.getByText("First entry"));
		expect(viewport).toContainElement(screen.getByText("Last entry"));
	});

	it("applies maxHeight to the root element", () => {
		const { container } = render(
			<ScrollArea maxHeight="12rem">
				<p>Content</p>
			</ScrollArea>,
		);

		// A class reads the variable, so the app's class can change the height.
		const root = container.firstChild as HTMLElement;
		expect(root).toHaveClass("teal-prop-max-height");
		expect(root.style.getPropertyValue("--teal-prop-max-height")).toBe("12rem");
		expect(root.style.maxHeight).toBe("");
	});
});
