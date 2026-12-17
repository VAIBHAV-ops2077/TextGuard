"""
Automated unit and integration tests for TextGuard DSA algorithms and API.

Run from repository root with:
    python3 -m unittest discover -s tests -v
"""

import time
import unittest

from api._core.algorithms import (
    build_lcp_array,
    build_suffix_array,
    find_cross_document_matches,
    find_longest_repeated_substring,
)
from api._core.similarity import analyze_documents, calculate_similarity_metrics
from api.index import app


def naive_suffix_array(text):
    """Ground-truth O(n^2 log n) suffix array for verification."""
    return sorted(range(len(text)), key=lambda idx: text[idx:])


def naive_lcp_array(text, sa):
    """Ground-truth O(n^2) LCP array for verification."""
    if not text:
        return []
    lcp = [0] * len(text)
    for i in range(1, len(sa)):
        a, b = sa[i - 1], sa[i]
        k = 0
        while a + k < len(text) and b + k < len(text) and text[a + k] == text[b + k]:
            k += 1
        lcp[i] = k
    return lcp


class TestSuffixArrayAndLCP(unittest.TestCase):
    """Verify exact correctness of Suffix Array, Kasai LCP, and LRS."""

    def assert_sa_and_lcp_match_naive(self, text):
        sa = build_suffix_array(text)
        expected_sa = naive_suffix_array(text)
        self.assertEqual(sa, expected_sa, f"Suffix array mismatch for {text!r}")

        lcp = build_lcp_array(text, sa)
        expected_lcp = naive_lcp_array(text, sa)
        self.assertEqual(lcp, expected_lcp, f"LCP array mismatch for {text!r}")
        return sa, lcp

    def test_case_4_repeated_words_banana_banana(self):
        """Test Case 4: Repeated words such as 'banana banana'."""
        text = "banana banana"
        sa, lcp = self.assert_sa_and_lcp_match_naive(text)
        lrs = find_longest_repeated_substring(text, sa, lcp)
        self.assertEqual(lrs["substring"], "banana")
        self.assertEqual(lrs["length"], 6)
        self.assertEqual(lrs["positions"], [0, 7])

    def test_classic_banana(self):
        text = "banana"
        sa, lcp = self.assert_sa_and_lcp_match_naive(text)
        self.assertEqual(sa, [5, 3, 1, 0, 4, 2])
        self.assertEqual(lcp, [0, 1, 3, 0, 0, 2])
        lrs = find_longest_repeated_substring(text, sa, lcp)
        self.assertEqual(lrs["substring"], "ana")
        self.assertEqual(lrs["length"], 3)
        self.assertEqual(lrs["positions"], [1, 3])

    def test_case_5_empty_string_sa_lcp(self):
        """Test Case 5 (algorithm level): Empty string."""
        sa = build_suffix_array("")
        lcp = build_lcp_array("", sa)
        lrs = find_longest_repeated_substring("", sa, lcp)
        self.assertEqual(sa, [])
        self.assertEqual(lcp, [])
        self.assertEqual(lrs, {"substring": "", "length": 0, "positions": []})

    def test_case_7_single_char_sa_lcp(self):
        """Test Case 7 (algorithm level): Single character."""
        sa, lcp = self.assert_sa_and_lcp_match_naive("a")
        self.assertEqual(sa, [0])
        self.assertEqual(lcp, [0])
        lrs = find_longest_repeated_substring("a", sa, lcp)
        self.assertEqual(lrs["length"], 0)
        self.assertEqual(lrs["positions"], [])

    def test_punctuation_and_unicode_sa_lcp(self):
        text = "hello, world! hello, world?"
        sa, lcp = self.assert_sa_and_lcp_match_naive(text)
        lrs = find_longest_repeated_substring(text, sa, lcp)
        self.assertEqual(lrs["substring"], "hello, world")
        self.assertEqual(lrs["positions"], [0, 14])


