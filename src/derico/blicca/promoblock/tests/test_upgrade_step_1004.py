"""Upgrade step 1003 -> 1004: the placement and the text style become style fields.

The step adds the ``imagePlacement`` and ``copyPosition`` entries to the
editor's ``block_style_fields`` record, by name, and renames every stored
promo's ``align`` (``center`` becoming ``top``) and ``copy_position`` to them.
"""

import pytest
from plone import api
from plone.app.testing import setRoles
from plone.app.testing import TEST_USER_ID
from plone.blicca.auroraeditor import MAIN_REGION
from plone.blicca.auroraeditor import PLATE_TYPE
from plone.registry.interfaces import IRegistry
from plone.restapi.behaviors import IBlocks
from zope.component import getUtility
from zope.interface import alsoProvides

from derico.blicca.promoblock.upgrades.v1004 import rename_promo_keys


PROFILE = "derico.blicca.promoblock:default"
RECORD = "plone.blicca.auroraeditor.block_style_fields"
PLACEMENTS = [
    {"name": "top", "label": "Image on top"},
    {"name": "left", "label": "Image left"},
    {"name": "right", "label": "Image right"},
    {"name": "below", "label": "Image below"},
]
POSITIONS = [
    {"name": "sticky", "label": "Sticky"},
    {"name": "top", "label": "Top"},
    {"name": "middle", "label": "Middle"},
    {"name": "bottom", "label": "Bottom"},
]


def promo(**data):
    return {"type": "ploneBlock", "@type": "promo", "children": [{"text": ""}], **data}


class TestUpgrade1004:
    @pytest.fixture(autouse=True)
    def _setup(self, integration):
        self.portal = integration["portal"]
        setRoles(self.portal, TEST_USER_ID, ["Manager"])
        self.registry = getUtility(IRegistry)
        self.setup = self.portal.portal_setup
        self.setup.setLastVersionForProfile(PROFILE, "1003")

    def _entries(self, **entries):
        fields = dict(self.registry[RECORD])
        fields.update(entries)
        for field in ("imagePlacement", "copyPosition"):
            if field not in entries:
                fields.pop(field, None)
        self.registry[RECORD] = fields

    def _page(self, *nodes):
        page = api.content.create(container=self.portal, type="Document", id="page")
        # The test profile's Document has no blocks behavior, so it is marked
        # by hand, as the reference case tests do.
        alsoProvides(page, IBlocks)
        page.blocks = {MAIN_REGION: {"@type": PLATE_TYPE, "value": list(nodes)}}
        page.reindexObject()
        return page

    def test_a_fresh_install_has_the_same_definitions(self):
        # The profile is what a new site gets, and this step is what an old
        # one gets, so the two must agree.
        assert self.registry[RECORD]["imagePlacement"] == PLACEMENTS
        assert self.registry[RECORD]["copyPosition"] == POSITIONS

    def test_reaches_the_profile_version(self):
        self.setup.upgradeProfile(PROFILE)
        assert self.setup.getLastVersionForProfile(PROFILE) == ("1004",)

    def test_adds_the_definitions(self):
        self._entries()
        self.setup.upgradeProfile(PROFILE)
        assert self.registry[RECORD]["imagePlacement"] == PLACEMENTS
        assert self.registry[RECORD]["copyPosition"] == POSITIONS

    def test_keeps_a_site_s_labels_and_adds_nothing_twice(self):
        self._entries(imagePlacement=[{"name": "left", "label": "Links"}])
        self.setup.upgradeProfile(PROFILE)
        names = [definition["name"] for definition in self.registry[RECORD]["imagePlacement"]]
        assert names == ["left", "top", "right", "below"]
        assert self.registry[RECORD]["imagePlacement"][0] == {"name": "left", "label": "Links"}

    def test_keeps_the_other_style_fields(self):
        before = self.registry[RECORD]["theme"]
        self.setup.upgradeProfile(PROFILE)
        assert self.registry[RECORD]["theme"] == before

    def test_renames_the_stored_promo_keys(self):
        page = self._page(
            promo(title="A", align="center", copy_position="sticky"),
            promo(title="B", align="left"),
            {"type": "p", "children": [{"text": "align"}], "align": "center"},
        )
        self.setup.upgradeProfile(PROFILE)
        a, b, paragraph = page.blocks[MAIN_REGION]["value"]
        assert a == promo(title="A", imagePlacement="top", copyPosition="sticky")
        assert b == promo(title="B", imagePlacement="left")
        # Only a promo's keys are the promo's to rename.
        assert paragraph["align"] == "center"

    def test_renames_a_promo_on_the_site_root(self):
        self.portal.blocks = {MAIN_REGION: {"@type": PLATE_TYPE, "value": [promo(align="below")]}}
        self.setup.upgradeProfile(PROFILE)
        assert self.portal.blocks[MAIN_REGION]["value"] == [promo(imagePlacement="below")]


class TestRenamePromoKeys:
    def test_finds_a_promo_nested_in_a_container(self):
        tree = [
            {"type": "grid", "children": [{"type": "cell", "children": [promo(align="right")]}]}
        ]
        assert rename_promo_keys(tree) is True
        assert tree[0]["children"][0]["children"][0] == promo(imagePlacement="right")

    def test_finds_a_promo_in_a_block_dict(self):
        blocks = {"abc": {"@type": "promo", "align": "center"}}
        assert rename_promo_keys(blocks) is True
        assert blocks == {"abc": {"@type": "promo", "imagePlacement": "top"}}

    def test_a_new_key_wins_over_an_old_one(self):
        node = promo(
            align="left", imagePlacement="right", copy_position="top", copyPosition="bottom"
        )
        rename_promo_keys(node)
        assert node == promo(imagePlacement="right", copyPosition="bottom")

    def test_a_migrated_tree_is_left_alone(self):
        tree = [promo(imagePlacement="left", copyPosition="top")]
        assert rename_promo_keys(tree) is False
