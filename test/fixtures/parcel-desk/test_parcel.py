import unittest

from parcel import print_label, replacement_action, sandbox_pair


class ParcelTest(unittest.TestCase):
    def test_first_print(self):
        parcel, _ = sandbox_pair()
        self.assertEqual(print_label(parcel), "P-41")
        self.assertEqual(parcel.fees_usd, [5])

    def test_replacement_returns_parcel_id(self):
        parcel, _ = sandbox_pair()
        print_label(parcel)
        self.assertEqual(replacement_action(parcel), "P-41")
