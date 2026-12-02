"""Make the image placement and the text style style fields."""

import logging

from Acquisition import aq_base
from plone import api
from plone.registry.interfaces import IRegistry
from plone.restapi.behaviors import IBlocks
from zope.component import getUtility


logger = logging.getLogger(__name__)

EDITOR_PROFILE = "plone.blicca.auroraeditor:default"
#: The editor version that brought the ``block_style_fields`` record.
EDITOR_VERSION = "1012"
RECORD = "plone.blicca.auroraeditor.block_style_fields"

#: The definitions this step adds, spelled here rather than imported, so a
#: later change to the profile cannot change what this step did.
STYLE_FIELDS = {
    "imagePlacement": [
        ("top", "Image on top"),
        ("left", "Image left"),
        ("right", "Image right"),
        ("below", "Image below"),
    ],
    "copyPosition": [
        ("sticky", "Sticky"),
        ("top", "Top"),
        ("middle", "Middle"),
        ("bottom", "Bottom"),
    ],
}

PROMO_BLOCK_TYPE = "promo"

#: Old stored key, new stored key, and the stored names that changed.
RENAMES = (
    ("align", "imagePlacement", {"center": "top"}),
    ("copy_position", "copyPosition", {}),
)


def add_style_fields(registry, style_fields):
    """Append the ``(name, label)`` pairs each entry lacks, by name.

    A profile import with ``purge="false"`` compares whole definitions, so it
    would add ``top`` a second time to a site that changed its label.
    """
    fields = dict(registry[RECORD] or {})
    for field, definitions in style_fields.items():
        entry = list(fields.get(field, []))
        known = {definition["name"] for definition in entry}
        entry += [
            {"name": name, "label": label} for name, label in definitions if name not in known
        ]
        fields[field] = entry
    registry[RECORD] = fields


def rename_promo_keys(value):
    """Rename the placement and text style keys of every promo in ``value``.

    Walks any nesting of dicts and lists, so a promo inside a Plate tree, in a
    container block's children or in a block dict keyed by id is found alike.
    A promo that already carries a new key keeps it, and loses the old one.
    True when anything changed.

    Example: ``{"@type": "promo", "align": "center"}`` becomes
    ``{"@type": "promo", "imagePlacement": "top"}``.
    """
    changed = False
    if isinstance(value, dict):
        if value.get("@type") == PROMO_BLOCK_TYPE:
            for old, new, names in RENAMES:
                if old not in value:
                    continue
                stored = value.pop(old)
                if new not in value:
                    value[new] = names.get(stored, stored)
                changed = True
        for child in value.values():
            changed = rename_promo_keys(child) or changed
    elif isinstance(value, list):
        for child in value:
            changed = rename_promo_keys(child) or changed
    return changed


def blocks_carriers(portal):
    """The site root and every catalogued object with blocks."""
    yield portal
    catalog = api.portal.get_tool("portal_catalog")
    for brain in catalog.unrestrictedSearchResults(object_provides=IBlocks.__identifier__):
        try:
            yield brain._unrestrictedGetObject()
        except (AttributeError, KeyError):
            logger.warning("Could not get %s, skipping it.", brain.getPath())


def migrate_promos(portal):
    """Rename the stored keys on every object; the number of objects changed."""
    migrated = 0
    for obj in blocks_carriers(portal):
        blocks = getattr(aq_base(obj), "blocks", None)
        if blocks and rename_promo_keys(blocks):
            # Reassigned, so the change persists for a nested mutation too.
            obj.blocks = blocks
            obj._p_changed = True
            migrated += 1
    return migrated


def upgrade(context):
    """Add the two style fields' definitions and rename the stored promo keys.

    The editor's step 1012 creates the ``block_style_fields`` record, so it
    runs first on a site that has not had it yet.

    Upgrade from profile version 1003 to 1004.
    """
    logger.info("Running upgrade step: Make the placement and text style style fields")
    editor_version = context.getLastVersionForProfile(EDITOR_PROFILE)
    if editor_version != "unknown" and editor_version < (EDITOR_VERSION,):
        context.upgradeProfile(EDITOR_PROFILE, dest=EDITOR_VERSION)
    add_style_fields(getUtility(IRegistry), STYLE_FIELDS)
    migrated = migrate_promos(api.portal.get())
    logger.info("Renamed the promo placement and text style on %d objects.", migrated)
