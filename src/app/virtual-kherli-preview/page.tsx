"use client";
import dynamic from "next/dynamic";
const VirtualKherliPreview = dynamic(() => import("./VirtualKherliPreview"), { ssr: false });
export default function Page() { return <VirtualKherliPreview />; }
