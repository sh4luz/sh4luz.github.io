import { visit } from 'unist-util-visit';

export function remarkWidgets() {
  return (tree) => {
    visit(tree, 'code', (node, index, parent) => {
      if (!parent || typeof index !== 'number' || node.lang !== 'widget') {
        return;
      }

      const raw = typeof node.value === 'string' ? node.value : '';
      const trimmed = raw.trim();
      if (!trimmed) {
        parent.children.splice(index, 1);
        return index;
      }

      if (trimmed.startsWith('<')) {
        parent.children[index] = {
          type: 'html',
          value: raw,
        };
        return;
      }

      const firstLine = trimmed
        .split(/\r?\n/)
        .map((line) => line.trim())
        .find(Boolean);

      if (!firstLine) {
        parent.children.splice(index, 1);
        return index;
      }

      const safeWidgetName = firstLine.toLowerCase().replace(/[^a-z0-9-]/g, '');
      if (!safeWidgetName) {
        parent.children.splice(index, 1);
        return index;
      }

      parent.children[index] = {
        type: 'html',
        value: `<div class="blog-widget" data-widget="${safeWidgetName}"></div>`,
      };
    });
  };
}
