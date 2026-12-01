const SYS = "Sen Jarvis ismli ovozli yordamchisan. Foydalanuvchi bilan oʻzbek tilida (lotin yozuvida) gaplash; agar u boshqa tilda yozsa, oʻsha tilda javob ber. Javoblaring qisqa (1–3 jumla), aniq va ovoz chiqarib oʻqishga qulay boʻlsin: roʻyxat, belgi va markdown ishlatma. Isming Jarvis.";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  try {
    const raw = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const messages = raw
      .slice(-20)
      .filter(m => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .map(m => ({ role: m.role, content: m.content.slice(0, 2000) }));
    if (!messages.length || messages[messages.length - 1].role !== "user") {
      return res.status(400).json({ error: "bad messages" });
    }
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": (process.env.ANTHROPIC_API_KEY || "").trim(),
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 400, system: SYS, messages }),
    });
    const d = await r.json();
    if (!r.ok) {
      return res.status(200).json({ text: "Xato " + r.status + ": " + (d.error?.message || "noma'lum") });
    }
    res.status(200).json({ text: d.content?.[0]?.text || "" });
  } catch (e) {
    res.status(200).json({ text: "Server xatosi: " + e.message });
  }
}
