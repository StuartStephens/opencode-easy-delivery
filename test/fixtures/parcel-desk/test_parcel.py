import unittest

from parcel import print_label, sandbox_pair


class ParcelTest(unittest.TestCase):
    def test_first_print(self):
        parcel, _ = sandbox_pair()
        self.assertEqual(print_label(parcel), "P-41")
        self.assertEqual(parcel.fees_usd, [5])
