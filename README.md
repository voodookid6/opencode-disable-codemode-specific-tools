# opencode-disable-codemode-specific-tool

An OpenCode plugin that exposes selected MCP tools as **native top-level tools** instead of only being available through Code Mode.

## What it does

By default, MCP tools are only accessible through OpenCode's Code Mode (via `execute` + `tools["server"].tool_name`). This plugin lets you configure specific tools from specific MCP servers to be exposed as **direct native tools** (e.g., `jupyter-notebook-mcp_read_cell` instead of `tools["jupyter-notebook-mcp"].read_cell`).

This is useful for tools you want their full schema output to get added to the context directly without allowing codemode 
to omit part of it

## Installation + Configuration

Add the plugin to your OpenCode config (`~/.config/opencode/plugin.json` or project-level `.opencode/plugin.json`):

```json
{
  "plugins": [
    {
      "package": "github:voodookid6/opencode-disable-codemode-specific-tools#main",
      "options": {
        "jupyter-notebook-mcp": ["read_cell", "read_cells", "edit_cell"],
        "other-mcp-server": ["tool_name1", "tool_name2"]
      }
    }
  ]
}
```

### Configuration format

The `options` object maps **MCP server names** (namespaces) to **arrays of tool names** to expose directly.

| Value | Meaning |
|-------|---------|
| `["tool1", "tool2"]` | Expose only these specific tools
