class PrintEditionItem {
  constructor(name, releaseDate, pagesCount) {
    this.name = name;
    this.releaseDate = releaseDate;
    this.pagesCount = pagesCount;
    this.state = 100;
    this.type = null;
  }

  fix() {
    this.state *= 1.5;
  }

  set state(value) {
    this._state = Math.min(100, Math.max(0, value));
  }

  get state() {
    return this._state;
  }
}

class Magazine extends PrintEditionItem {
  type = 'magazine';
}

class Book extends PrintEditionItem {
  constructor(author, name, releaseDate, pagesCount) {
    super(name, releaseDate, pagesCount);
    this.author = author;
    this.type = 'book';
  }
}

class NovelBook extends Book {
  type = 'novel';
}

class FantasticBook extends Book {
  type = 'fantastic';
}

class DetectiveBook extends Book {
  type = 'detective';
}

class Library {
  constructor(name) {
    this.name = name;
    this.books = [];
  }

  addBook(book) {
    if (book.state > 30) {
      this.books.push(book);
    }
  }

  findBookBy(type, value) {
    return this.books.find(book => book[type] === value) ?? null;
  }

  giveBookByName(bookName) {
    const index = this.books.findIndex(book => book.name === bookName);
    return index === -1 ? null : this.books.splice(index, 1)[0];
  }
}

class Student {
  constructor(name) {
    this.name = name;
    this.marks = {};
  }

  addMark(mark, subject) {
    if (!Number.isFinite(mark) || mark < 2 || mark > 5) {
      return;
    }

    if (!Object.hasOwn(this.marks, subject)) {
      Object.defineProperty(this.marks, subject, { value: [], enumerable: true });
    }
    this.marks[subject].push(mark);
  }

  getAverageBySubject(subject) {
    if (!Object.hasOwn(this.marks, subject)) {
      return 0;
    }

    const marks = this.marks[subject];
    return marks.reduce((sum, mark) => sum + mark, 0) / marks.length;
  }

  getAverage() {
    const subjects = Object.keys(this.marks);
    return subjects.length
      ? subjects.reduce((sum, subject) => sum + this.getAverageBySubject(subject), 0) / subjects.length
      : 0;
  }
}
