"""Previously published excerpt from the approved QSAR portfolio case study.
No operational records are included. A single suppression rule is not a complete privacy system.
"""
SMALL_COUNT = 5

def suppress_small(counts, floor=SMALL_COUNT):
    """Keep exact cells below the disclosure floor out of the output."""
    return {key: value if value >= floor else f"<{floor}" for key, value in counts.items()}
