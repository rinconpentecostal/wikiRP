import { Navbar } from "@/components/layout/Navbar";

export default function WikiLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}
