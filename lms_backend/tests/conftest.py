import os

# The suites buy courses through the mock processor; production keeps it off.
os.environ.setdefault("ALLOW_MOCK_PAYMENTS", "true")
# Tests swap Stripe for a stand-in; the background check would call the real one.
os.environ.setdefault("STRIPE_RECONCILE_SECONDS", "0")
