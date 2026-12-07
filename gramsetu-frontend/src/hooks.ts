import { useCallback, useEffect, useRef, useState } from "react";
import { api, type Meta } from "./api";

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const seq = useRef(0);

  const reload = useCallback(async () => {
    const id = ++seq.current;
    setLoading(true);
    try {
      const d = await fnRef.current();
      if (id === seq.current) {
        setData(d);
        setError("");
      }
    } catch (e) {
      if (id === seq.current) setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      if (id === seq.current) setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void reload(); }, deps);
  return { data, error, loading, reload };
}

// Dropdown options (categories, crops, markets) come from the server so both sides agree.
const FALLBACK: Meta = {
  SCHEME_CATEGORIES: ["Farmers", "Women", "Students", "Elderly", "General"],
  ANNOUNCEMENT_TYPES: ["Water", "Meeting", "Electricity", "Event", "General"],
  CROPS: ["Paddy", "Tomato", "Groundnut", "Ragi", "Onion"],
  MARKETS: ["Kaveripattinam", "Hosur", "Krishnagiri", "Dharmapuri", "Salem"],
};
export function useMeta(): Meta {
  const { data } = useAsync(() => api.meta(), []);
  return data ?? FALLBACK;
}

export const todayISO = () => new Date().toISOString().slice(0, 10);
export const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong");
