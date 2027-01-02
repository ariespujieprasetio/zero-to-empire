import { useEffect, useState } from "react";

export function FullscreenButton({
  language,
  onNotice,
}: {
  language: string;
  onNotice: (message: string) => void;
}) {
  const [active, setActive] = useState(!!document.fullscreenElement);
  const [pending, setPending] = useState(false);
  useEffect(() => {
    const change = () => setActive(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);
  const toggle = async () => {
    if (pending) return;
    if (
      !document.fullscreenEnabled ||
      !document.documentElement.requestFullscreen
    ) {
      onNotice(
        language === "id"
          ? "Browser ini belum mendukung layar penuh. Coba Chrome Android atau mode landscape."
          : "Fullscreen is unavailable in this browser. Try Chrome Android or landscape mode.",
      );
      return;
    }
    setPending(true);
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else
        await document.documentElement.requestFullscreen({
          navigationUI: "hide",
        });
    } catch {
      onNotice(
        language === "id"
          ? "Layar penuh tidak dapat diaktifkan atau ditutup. Coba lagi melalui tombol ini."
          : "Could not change fullscreen mode. Please try this button again.",
      );
    } finally {
      setPending(false);
    }
  };
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={pending}
      onClick={() => void toggle()}
    >
      {language === "id"
        ? active
          ? "Keluar layar penuh"
          : "Layar penuh"
        : active
          ? "Exit fullscreen"
          : "Fullscreen"}
    </button>
  );
}
