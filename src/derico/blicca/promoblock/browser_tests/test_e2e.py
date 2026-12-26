"""Browser tests: the Aurora editor against a site with the Promo block installed."""

from pathlib import Path

from plone.blicca.auroraeditor import e2e

from derico.blicca.promoblock.testing import E2E_TESTING


class TestBrowser(e2e.BrowserScriptTestCase):
    layer = E2E_TESTING
    # The checkout's e2e/ directory: src/derico/blicca/promoblock/browser_tests is five levels deep.
    e2e_dir = Path(__file__).parents[5] / "e2e"

    def test_promo_image(self):
        self.run_script("promo-image.e2e.js")

    def test_installed_blocks(self):
        self.run_script("installed-blocks.e2e.js", expect_blocks=("promo",))
