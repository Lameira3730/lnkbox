import type { ReactNode } from "react";
import { Link, Text, View } from "@react-pdf/renderer";
import type { StyleProp } from "@react-pdf/types";
import type {
  BlockContent,
  Content,
  List,
  ListItem,
  PhrasingContent,
  Root,
  RootContent,
  TableCell,
} from "mdast";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";

export interface PdfMarkdownStyles {
  paragraph: StyleProp;
  markdownHeading: StyleProp;
  markdownSmallHeading: StyleProp;
  blockquote: StyleProp;
  list: StyleProp;
  nestedList: StyleProp;
  listItem: StyleProp;
  marker: StyleProp;
  listText: StyleProp;
  strong: StyleProp;
  emphasis: StyleProp;
  code: StyleProp;
  codeBlock: StyleProp;
  link: StyleProp;
  strikethrough: StyleProp;
  table: StyleProp;
  tableRow: StyleProp;
  thematicBreak: StyleProp;
}

interface PdfMarkdownProps {
  text: string;
  styles: PdfMarkdownStyles;
  imageLabel: string;
  untitledLabel: string;
  showLinks?: boolean;
}

function safeHttpUrl(value?: string): string | null {
  if (!value || !/^https?:\/\//i.test(value)) return null;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function nodeText(node: Content | Root, imageLabel: string): string {
  if ("value" in node && typeof node.value === "string") return node.value;
  if (node.type === "image") return node.alt || imageLabel;
  if ("children" in node && Array.isArray(node.children)) {
    return node.children.map((child) => nodeText(child, imageLabel)).join("");
  }
  return "";
}

function inlineNodes(
  nodes: PhrasingContent[],
  styles: PdfMarkdownStyles,
  keyPrefix: string,
  showLinks: boolean,
  imageLabel: string,
  untitledLabel: string
): ReactNode[] {
  return nodes.map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    switch (node.type) {
      case "text":
        return node.value;
      case "strong":
        return (
          <Text key={key} style={styles.strong}>
            {inlineNodes(node.children, styles, key, showLinks, imageLabel, untitledLabel)}
          </Text>
        );
      case "emphasis":
        return (
          <Text key={key} style={styles.emphasis}>
            {inlineNodes(node.children, styles, key, showLinks, imageLabel, untitledLabel)}
          </Text>
        );
      case "delete":
        return (
          <Text key={key} style={styles.strikethrough}>
            {inlineNodes(node.children, styles, key, showLinks, imageLabel, untitledLabel)}
          </Text>
        );
      case "inlineCode":
        return (
          <Text key={key} style={styles.code}>
            {node.value}
          </Text>
        );
      case "break":
        return "\n";
      case "link": {
        const href = safeHttpUrl(node.url);
        const content = inlineNodes(node.children, styles, key, showLinks, imageLabel, untitledLabel);
        return showLinks && href ? (
          <Link key={key} src={href} style={styles.link}>
            {content}
          </Link>
        ) : (
          <Text key={key}>{content}</Text>
        );
      }
      case "image":
        return <Text key={key}>[{imageLabel}: {node.alt || untitledLabel}]</Text>;
      case "linkReference":
        return (
          <Text key={key}>
            {inlineNodes(node.children, styles, key, showLinks, imageLabel, untitledLabel)}
          </Text>
        );
      case "imageReference":
        return <Text key={key}>[{imageLabel}: {node.alt || untitledLabel}]</Text>;
      case "html":
        return node.value.replace(/<[^>]*>/g, " ");
      case "footnoteReference":
        return <Text key={key}>[{node.label || node.identifier}]</Text>;
      default:
        return <Text key={key}>{nodeText(node, imageLabel)}</Text>;
    }
  });
}

function tableCellText(cell: TableCell, imageLabel: string): string {
  return nodeText(cell, imageLabel).replace(/\s+/g, " ").trim();
}

