export async function checkBackendHealth() {
  const response = await fetch('/api/health');
  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }
  return response.json();
}

export async function analyzeDocuments({
  doc1,
  doc2,
  doc1Name,
  doc2Name,
  minMatchLength = 4,
}) {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      doc1,
      doc2,
      doc1_name: doc1Name,
      doc2_name: doc2Name,
      min_match_length: minMatchLength,
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Analysis failed with status ${response.status}`);
  }
  return data;
}
