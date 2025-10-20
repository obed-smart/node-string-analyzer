export const parseNaturalLanguageQuery = (query) => {
  const filters = {};
  const lowerQuery = query.toLowerCase().trim();

  if (lowerQuery.includes('palindrome') || lowerQuery.includes('palindromic')) {
    filters.is_palindrome = true;
  }

  if (lowerQuery.match(/\b(single|one)\s+word\b/)) {
    filters.word_count = 1;
  }

  const wordCountMatch = lowerQuery.match(
    /\b(two|three|four|five|\d+)\s+words?\b/
  );
  if (wordCountMatch) {
    const wordMap = {
      two: 2,
      three: 3,
      four: 4,
      five: 5,
      six: 6,
      seven: 7,
      eight: 8,
      nine: 9,
      ten: 10,
    };
    const word = wordCountMatch[1];
    filters.word_count = wordMap[word] || parseInt(word);
  }

  const longerThanMatch = lowerQuery.match(
    /\b(?:longer than|more than)\s+(\d+)\s*(?:characters?)?/
  );
  if (longerThanMatch) {
    filters.min_length = parseInt(longerThanMatch[1]) + 1;
  }

  const shorterThanMatch = lowerQuery.match(
    /\b(?:shorter than|less than)\s+(\d+)\s*(?:characters?)?/
  );
  if (shorterThanMatch) {
    filters.max_length = parseInt(shorterThanMatch[1]) - 1;
  }

  const atLeastMatch = lowerQuery.match(
    /\bat least\s+(\d+)\s*(?:characters?)?/
  );
  if (atLeastMatch) {
    filters.min_length = parseInt(atLeastMatch[1]);
  }

  const atMostMatch = lowerQuery.match(/\bat most\s+(\d+)\s*(?:characters?)?/);
  if (atMostMatch) {
    filters.max_length = parseInt(atMostMatch[1]);
  }

  const exactlyMatch = lowerQuery.match(
    /\bexactly\s+(\d+)\s*(?:characters?)?(?:\s+long)?/
  );
  if (exactlyMatch) {
    const exactLength = parseInt(exactlyMatch[1]);
    filters.min_length = exactLength;
    filters.max_length = exactLength;
  }

  const containsLetterMatch = lowerQuery.match(
    /\bcontain(?:s|ing)?\s+(?:the\s+)?(?:letter\s+)?([a-z])\b/
  );
  if (containsLetterMatch) {
    filters.contains_character = containsLetterMatch[1];
  }

  const withCharMatch = lowerQuery.match(
    /\bwith\s+(?:the\s+)?(?:character\s+)?([a-z])\b/
  );
  if (withCharMatch) {
    filters.contains_character = withCharMatch[1];
  }

  if (lowerQuery.includes('first vowel')) {
    filters.contains_character = 'a';
  }
  if (lowerQuery.includes('last vowel')) {
    filters.contains_character = 'u';
  }

  return filters;
};

export const validateFilters = (filters) => {
  if (filters.min_length && filters.max_length) {
    if (filters.min_length > filters.max_length) {
      return {
        valid: false,
        error:
          'Conflicting filters: min_length cannot be greater than max_length',
      };
    }
  }

  if (Object.keys(filters).length === 0) {
    return {
      valid: false,
      error: 'Unable to parse any filters from the query',
    };
  }

  return { valid: true };
};