function listItemContent(
  item: ListItem,
  styles: PdfMarkdownStyles,
  keyPrefix: string,
  showLinks: boolean,
  imageLabel: string,
  untitledLabel: string
): ReactNode[] {
  const result: ReactNode[] = [];
  item.children.forEach((child, index) => {
    const key = `${keyPrefix}-${index}`;
    if (child.type === "paragraph") {
      result.push(
        <Text key={key} style={styles.listText}>
          {item.checked === true ? "[x] " : item.checked === false ? "[ ] " : ""}
          {inlineNodes(child.children, styles, key, showLinks, imageLabel, untitledLabel)}
        </Text>
      );
    } else if (child.type === "list") {
      result.push(renderList(child, styles, key, showLinks, imageLabel, untitledLabel, 1));
    } else {
      result.push(...renderBlocks([child], styles, key, showLinks, imageLabel, untitledLabel));
    }
  });
  return result;
}

function renderList(
  list: List,
  styles: PdfMarkdownStyles,
  key: string,
  showLinks: boolean,
  imageLabel: string,
  untitledLabel: string,
  depth = 0
): ReactNode {
  const start = list.start ?? 1;
  return (
    <View key={key} style={depth ? [styles.list, styles.nestedList] : styles.list}>
      {list.children.map((item, index) => (
        <View key={`${key}-${index}`} style={styles.listItem}>
          <Text style={styles.marker}>
            {list.ordered ? `${start + index}.` : "•"}
          </Text>
          <View style={styles.listText}>
            {listItemContent(item, styles, `${key}-${index}`, showLinks, imageLabel, untitledLabel)}
          </View>
        </View>
      ))}
    </View>
  );
}

function renderBlocks(
  nodes: Array<RootContent | BlockContent>,
  styles: PdfMarkdownStyles,
  keyPrefix: string,
  showLinks: boolean,
  imageLabel: string,
  untitledLabel: string
): ReactNode[] {
  return nodes.map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    switch (node.type) {
      case "paragraph":
        return (
          <Text key={key} style={styles.paragraph}>
            {inlineNodes(node.children, styles, key, showLinks, imageLabel, untitledLabel)}
          </Text>
        );
      case "heading":
        return (
          <Text
            key={key}
            style={[
              styles.markdownHeading,
              node.depth > 2 ? styles.markdownSmallHeading : {},
            ]}
          >
            {inlineNodes(node.children, styles, key, showLinks, imageLabel, untitledLabel)}
          </Text>
        );
      case "list":
        return renderList(node, styles, key, showLinks, imageLabel, untitledLabel);
      case "blockquote":
        return (
          <View key={key} style={styles.blockquote}>
            {renderBlocks(node.children, styles, key, showLinks, imageLabel, untitledLabel)}
          </View>
        );
      case "code":
        return (
          <Text key={key} style={styles.codeBlock}>
            {node.value}
          </Text>
        );
      case "thematicBreak":
        return <View key={key} style={styles.thematicBreak} />;
      case "table":
        return (
          <View key={key} style={styles.table}>
            {node.children.map((row, rowIndex) => (
              <Text key={`${key}-${rowIndex}`} style={styles.tableRow}>
                {row.children.map((cell) => tableCellText(cell, imageLabel)).join(" | ")}
              </Text>
            ))}
          </View>
        );
      case "html":
        return (
          <Text key={key} style={styles.paragraph}>
            {node.value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()}
          </Text>
        );
      case "definition":
      case "footnoteDefinition":
        return null;
      default:
        return (
          <Text key={key} style={styles.paragraph}>
            {nodeText(node, imageLabel)}
          </Text>
        );
    }
  });
}

export function PdfMarkdown({
  text,
  styles,
  imageLabel,
  untitledLabel,
  showLinks = false,
}: PdfMarkdownProps) {
  const tree = unified().use(remarkParse).use(remarkGfm).parse(text) as Root;
  return (
    <View>
      {renderBlocks(tree.children, styles, "markdown", showLinks, imageLabel, untitledLabel)}
    </View>
  );
}
