import hljs from "highlight.js/lib/core";
import python from "highlight.js/lib/languages/python";
import yaml from "highlight.js/lib/languages/yaml";
import json from "highlight.js/lib/languages/json";
import xml from "highlight.js/lib/languages/xml";
import bash from "highlight.js/lib/languages/bash";
import dockerfile from "highlight.js/lib/languages/dockerfile";
import diff from "highlight.js/lib/languages/diff";
import http from "highlight.js/lib/languages/http";
import type { LanguageFn } from "highlight.js";

const yang: LanguageFn = (h) => ({
  name: "YANG",
  keywords: {
    keyword:
      "module submodule namespace prefix import include revision container list leaf leaf-list grouping uses typedef augment choice case key type enum range length pattern must when config default mandatory description reference ordered-by presence identity base feature if-feature rpc input output notification deviation",
    type: "string boolean empty enumeration union uint8 uint16 uint32 uint64 int8 int16 int32 int64 decimal64 binary bits identityref leafref instance-identifier",
    literal: "true false system user",
  },
  contains: [h.C_LINE_COMMENT_MODE, h.C_BLOCK_COMMENT_MODE, h.QUOTE_STRING_MODE, h.NUMBER_MODE],
});

hljs.registerLanguage("python", python);
hljs.registerLanguage("yaml", yaml);
hljs.registerLanguage("json", json);
hljs.registerLanguage("xml", xml);
hljs.registerLanguage("bash", bash);
hljs.registerLanguage("dockerfile", dockerfile);
hljs.registerLanguage("diff", diff);
hljs.registerLanguage("http", http);
hljs.registerLanguage("yang", yang);

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function highlight(code: string, lang: string): string {
  if (lang && hljs.getLanguage(lang)) return hljs.highlight(code, { language: lang, ignoreIllegals: true }).value;
  return escape(code);
}

export const LANG_LABEL: Record<string, string> = {
  python: "Python",
  yaml: "YAML",
  json: "JSON",
  xml: "XML",
  bash: "Bash",
  dockerfile: "Dockerfile",
  diff: "Unified diff",
  http: "HTTP",
  yang: "YANG",
  text: "Diagram",
};
