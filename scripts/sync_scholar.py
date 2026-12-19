#!/usr/bin/env python3
"""The Scholar snapshot is historical; automatic sync uses public catalog APIs."""
import sys
print('Google Scholar automatic scraping is disabled; run scripts/sync_catalog.py. The Scholar snapshot is unchanged.', file=sys.stderr)
sys.exit(1)
