export type Book = {
  id: string;
  title: string;
  author: string;
};

export type JournalEntry = {
  id: string;
  bookId: string;
  content: string;
  date: Date;
};
