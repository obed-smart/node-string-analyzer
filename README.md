# 🔍 String Analyzer API

## Overview
This is a robust Node.js Express API designed to analyze strings and persist their detailed properties to a MongoDB database using Mongoose. It provides endpoints for creating, retrieving (with filtering), and deleting analyzed string data.

## Features
-   **Node.js**: Asynchronous event-driven JavaScript runtime for scalable network applications.
-   **Express.js**: Fast, unopinionated, minimalist web framework for building RESTful APIs.
-   **MongoDB/Mongoose**: NoSQL database for flexible data storage, coupled with an elegant ODM for Node.js.
-   **String Analysis**: Automatically computes properties such as length, palindrome status, unique character count, word count, SHA256 hash, and character frequency maps for incoming strings.
-   **CRUD Operations**: Comprehensive endpoints for creating, reading (single and multiple with filters), and deleting string analysis records.
-   **Filtering & Searching**: Powerful query parameters for `GET` requests to efficiently search and retrieve strings based on length, palindrome status, word count, or character presence.
-   **Robust Error Handling**: Implements detailed error responses for various client-side and server-side issues.
-   **Database Connection Retries**: Ensures resilient connectivity to MongoDB with built-in retry mechanisms for enhanced stability.
-   **CORS Enabled**: Configured to handle Cross-Origin Resource Sharing.

## Getting Started
To get this project up and running on your local machine, follow these simple steps.

### Installation
1.  **Clone the Repository**:
    ```bash
    git clone <repository-url>
    cd string-analyzer-api
    ```
2.  **Install Dependencies**:
    ```bash
    npm install
    ```

### Environment Variables
Create a `.env` file in the root directory of the project and add the following environment variables:

```dotenv
PORT=3000
NODE_ENV=development
DATABASE_LOCAL=mongodb://127.0.0.1:27017/stringanalyzer
DATABASE_PRODUCTION=mongodb+srv://<username>:<password>@cluster0.yourmongodb.net/stringanalyzer?retryWrites=true&w=majority
```
*   `PORT` (optional): The port on which the server will run. Defaults to `3000`.
*   `NODE_ENV`: Set to `development` for local development, `production` for deployment. This determines which database URI to use.
*   `DATABASE_LOCAL`: Your local MongoDB connection URI.
*   `DATABASE_PRODUCTION`: Your production MongoDB Atlas (or similar) connection URI.

### Running the Project
*   **Development Mode**:
    ```bash
    npm run dev
    ```
    This will start the server using `nodemon`, which automatically restarts upon file changes.
*   **Production Mode**:
    ```bash
    npm start
    ```
    This will start the server in production environment.

## API Documentation
### Base URL
The base URL for all API endpoints is: `http://localhost:3000/api/v1/strings` (replace `localhost:3000` with your deployed domain/port).

### Endpoints

#### POST /api/v1/strings
**Description**: Analyzes a given string, stores its properties, and returns the analysis result. If the string (identified by its SHA256 hash) already exists, it returns a conflict error.
**Request**:
```json
{
  "value": "Hello World"
}
```
*   `value` (string, required): The string to be analyzed and stored.

**Response**:
```json
{
  "id": "b94d27b9934d0411a5b88b39474706ad2c174384a7e371b26365a6c085022139",
  "value": "Hello World",
  "properties": {
    "length": 11,
    "is_palindrome": false,
    "unique_characters": 8,
    "word_count": 2,
    "sha256_hash": "b94d27b9934d0411a5b88b39474706ad2c174384a7e371b26365a6c085022139",
    "character_frequency_map": {
      "H": 1,
      "e": 1,
      "l": 3,
      "o": 2,
      " ": 1,
      "W": 1,
      "r": 1,
      "d": 1
    }
  },
  "created_at": "2024-07-30T10:00:00.000Z"
}
```

**Errors**:
-   `400 Bad Request`: Invalid request body or missing `value` field.
-   `422 Unprocessable Entity`: Invalid data type; `value` must be a string.
-   `409 Conflict`: String with the same SHA256 hash already exists in the system.
-   `500 Internal Server Error`: An unexpected error occurred while processing the string.

#### GET /api/v1/strings
**Description**: Retrieves all stored strings, with optional filtering based on string properties.
**Request**:
*   Query Parameters (all optional):
    *   `is_palindrome` (string: "true" or "false"): Filters strings by their palindrome status.
    *   `min_length` (number): Filters strings with a minimum length.
    *   `max_length` (number): Filters strings with a maximum length.
    *   `word_count` (number): Filters strings by an exact word count.
    *   `contains_character` (string, single character): Filters strings that contain the specified character (case-insensitive).
*   Example: `/api/v1/strings?is_palindrome=true&min_length=5`

**Response**:
```json
{
  "count": 1,
  "data": [
    {
      "id": "somehash123",
      "value": "madam",
      "properties": {
        "length": 5,
        "is_palindrome": true,
        "unique_characters": 3,
        "word_count": 1,
        "sha256_hash": "somehash123",
        "character_frequency_map": {
          "m": 2,
          "a": 2,
          "d": 1
        }
      },
      "created_at": "2024-07-30T10:05:00.000Z"
    }
  ]
}
```

**Errors**:
-   `400 Bad Request`: Invalid query parameter (e.g., `is_palindrome` not "true"/"false", `word_count` not a number, `min_length` greater than `max_length`, `contains_character` not a single character).
-   `404 Not Found`: No strings match the provided search criteria.
-   `500 Internal Server Error`: An unexpected error occurred while retrieving strings.

