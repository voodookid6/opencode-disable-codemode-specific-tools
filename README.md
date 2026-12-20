# opencode-disable-codemode-specific-tool

An OpenCode plugin that makes selected MCP tools **direct-only**.

## What it does

Selected MCP tools are exposed as top-level tools such as `jupyter-notebook-mcp_read_cell`. Calls to those tools from Code Mode's `execute` are rejected before the MCP server is called, including on OpenCode 2.6.6, where Code Mode can also reach offered top-level tools. Native calls return the tool output directly to the session.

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

The `options` object maps **MCP server names** (namespaces) to tool selections.

| Value | Meaning |
|-------|---------|
| `["tool1", "tool2"]` | Make the listed tools direct-only |
| `true` | Make every tool on that server direct-only |
