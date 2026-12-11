// The words for one rule: a short title, a count noun, and a sentence.
export interface RuleWords {
  title: string;
  // The count noun for one, and for any other number.
  one: string;
  many: string;
  // The sentence, already broken into lines of at most 61 characters.
  sentence: readonly string[];
}

/*
  The hand-written words for 21 axe-core rules, approved by the team. Seven
  come word for word from the user's own example; the rest are written in
  the same style. Any rule not listed here uses the help text from axe-core's
  own rule list as its title, with no sentence.

  These words are the product. Change one only on purpose: the test in
  scripts/findings.test.mjs holds its own copy and fails if they differ.
  Never put WCAG numbers in them. Each sentence line is broken by hand and is
  at most 61 characters.
 */
export const RULE_WORDS: ReadonlyMap<string, RuleWords> = new Map<string, RuleWords>([
  [
    "image-alt",
    {
      title: "Images need text alternatives",
      one: "image",
      many: "images",
      sentence: ["Screen reader users may miss information or hear filenames", "instead of useful descriptions."],
    },
  ],
  [
    "input-image-alt",
    {
      title: "Image buttons need text alternatives",
      one: "image button",
      many: "image buttons",
      sentence: ["Screen reader users may not know what these image buttons do."],
    },
  ],
  [
    "label",
    {
      title: "Form fields have no labels",
      one: "form field",
      many: "form fields",
      sentence: ["Screen reader users may not know what these fields are for."],
    },
  ],
  [
    "select-name",
    {
      title: "Dropdown has no accessible name",
      one: "dropdown",
      many: "dropdowns",
      sentence: ["Screen reader users may not know what this dropdown is for."],
    },
  ],
  [
    "button-name",
    {
      title: "Buttons have no accessible names",
      one: "button",
      many: "buttons",
      sentence: ["Screen reader users may not know what these buttons do."],
    },
  ],
  [
    "link-name",
    {
      title: "Links have no accessible names",
      one: "link",
      many: "links",
      sentence: ["Screen reader users may not know what these links do."],
    },
  ],
  [
    "aria-command-name",
    {
      title: "Custom controls have no accessible names",
      one: "control",
      many: "controls",
      sentence: ["Screen reader users may not know what these controls do."],
    },
  ],
  [
    "color-contrast",
    {
      title: "Text has insufficient contrast",
      one: "location",
      many: "locations",
      sentence: ["People with low vision may have difficulty reading this text."],
    },
  ],
  [
    "color-contrast-enhanced",
    {
      title: "Text falls short of enhanced contrast",
      one: "location",
      many: "locations",
      sentence: ["People with low vision may find this text harder to read."],
    },
  ],
  [
    "list",
    {
      title: "Lists are not built correctly",
      one: "list",
      many: "lists",
      sentence: ["Screen reader users may hear these lists announced wrongly."],
    },
  ],
  [
    "listitem",
    {
      title: "List items sit outside a list",
      one: "list item",
      many: "list items",
      sentence: ["Screen reader users may not hear these items as a list."],
    },
  ],
  [
    "tabindex",
    {
      title: "Elements jump ahead in the tab order",
      one: "element",
      many: "elements",
      sentence: ["Keyboard users may find the order of focus confusing."],
    },
  ],
  [
    "heading-order",
    {
      title: "Heading levels are skipped",
      one: "heading",
      many: "headings",
      sentence: ["Screen reader users may find the page structure confusing."],
    },
  ],
  [
    "document-title",
    {
      title: "Page has no title",
      one: "page",
      many: "pages",
      sentence: ["Screen reader users may not know which page they are on."],
    },
  ],
  [
    "html-has-lang",
    {
      title: "Page language is not specified",
      one: "page",
      many: "pages",
      sentence: ["Screen readers may use the wrong pronunciation."],
    },
  ],
  [
    "html-lang-valid",
    {
      title: "Page language is not valid",
      one: "page",
      many: "pages",
      sentence: ["Screen readers may use the wrong pronunciation."],
    },
  ],
  [
    "landmark-one-main",
    {
      title: "Main content landmark needs attention",
      one: "page",
      many: "pages",
      sentence: ["A main landmark helps screen reader users navigate directly", "to the primary content."],
    },
  ],
  [
    "landmark-unique",
    {
      title: "Landmarks share the same name",
      one: "landmark",
      many: "landmarks",
      sentence: ["Screen reader users may struggle to tell these areas apart."],
    },
  ],
  [
    "region",
    {
      title: "Content sits outside landmark regions",
      one: "location",
      many: "locations",
      sentence: ["This content may be harder to find using landmark navigation."],
    },
  ],
  [
    "bypass",
    {
      title: "Page has no way to skip repeated content",
      one: "page",
      many: "pages",
      sentence: ["Keyboard users may have to tab through repeated content", "to reach the main content."],
    },
  ],
  [
    "meta-viewport",
    {
      title: "Zooming is disabled or limited",
      one: "page",
      many: "pages",
      sentence: ["People with low vision may not be able to zoom in to read."],
    },
  ],
]);