class TestCrossDocumentMatching(unittest.TestCase):
    """Test all 10 required document comparison scenarios."""

    def verify_match_positions(self, doc1, doc2, result):
        """Assert every reported match actually occurs at all reported positions."""
        for match in result["matches"]:
            sub = match["substring"]
            self.assertEqual(len(sub), match["length"])
            self.assertGreater(len(match["doc1_positions"]), 0)
            self.assertGreater(len(match["doc2_positions"]), 0)
            for p1 in match["doc1_positions"]:
                self.assertEqual(doc1[p1 : p1 + len(sub)], sub)
            for p2 in match["doc2_positions"]:
                self.assertEqual(doc2[p2 : p2 + len(sub)], sub)

    def test_case_1_identical_documents(self):
        """Test Case 1: Two identical documents -> 100% similarity."""
        doc = "Suffix arrays and Kasai LCP algorithms find common substrings efficiently."
        res = find_cross_document_matches(doc, doc)
        self.verify_match_positions(doc, doc, res)
        self.assertEqual(res["longest_match"]["substring"], doc)
        self.assertEqual(res["longest_match"]["length"], len(doc))
        self.assertEqual(res["longest_match"]["doc1_positions"], [0])
        self.assertEqual(res["longest_match"]["doc2_positions"], [0])

        metrics = calculate_similarity_metrics(
            doc, doc, res["doc1_matched_intervals"], res["doc2_matched_intervals"]
        )
        self.assertEqual(metrics["similarity_percentage"], 100.0)

    def test_case_2_partial_matching_text(self):
        """Test Case 2: Documents with partial matching text."""
        doc1 = "Algorithms are fun. Suffix array construction uses prefix doubling for sorting."
        doc2 = "In computer science, suffix array construction uses prefix doubling in practice."
        # Note lowercase 's' vs uppercase 'S': match includes trailing space after 'doubling'
        res = find_cross_document_matches(doc1, doc2)
        self.verify_match_positions(doc1, doc2, res)
        expected_longest = "uffix array construction uses prefix doubling "
        self.assertEqual(res["longest_match"]["substring"], expected_longest)
        self.assertEqual(
            res["longest_match"]["doc1_positions"], [doc1.index(expected_longest)]
        )
        self.assertEqual(
            res["longest_match"]["doc2_positions"], [doc2.index(expected_longest)]
        )

        metrics = calculate_similarity_metrics(
            doc1, doc2, res["doc1_matched_intervals"], res["doc2_matched_intervals"]
        )
        self.assertGreater(metrics["similarity_percentage"], 0.0)
        self.assertLess(metrics["similarity_percentage"], 100.0)

    def test_case_3_completely_different_text(self):
        """Test Case 3: Documents with completely different text -> 0% similarity."""
        doc1 = "Quantum mechanics describes nature at atomic scales."
        doc2 = "Bicycles roll smoothly down paved mountain roads."
        res = find_cross_document_matches(doc1, doc2, min_length=4)
        self.assertEqual(res["total_matches"], 0)
        self.assertEqual(res["longest_match"]["length"], 0)
        metrics = calculate_similarity_metrics(
            doc1, doc2, res["doc1_matched_intervals"], res["doc2_matched_intervals"]
        )
        self.assertEqual(metrics["similarity_percentage"], 0.0)

    def test_case_4_cross_doc_repeated_words(self):
        """Test Case 4: Repeated words such as 'banana banana' across documents."""
        doc1 = "banana banana"
        doc2 = "eat a banana today"
        res = find_cross_document_matches(doc1, doc2, min_length=4)
        self.verify_match_positions(doc1, doc2, res)
        # 'a banana' (len 8) spans the end of the first 'banana' and second 'banana' in doc1
        self.assertEqual(res["longest_match"]["substring"], "a banana")
        self.assertEqual(res["longest_match"]["doc1_positions"], [5])
        self.assertEqual(res["longest_match"]["doc2_positions"], [4])

        # Also verify exact match when doc2 only shares 'banana' without shared whitespace
        res_exact = find_cross_document_matches("banana banana", "yellow-banana", min_length=4)
        self.verify_match_positions("banana banana", "yellow-banana", res_exact)
        self.assertEqual(res_exact["longest_match"]["substring"], "banana")
        self.assertEqual(res_exact["longest_match"]["doc1_positions"], [0, 7])
        self.assertEqual(res_exact["longest_match"]["doc2_positions"], [7])

    def test_case_5_empty_documents(self):
        """Test Case 5: Both documents empty."""
        res = find_cross_document_matches("", "")
        self.assertEqual(res["total_matches"], 0)
        self.assertEqual(res["longest_match"]["length"], 0)
        metrics = calculate_similarity_metrics(
            "", "", res["doc1_matched_intervals"], res["doc2_matched_intervals"]
        )
        self.assertEqual(metrics["similarity_percentage"], 0.0)

    def test_case_6_one_empty_document(self):
        """Test Case 6: One empty document and one non-empty document."""
        doc1 = "Non-empty text document."
        res1 = find_cross_document_matches(doc1, "")
        res2 = find_cross_document_matches("", doc1)
        self.assertEqual(res1["total_matches"], 0)
        self.assertEqual(res2["total_matches"], 0)
        metrics = calculate_similarity_metrics(
            doc1, "", res1["doc1_matched_intervals"], res1["doc2_matched_intervals"]
        )
        self.assertEqual(metrics["similarity_percentage"], 0.0)

    def test_case_7_single_character_documents(self):
        """Test Case 7: Single-character documents (matching and non-matching)."""
        same = find_cross_document_matches("x", "x")
        self.verify_match_positions("x", "x", same)
        self.assertEqual(same["longest_match"]["substring"], "x")
        self.assertEqual(same["longest_match"]["doc1_positions"], [0])
        self.assertEqual(same["longest_match"]["doc2_positions"], [0])
        same_metrics = calculate_similarity_metrics(
            "x", "x", same["doc1_matched_intervals"], same["doc2_matched_intervals"]
        )
        self.assertEqual(same_metrics["similarity_percentage"], 100.0)

        diff = find_cross_document_matches("x", "y")
        self.assertEqual(diff["total_matches"], 0)
        diff_metrics = calculate_similarity_metrics(
            "x", "y", diff["doc1_matched_intervals"], diff["doc2_matched_intervals"]
        )
        self.assertEqual(diff_metrics["similarity_percentage"], 0.0)

    def test_case_8_punctuation_and_spaces(self):
        """Test Case 8: Documents with punctuation, tabs, newlines, and spaces."""
        doc1 = "Step 1: Sort suffixes;\nStep 2: Build LCP (Kasai's algorithm)!"
        doc2 = "Note -> Step 2: Build LCP (Kasai's algorithm)! Done."
        res = find_cross_document_matches(doc1, doc2, min_length=4)
        self.verify_match_positions(doc1, doc2, res)
        expected = "Step 2: Build LCP (Kasai's algorithm)!"
        self.assertEqual(res["longest_match"]["substring"], expected)
        self.assertEqual(res["longest_match"]["doc1_positions"], [doc1.index(expected)])
        self.assertEqual(res["longest_match"]["doc2_positions"], [doc2.index(expected)])

    def test_case_9_multiple_repeated_sections(self):
        """Test Case 9: Documents with multiple repeated matching sections."""
        doc1 = "alpha beta gamma--delta epsilon--alpha beta gamma"
        doc2 = "start|alpha beta gamma|middle|delta epsilon|end"
        res = find_cross_document_matches(doc1, doc2, min_length=4)
        self.verify_match_positions(doc1, doc2, res)

        matched_substrings = {m["substring"] for m in res["matches"]}
        self.assertIn("alpha beta gamma", matched_substrings)
        self.assertIn("delta epsilon", matched_substrings)

        alpha_entry = next(m for m in res["matches"] if m["substring"] == "alpha beta gamma")
        self.assertEqual(alpha_entry["doc1_positions"], [0, 33])
        self.assertEqual(alpha_entry["doc2_positions"], [6])

    def test_case_10_large_text_inputs(self):
        """Test Case 10: Large text inputs (~10,000 characters total) complete quickly and accurately."""
        base_sentence = "Data structures and algorithms enable efficient string matching. "
        shared_clause = "UNIQUE_SHARED_SECTION_FOR_LARGE_TEST_VERIFICATION"
        doc1 = (base_sentence * 75) + shared_clause + (" xyz" * 50)
        doc2 = ("Another independent paragraph with different wording!" * 75) + shared_clause

        start_time = time.perf_counter()
        res = analyze_documents(doc1, doc2, min_match_length=10)
        elapsed = time.perf_counter() - start_time

        self.assertLess(elapsed, 3.0, f"Large input analysis took too long: {elapsed:.2f}s")
        self.assertEqual(
            res["longest_matching_substring"]["substring"], shared_clause
        )
        self.assertEqual(
            res["longest_matching_substring"]["doc1_positions"],
            [doc1.index(shared_clause)],
        )
        self.assertEqual(
            res["longest_matching_substring"]["doc2_positions"],
            [doc2.index(shared_clause)],
        )

    def test_boundary_does_not_bleed_across_separator(self):
        """Matches at the end of doc1 and start of doc2 must never cross the separator."""
        doc1 = "12345_abc"
        doc2 = "abc_67890"
        res = find_cross_document_matches(doc1, doc2, min_length=3)
        self.verify_match_positions(doc1, doc2, res)
        self.assertEqual(res["longest_match"]["substring"], "abc")
        self.assertEqual(res["longest_match"]["doc1_positions"], [6])
        self.assertEqual(res["longest_match"]["doc2_positions"], [0])


