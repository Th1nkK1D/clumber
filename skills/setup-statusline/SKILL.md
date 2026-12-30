---
name: setup-statusline
description: Install clumber's status line into Claude Code (model, context, 5h/7d rate limits, cost) or its footer into pi (model, context, cost, cache hit rate, tok/s). Use when the user asks to set up, install, enable, or update the clumber status line or footer.
---

# setup-statusline

Neither agent should get a status line just by installing clumber, so this copies it into the user's config. Run once per machine; re-run to pick up updates.

Bundled files are in this skill's directory. Follow only the section for the agent you're running in.

## Claude Code

1. Check `command -v jq`. If missing, tell the user to install it and stop; the script needs it.
2. Read `~/.claude/settings.json`. If it already has a `statusLine` pointing somewhere other than `~/.claude/statusline.sh`, show it and ask before replacing it.
3. If `~/.claude/statusline.sh` exists and differs from the bundled `statusline.sh`, ask before overwriting.
4. Copy the bundled `statusline.sh` to `~/.claude/statusline.sh` and `chmod +x` it.
5. Set this in `~/.claude/settings.json` with the Edit tool, keeping every other key:

   ```json
   "statusLine": { "type": "command", "command": "~/.claude/statusline.sh" }
   ```

6. Tell the user it appears on the next prompt or session start, and that it persists until they remove it.

## pi

The agent directory is `$PI_CODING_AGENT_DIR`, or `~/.pi/agent` if unset.

1. Search the agent directory's `extensions/` for `setFooter`. If a file other than `footer.ts` sets one, show it and ask before adding a second.
2. If `extensions/footer.ts` exists there and differs from the bundled `footer.ts`, ask before overwriting.
3. Copy the bundled `footer.ts` to `extensions/footer.ts`.
4. Tell the user to run `/reload`, that the icons need a Nerd Font, and that the footer persists until they delete the file.
