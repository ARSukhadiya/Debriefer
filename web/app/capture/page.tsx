import { CaptureForm } from "@/components/CaptureForm";

export default function CapturePage() {
  const today = new Date().toISOString().slice(0, 10);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
      <CaptureForm defaultDate={today} />
    </main>
  );
}
