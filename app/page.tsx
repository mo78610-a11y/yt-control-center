"use client";

import dynamic from "next/dynamic";

const ControlCenter = dynamic(() => import("@/components/ControlCenter"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-screen bg-[#06060C]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-[#00E5FF] border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-mono text-[#64708D]">Initializing Control Center...</p>
      </div>
    </div>
  ),
});

export default function Home() {
  return <ControlCenter />;
}
