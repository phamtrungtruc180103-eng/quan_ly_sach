import { STORAGE_KEYS, readJSON } from "../storage.js";
import { normalizeEmail } from "../utils.js";

export function getBooks() {
  return readJSON(STORAGE_KEYS.BOOKS, []);
}

export function getBookById(id) {
  const books = getBooks();
  return books.find((b) => String(b.id) === String(id)) || null;
}

export function getRelatedBooks(currentBook) {
  if (!currentBook) return [];
  const books = getBooks();
  const author = currentBook.author;
  const category = currentBook.category;

  const related = books.filter((b) => b.id !== currentBook.id).filter((b) => b.author === author || b.category === category);

  // Prefer same author, then same category.
  related.sort((a, b) => {
    const aScore = a.author === author ? 2 : a.category === category ? 1 : 0;
    const bScore = b.author === author ? 2 : b.category === category ? 1 : 0;
    return bScore - aScore || a.price - b.price;
  });

  return related.slice(0, 6);
}