#### GET /api/v1/strings/:value
**Description**: Retrieves a single string's analysis by its exact value. The `:value` must be URL-encoded.
**Request**:
*   Path Parameter:
    *   `value` (string, required): The exact string value to retrieve.
*   Example: `/api/v1/strings/Hello%20World`

**Response**:
```json
{
  "id": "b94d27b9934d0411a5b88b39474706ad2c174384a7e371b26365a6c085022139",
  "value": "Hello World",
  "properties": {
    "length": 11,
    "is_palindrome": false,
    "unique_characters": 8,
    "word_count": 2,
    "sha256_hash": "b94d27b9934d0411a5b88b39474706ad2c174384a7e371b26365a6c085022139",
    "character_frequency_map": {
      "H": 1,
      "e": 1,
      "l": 3,
      "o": 2,
      " ": 1,
      "W": 1,
      "r": 1,
      "d": 1
    }
  },
  "created_at": "2024-07-30T10:00:00.000Z"
}
```

**Errors**:
-   `404 Not Found`: String does not exist in the system.
-   `500 Internal Server Error`: An unexpected error occurred while retrieving the string.

#### DELETE /api/v1/strings/:value
**Description**: Deletes a single string's analysis by its exact value. The `:value` must be URL-encoded.
**Request**:
*   Path Parameter:
    *   `value` (string, required): The exact string value to delete.
*   Example: `/api/v1/strings/Hello%20World`

**Response**:
*   `204 No Content`: String successfully deleted.

**Errors**:
-   `404 Not Found`: String does not exist in the system.
-   `500 Internal Server Error`: An unexpected error occurred while deleting the string.

## Usage
Here's how you can interact with the String Analyzer API using `curl`:

1.  **Analyze and Store a New String**:
    ```bash
    curl -X POST \
      http://localhost:3000/api/v1/strings \
      -H 'Content-Type: application/json' \
      -d '{
        "value": "A new string for analysis"
      }'
    ```

2.  **Get All Stored Strings**:
    ```bash
    curl http://localhost:3000/api/v1/strings
    ```

3.  **Get Palindromic Strings with Length between 3 and 10**:
    ```bash
    curl "http://localhost:3000/api/v1/strings?is_palindrome=true&min_length=3&max_length=10"
    ```

4.  **Get a Specific String by Value**:
    ```bash
    # Ensure the value is URL-encoded
    curl "http://localhost:3000/api/v1/strings/A%20new%20string%20for%20analysis"
    ```

5.  **Delete a String by Value**:
    ```bash
    # Ensure the value is URL-encoded
    curl -X DELETE \
      "http://localhost:3000/api/v1/strings/A%20new%20string%20for%20analysis"
    ```

## Technologies Used
| Technology         | Description                                        | Link                                             |
| :----------------- | :------------------------------------------------- | :----------------------------------------------- |
| **Node.js**        | JavaScript runtime environment                     | [nodejs.org](https://nodejs.org/)                |
| **Express.js**     | Web framework for Node.js                          | [expressjs.com](https://expressjs.com/)          |
| **Mongoose**       | MongoDB object modeling for Node.js                | [mongoosejs.com](https://mongoosejs.com/)        |
| **MongoDB**        | NoSQL database                                     | [mongodb.com](https://www.mongodb.com/)          |
| **`dotenv`**       | Loads environment variables from a `.env` file     | [npmjs.com/package/dotenv](https://www.npmjs.com/package/dotenv) |
| **`cors`**         | Node.js CORS middleware                            | [npmjs.com/package/cors](https://www.npmjs.com/package/cors) |
| **`async-retry`**  | Retries async operations with exponential backoff  | [npmjs.com/package/async-retry](https://www.npmjs.com/package/async-retry) |
| **`nodemon`**      | Utility that monitors for changes and restarts     | [npmjs.com/package/nodemon](https://www.npmjs.com/package/nodemon) |
| **`crypto`**       | Node.js built-in cryptography module               | [nodejs.org/api/crypto.html](https://nodejs.org/api/crypto.html) |

## Contributing
We welcome contributions to the String Analyzer API! Here's how you can help:

*   ✨ **Fork the repository.**
*   🌱 **Create a new branch** for your feature or bug fix: `git checkout -b feature/your-feature-name` or `git checkout -b bugfix/issue-description`.
*   💻 **Make your changes** and ensure the code adheres to existing style.
*   ✅ **Write tests** for new features or bug fixes.
*   🚀 **Commit your changes** with a clear and concise message.
*   ⬆️ **Push your branch** to your forked repository.
*   ➡️ **Open a pull request** to the `main` branch of this repository, describing your changes in detail.

## License
This project is licensed under the ISC License.

## Author Info
**Chukwu Obed**
A passionate backend developer who enjoys building cool stuff with Node.js and Express.

- **Email**: codingwithsmart@gmail.com
- **LinkedIn**: [Chukwu Obed](https://www.linkedin.com/in/chukwu-obed)
- **X (Twitter)**: [@eberechukwuobed](https://x.com/eberechukwuobed)
---

[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Mongoose](https://img.shields.io/badge/Mongoose-800000?style=for-the-badge&logo=mongoose&logoColor=white)](https://mongoosejs.com/)
[![ISC License](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)
[![npm version](https://img.shields.io/badge/npm-v10.8.1-blue.svg)](https://www.npmjs.com/)
[![Readme was generated by Dokugen](https://img.shields.io/badge/Readme%20was%20generated%20by-Dokugen-brightgreen)](https://www.npmjs.com/package/dokugen)