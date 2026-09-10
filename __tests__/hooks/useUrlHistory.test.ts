import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useUrlHistory } from "@/lib/hooks/useUrlHistory";

describe("useUrlHistory Custom Hook", () => {
  let store: Record<string, string> = {};

  beforeEach(() => {
    store = {};
    const localStorageMock = {
      getItem: (key: string) => store[key] || null,
      setItem: (key: string, value: string) => {
        store[key] = value;
      },
      removeItem: (key: string) => {
        delete store[key];
      },
      clear: () => {
        store = {};
      },
    };
    vi.stubGlobal("localStorage", localStorageMock);
  });

  it("should initialize with empty array when localStorage is empty", () => {
    const { result } = renderHook(() => useUrlHistory());
    expect(result.current.history).toEqual([]);
  });

  it("should add item to history and persist in localStorage", () => {
    const { result } = renderHook(() => useUrlHistory());

    act(() => {
      result.current.addHistoryItem("https://example.com", "ex123");
    });

    expect(result.current.history).toHaveLength(1);
    expect(result.current.history[0].originalUrl).toBe("https://example.com");
    expect(result.current.history[0].shortCode).toBe("ex123");

    expect(store["url-shortener-history"]).toBeDefined();
    const saved = JSON.parse(store["url-shortener-history"]);
    expect(saved).toHaveLength(1);
    expect(saved[0].shortCode).toBe("ex123");
  });

  it("should remove item by shortCode", () => {
    const { result } = renderHook(() => useUrlHistory());

    act(() => {
      result.current.addHistoryItem("https://example.com/1", "code1");
      result.current.addHistoryItem("https://example.com/2", "code2");
    });

    expect(result.current.history).toHaveLength(2);

    act(() => {
      result.current.removeHistoryItem("code1");
    });

    expect(result.current.history).toHaveLength(1);
    expect(result.current.history[0].shortCode).toBe("code2");
  });

  it("should clear all history", () => {
    const { result } = renderHook(() => useUrlHistory());

    act(() => {
      result.current.addHistoryItem("https://example.com", "code1");
    });

    act(() => {
      result.current.clearHistory();
    });

    expect(result.current.history).toEqual([]);
    expect(store["url-shortener-history"]).toBeUndefined();
  });
});
