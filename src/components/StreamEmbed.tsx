/** แปลงลิงก์ YouTube ให้เป็นลิงก์ฝังวิดีโอ ลิงก์อื่น (Facebook, Twitch, TikTok) จะแสดงเป็นปุ่มเปิดลิงก์ */
export function youtubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    let id: string | null = null;
    if (host === "youtu.be") id = u.pathname.slice(1);
    else if (host === "youtube.com") {
      id = u.searchParams.get("v");
      const m = u.pathname.match(/^\/(live|embed|shorts)\/([^/?]+)/);
      if (!id && m) id = m[2];
    }
    return id ? `https://www.youtube.com/embed/${id}` : null;
  } catch {
    return null;
  }
}

export function StreamEmbed({ url, live }: { url: string; live: boolean }) {
  const embed = youtubeEmbedUrl(url);
  return (
    <section className="space-y-3">
      {embed && (
        <div className="aspect-video overflow-hidden rounded-2xl bg-black shadow">
          <iframe
            src={embed}
            title="ถ่ายทอดสด"
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
      >
        📺 {live ? "ดูถ่ายทอดสด" : "ดูวิดีโอการแข่งขัน"} ↗
      </a>
    </section>
  );
}
