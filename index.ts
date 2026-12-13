
import { Plugin } from "@opencode/plugin";

type Config = Record<string, unknown>;

type DirectTool = {
  id: string;
  server: string;
  name: string;
};

function isSelected(
  selection: unknown,
  name: string,
): boolean {
  return (
    selection === true ||
    (Array.isArray(selection) && selection.includes(name))
  );
}

function buildInstructions(tools: DirectTool[], config: Config): string {
  const groups = new Map<string, DirectTool[]>();

  for (const tool of tools) {
    const group = groups.get(tool.server) ?? [];
    group.push(tool);
    groups.set(tool.server, group);
  }

  const lines = [
    "# MCP tool routing",
    "",
    "Some MCP tools are intentionally exposed as native top-level tools",
    "instead of being available through Code Mode.",
    "",
    "The Code Mode namespace is NOT an exhaustive list of MCP tools.",
    "",
  ];

  for (const [server, serverTools] of groups) {
    lines.push(`## ${server}`);
    lines.push("");
    lines.push("### Direct native tools");

    for (const tool of serverTools) {
      lines.push(`- \`tools["${tool.server}"].${tool.name}\` becomes \`${tool.id}\``);
    }

    lines.push("");
    lines.push(
      "Call these tools directly using their exact top-level names.",
    );
    lines.push(
      "Do NOT call them through execute or tools[server].",
    );
    lines.push(
      "Do NOT search for them using Code Mode search.",
    );

    if (config[server] === true) {
      lines.push("");
      lines.push("All tools from this server are exposed directly.");
    } else {
      lines.push("");
      lines.push(
        `Other tools remain available through tools["${server}"] in Code Mode.`,
      );
    }

    lines.push("");
  }

  return lines.join("\n");
}

export default Plugin.define({
  id: "disable-codemode-specific-tool",

  async setup(ctx) {
    const config = ctx.options as Config;
    const directTools = new Map<string, DirectTool>();
    let cachedInstructions = "";
    let invalidateCache = true;

    // Expose selected tools directly instead of through Code Mode.
    await ctx.tool.transform((editor) => {
      directTools.clear();

      for (const tool of editor.list()) {
        const server = tool.options?.namespace;

        if (typeof server !== "string") continue;

        if (!isSelected(config[server], tool.name)) continue;

        editor.update(tool.id, (draft) => {
          draft.options = {
            ...draft.options,
            codemode: false,
          };
        });

        directTools.set(tool.id, {
          id: tool.id,
          server,
          name: tool.name,
        });
      }

      invalidateCache = true;
    });

    // Inject routing instructions into the actual system prompt.
    // Runs before every model request, including the first one.
    await ctx.session.hook("context", (event) => {
      const tools = [...directTools.values()];

      if (tools.length === 0) return;

      cachedInstructions = invalidateCache
        ? buildInstructions(tools, config)
        : cachedInstructions;
      invalidateCache = false;

      event.system.push({
        type: "text",
        text: cachedInstructions,
      });
    });
  },
});
