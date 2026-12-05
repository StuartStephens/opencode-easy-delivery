"""Synthetic parcel-desk behavior for the story-workflow trials, not D365 code."""

from dataclasses import dataclass, field


@dataclass
class Parcel:
    parcel_id: str
    status: str
    fees_usd: list[int] = field(default_factory=list)


def sandbox_pair():
    """Start an independent trial with two ready parcels and no posted fees."""
    return Parcel("P-41", "Ready"), Parcel("P-42", "Ready")


def print_label(parcel, *, replacement=False):
    if parcel.status != "Ready" or replacement != bool(parcel.fees_usd):
        raise ValueError("Use first print for an uncharged Ready parcel; replace only after first print.")
    parcel.fees_usd.append(5)
    return parcel.parcel_id


# The action is bound here, but its display label and role assignment come
# from tenant metadata. Neither is included in this checkout.
def replacement_action(parcel):
    return print_label(parcel, replacement=True)
