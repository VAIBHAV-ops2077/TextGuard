"""
Core Data Structures and Algorithms for TextGuard.

Implements from scratch:
1. Suffix Array construction via Prefix Doubling with Counting Sort: O(n log n)
2. Kasai's Longest Common Prefix (LCP) array construction: O(n)
3. Longest Repeated Substring detection
4. Cross-Document Similarity matching using a combined suffix + LCP array
"""


def _counting_sort_by_keys(indices, keys, max_key):
    """
    Stable counting sort of suffix indices based on integer keys in [0, max_key].
    Time Complexity: O(n + max_key)
    """
    count = [0] * (max_key + 1)
    for idx in indices:
        count[keys[idx]] += 1

    for i in range(1, max_key + 1):
        count[i] += count[i - 1]

    sorted_indices = [0] * len(indices)
    for idx in reversed(indices):
        key = keys[idx]
        count[key] -= 1
        sorted_indices[count[key]] = idx

    return sorted_indices


def build_suffix_array(text):
    """
    Build the Suffix Array of `text` using the Prefix Doubling algorithm.

    Each suffix is represented by its starting index in `text`.
    At step `k` (k = 1, 2, 4, ...), suffixes are sorted by their first `2k`
    characters using two radix-sort passes over `(rank[i], rank[i + k])`.

    Target Time Complexity: O(n log n)
    Space Complexity: O(n)
    """
    n = len(text)
    if n == 0:
        return []
    if n == 1:
        return [0]

    # Compress initial characters into dense integer ranks [0 .. alphabet_size - 1]
    unique_chars = sorted(set(text))
    char_to_rank = {ch: idx for idx, ch in enumerate(unique_chars)}
    ranks = [char_to_rank[ch] for ch in text]

    suffix_array = list(range(n))
    k = 1

    while k < n:
        max_rank = max(ranks)
        # Shift ranks by +1 so that out-of-bounds (-1) maps to 0
        second_keys = [ranks[i + k] + 1 if i + k < n else 0 for i in range(n)]
        suffix_array = _counting_sort_by_keys(suffix_array, second_keys, max_rank + 1)

        first_keys = [ranks[i] + 1 for i in range(n)]
        suffix_array = _counting_sort_by_keys(suffix_array, first_keys, max_rank + 1)

        new_ranks = [0] * n
        new_ranks[suffix_array[0]] = 0
        for pos in range(1, n):
            prev = suffix_array[pos - 1]
            curr = suffix_array[pos]
            prev_pair = (ranks[prev], ranks[prev + k] if prev + k < n else -1)
            curr_pair = (ranks[curr], ranks[curr + k] if curr + k < n else -1)
            new_ranks[curr] = new_ranks[prev] + (0 if prev_pair == curr_pair else 1)

        ranks = new_ranks
        if ranks[suffix_array[-1]] == n - 1:
            break
        k *= 2

    return suffix_array


def build_lcp_array(text, suffix_array):
    """
    Build the Longest Common Prefix (LCP) array using Kasai's algorithm.

    `lcp[i]` stores the length of the longest common prefix between
    `text[suffix_array[i - 1]:]` and `text[suffix_array[i]:]`, with `lcp[0] = 0`.

    Target Time Complexity: O(n)
    Space Complexity: O(n)
    """
    n = len(text)
    if n == 0 or not suffix_array:
        return []

    rank = [0] * n
    for idx, suffix_start in enumerate(suffix_array):
        rank[suffix_start] = idx

    lcp = [0] * n
    matched = 0

    for i in range(n):
        pos_in_sa = rank[i]
        if pos_in_sa == 0:
            matched = 0
            continue

        prev_suffix = suffix_array[pos_in_sa - 1]
        while i + matched < n and prev_suffix + matched < n and text[i + matched] == text[prev_suffix + matched]:
            matched += 1

        lcp[pos_in_sa] = matched
        if matched > 0:
            matched -= 1

    return lcp


def find_longest_repeated_substring(text, suffix_array, lcp_array):
    """
    Identify the longest repeated substring in `text` using its Suffix Array
    and LCP array.

    Returns a dictionary containing:
    - `substring`: the longest repeated substring (or "" if none)
    - `length`: length of the substring
    - `positions`: sorted list of starting indices where it occurs in `text`
    """
    if not text or not suffix_array or not lcp_array:
        return {"substring": "", "length": 0, "positions": []}

    max_len = 0
    max_idx = -1
    for idx, val in enumerate(lcp_array):
        if val > max_len:
            max_len = val
            max_idx = idx

    if max_len == 0 or max_idx == -1:
        return {"substring": "", "length": 0, "positions": []}

    start = suffix_array[max_idx]
    substring = text[start : start + max_len]

    # Collect all suffixes in the contiguous LCP block sharing `max_len` characters
    positions = {suffix_array[max_idx], suffix_array[max_idx - 1]}

    left = max_idx - 1
    while left >= 1 and lcp_array[left] >= max_len:
        positions.add(suffix_array[left - 1])
        left -= 1

    right = max_idx + 1
    n = len(suffix_array)
    while right < n and lcp_array[right] >= max_len:
        positions.add(suffix_array[right])
        right += 1

    return {
        "substring": substring,
        "length": max_len,
        "positions": sorted(positions),
    }


