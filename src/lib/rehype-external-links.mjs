// Rehype plugin: links in Markdown that leave the site open in a new tab.

function visit(node) {
  if (node.type === "element" && node.tagName === "a") {
    const href = String(node.properties?.href ?? "");
    if (/^https?:\/\//i.test(href)) {
      node.properties.target = "_blank";
      node.properties.rel = ["noopener", "noreferrer"];
    }
  }
  for (const child of node.children ?? []) {
    visit(child);
  }
}

export default function rehypeExternalLinks() {
  return (tree) => {
    visit(tree);
  };
}
