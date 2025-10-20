import { analyzeString } from './../utils/stringAnalyzer.js';
import StringModel from '../models/string.model.js';
import { parseNaturalLanguageQuery, validateFilters } from '../utils/nlpParser.js';

export const createString = async (req, res) => {
  try {
    const { value } = req.body;

    if (!value && value !== '') {
      return res.status(400).json({
        status: 'Bad Request',
        message: 'Invalid request body or missing value field',
      });
    }

    if (typeof value !== 'string') {
      return res.status(422).json({
        status: 'Unprocessable Entity',
        message: 'Invalid data type: value must be a string',
      });
    }

    const properties = await analyzeString(value);

    const existingString = await StringModel.findById(properties.sha256_hash);

    if (existingString) {
      return res.status(409).json({
        error: 'Conflict',
        message: 'String already exists in the system',
      });
    }

    const newString = await StringModel.create({
      _id: properties.sha256_hash,
      value,
      properties,
    });

    const response = {
      id: newString.id,
      value: newString.value,
      properties: {
        length: newString.properties.length,
        is_palindrome: newString.properties.is_palindrome,
        unique_characters: newString.properties.unique_characters,
        word_count: newString.properties.word_count,
        sha256_hash: newString.properties.sha256_hash,
        character_frequency_map: Object.fromEntries(
          newString.properties.character_frequency_map
        ),
      },
      created_at: newString.created_at,
    };
    return res.status(201).json(response);
  } catch (error) {
    console.error('Error in createString:', error);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'An error occurred while processing the string',
    });
  }
};

export const getAllStrings = async (req, res) => {
  try {
    const {
      is_palindrome,
      min_length,
      max_length,
      word_count,
      contains_character,
    } = req.query;

    const query = {};

    if (is_palindrome !== undefined) {
      if (!['true', 'false'].includes(is_palindrome))
        return res
          .status(400)
          .json({ message: 'is_palindrome must be "true" or "false"' });
      query['properties.is_palindrome'] = is_palindrome === 'true';
    }

    if (min_length || max_length) {
      query['properties.length'] = {};
      if (min_length) query['properties.length'].$gte = Number(min_length);
      if (max_length) query['properties.length'].$lte = Number(max_length);
      if (min_length && max_length && +min_length > +max_length)
        return res
          .status(400)
          .json({ message: 'min_length cannot be greater than max_length' });
    }

    if (word_count) {
      if (isNaN(word_count))
        return res.status(400).json({ message: 'word_count must be a number' });
      query['properties.word_count'] = Number(word_count);
    }

    if (contains_character) {
      if (contains_character.length !== 1)
        return res
          .status(400)
          .json({ message: 'contains_character must be a single character' });
      query.value = { $regex: contains_character, $options: 'i' };
    }

    const strings = await StringModel.find(query).sort({ created_at: -1 });

    
    res.status(200).json({
      count: strings.length,
      data: strings.map((s) => ({
        id: s.id,
        value: s.value,
        properties: {
          ...s.properties.toObject(),
          character_frequency_map: Object.fromEntries(
            s.properties.character_frequency_map
          ),
        },
        created_at: s.created_at,
      })),
    });
  } catch (error) {
    console.error('Error in getAllStrings:', error);
    res
      .status(500)
      .json({ message: 'An error occurred while retrieving strings' });
  }
};

export const filterByNaturalLanguage = async (req, res) => {
  try {
    const { query } = req.query;

    
    if (!query) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Missing "query" parameter'
      });
    }

    
    const parsedFilters = parseNaturalLanguageQuery(query);

   
    const validation = validateFilters(parsedFilters);

    if (!validation.valid) {
      if (Object.keys(parsedFilters).length === 0) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Unable to parse natural language query'
        });
      }
    
      return res.status(422).json({
        error: 'Unprocessable Entity',
        message: validation.error
      });
    }

    
    const dbQuery = {};

    if (parsedFilters.is_palindrome !== undefined) {
      dbQuery['properties.is_palindrome'] = parsedFilters.is_palindrome;
    }

    if (parsedFilters.min_length !== undefined) {
      dbQuery['properties.length'] = { 
        ...dbQuery['properties.length'], 
        $gte: parsedFilters.min_length 
      };
    }

    if (parsedFilters.max_length !== undefined) {
      dbQuery['properties.length'] = { 
        ...dbQuery['properties.length'], 
        $lte: parsedFilters.max_length 
      };
    }

    if (parsedFilters.word_count !== undefined) {
      dbQuery['properties.word_count'] = parsedFilters.word_count;
    }

    if (parsedFilters.contains_character !== undefined) {
      dbQuery.value = { 
        $regex: parsedFilters.contains_character, 
        $options: 'i' 
      };
    }

    
    const strings = await StringModel.find(dbQuery).sort({ created_at: -1 });

    
    const formattedStrings = strings.map(str => ({
      id: str.id,
      value: str.value,
      properties: {
        length: str.properties.length,
        is_palindrome: str.properties.is_palindrome,
        unique_characters: str.properties.unique_characters,
        word_count: str.properties.word_count,
        sha256_hash: str.properties.sha256_hash,
        character_frequency_map: Object.fromEntries(
          str.properties.character_frequency_map
        ),
      },
      created_at: str.created_at,
    }));

    
    return res.status(200).json({
      data: formattedStrings,
      count: formattedStrings.length,
      interpreted_query: {
        original: query,
        parsed_filters: parsedFilters
      }
    });

  } catch (error) {
    console.error('Error in filterByNaturalLanguage:', error);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'An error occurred while processing the query'
    });
  }
};

export const getStringByValue = async (req, res) => {
  try {
    const { value } = req.params;

    const string = await StringModel.findOne({ value: value });
    if (!string) {
      return res.status(404).json({
        status: 'Not Found',
        message: 'String does not exist in the system',
      });
    }

    const response = {
      id: string.id,
      value: string.value,
      properties: {
        length: string.properties.length,
        is_palindrome: string.properties.is_palindrome,
        unique_characters: string.properties.unique_characters,
        word_count: string.properties.word_count,
        sha256_hash: string.properties.sha256_hash,
        character_frequency_map: Object.fromEntries(
          string.properties.character_frequency_map
        ),
      },
      created_at: string.created_at,
    };

    return res.status(200).json(response);
  } catch (error) {
    console.error('Error in getStringByValue:', error);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'An error occurred while retrieving the string',
    });
  }
};

export const deleteStringByValue = async (req, res) => {
  try {
    const { value } = req.params;

    const deletedString = await StringModel.findOneAndDelete({
      value: value,
    });

    if (!deletedString) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'String does not exist in the system',
      });
    }

    return res.status(204).send();
  } catch (error) {
    console.error('Error in deleteString:', error);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'An error occurred while deleting the string',
    });
  }
};