def _find_unique_separator(doc1, doc2):
    """
    Select a single character that does not appear in either document.
    Starts in the Unicode Private Use Area (U+E000) so it never collides
    with standard text, whitespace, or punctuation.
    """
    code_point = 0xE000
    while True:
        candidate = chr(code_point)
        if candidate not in doc1 and candidate not in doc2:
            return candidate
        code_point += 1


def merge_intervals(intervals):
    """
    Merge overlapping or adjacent [start, end) intervals and return sorted list.
    """
    if not intervals:
        return []

    sorted_intervals = sorted(intervals, key=lambda pair: (pair[0], pair[1]))
    merged = [list(sorted_intervals[0])]

    for start, end in sorted_intervals[1:]:
        last_start, last_end = merged[-1]
        if start <= last_end:
            merged[-1][1] = max(last_end, end)
        else:
            merged.append([start, end])

    return [tuple(pair) for pair in merged]


def _is_covered(interval, covered_intervals):
    """
    Return True if `interval = (start, end)` is completely inside any
    interval in the sorted, merged list `covered_intervals`.
    """
    start, end = interval
    for cov_start, cov_end in covered_intervals:
        if cov_start <= start and end <= cov_end:
            return True
        if cov_start > start:
            break
    return False


def find_cross_document_matches(doc1, doc2, min_length=4):
    """
    Find common substrings between `doc1` and `doc2` using a generalized
    Suffix Array and Kasai's LCP array over `doc1 + separator + doc2`.

    Ensures:
    - Adjacent suffixes in the suffix array from different documents are checked.
    - Matches never cross the separator or extend beyond document boundaries.
    - Sub-matches strictly inside longer matches are filtered out.
    """
    if not doc1 or not doc2:
        return {
            "matches": [],
            "longest_match": {
                "substring": "",
                "length": 0,
                "doc1_positions": [],
                "doc2_positions": [],
            },
            "total_matches": 0,
            "doc1_matched_intervals": [],
            "doc2_matched_intervals": [],
            "separator_code_point": None,
            "combined_length": len(doc1) + len(doc2),
            "suffix_array_sample": [],
            "lcp_array_sample": [],
        }

    separator = _find_unique_separator(doc1, doc2)
    sep_index = len(doc1)
    combined = doc1 + separator + doc2

    suffix_array = build_suffix_array(combined)
    lcp_array = build_lcp_array(combined, suffix_array)

    effective_min_length = max(1, min(min_length, len(doc1), len(doc2)))

    # Step 1: Collect candidate cross-document common prefixes in O(n).
    # Tracking the most recent suffix from each document and the minimum LCP
    # along the interval captures every maximal cross-document boundary.
    candidates_by_text = {}
    longest_length = 0
    longest_substring = ""

    last_doc1_pos = None
    min_lcp_from_doc1 = 0
    last_doc2_pos = None
    min_lcp_from_doc2 = 0

    n = len(suffix_array)
    for i in range(n):
        idx = suffix_array[i]
        if i > 0:
            if last_doc1_pos is not None:
                min_lcp_from_doc1 = min(min_lcp_from_doc1, lcp_array[i])
            if last_doc2_pos is not None:
                min_lcp_from_doc2 = min(min_lcp_from_doc2, lcp_array[i])

        if idx == sep_index:
            continue

        if idx < sep_index:
            # Current suffix belongs to doc1; compare against most recent doc2 suffix
            if last_doc2_pos is not None and min_lcp_from_doc2 >= effective_min_length:
                p1 = idx
                p2 = last_doc2_pos
                match_len = min(min_lcp_from_doc2, sep_index - p1, len(doc2) - p2)
                if match_len >= effective_min_length:
                    substring = doc1[p1 : p1 + match_len]
                    if match_len > longest_length:
                        longest_length = match_len
                        longest_substring = substring
                    if not (p1 > 0 and p2 > 0 and doc1[p1 - 1] == doc2[p2 - 1]):
                        if substring not in candidates_by_text:
                            candidates_by_text[substring] = {
                                "substring": substring,
                                "length": match_len,
                                "sa_index": i,
                                "doc1_positions": set(),
                                "doc2_positions": set(),
                            }
                        candidates_by_text[substring]["doc1_positions"].add(p1)
                        candidates_by_text[substring]["doc2_positions"].add(p2)

            last_doc1_pos = idx
            min_lcp_from_doc1 = len(combined)
        else:
            # Current suffix belongs to doc2; compare against most recent doc1 suffix
            p2 = idx - sep_index - 1
            if last_doc1_pos is not None and min_lcp_from_doc1 >= effective_min_length:
                p1 = last_doc1_pos
                match_len = min(min_lcp_from_doc1, sep_index - p1, len(doc2) - p2)
                if match_len >= effective_min_length:
                    substring = doc1[p1 : p1 + match_len]
                    if match_len > longest_length:
                        longest_length = match_len
                        longest_substring = substring
                    if not (p1 > 0 and p2 > 0 and doc1[p1 - 1] == doc2[p2 - 1]):
                        if substring not in candidates_by_text:
                            candidates_by_text[substring] = {
                                "substring": substring,
                                "length": match_len,
                                "sa_index": i,
                                "doc1_positions": set(),
                                "doc2_positions": set(),
                            }
                        candidates_by_text[substring]["doc1_positions"].add(p1)
                        candidates_by_text[substring]["doc2_positions"].add(p2)

            last_doc2_pos = p2
            min_lcp_from_doc2 = len(combined)

    # Sort candidates longest-first so longer matches subsume redundant sub-matches
    sorted_candidates = sorted(
        candidates_by_text.values(),
        key=lambda item: (-item["length"], min(item["doc1_positions"])),
    )

    # Step 2: Expand all occurrences for kept matches and filter subsumed matches
    doc1_covered = []
    doc2_covered = []
    final_matches = []

    for candidate in sorted_candidates:
        # Stop early once every character in both documents is already covered
        if (
            doc1_covered == [(0, len(doc1))]
            and doc2_covered == [(0, len(doc2))]
        ):
            break

        match_len = candidate["length"]
        sa_idx = candidate["sa_index"]

        # Collect all occurrences in the contiguous LCP block [left..right]
        block_indices = [suffix_array[sa_idx]]

        left = sa_idx
        while left >= 1 and lcp_array[left] >= match_len:
            block_indices.append(suffix_array[left - 1])
            left -= 1

        right = sa_idx + 1
        while right < n and lcp_array[right] >= match_len:
            block_indices.append(suffix_array[right])
            right += 1

        d1_positions = set(candidate["doc1_positions"])
        d2_positions = set(candidate["doc2_positions"])

        for raw_pos in block_indices:
            if raw_pos < sep_index:
                if raw_pos + match_len <= sep_index:
                    d1_positions.add(raw_pos)
            elif raw_pos > sep_index:
                pos2 = raw_pos - sep_index - 1
                if pos2 + match_len <= len(doc2):
                    d2_positions.add(pos2)

        sorted_d1 = sorted(d1_positions)
        sorted_d2 = sorted(d2_positions)

        # Keep match only if at least one occurrence in doc1 or doc2 reveals new matched text
        uncovered_in_d1 = any(
            not _is_covered((p, p + match_len), doc1_covered) for p in sorted_d1
        )
        uncovered_in_d2 = any(
            not _is_covered((p, p + match_len), doc2_covered) for p in sorted_d2
        )

        if not uncovered_in_d1 and not uncovered_in_d2:
            continue

        final_matches.append(
            {
                "substring": candidate["substring"],
                "length": match_len,
                "doc1_positions": sorted_d1,
                "doc2_positions": sorted_d2,
            }
        )

        doc1_covered = merge_intervals(
            doc1_covered + [(p, p + match_len) for p in sorted_d1]
        )
        doc2_covered = merge_intervals(
            doc2_covered + [(p, p + match_len) for p in sorted_d2]
        )

    # Determine the longest match entry cleanly
    if final_matches:
        top = final_matches[0]
        longest_match = {
            "substring": top["substring"],
            "length": top["length"],
            "doc1_positions": top["doc1_positions"],
            "doc2_positions": top["doc2_positions"],
        }
    elif longest_length > 0:
        longest_match = {
            "substring": longest_substring,
            "length": longest_length,
            "doc1_positions": [],
            "doc2_positions": [],
        }
    else:
        longest_match = {
            "substring": "",
            "length": 0,
            "doc1_positions": [],
            "doc2_positions": [],
        }

    # Provide a small educational sample of SA and LCP (never huge arrays)
    sample_limit = min(20, n)
    sa_sample = []
    for idx in range(sample_limit):
        pos = suffix_array[idx]
        if pos == sep_index:
            source = "separator"
            local_pos = 0
            preview = "<SEP>"
        elif pos < sep_index:
            source = "doc1"
            local_pos = pos
            preview = doc1[pos : pos + 18]
        else:
            source = "doc2"
            local_pos = pos - sep_index - 1
            preview = doc2[local_pos : local_pos + 18]
        sa_sample.append(
            {
                "rank": idx,
                "combined_index": pos,
                "source": source,
                "local_index": local_pos,
                "lcp": lcp_array[idx],
                "preview": preview,
            }
        )

    return {
        "matches": final_matches,
        "longest_match": longest_match,
        "total_matches": len(final_matches),
        "doc1_matched_intervals": [list(iv) for iv in doc1_covered],
        "doc2_matched_intervals": [list(iv) for iv in doc2_covered],
        "separator_code_point": f"U+{ord(separator):04X}",
        "combined_length": len(combined),
        "suffix_array_sample": sa_sample,
        "lcp_array_sample": lcp_array[:sample_limit],
    }
