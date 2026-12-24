"use client";

import { useEffect, useState } from "react";

type Health = { isDatabaseUp: boolean; isGotenbergUp: boolean };

// temporary page that shows if all parts are connected, replaced by the document list
export default function HealthPage() {
  const [health, setHealth] = useState<Health>();
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    fetch("/api/health")
      .then((response) => (response.ok ? response.json() : Promise.reject(response)))
      .then(setHealth)
      .catch(() => setHasFailed(true));
  }, []);

  if (hasFailed) return <p>Backend: not reachable</p>;
  if (!health) return <p>Checking...</p>;

  return (
    <ul>
      <li>Backend: working</li>
      <li>Database: {health.isDatabaseUp ? "working" : "not working"}</li>
      <li>PDF service: {health.isGotenbergUp ? "working" : "not working"}</li>
    </ul>
  );
}
