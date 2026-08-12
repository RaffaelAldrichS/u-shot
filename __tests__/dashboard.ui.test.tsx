// __tests__/dashboard.ui.test.tsx
import { describe, it, expect, vi, beforeAll } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import DashboardPage from "@/app/dashboard/page";
import SlugDashboardPage from "@/app/dashboard/[slug]/page";
import React from "react";

const mockOverview = {
  totalUrls: 5,
  totalClicks: 150,
  clicksPerDay: [
    { date: "2026-08-01", count: 10 },
    { date: "2026-08-02", count: 20 },
  ],
  deviceBreakdown: {
    desktop: 100,
    mobile: 40,
    tablet: 10,
  },
  topLinks: [
    { id: 1, shortCode: "abc", originalUrl: "https://a.com", title: "A", totalClicks: 100 },
  ],
};

const mockSlugStats = {
  url: {
    id: 1,
    shortCode: "abc",
    originalUrl: "https://a.com",
    title: "A",
    createdAt: 1770000000,
    totalClicks: 100,
  },
  clicksPerDay: [{ date: "2026-08-01", count: 10 }],
  countryBreakdown: [
    { country: "ID", count: 80 },
    { country: "US", count: 20 },
  ],
  recentClicks: [],
};

vi.mock("next/navigation", () => ({
  useParams: () => ({ slug: "abc" }),
}));

vi.mock("recharts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("recharts")>();
  return {
    ...actual,
    ResponsiveContainer: ({ children, "data-testid": testId }: any) => <div data-testid={testId} style={{ width: "100%", height: "100%" }}>{children}</div>,
  };
});

describe("Dashboard Charts Rendering", () => {
  beforeAll(() => {
    global.fetch = vi.fn().mockImplementation((url: string) => {
      if (url.includes("overview")) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockOverview),
        } as any);
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockSlugStats),
      } as any);
    });
  });

  it("should render PieChart in Overview Dashboard for device breakdown", async () => {
    render(<DashboardPage />);
    await waitFor(() => expect(screen.queryByText("Loading...")).toBeNull());
    expect(document.querySelector('[data-testid="pie-chart-container"]')).not.toBeNull();
  });

  it("should render BarChart in Slug Dashboard for country breakdown", async () => {
    render(<SlugDashboardPage />);
    await waitFor(() => expect(screen.queryByText("Loading...")).toBeNull());
    expect(document.querySelector('[data-testid="bar-chart-container"]')).not.toBeNull();
  });
});
