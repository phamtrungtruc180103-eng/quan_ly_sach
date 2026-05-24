import { readJSON, writeJSON, STORAGE_KEYS } from "../storage.js";
import { BOOKS } from "./booksData.js";
import { COVER_VERSION } from "./booksData.js";

export function seedBooksIfNeeded() {
  const books = readJSON(STORAGE_KEYS.BOOKS, []);
  const version = readJSON(STORAGE_KEYS.BOOKS_VERSION, null);

  // Re-seed if storage is empty or covers were generated with an older SVG version.
  if (!Array.isArray(books) || books.length === 0 || version !== COVER_VERSION) {
    writeJSON(STORAGE_KEYS.BOOKS, BOOKS);
    writeJSON(STORAGE_KEYS.BOOKS_VERSION, COVER_VERSION);
  }
}