class TestFlaskAPI(unittest.TestCase):
    """Verify Flask API endpoints and validation."""

    def setUp(self):
        self.client = app.test_client()

    def test_health_endpoint(self):
        resp = self.client.get("/api/health")
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertEqual(data["status"], "ok")

    def test_analyze_valid_request(self):
        resp = self.client.post(
            "/api/analyze",
            json={
                "doc1": "Prefix doubling builds a suffix array.",
                "doc2": "Kasai algorithm builds an LCP array from a suffix array.",
                "doc1_name": "Notes1.txt",
                "doc2_name": "Notes2.txt",
            },
        )
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertIn("similarity_percentage", data)
        self.assertIn("longest_matching_substring", data)
        self.assertIn("matching_sections", data)
        self.assertIn("suffix_array_info", data)
        self.assertIn("lcp_info", data)
        self.assertEqual(data["document_stats"]["doc1"]["name"], "Notes1.txt")
        self.assertEqual(data["longest_matching_substring"]["substring"], " a suffix array.")

    def test_analyze_empty_document_returns_400(self):
        resp = self.client.post(
            "/api/analyze",
            json={"doc1": "   ", "doc2": "Some valid document text"},
        )
        self.assertEqual(resp.status_code, 400)
        self.assertIn("error", resp.get_json())

    def test_analyze_invalid_payload_returns_400(self):
        resp = self.client.post("/api/analyze", data="not json", content_type="application/json")
        self.assertEqual(resp.status_code, 400)


if __name__ == "__main__":
    unittest.main()
