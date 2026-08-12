"use client";

import { useState, useEffect } from "react";

type UrlHistoryItem = {
  shortCode: string;
  originalUrl: string;
  createdAt: number;
};

const HISTORY_KEY = "url-shortener-history";

export function useUrlHistory() {
  const [history, setHistory] = useState<UrlHistoryItem[]>([]);

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem(HISTORY_KEY);
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (error) {
      console.error("Gagal membaca riwayat dari LocalStorage", error);
    }
  }, []);

  const addHistoryItem = (originalUrl: string, shortCode: string) => {
    const newItem: UrlHistoryItem = {
      originalUrl,
      shortCode,
      createdAt: Date.now(),
    };

    setHistory((prevHistory) => {
      const newHistory = [newItem, ...prevHistory].slice(0, 10); // Simpan 10 item terbaru
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
      } catch (error) {
        console.error("Gagal menyimpan riwayat ke LocalStorage", error);
      }
      return newHistory;
    });
  };

  const clearHistory = () => {
    try {
      localStorage.removeItem(HISTORY_KEY);
      setHistory([]);
    } catch (error) {
      console.error("Gagal menghapus riwayat dari LocalStorage", error);
    }
  };

  const removeHistoryItem = (shortCode: string) => {
    setHistory((prevHistory) => {
      const newHistory = prevHistory.filter(item => item.shortCode !== shortCode);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
      } catch (error) {
        console.error("Gagal memperbarui riwayat di LocalStorage", error);
      }
      return newHistory;
    });
  };

  return { history, addHistoryItem, clearHistory, removeHistoryItem };
}
