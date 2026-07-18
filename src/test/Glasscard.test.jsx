import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import GlassCard from "../components/GlassCard";

describe("GlassCard", () => {
    it("renders children", () => {
        render(
            <GlassCard>
                <p>Hello BreakFree</p>
            </GlassCard>
        );

        expect(screen.getByText("Hello BreakFree")).toBeInTheDocument();
    });
});