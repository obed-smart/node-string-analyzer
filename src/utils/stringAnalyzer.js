import crypto from 'crypto';

function charFrequency(str) {
  return [...str].reduce((freq, char) => {
    freq[char] = (freq[char] || 0) + 1;
    return freq;
  }, {});
}

export const analyzeString = async (str) => {
  const string = {
    length: str.length,
    is_palindrome: str === str.toLowerCase().split('').reverse().join(''),
    unique_characters: [...new Set(str)].length,
    word_count: str.trim() === '' ? 0 : str.trim().split(/\s+/).length,
    sha256_hash: crypto.createHash('sha256').update(str).digest('hex'),
    character_frequency_map: charFrequency(str),
  };

  return string;
};
