"use client";

import dynamic from "next/dynamic";

const MapExperience = dynamic(() => import("./MapExperience"), { ssr: false });

export default function Home() {
  return <MapExperience />;
}
