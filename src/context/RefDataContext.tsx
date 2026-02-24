"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import {
  fetchIcons,
  fetchFloors,
  fetchStatuses,
  fetchTrends,
  fetchWizardSteps,
  fetchAppSettings,
  type DbIcon,
  type DbFloor,
  type DbStatus,
  type DbTrend,
  type DbWizardStep,
} from "@/lib/db";

interface RefDataContextValue {
  icons: DbIcon[];
  floors: DbFloor[];
  statuses: Record<string, DbStatus>;
  trends: Record<string, DbTrend>;
  wizardSteps: DbWizardStep[];
  appSettings: Record<string, string>;
  loading: boolean;
}

const RefDataContext = createContext<RefDataContextValue>({
  icons: [],
  floors: [],
  statuses: {},
  trends: {},
  wizardSteps: [],
  appSettings: {},
  loading: true,
});

export function RefDataProvider({ children }: { children: ReactNode }) {
  const [icons, setIcons] = useState<DbIcon[]>([]);
  const [floors, setFloors] = useState<DbFloor[]>([]);
  const [statuses, setStatuses] = useState<Record<string, DbStatus>>({});
  const [trends, setTrends] = useState<Record<string, DbTrend>>({});
  const [wizardSteps, setWizardSteps] = useState<DbWizardStep[]>([]);
  const [appSettings, setAppSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetchIcons(),
      fetchFloors(),
      fetchStatuses(),
      fetchTrends(),
      fetchWizardSteps(),
      fetchAppSettings(),
    ]).then(([ic, fl, st, tr, ws, as_]) => {
      setIcons(ic);
      setFloors(fl);
      setStatuses(Object.fromEntries(st.map((s) => [s.id, s])));
      setTrends(Object.fromEntries(tr.map((t) => [t.id, t])));
      setWizardSteps(ws);
      setAppSettings(as_);
      setLoading(false);
    });
  }, []);

  return (
    <RefDataContext.Provider
      value={{ icons, floors, statuses, trends, wizardSteps, appSettings, loading }}
    >
      {children}
    </RefDataContext.Provider>
  );
}

export function useRefData() {
  return useContext(RefDataContext);
}
