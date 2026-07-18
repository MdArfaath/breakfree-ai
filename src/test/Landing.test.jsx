import { render } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Landing from "../pages/Landing";

describe("Landing", () => {
    it("renders without crashing", () => {
        const { container } = render(<Landing />);
        expect(container).toBeTruthy();
    });
});