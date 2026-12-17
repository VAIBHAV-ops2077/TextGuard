"""
Similarity calculation and document analysis pipeline for TextGuard.

Combines Suffix Array + Kasai LCP cross-document matching with educational
similarity metrics and document statistics.
"""

from .algorithms import (
    build_lcp_array,
    build_suffix_array,
    find_cross_document_matches,
    find_longest_repeated_substring,
)


SIMILARITY_METHODOLOGY_NOTE = (
    "Educational Similarity Indicator: Computed as the ratio of non-overlapping "
    "matched character positions across both documents to total combined character "
    "length: ((matched_in_doc1 + matched_in_doc2) / (len(doc1) + len(doc2))) * 100. "
    "This metric is designed for Data Structures & Algorithms demonstration and is "
    "not an industry-standard plagiarism index."
)


def get_document_stats(text, name="Document"):
    """Compute basic character, word, and line counts for a document."""
    return {
        "name": name,
        "word_count": len(text.split()) if text.strip() else 0,
        "char_count": len(text),
        "char_count_no_spaces": sum(1 for ch in text if not ch.isspace()),
        "line_count": len(text.splitlines()) if text else 0,
    }


def calculate_similarity_metrics(doc1, doc2, doc1_intervals, doc2_intervals):
    """
    Calculate educational similarity percentage from merged matched intervals.

    Overlapping matches are already merged in `doc1_intervals` and `doc2_intervals`,
    so each matched character is counted at most once per document.
    """
    matched_chars_doc1 = sum(end - start for start, end in doc1_intervals)
    matched_chars_doc2 = sum(end - start for start, end in doc2_intervals)

    len1 = len(doc1)
    len2 = len(doc2)
    total_chars = len1 + len2

    if total_chars == 0 or not doc1 or not doc2:
        overall_similarity = 0.0
    else:
        overall_similarity = round(
            ((matched_chars_doc1 + matched_chars_doc2) / total_chars) * 100.0, 2
        )

    doc1_coverage = round((matched_chars_doc1 / len1) * 100.0, 2) if len1 > 0 else 0.0
    doc2_coverage = round((matched_chars_doc2 / len2) * 100.0, 2) if len2 > 0 else 0.0

    return {
        "similarity_percentage": overall_similarity,
        "doc1_coverage_percentage": doc1_coverage,
        "doc2_coverage_percentage": doc2_coverage,
        "matched_chars_doc1": matched_chars_doc1,
        "matched_chars_doc2": matched_chars_doc2,
        "methodology_note": SIMILARITY_METHODOLOGY_NOTE,
    }


def _build_explanation(
    similarity_metrics,
    longest_match,
    total_matches,
    doc1_stats,
    doc2_stats,
    min_match_length,
):
    """Generate a clear, student-friendly explanation of the analysis results."""
    sim = similarity_metrics["similarity_percentage"]
    d1_cov = similarity_metrics["doc1_coverage_percentage"]
    d2_cov = similarity_metrics["doc2_coverage_percentage"]

    if total_matches == 0:
        return (
            f"No shared substrings of length >= {min_match_length} characters were found "
            f"between {doc1_stats['name']} and {doc2_stats['name']}. "
            f"The educational similarity indicator is 0%."
        )

    return (
        f"Found {total_matches} distinct matching section(s) between "
        f"{doc1_stats['name']} ({doc1_stats['word_count']} words) and "
        f"{doc2_stats['name']} ({doc2_stats['word_count']} words). "
        f"The longest shared substring is {longest_match['length']} characters long. "
        f"Merged matched spans cover {d1_cov}% of {doc1_stats['name']} and "
        f"{d2_cov}% of {doc2_stats['name']}, yielding an educational similarity "
        f"indicator of {sim}%."
    )


def analyze_documents(
    doc1,
    doc2,
    doc1_name="Document 1",
    doc2_name="Document 2",
    min_match_length=4,
):
    """
    Run full Suffix Array + Kasai LCP comparison between two documents.
    """
    doc1_stats = get_document_stats(doc1, doc1_name)
    doc2_stats = get_document_stats(doc2, doc2_name)

    cross_result = find_cross_document_matches(
        doc1, doc2, min_length=min_match_length
    )

    similarity_metrics = calculate_similarity_metrics(
        doc1,
        doc2,
        cross_result["doc1_matched_intervals"],
        cross_result["doc2_matched_intervals"],
    )

    # Also compute within-document longest repeated substrings using the same DSA pipeline
    doc1_sa = build_suffix_array(doc1)
    doc1_lcp = build_lcp_array(doc1, doc1_sa)
    doc1_lrs = find_longest_repeated_substring(doc1, doc1_sa, doc1_lcp)

    doc2_sa = build_suffix_array(doc2)
    doc2_lcp = build_lcp_array(doc2, doc2_sa)
    doc2_lrs = find_longest_repeated_substring(doc2, doc2_sa, doc2_lcp)

    effective_min = max(1, min(min_match_length, len(doc1), len(doc2))) if doc1 and doc2 else min_match_length
    explanation = _build_explanation(
        similarity_metrics,
        cross_result["longest_match"],
        cross_result["total_matches"],
        doc1_stats,
        doc2_stats,
        effective_min,
    )

    max_lcp_combined = max(
        (entry["lcp"] for entry in cross_result["suffix_array_sample"]),
        default=0,
    )

    return {
        "similarity_percentage": similarity_metrics["similarity_percentage"],
        "similarity_details": similarity_metrics,
        "longest_matching_substring": cross_result["longest_match"],
        "total_matching_sections": cross_result["total_matches"],
        "matching_sections": cross_result["matches"],
        "doc1_matched_intervals": cross_result["doc1_matched_intervals"],
        "doc2_matched_intervals": cross_result["doc2_matched_intervals"],
        "document_stats": {
            "doc1": doc1_stats,
            "doc2": doc2_stats,
        },
        "repeated_substrings": {
            "doc1": doc1_lrs,
            "doc2": doc2_lrs,
        },
        "suffix_array_info": {
            "combined_length": cross_result["combined_length"],
            "separator_code_point": cross_result["separator_code_point"],
            "sample_size": len(cross_result["suffix_array_sample"]),
            "sample": cross_result["suffix_array_sample"],
        },
        "lcp_info": {
            "sample_size": len(cross_result["lcp_array_sample"]),
            "sample_values": cross_result["lcp_array_sample"],
            "max_cross_document_lcp": cross_result["longest_match"]["length"],
            "sample_max_lcp": max_lcp_combined,
        },
        "explanation": explanation,
        "min_match_length_used": effective_min,
    }
