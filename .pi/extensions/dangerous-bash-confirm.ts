import {
  createBashToolDefinition,
  type ExtensionAPI,
} from "@earendil-works/pi-coding-agent";
import { Text } from "@earendil-works/pi-tui";

type DangerousMatch = {
  label: string;
  description: string;
  target?: string;
};

type ShellToken =
  | { type: "text"; value: string }
  | { type: "op"; value: ";" | "&&" | "||" | "|" };

const rmForceRecursivePattern =
  /\brm\b(?=[^;\n|&]*?(?:-[A-Za-z]*r[A-Za-z]*f|-[A-Za-z]*f[A-Za-z]*r|-[A-Za-z]*r[A-Za-z]*\s+-[A-Za-z]*f|-[A-Za-z]*f[A-Za-z]*\s+-[A-Za-z]*r|--recursive\b[^;\n|&]*--force\b|--force\b[^;\n|&]*--recursive\b))/i;

const gitPushForcePattern = /\bgit\s+push\b(?=[^;\n|&]*?--force(?:\b|=|-))/i;

function collapseShellWhitespace(command: string): string {
  let out = "";
  let quote: "'" | '"' | "`" | undefined;
  let escaped = false;
  let pendingSpace = false;

  for (const ch of command.replace(/\r\n?/g, "\n").trim()) {
    if (quote) {
      out += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === "\\" && quote !== "'") {
        escaped = true;
      } else if (ch === quote) {
        quote = undefined;
      }
      continue;
    }

    if (ch === "'" || ch === '"' || ch === "`") {
      if (pendingSpace && out) out += " ";
      pendingSpace = false;
      quote = ch;
      out += ch;
      continue;
    }

    if (/\s/.test(ch)) {
      pendingSpace = true;
      continue;
    }

    if (pendingSpace && out) out += " ";
    pendingSpace = false;
    out += ch;
  }

  return out.trim();
}

function tokenizeShell(command: string): ShellToken[] {
  const tokens: ShellToken[] = [];
  let current = "";
  let quote: "'" | '"' | "`" | undefined;
  let escaped = false;

  const flushText = () => {
    const value = current.trim();
    if (value) tokens.push({ type: "text", value });
    current = "";
  };

  const pushOp = (value: ShellToken & { type: "op" }) => {
    flushText();
    tokens.push(value);
  };

  for (let i = 0; i < command.length; i++) {
    const ch = command[i]!;
    const next = command[i + 1];

    if (quote) {
      current += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === "\\" && quote !== "'") {
        escaped = true;
      } else if (ch === quote) {
        quote = undefined;
      }
      continue;
    }

    if (ch === "'" || ch === '"' || ch === "`") {
      quote = ch;
      current += ch;
      continue;
    }

    if (ch === "&" && next === "&") {
      pushOp({ type: "op", value: "&&" });
      i++;
      continue;
    }
    if (ch === "|" && next === "|") {
      pushOp({ type: "op", value: "||" });
      i++;
      continue;
    }
    if (ch === "|") {
      pushOp({ type: "op", value: "|" });
      continue;
    }
    if (ch === ";") {
      pushOp({ type: "op", value: ";" });
      continue;
    }

    current += ch;
  }

  flushText();
  return tokens;
}

function formatBashCommand(command: string): string[] {
  const normalized = collapseShellWhitespace(command);
  const tokens = tokenizeShell(normalized);
  const lines: string[] = [];
  let current = "";
  let pendingOp: ShellToken["value"] | undefined;

  const pushCurrent = () => {
    const line = current.trim();
    if (line) lines.push(line);
    current = "";
  };

  for (const token of tokens) {
    if (token.type === "op") {
      if (token.value === ";") {
        pendingOp = ";";
      } else {
        pushCurrent();
        pendingOp = token.value;
      }
      continue;
    }

    let text = token.value.trim();
    if (!text) continue;

    if (pendingOp === ";") {
      const keyword = text.match(/^(then|else|elif\b.*|fi|do|done)\b(?:\s+([\s\S]+))?$/);
      if (keyword?.[1] === "then" || keyword?.[1] === "do") {
        current = `${current}; ${keyword[1]}`.trim();
        pushCurrent();
        current = keyword[2] ?? "";
      } else if (keyword) {
        pushCurrent();
        lines.push(keyword[1]!);
        current = keyword[2] ?? "";
      } else {
        if (current) {
          current = `${current};`;
          pushCurrent();
        }
        current = text;
      }
    } else if (pendingOp) {
      current = `${pendingOp} ${text}`;
    } else if (current) {
      current = `${current} ${text}`;
    } else {
      current = text;
    }

    pendingOp = undefined;
  }

  pushCurrent();
  return lines.length > 0 ? lines : [normalized || "..."];
}

