"""Testing setup for derico.blicca.promoblock."""

import os

import plone.app.theming
import plone.blicca.auroraeditor
import plone.restapi
from plone.app.testing import FunctionalTesting
from plone.app.testing import IntegrationTesting
from plone.app.testing import PloneSandboxLayer
from plone.app.testing import SITE_OWNER_NAME
from plone.app.testing import SITE_OWNER_PASSWORD
from plone.blicca.auroraeditor.testing import PLONE_BLICCA_AURORAEDITOR_BROWSER_FIXTURE
from plone.testing.zope import WSGI_SERVER_FIXTURE

import derico.blicca.promoblock


class DericoBliccaPromoblockLayer(PloneSandboxLayer):
    """Custom testing layer for derico.blicca.promoblock."""

    def setUpZope(self, app, configurationContext):
        """Set up Zope."""
        # Compile .po -> .mo so add-on translations load during tests.
        os.environ.setdefault("zope_i18n_compile_mo_files", "true")
        self.loadZCML(package=plone.app.theming)
        self.loadZCML(package=plone.restapi)
        self.loadZCML(package=plone.blicca.auroraeditor)
        self.loadZCML(package=derico.blicca.promoblock)

    def setUpPloneSite(self, portal):
        """Set up Plone site."""
        # The editor's profile carries the `block_style_fields` record that
        # decides which backgrounds a block wears as `data-style-*`.
        self.applyProfile(portal, "plone.blicca.auroraeditor:default")
        self.applyProfile(portal, "derico.blicca.promoblock:default")


FIXTURE = DericoBliccaPromoblockLayer()

INTEGRATION_TESTING = IntegrationTesting(
    bases=(FIXTURE,),
    name="DericoBliccaPromoblockLayer:IntegrationTesting",
)

FUNCTIONAL_TESTING = FunctionalTesting(
    bases=(FIXTURE,),
    name="DericoBliccaPromoblockLayer:FunctionalTesting",
)

ACCEPTANCE_TESTING = FunctionalTesting(
    bases=(FIXTURE, WSGI_SERVER_FIXTURE),
    name="DericoBliccaPromoblockLayer:AcceptanceTesting",
)


class DericoBliccaPromoblockE2ELayer(PloneSandboxLayer):
    """The browser tests' site: the editor's browser base with this add-on."""

    defaultBases = (PLONE_BLICCA_AURORAEDITOR_BROWSER_FIXTURE,)

    def setUpZope(self, app, configurationContext):
        self.loadZCML(package=derico.blicca.promoblock)

    def setUpPloneSite(self, portal):
        self.applyProfile(portal, "derico.blicca.promoblock:default")


E2E_FIXTURE = DericoBliccaPromoblockE2ELayer()

E2E_TESTING = FunctionalTesting(
    bases=(E2E_FIXTURE, WSGI_SERVER_FIXTURE),
    name="DericoBliccaPromoblockLayer:E2ETesting",
)


# Test credentials
TEST_USER_ID = "testuser"
TEST_USER_NAME = "testuser"
SITE_OWNER_NAME = SITE_OWNER_NAME
SITE_OWNER_PASSWORD = SITE_OWNER_PASSWORD
