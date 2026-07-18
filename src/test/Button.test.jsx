import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import Button from "../components/Button";

describe("Button", () => {
    it("calls click handler", async () => {
        const fn = vi.fn();

        render(<Button onClick={fn}>Continue</Button>);

        await userEvent.click(screen.getByText("Continue"));

        expect(fn).toHaveBeenCalled();
    });
});