export function normalizeSpeechText(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

function similarityPercent(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 100;
  const maxLen = Math.max(a.length, b.length);
  const dist = levenshtein(a, b);
  return Math.max(0, Math.round(((maxLen - dist) / maxLen) * 100));
}

export function computeSpeechMatchScore(expectedWord, recognizedTranscript) {
  const normExpected = normalizeSpeechText(expectedWord);
  const normSpoken = normalizeSpeechText(recognizedTranscript);

  if (!normExpected || !normSpoken) {
    return null;
  }

  const tokens = normSpoken.split(' ').filter(Boolean);
  let bestScore = similarityPercent(normExpected, normSpoken);
  let matchedToken = normSpoken;

  for (const token of tokens) {
    const tokenScore = similarityPercent(normExpected, token);
    if (tokenScore > bestScore) {
      bestScore = tokenScore;
      matchedToken = token;
    }
  }

  return {
    score: bestScore,
    exactMatch: bestScore === 100,
    matchedToken,
    normalizedExpected: normExpected,
    normalizedSpoken: normSpoken,
  };
}