function extractRmTarget(command: string): string | undefined {
  const match = collapseShellWhitespace(command).match(
    /\brm\s+(?:-{1,2}[\w-]+\s+)*(?:--\s+)?(?:"([^"]+)"|'([^']+)'|([^\s;&|]+))/i,
  );
  return match?.[1] ?? match?.[2] ?? match?.[3];
}

function findDangerousMatch(command: string): DangerousMatch | undefined {
  if (rmForceRecursivePattern.test(command)) {
    return {
      label: "rm -rf",
      description: "递归强制删除",
      target: extractRmTarget(command),
    };
  }

  if (gitPushForcePattern.test(command)) {
    return {
      label: "git push --force",
      description: "强制推送 Git 历史",
    };
  }

  return undefined;
}

function formatConfirmationMessage(command: string, match: DangerousMatch): string {
  const numberedCommand = formatBashCommand(command)
    .map((line, index) => `${String(index + 1).padStart(2, " ")} │ ${line}`)
    .join("\n");

  return [
    `检测到：${match.label}（${match.description}）`,
    match.target ? `目标：${match.target}` : undefined,
    "",
    "将要执行：",
    numberedCommand,
    "",
    "确认继续执行吗？",
  ]
    .filter((line): line is string => line !== undefined)
    .join("\n");
}

async function confirmDangerousCommand(
  command: string,
  match: DangerousMatch,
  ctx: { hasUI: boolean; ui: { confirm: (title: string, message: string) => Promise<boolean> } },
) {
  if (!ctx.hasUI) return false;

  return ctx.ui.confirm(`⚠️ 确认危险命令：${match.label}`, formatConfirmationMessage(command, match));
}

function renderBashCall(args: { command?: string; timeout?: number } | undefined, theme: any, context: any) {
  const state = context.state as { startedAt?: number; endedAt?: number };
  if (context.executionStarted && state.startedAt === undefined) {
    state.startedAt = Date.now();
    state.endedAt = undefined;
  }

  const text = (context.lastComponent as Text | undefined) ?? new Text("", 0, 0);
  const command = typeof args?.command === "string" ? args.command : "";
  const timeout = typeof args?.timeout === "number" ? args.timeout : undefined;
  const timeoutSuffix = timeout ? theme.fg("muted", `  timeout ${timeout}s`) : "";

  const lines = formatBashCommand(command).map((line, index) => {
    const prefix = index === 0 ? "$ " : "  ";
    const color = rmForceRecursivePattern.test(line) || gitPushForcePattern.test(line) ? "error" : "toolOutput";
    return theme.fg("toolTitle", theme.bold(prefix)) + theme.fg(color, line) + (index === 0 ? timeoutSuffix : "");
  });

  text.setText(lines.join("\n"));
  return text;
}

export default function (pi: ExtensionAPI) {
  pi.on("session_start", async (_event, ctx) => {
    const bashTool = createBashToolDefinition(ctx.cwd);
    pi.registerTool({
      ...bashTool,
      renderCall: renderBashCall,
    });
  });

  pi.on("tool_call", async (event, ctx) => {
    if (event.toolName !== "bash") return;

    const command = typeof event.input.command === "string" ? event.input.command : "";
    const match = findDangerousMatch(command);
    if (!match) return;

    const confirmed = await confirmDangerousCommand(command, match, ctx);
    if (!confirmed) {
      return {
        block: true,
        reason: `${match.label} command blocked by dangerous-bash-confirm extension`,
      };
    }
  });

  pi.on("user_bash", async (event, ctx) => {
    const match = findDangerousMatch(event.command);
    if (!match) return;

    const confirmed = await confirmDangerousCommand(event.command, match, ctx);
    if (!confirmed) {
      const output = `${match.label} command blocked by dangerous-bash-confirm extension`;
      return {
        result: {
          output,
          exitCode: 1,
          cancelled: true,
          truncated: false,
        },
      };
    }
  });
}
