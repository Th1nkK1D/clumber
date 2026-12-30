import type { ExtensionAPI } from "@earendil-works/pi-coding-agent"
import { truncateToWidth, visibleWidth } from "@earendil-works/pi-tui"

export default function (pi: ExtensionAPI) {
  let samples: { tokens: number; seconds: number }[] = []

  pi.on("message_end", (event) => {
    if (event.message.role !== "assistant") return
    const seconds = (Date.now() - event.message.timestamp) / 1000
    if (seconds > 0) samples = [...samples, { tokens: event.message.usage.output, seconds }].slice(-10)
  })

  pi.on("session_start", (_event, ctx) => {
    samples = []
    ctx.ui.setFooter((_tui, theme) => ({
      invalidate() {},
      render(width: number): string[] {
        let cost = 0
        let cacheRead = 0
        let promptTokens = 0
        for (const entry of ctx.sessionManager.getEntries() as any[]) {
          const usage = entry.type === "message" ? entry.message.usage : entry.usage
          if (!usage) continue
          cost += usage.cost?.total ?? 0
          if (entry.message?.role !== "assistant") continue
          cacheRead += usage.cacheRead
          promptTokens += usage.input + usage.cacheRead + usage.cacheWrite
        }

        const tokens = samples.reduce((sum, sample) => sum + sample.tokens, 0)
        const seconds = samples.reduce((sum, sample) => sum + sample.seconds, 0)
        const context = ctx.getContextUsage()
        const percent = context?.percent
        const left = `${ctx.model?.id ?? "no model"} (${pi.getThinkingLevel()})`
        const right = [
          `\u{F035B} ${context?.tokens == null || percent == null ? "?" : `${new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(context.tokens)} (${percent.toFixed(1)}%)`}`,
          `\u{F155} ${cost.toFixed(2)}`,
          `\u{F01BC} ${promptTokens === 0 ? "-" : `${((cacheRead / promptTokens) * 100).toFixed(1)}%`}`,
          `\u{F0E7} ${seconds === 0 ? "-" : (tokens / seconds).toFixed(0)} tok/s`,
        ].join(" • ")
        const gap = " ".repeat(Math.max(1, width - visibleWidth(left) - visibleWidth(right)))
        return [truncateToWidth(theme.fg("dim", left + gap + right), width)]
      },
    }))
  })
}
