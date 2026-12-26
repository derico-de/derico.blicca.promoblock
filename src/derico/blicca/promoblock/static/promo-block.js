import { jsxs, jsx, Fragment } from "react/jsx-runtime";
import config from "@plone/registry";
import { getI18n } from "react-i18next";
import { getStyleFieldDefinitionsFromRegistry } from "@plone/helpers";
import { useId, useRef, useState, useCallback, createElement } from "react";
const promoblock$1 = { "fieldset": { "default": "Standard", "actions": "Aktionen", "styling": "Gestaltung" }, "field": { "head_title": "Dachzeile", "title": "Titel", "description": "Beschreibung", "image": "Bild", "cta_primary_label": "Beschriftung der primären Aktion", "cta_primary_link": "Link der primären Aktion", "cta_primary_variant": "Stil der primären Aktion", "cta_secondary_label": "Beschriftung der sekundären Aktion", "cta_secondary_link": "Link der sekundären Aktion", "cta_secondary_variant": "Stil der sekundären Aktion", "card_link": "Kartenlink", "card_link_hint": "Macht das ganze Promo anklickbar. Wird ignoriert, solange eine Aktion eine Beschriftung hat.", "block_width": "Blockbreite", "theme": "Theme" }, "variant": { "button": "Schaltfläche", "link": "Link" }, "image": { "clear": "Entfernen", "no_widget": "In diesem Editor ist kein Bild-Widget registriert." }, "link": { "browse": "Durchsuchen…" }, "placement": { "title": "Bildposition", "top": "Bild oben", "left": "Bild links", "right": "Bild rechts", "below": "Bild unten" }, "copy_position": { "title": "Textstil", "sticky": "Fixiert", "top": "Oben", "middle": "Mitte", "bottom": "Unten", "ignored": "Der Textstil wird ignoriert: Das Bild steht nicht neben dem Text." }, "placeholder": { "head_title": "Dachzeile", "title": "Titel", "description": "Beschreibung", "cta_primary_label": "Primäre Aktion", "cta_secondary_label": "Sekundäre Aktion", "link": "/seite, https://… oder mailto:…" }, "note": { "image_gone": "Das Bild, auf das dieses Promo verweist, existiert nicht mehr. Das Promo wird ohne Bild angezeigt.", "image_unknown": "„{{value}}“ ist kein Bild, das dieser Block anzeigen kann.", "cta_primary_no_link": "Die primäre Aktion hat eine Beschriftung, aber keinen Link, und wird deshalb nicht angezeigt.", "cta_primary_no_label": "Die primäre Aktion hat einen Link, aber keine Beschriftung, und wird deshalb nicht angezeigt.", "cta_primary_bad_link": "Der Link „{{value}}“ der primären Aktion ist kein Link, dem dieser Block folgt. Die Aktion wird deshalb nicht angezeigt.", "cta_secondary_no_link": "Die sekundäre Aktion hat eine Beschriftung, aber keinen Link, und wird deshalb nicht angezeigt.", "cta_secondary_no_label": "Die sekundäre Aktion hat einen Link, aber keine Beschriftung, und wird deshalb nicht angezeigt.", "cta_secondary_bad_link": "Der Link „{{value}}“ der sekundären Aktion ist kein Link, dem dieser Block folgt. Die Aktion wird deshalb nicht angezeigt.", "card_link_ignored": "Der Kartenlink wird ignoriert, solange eine Aktion eine Beschriftung hat: Die Aktionen nehmen die Klicks entgegen.", "card_link_bad": "Der Kartenlink „{{value}}“ ist kein Link, dem dieser Block folgt.", "placement_ignored": "Die Bildposition wird ignoriert: Es gibt kein Bild, das platziert werden könnte." } };
const de = {
  promoblock: promoblock$1
};
const promoblock = { "fieldset": { "default": "Default", "actions": "Actions", "styling": "Styling" }, "field": { "head_title": "Kicker", "title": "Title", "description": "Description", "image": "Image", "cta_primary_label": "Primary action label", "cta_primary_link": "Primary action link", "cta_primary_variant": "Primary action style", "cta_secondary_label": "Secondary action label", "cta_secondary_link": "Secondary action link", "cta_secondary_variant": "Secondary action style", "card_link": "Card link", "card_link_hint": "Makes the whole promo clickable. Ignored while either action has a label.", "block_width": "Block width", "theme": "Theme" }, "variant": { "button": "Button", "link": "Link" }, "image": { "clear": "Clear", "no_widget": "No image widget is registered in this editor." }, "link": { "browse": "Browse…" }, "placement": { "title": "Image placement", "top": "Image on top", "left": "Image left", "right": "Image right", "below": "Image below" }, "copy_position": { "title": "Text style", "sticky": "Sticky", "top": "Top", "middle": "Middle", "bottom": "Bottom", "ignored": "The text style is ignored: the image is not beside the copy." }, "placeholder": { "head_title": "Kicker", "title": "Title", "description": "Description", "cta_primary_label": "Primary action", "cta_secondary_label": "Secondary action", "link": "/page, https://… or mailto:…" }, "note": { "image_gone": "The picture this promo points at no longer exists, so it renders without one.", "image_unknown": "“{{value}}” is not a kind of picture this block can show.", "cta_primary_no_link": "The primary action has a label but no link, so it does not render.", "cta_primary_no_label": "The primary action has a link but no label, so it does not render.", "cta_primary_bad_link": "The primary action link “{{value}}” is not a kind of link this block follows, so the action does not render.", "cta_secondary_no_link": "The secondary action has a label but no link, so it does not render.", "cta_secondary_no_label": "The secondary action has a link but no label, so it does not render.", "cta_secondary_bad_link": "The secondary action link “{{value}}” is not a kind of link this block follows, so the action does not render.", "card_link_ignored": "The card link is ignored while either action has a label — the actions take the clicks.", "card_link_bad": "The card link “{{value}}” is not a kind of link this block follows.", "placement_ignored": "The image placement is ignored: there is no image to place." } };
const en = {
  promoblock
};
const locales = { de, en };
function english(key) {
  const found = key.split(".").reduce((node, part) => node?.[part], en);
  return typeof found === "string" ? found : key;
}
const filledIn = (words, values) => words.replace(/\{\{(\w+)\}\}/g, (slot, name) => values[name] ?? slot);
function translate(key, values = {}) {
  const fallback = filledIn(english(key), values);
  const options = { ...values, defaultValue: fallback, interpolation: { escapeValue: false } };
  return getI18n()?.t(key, options) ?? fallback;
}
const CTA_SLOTS$1 = ["primary", "secondary"];
const DEFAULT_VARIANT = "button";
const IMAGE_PLACEMENT_FIELD = "imagePlacement";
const COPY_POSITION_FIELD = "copyPosition";
const DEFAULT_PLACEMENT = "top";
const PLACEMENTS = ["top", "left", "right", "below"];
const SIDE_BY_SIDE = ["left", "right"];
const COPY_POSITIONS = ["sticky", "top", "middle", "bottom"];
const DEFAULT_COPY_POSITION = "middle";
const PREVIEW_SCALE = "@@images/image/large";
const RESOLVEUID = /(?:^|\/)resolveuid\/([^/?#]+)/;
function text(value) {
  return typeof value === "string" ? value.trim() : "";
}
const LINK_SCHEMES = ["http", "https", "mailto", "tel"];
const IMAGE_SCHEMES = ["http", "https"];
function screen(value, schemes) {
  const raw = text(value);
  if (!raw || raw.startsWith("//")) return "";
  const scheme = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(raw);
  if (!scheme) return raw;
  return schemes.includes(scheme[1].toLowerCase()) ? raw : "";
}
const screenLink = (value) => screen(value, LINK_SCHEMES);
const screenImage = (value) => screen(value, IMAGE_SCHEMES);
function labelOf(data, slot) {
  return text(data[`cta_${slot}_label`]);
}
function action(data, slot) {
  const label = labelOf(data, slot);
  const href = screenLink(data[`cta_${slot}_link`]);
  if (!label || !href) return null;
  return { label, href, variant: variantOf(data, slot) };
}
function variantOf(data, slot) {
  const stored = text(data[`cta_${slot}_variant`]);
  return stored === "link" ? "link" : DEFAULT_VARIANT;
}
function actions(data) {
  return CTA_SLOTS$1.map((slot) => action(data, slot)).filter(
    (entry) => entry !== null
  );
}
function hasAnyLabel(data) {
  return CTA_SLOTS$1.some((slot) => labelOf(data, slot) !== "");
}
function cardLink(data) {
  if (hasAnyLabel(data)) return "";
  return screenLink(data.card_link);
}
function storedImage(value) {
  const first = Array.isArray(value) ? value[0] : value;
  if (typeof first === "string") return first.trim();
  if (first && typeof first === "object") {
    const record = first;
    return text(record["@id"] ?? record.url);
  }
  return "";
}
function apiPath() {
  const settings = config.settings;
  return text(settings?.apiPath).replace(/\/+$/, "");
}
function derivedAreCurrent(data) {
  const stamp = text(data.image_ref);
  return stamp !== "" && stamp === storedImage(data.image);
}
function imageSrc(data) {
  if (derivedAreCurrent(data)) return screenImage(data.image_url);
  const stored = screenImage(storedImage(data.image));
  if (!stored) return "";
  const scaled = `${stored.replace(/\/+$/, "")}/${PREVIEW_SCALE}`;
  if (RESOLVEUID.test(stored) || stored.startsWith("/")) return scaled;
  const root = apiPath();
  if (root && stored.startsWith(`${root}/`)) return scaled;
  return stored;
}
function imageDimensions(data) {
  const { image_scales: scales, image_field: field } = data;
  if (!derivedAreCurrent(data) || typeof field !== "string") return;
  if (!scales || typeof scales !== "object") return;
  const entries = scales[field];
  if (!Array.isArray(entries) || !entries[0]) return;
  const { width, height } = entries[0];
  if (Number.isInteger(width) && width > 0 && Number.isInteger(height) && height > 0) {
    return { width, height };
  }
}
function hasImage(data) {
  return imageSrc(data) !== "";
}
function isBlank(data) {
  const copy = [data.head_title, data.title, data.description].some((words) => text(words));
  return !hasImage(data) && !copy && actions(data).length === 0;
}
function effectivePlacement(data) {
  if (!hasImage(data)) return DEFAULT_PLACEMENT;
  const stored = text(data.imagePlacement);
  return PLACEMENTS.includes(stored) ? stored : DEFAULT_PLACEMENT;
}
function besideCopy(data) {
  return SIDE_BY_SIDE.includes(effectivePlacement(data));
}
function copyPosition(data) {
  const stored = text(data.copyPosition);
  if (!besideCopy(data) || !COPY_POSITIONS.includes(stored)) return DEFAULT_COPY_POSITION;
  return stored;
}
function warnings(data) {
  const notes = [];
  const picture = storedImage(data.image);
  if (picture && !hasImage(data)) {
    if (derivedAreCurrent(data) && screenImage(picture)) {
      notes.push(translate("promoblock.note.image_gone"));
    } else {
      notes.push(translate("promoblock.note.image_unknown", { value: picture }));
    }
  }
  for (const slot of CTA_SLOTS$1) {
    const label = labelOf(data, slot);
    const stored = text(data[`cta_${slot}_link`]);
    if (!label && !stored) continue;
    if (label && !stored) {
      notes.push(translate(`promoblock.note.cta_${slot}_no_link`));
    } else if (!label && stored) {
      notes.push(translate(`promoblock.note.cta_${slot}_no_label`));
    } else if (!screenLink(stored)) {
      notes.push(translate(`promoblock.note.cta_${slot}_bad_link`, { value: stored }));
    }
  }
  const card = text(data.card_link);
  if (card && hasAnyLabel(data)) {
    notes.push(translate("promoblock.note.card_link_ignored"));
  } else if (card && !screenLink(card)) {
    notes.push(translate("promoblock.note.card_link_bad", { value: card }));
  }
  if (text(data.imagePlacement) && !hasImage(data)) {
    notes.push(translate("promoblock.note.placement_ignored"));
  }
  const position = text(data.copyPosition);
  if (position && position !== DEFAULT_COPY_POSITION && copyPosition(data) !== position) {
    notes.push(translate("promoblock.copy_position.ignored"));
  }
  return notes;
}
const CANVAS_PLACEHOLDER_FIELDS = [
  "head_title",
  "title",
  "description",
  "cta_primary_label",
  "cta_secondary_label"
];
const placeholderOf = (field) => translate(`promoblock.placeholder.${field}`);
function canvasPlaceholders() {
  return Object.fromEntries(
    CANVAS_PLACEHOLDER_FIELDS.map((field) => [field, placeholderOf(field)])
  );
}
const PLACEHOLDER_CLASS = " promo-placeholder";
function slotOf(authored, placeholder) {
  if (authored || !placeholder) return { words: authored, modifier: "" };
  return { words: placeholder, modifier: PLACEHOLDER_CLASS };
}
function shownActions(data, card, placeholders) {
  return CTA_SLOTS$1.flatMap((slot) => {
    const authored = action(data, slot);
    if (authored) return [{ ...authored, modifier: "" }];
    const placeholder = placeholders?.[`cta_${slot}_label`];
    if (!placeholder || card || labelOf(data, slot)) return [];
    return [
      {
        label: placeholder,
        href: "",
        variant: variantOf(data, slot),
        modifier: PLACEHOLDER_CLASS
      }
    ];
  });
}
function linkProps(href, isEditMode) {
  return isEditMode ? {} : { href };
}
function PromoView({ data = {}, isEditMode, placeholders }) {
  const kicker = slotOf(text(data.head_title), placeholders?.head_title);
  const title = slotOf(text(data.title), placeholders?.title);
  const description = slotOf(text(data.description), placeholders?.description);
  const image = imageSrc(data);
  const card = cardLink(data);
  const cta = shownActions(data, card, placeholders);
  const copy = kicker.words || title.words || description.words || cta.length > 0;
  const promo = /* @__PURE__ */ jsxs("div", { className: "promo", children: [
    image ? /* @__PURE__ */ jsx("picture", { className: "promo-image", children: /* @__PURE__ */ jsx("img", { src: image, alt: "", decoding: "async", loading: "lazy", ...imageDimensions(data) }) }) : null,
    copy ? /* @__PURE__ */ jsxs("div", { className: "promo-copy", children: [
      kicker.words ? /* @__PURE__ */ jsx("p", { className: `promo-kicker${kicker.modifier}`, children: kicker.words }) : null,
      title.words ? /* @__PURE__ */ jsx("h2", { className: `promo-title${title.modifier}`, children: title.words }) : null,
      description.words ? /* @__PURE__ */ jsx("p", { className: `promo-description${description.modifier}`, children: description.words }) : null,
      cta.length ? /* @__PURE__ */ jsx("div", { className: "promo-actions", children: cta.map((shown, slot) => /* @__PURE__ */ jsx(
        "a",
        {
          className: `promo-cta promo-cta-${shown.variant}${shown.modifier}`,
          ...linkProps(shown.href, isEditMode),
          children: shown.label
        },
        slot
      )) }) : null
    ] }) : null
  ] });
  return card ? /* @__PURE__ */ jsx("a", { className: "promo-cardlink", ...linkProps(card, isEditMode), children: promo }) : promo;
}
function PromoEdit(props) {
  const data = props.data ?? {};
  const notes = warnings(data);
  const placeholders = props.selected || isBlank(data) ? canvasPlaceholders() : void 0;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PromoView, { data, isEditMode: true, placeholders }),
    notes.map((note) => /* @__PURE__ */ jsx("p", { className: "promo-notice", contentEditable: false, children: note }, note))
  ] });
}
function PromoIcon(props) {
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      "aria-hidden": "true",
      focusable: "false",
      ...props,
      children: [
        /* @__PURE__ */ jsx("rect", { x: "3", y: "4.5", width: "18", height: "15", rx: "2" }),
        /* @__PURE__ */ jsx("path", { d: "M6.5 8.5h4" }),
        /* @__PURE__ */ jsx("path", { d: "M6.5 11.5h9" }),
        /* @__PURE__ */ jsx("rect", { x: "6.5", y: "14", width: "6", height: "3", rx: "1.5" })
      ]
    }
  );
}
function placementIcon(paths, name) {
  function PlacementIcon({ size, className, ...rest }) {
    const classes = ["q", "icon", size && `icon-${size}`, className].filter(Boolean);
    return /* @__PURE__ */ jsx(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        width: "24",
        height: "24",
        viewBox: "0 0 24 24",
        fill: "currentColor",
        role: "img",
        focusable: "false",
        className: classes.join(" "),
        ...rest,
        children: paths.map((d) => /* @__PURE__ */ jsx("path", { fillRule: "evenodd", clipRule: "evenodd", d }, d))
      }
    );
  }
  PlacementIcon.displayName = name;
  return PlacementIcon;
}
const FRAME_TOP = "M5 2V12H19V2H5ZM17 4H7V10H17V4Z";
const FRAME_BOTTOM = "M5 12V22H19V12H5ZM17 14H7V20H17V14Z";
const ImageTopIcon = placementIcon(
  [FRAME_TOP, "M2 14H22V16H2V14Z", "M2 18H22V20H2V18Z"],
  "ImageTopIcon"
);
const ImageLeftIcon = placementIcon(
  [
    "M2 5V15H14V5H2ZM12 7H4V13H12V7Z",
    "M22 17V19H2V17H22Z",
    "M22 5H16V7H22V5Z",
    "M16 9H22V11H16V9Z",
    "M22 13H16V15H22V13Z"
  ],
  "ImageLeftIcon"
);
const ImageRightIcon = placementIcon(
  [
    "M10 5V15H22V5H10ZM20 7H12V13H20V7Z",
    "M22 17V19H2V17H22Z",
    "M8 5H2V7H8V5Z",
    "M2 9H8V11H2V9Z",
    "M8 13H2V15H8V13Z"
  ],
  "ImageRightIcon"
);
const ImageBelowIcon = placementIcon(
  ["M2 4H22V6H2V4Z", "M2 8H22V10H2V8Z", FRAME_BOTTOM],
  "ImageBelowIcon"
);
const FRAME_TALL = "M2 2V22H11V2H2ZM9 4H4V20H9V4Z";
function copyLines(top) {
  return [0, 4, 8].map(
    (offset, line) => `M13 ${top + offset}H${line === 2 ? 19 : 22}V${top + offset + 2}H13Z`
  );
}
const CopyStickyIcon = placementIcon(
  [FRAME_TALL, ...copyLines(2).slice(0, 2), "M16.5 10H18.5V17H16.5Z", "M14 16H21L17.5 21Z"],
  "CopyStickyIcon"
);
const CopyTopIcon = placementIcon([FRAME_TALL, ...copyLines(2)], "CopyTopIcon");
const CopyMiddleIcon = placementIcon([FRAME_TALL, ...copyLines(7)], "CopyMiddleIcon");
const CopyBottomIcon = placementIcon([FRAME_TALL, ...copyLines(12)], "CopyBottomIcon");
const PROMO_BLOCK_TYPE = "promo";
const THEME_FIELD_NAME = "theme";
const CTA_SLOTS = ["primary", "secondary"];
const LABEL_FIELDS = CTA_SLOTS.map((slot) => `cta_${slot}_label`);
function filled(value) {
  if (typeof value === "string") return value.trim() !== "";
  return value != null && value !== false;
}
function themeField(data) {
  const definitions = getStyleFieldDefinitionsFromRegistry(THEME_FIELD_NAME, {
    data,
    blockType: PROMO_BLOCK_TYPE,
    fieldName: THEME_FIELD_NAME
  });
  if (!definitions.length) return null;
  return {
    title: translate("promoblock.field.theme"),
    styleField: true
  };
}
const PLACEMENT_ICONS = {
  top: ImageTopIcon,
  left: ImageLeftIcon,
  right: ImageRightIcon,
  below: ImageBelowIcon
};
const COPY_POSITION_ICONS = {
  sticky: CopyStickyIcon,
  top: CopyTopIcon,
  middle: CopyMiddleIcon,
  bottom: CopyBottomIcon
};
function offeredNames(field, known, data) {
  const defined = new Set(
    getStyleFieldDefinitionsFromRegistry(field, {
      data,
      blockType: PROMO_BLOCK_TYPE,
      fieldName: field
    }).map((definition) => definition?.name)
  );
  if (!known.some((name) => defined.has(name))) return [];
  const stored = text(data[field]);
  return known.filter((name) => defined.has(name) || name === stored);
}
function iconStyleField(field, known, icons, catalog, fallback, data) {
  const names = offeredNames(field, known, data);
  if (!names.length) return null;
  return {
    title: translate(`${catalog}.title`),
    widget: "align",
    actions: names,
    actionsInfoMap: Object.fromEntries(
      names.map((name) => [name, [icons[name], translate(`${catalog}.${name}`)]])
    ),
    default: names.includes(fallback) ? fallback : names[0],
    styleField: true
  };
}
function placementField(data = {}) {
  return iconStyleField(
    IMAGE_PLACEMENT_FIELD,
    PLACEMENTS,
    PLACEMENT_ICONS,
    "promoblock.placement",
    DEFAULT_PLACEMENT,
    data
  );
}
function copyPositionField(data = {}) {
  return iconStyleField(
    COPY_POSITION_FIELD,
    COPY_POSITIONS,
    COPY_POSITION_ICONS,
    "promoblock.copy_position",
    DEFAULT_COPY_POSITION,
    data
  );
}
function ctaProperties(slot) {
  return {
    [`cta_${slot}_label`]: {
      title: translate(`promoblock.field.cta_${slot}_label`),
      placeholder: placeholderOf(`cta_${slot}_label`)
    },
    [`cta_${slot}_link`]: {
      title: translate(`promoblock.field.cta_${slot}_link`),
      placeholder: placeholderOf("link"),
      // Free text, not `object_browser`: neither host implements
      // `allowExternals`, so a picker cannot express the mailto: the first
      // reference case needs. `promo_link` wraps the host's OWN registered
      // object_browser behind a text input, so internal targets stay pickable
      // while the stored value remains a bare string.
      widget: "promo_link"
    },
    [`cta_${slot}_variant`]: {
      title: translate(`promoblock.field.cta_${slot}_variant`),
      // `widget` outranks `choices` in Field.tsx's resolution order, so the
      // field gets the same select in every host. promo_select reads the
      // `choices` prop spread from this property.
      widget: "promo_select",
      choices: [
        ["button", translate("promoblock.variant.button")],
        ["link", translate("promoblock.variant.link")]
      ],
      // NOT a storage guarantee — both renderers default to `button`
      // themselves (ticket 03 Q5, implemented in `promo/data.ts`).
      default: "button"
    }
  };
}
function PromoSchema({
  formData = {}
} = {}) {
  const hasImage2 = filled(formData.image);
  const besideCopy2 = hasImage2 && SIDE_BY_SIDE.includes(text(formData[IMAGE_PLACEMENT_FIELD]));
  const hasAnyLabel2 = LABEL_FIELDS.some((field) => filled(formData[field]));
  const theme = themeField(formData);
  const placement = placementField(formData);
  const position = copyPositionField(formData);
  return {
    title: "Promo",
    fieldsets: [
      {
        id: "default",
        title: translate("promoblock.fieldset.default"),
        fields: [
          "head_title",
          "title",
          "description",
          "image"
        ]
      },
      {
        id: "actions",
        title: translate("promoblock.fieldset.actions"),
        fields: [
          "cta_primary_label",
          "cta_primary_link",
          "cta_primary_variant",
          "cta_secondary_label",
          "cta_secondary_link",
          "cta_secondary_variant",
          ...hasAnyLabel2 ? [] : ["card_link"]
        ]
      },
      {
        id: "styling",
        title: translate("promoblock.fieldset.styling"),
        // The theme depends on the host, not on form data, so it stays
        // ahead of the form-data conditionals that form the tail.
        fields: [
          "blockWidth",
          ...theme ? [THEME_FIELD_NAME] : [],
          ...placement && hasImage2 ? [IMAGE_PLACEMENT_FIELD] : [],
          ...placement && position && besideCopy2 ? [COPY_POSITION_FIELD] : []
        ]
      }
    ],
    properties: {
      // Aurora's spellings on disk, the author's words in the sidebar — so a
      // teaser<->promo migration stays a rename-free copy.
      // An empty field shows its placeholder; the canvas shows the same word
      // in the slot (`placeholders.ts`).
      head_title: {
        title: translate("promoblock.field.head_title"),
        placeholder: placeholderOf("head_title")
      },
      title: {
        title: translate("promoblock.field.title"),
        placeholder: placeholderOf("title")
      },
      // The host's multi-line field.
      description: {
        title: translate("promoblock.field.description"),
        widget: "textarea",
        placeholder: placeholderOf("description")
      },
      // Named `image` DELIBERATELY: it is the name on disk, the one the server
      // half reads, and the one a teaser<->promo copy keeps. Do not "fix" it by
      // renaming it or by matching Aurora's image block, which spells it
      // `url` + widget: 'image'.
      //
      // The host's own image widget picks and uploads but offers no way to
      // UNSET what it picked in a block-settings form, which left the placement —
      // offered only while an image is set — stuck on too. `promo_image` wraps
      // it, keeping the upload, and adds the clear action. `id` repeats the
      // choice for editors before cmsui 1.0.0-alpha.15, where the
      // field name outranked `widget`.
      image: {
        title: translate("promoblock.field.image"),
        id: "promo_image",
        widget: "promo_image"
      },
      // Style fields: the host puts the stored name on the block wrapper as
      // `data-style-image-placement` / `data-style-copy-position`. The copy
      // position is offered only beside the picture; a value set there
      // survives hidden, as the placement does without an image.
      ...placement ? { [IMAGE_PLACEMENT_FIELD]: placement } : {},
      ...placement && position ? { [COPY_POSITION_FIELD]: position } : {},
      ...ctaProperties("primary"),
      ...ctaProperties("secondary"),
      // The Promo's own target, offered only while both action labels are empty.
      // A value set earlier survives hidden and returns when the labels clear.
      // Last in its fieldset so appearing and disappearing reindexes nothing.
      card_link: {
        title: translate("promoblock.field.card_link"),
        description: translate("promoblock.field.card_link_hint"),
        widget: "promo_link",
        placeholder: placeholderOf("link")
      },
      blockWidth: {
        title: translate("promoblock.field.block_width"),
        widget: "width",
        default: "default",
        styleField: true
      },
      ...theme ? { [THEME_FIELD_NAME]: theme } : {}
    },
    // Everything is authored, so everything can be left blank.
    required: []
  };
}
const STYLE_FIELDS = [
  { field: IMAGE_PLACEMENT_FIELD, names: PLACEMENTS, catalog: "promoblock.placement" },
  { field: COPY_POSITION_FIELD, names: COPY_POSITIONS, catalog: "promoblock.copy_position" }
];
function registerPromoStyleFields(config2) {
  for (const { field, names, catalog } of STYLE_FIELDS) {
    const registered = config2.getUtility({ type: "styleFieldDefinition", name: field });
    if (registered?.method) continue;
    config2.registerUtility({
      type: "styleFieldDefinition",
      name: field,
      // Translated on each lookup, so the labels follow the editor's language.
      method: () => names.map((name) => ({ name, label: translate(`${catalog}.${name}`) }))
    });
  }
}
const labelClass = "w-fit cursor-default text-xs font-medium text-quanta-pigeon";
const controlClass = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm";
function FieldShell({
  label,
  description,
  className,
  blockClass,
  render
}) {
  const controlId = `${blockClass}-${useId().replace(/[^A-Za-z0-9_-]/g, "")}`;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: `${blockClass} flex flex-col gap-1${className ? ` ${className}` : ""}`,
      children: [
        label ? /* @__PURE__ */ jsx("label", { htmlFor: controlId, className: labelClass, children: label }) : null,
        render(controlId),
        description ? /* @__PURE__ */ jsx("p", { className: "text-xs font-normal text-quanta-pigeon", children: description }) : null
      ]
    }
  );
}
const asText$1 = (value) => typeof value === "string" ? value : value == null ? "" : String(value);
function PromoSelectWidget(props) {
  const { label, description, className, choices = [], onChange } = props;
  const stored = asText$1(props.value ?? props.defaultValue);
  const current = stored || asText$1(props.default);
  const known = choices.some(([value]) => value === current);
  return /* @__PURE__ */ jsx(
    FieldShell,
    {
      blockClass: "promo-select-widget",
      label,
      description,
      className,
      render: (controlId) => /* @__PURE__ */ jsxs(
        "select",
        {
          id: controlId,
          name: props.name,
          required: props.required,
          value: current,
          onChange: (event) => onChange?.(event.target.value),
          className: controlClass,
          children: [
            current === "" ? /* @__PURE__ */ jsx("option", { value: "" }) : null,
            current !== "" && !known ? /* @__PURE__ */ jsx("option", { value: current, children: current }) : null,
            choices.map(([value, choiceLabel]) => /* @__PURE__ */ jsx("option", { value, children: choiceLabel }, value))
          ]
        }
      )
    }
  );
}
const asText = (value) => typeof value === "string" ? value : value == null ? "" : String(value);
function storedLinkFor(item) {
  if (!item) return "";
  const uid = typeof item.UID === "string" ? item.UID : "";
  if (uid) return `../resolveuid/${uid}`;
  return asText(item["@id"]);
}
function PromoLinkWidget(props) {
  const { label, description, className, onChange } = props;
  const inputRef = useRef(null);
  const [browsing, setBrowsing] = useState(false);
  const pickerId = useId();
  const Picker = config.getWidget("object_browser");
  const handlePicked = useCallback(
    (selected) => {
      const next = storedLinkFor(selected?.[0]);
      if (!next) return;
      if (inputRef.current) inputRef.current.value = next;
      onChange?.(next);
      setBrowsing(false);
    },
    [onChange]
  );
  return /* @__PURE__ */ jsx(
    FieldShell,
    {
      blockClass: "promo-link-widget",
      label,
      description,
      className,
      render: (controlId) => /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(
          "input",
          {
            ref: inputRef,
            id: controlId,
            name: props.name,
            type: "text",
            required: props.required,
            placeholder: props.placeholder,
            defaultValue: asText(props.value ?? props.defaultValue),
            onChange: (event) => onChange?.(event.target.value),
            className: controlClass
          }
        ),
        Picker ? /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            "aria-expanded": browsing,
            "aria-controls": pickerId,
            onClick: () => setBrowsing((open) => !open),
            className: "w-fit text-xs font-medium text-quanta-pigeon underline",
            children: translate("promoblock.link.browse")
          }
        ) : null,
        Picker && browsing ? (
          // Mounted only while open: Blicca's picker is a pattern island
          // with a network round trip, and a promo sidebar holds three of
          // these fields. No `label` — the shell above owns it, and
          // upstream's widget renders one of its own if given it.
          /* @__PURE__ */ jsx("div", { id: pickerId, children: /* @__PURE__ */ jsx(
            Picker,
            {
              mode: "single",
              widgetOptions: props.widgetOptions,
              onChange: handlePicked
            }
          ) })
        ) : null
      ] })
    }
  );
}
function PromoImageWidget(props) {
  const { label, description, className, onChange } = props;
  const stored = storedImage(props.value ?? props.defaultValue);
  const preview = imageSrc({ image: stored });
  const [generation, setGeneration] = useState(0);
  const Picker = config.getWidget("image");
  const handlePicked = useCallback(
    // Both hosts call `onChange(value, extras)`; `Field.tsx` drops the extras
    // on the way out, and the promo's derived keys are the server's to
    // compute (ADR 0003), so only the reference is forwarded.
    (value) => onChange?.(typeof value === "string" ? value : null),
    [onChange]
  );
  const handleClear = useCallback(() => {
    setGeneration((n) => n + 1);
    onChange?.(null);
  }, [onChange]);
  return /* @__PURE__ */ jsx(
    FieldShell,
    {
      blockClass: "promo-image-widget",
      label,
      description,
      className,
      render: (controlId) => /* @__PURE__ */ jsxs(Fragment, { children: [
        stored ? /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2", children: [
          preview ? (
            // The canvas already requested this exact URL, so the
            // thumbnail costs no second round trip. A dangling reference
            // renders as a broken image, which is the honest answer.
            // Sized inline: the Blicca editor's sheet has no `max-h-20`,
            // and an uncapped preview pushes Clear out of the sidebar.
            /* @__PURE__ */ jsx(
              "img",
              {
                src: preview,
                alt: "",
                style: { maxHeight: "5rem", maxWidth: "50%", width: "auto" },
                className: "rounded-md border border-input object-cover"
              }
            )
          ) : /* @__PURE__ */ jsx("span", { className: "text-xs text-quanta-pigeon", title: stored, children: stored }),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: handleClear,
              className: "w-fit text-xs font-medium text-quanta-pigeon underline",
              children: translate("promoblock.image.clear")
            }
          )
        ] }) : null,
        Picker ? /* @__PURE__ */ createElement(
          Picker,
          {
            ...props,
            key: generation,
            id: controlId,
            label: void 0,
            description: void 0,
            onChange: handlePicked
          }
        ) : /* @__PURE__ */ jsx("p", { className: "text-xs font-normal text-quanta-pigeon", children: translate("promoblock.image.no_widget") })
      ] })
    }
  );
}
const PROMO_WIDGETS = {
  promo_select: PromoSelectWidget,
  promo_link: PromoLinkWidget,
  promo_image: PromoImageWidget
};
function registerPromoWidgets(config2) {
  config2.registerWidget({ key: "widget", definition: { ...PROMO_WIDGETS } });
  return config2;
}
const PromoBlockInfo = {
  id: PROMO_BLOCK_TYPE,
  title: "Promo",
  edit: PromoEdit,
  view: PromoView,
  blockSchema: PromoSchema,
  icon: PromoIcon,
  category: "promo",
  // Every field is edited in the sidebar, so an insert starts there
  // (block add-on contract §1.15). Aurora proper ignores the key.
  focusFieldOnInsert: "head_title"
};
function install(config2) {
  registerPromoWidgets(config2);
  registerPromoStyleFields(config2);
  config2.blocks.blocksConfig[PROMO_BLOCK_TYPE] = PromoBlockInfo;
  return config2;
}
export {
  PROMO_BLOCK_TYPE,
  PromoBlockInfo,
  PromoEdit,
  PromoIcon,
  PromoSchema,
  PromoView,
  install as default,
  locales
};
//# sourceMappingURL=promo-block.js.map
