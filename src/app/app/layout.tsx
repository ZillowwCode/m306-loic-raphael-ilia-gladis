import { RefDataProvider } from "@/context/RefDataContext";
import { SensorProvider } from "@/context/SensorContext";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RefDataProvider>
      <SensorProvider>{children}</SensorProvider>
    </RefDataProvider>
  );
}
