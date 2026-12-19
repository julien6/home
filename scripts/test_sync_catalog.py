import copy
import unittest
from sync_catalog import update_cache, record

class SyncTests(unittest.TestCase):
    def setUp(self):
        self.item=record('hal','one','A study')
        self.cache={'sources':{'hal':{'updated_at':'old','publications':[self.item]}}}
    def test_empty_keeps_snapshot(self):
        before=copy.deepcopy(self.cache)
        with self.assertRaises(ValueError):update_cache(self.cache,'hal',lambda:[],'now')
        self.assertEqual(self.cache,before)
    def test_shrinking_keeps_snapshot(self):
        self.cache['sources']['hal']['publications'].append(record('hal','two','Another study'))
        before=copy.deepcopy(self.cache)
        with self.assertRaises(ValueError):update_cache(self.cache,'hal',lambda:[self.item],'now')
        self.assertEqual(self.cache,before)
    def test_unchanged_does_not_update_timestamp(self):
        self.assertFalse(update_cache(self.cache,'hal',lambda:[self.item],'now'))
        self.assertEqual(self.cache['sources']['hal']['updated_at'],'old')
    def test_new_records_are_marked_for_review(self):
        self.assertTrue(self.item['review_required'])
        self.assertTrue(update_cache(self.cache,'hal',lambda:[self.item,record('hal','two','Other')],'now'))

if __name__=='__main__': unittest.main()
