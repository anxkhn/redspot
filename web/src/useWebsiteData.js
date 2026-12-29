import { useCallback, useEffect, useState } from "react";
import { getWebsiteData } from "./api";

export function useWebsiteData(token, websiteId) {
  const requestKey = `${token ?? ""}:${websiteId ?? ""}`;
  const [state, setState] = useState({ key: null, data: null });
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    getWebsiteData(token, websiteId, signal)
      .then((result) => {
        if (!signal.aborted) setState({ key: requestKey, data: result });
      })
      .catch(() => {
        if (!signal.aborted) {
          setState((prev) =>
            prev.key === requestKey ? prev : { key: requestKey, data: null },
          );
        }
      });
    return () => controller.abort();
  }, [websiteId, token, requestKey, refreshKey]);

  const setData = useCallback(
    (updater) => {
      setState((prev) => {
        const current = prev.key === requestKey ? prev.data : null;
        const next = typeof updater === "function" ? updater(current) : updater;
        return { key: requestKey, data: next };
      });
    },
    [requestKey],
  );

  const isCurrent = state.key === requestKey;

  return {
    data: isCurrent ? state.data : null,
    setData,
    loading: !isCurrent,
    refresh: () => setRefreshKey((key) => key + 1),
  };
}
