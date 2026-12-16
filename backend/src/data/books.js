// 24 demo books across all four categories and all three formats.
const H = 'Hardcover', P = 'Paperback', E = 'E-Book';

export const BOOKS = [
  // ---- Fiction ----
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'Fiction', formats: [H, P, E], availableCopies: 5, rentalFee: 2.5,
    description: 'A young girl in the American South watches her lawyer father defend a Black man falsely accused of a crime, and learns hard lessons about prejudice and courage.' },
  { title: 'Nineteen Eighty-Four', author: 'George Orwell', category: 'Fiction', formats: [P, E], availableCopies: 4, rentalFee: 2.5,
    description: 'In a surveillance state where history is rewritten daily, one clerk begins a quiet and dangerous rebellion against the Party and Big Brother.' },
  { title: 'Pride and Prejudice', author: 'Jane Austen', category: 'Fiction', formats: [H, P, E], availableCopies: 6, rentalFee: 2.0,
    description: 'Elizabeth Bennet and the proud Mr Darcy misjudge each other in a sharp, witty story of manners, money and marriage in Regency England.' },
  { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Fiction', formats: [H, P], availableCopies: 3, rentalFee: 2.0,
    description: 'A mysterious millionaire throws lavish parties on Long Island in pursuit of a lost love, in a portrait of ambition and illusion in the Jazz Age.' },
  { title: 'The Alchemist', author: 'Paulo Coelho', category: 'Fiction', formats: [P, E], availableCopies: 7, rentalFee: 1.75,
    description: 'An Andalusian shepherd boy follows a recurring dream across the desert to Egypt, meeting guides who teach him to listen to his heart.' },
  { title: 'Dune', author: 'Frank Herbert', category: 'Fiction', formats: [H, P, E], availableCopies: 4, rentalFee: 3.0,
    description: 'On the desert planet Arrakis, young Paul Atreides is drawn into a struggle over the universe\'s most valuable substance, spice, and his own destiny.' },
  { title: 'The Hobbit', author: 'J.R.R. Tolkien', category: 'Fiction', formats: [H, P, E], availableCopies: 5, rentalFee: 2.5,
    description: 'Bilbo Baggins, a comfortable homebody, is swept into a quest with thirteen dwarves to reclaim a mountain kingdom from the dragon Smaug.' },
  { title: 'Life of Pi', author: 'Yann Martel', category: 'Fiction', formats: [P, E], availableCopies: 0, rentalFee: 2.0,
    description: 'After a shipwreck, a teenage boy survives for months on a lifeboat in the Pacific with a Bengal tiger as his only companion.' },

  // ---- Non-Fiction ----
  { title: 'Steve Jobs', author: 'Walter Isaacson', category: 'Non-Fiction', formats: [H, E], availableCopies: 3, rentalFee: 3.0,
    description: 'The authorised biography of Apple\'s co-founder, drawn from more than forty interviews, covering his creativity, perfectionism and difficult temper.' },
  { title: 'Atomic Habits', author: 'James Clear', category: 'Non-Fiction', formats: [H, P, E], availableCopies: 8, rentalFee: 2.5,
    description: 'A practical self-help guide to building good habits and breaking bad ones through small, consistent changes that compound over time.' },
  { title: 'Sapiens: A Brief History of Humankind', author: 'Yuval Noah Harari', category: 'Non-Fiction', formats: [H, P, E], availableCopies: 5, rentalFee: 3.0,
    description: 'A sweeping history of our species, from the cognitive revolution to the present, asking how Homo sapiens came to dominate the planet.' },
  { title: 'Educated', author: 'Tara Westover', category: 'Non-Fiction', formats: [P, E], availableCopies: 4, rentalFee: 2.5,
    description: 'A memoir of growing up in a survivalist family in rural Idaho, never attending school, and later earning a doctorate at Cambridge.' },
  { title: 'The Diary of a Young Girl', author: 'Anne Frank', category: 'Non-Fiction', formats: [P, E], availableCopies: 6, rentalFee: 1.75,
    description: 'The diary Anne Frank kept while hiding with her family in Amsterdam during the Second World War, written with honesty, humour and insight.' },
  { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', category: 'Non-Fiction', formats: [H, P, E], availableCopies: 3, rentalFee: 3.0,
    description: 'A Nobel laureate explains the two systems that drive human thinking and how intuition and deliberation shape our judgments and decisions.' },

  // ---- Academic ----
  { title: 'Introduction to Algorithms', author: 'Cormen, Leiserson, Rivest & Stein', category: 'Academic', formats: [H, E], availableCopies: 4, rentalFee: 4.5,
    description: 'The standard university textbook on algorithms, covering sorting, graphs, dynamic programming and complexity with rigorous proofs and pseudocode.' },
  { title: 'Clean Code', author: 'Robert C. Martin', category: 'Academic', formats: [P, E], availableCopies: 6, rentalFee: 3.5,
    description: 'A handbook of agile software craftsmanship that shows how to write readable, maintainable code through naming, functions, tests and refactoring.' },
  { title: 'Principles of Economics', author: 'N. Gregory Mankiw', category: 'Academic', formats: [H, E], availableCopies: 5, rentalFee: 4.0,
    description: 'A clear introduction to microeconomics and macroeconomics, using everyday examples to explain markets, policy and how economies work.' },
  { title: 'Calculus: Early Transcendentals', author: 'James Stewart', category: 'Academic', formats: [H], availableCopies: 2, rentalFee: 4.5,
    description: 'A widely used calculus text covering limits, derivatives, integrals and series, with graded exercises and real-world applications.' },
  { title: 'Operating System Concepts', author: 'Silberschatz, Galvin & Gagne', category: 'Academic', formats: [P, E], availableCopies: 3, rentalFee: 4.0,
    description: 'The classic dinosaur book on processes, memory management, file systems, concurrency and security in modern operating systems.' },
  { title: 'Database System Concepts', author: 'Silberschatz, Korth & Sudarshan', category: 'Academic', formats: [H, P], availableCopies: 3, rentalFee: 4.0,
    description: 'A thorough textbook on relational databases, SQL, transactions, indexing and query processing, plus an introduction to NoSQL systems.' },

  // ---- Comics ----
  { title: 'Watchmen', author: 'Alan Moore & Dave Gibbons', category: 'Comics', formats: [H, P], availableCopies: 4, rentalFee: 2.75,
    description: 'In an alternate 1985, retired masked heroes are drawn back together when one of them is murdered, exposing a conspiracy and the cost of power.' },
  { title: 'Maus', author: 'Art Spiegelman', category: 'Comics', formats: [P, H], availableCopies: 3, rentalFee: 2.75,
    description: 'A graphic memoir that depicts the author\'s father\'s survival of the Holocaust, with Jews drawn as mice and Nazis as cats.' },
  { title: 'Persepolis', author: 'Marjane Satrapi', category: 'Comics', formats: [P, E], availableCopies: 5, rentalFee: 2.25,
    description: 'The author recalls her childhood and adolescence in Tehran during and after the Islamic Revolution in stark black and white illustrations.' },
  { title: 'The Sandman: Preludes & Nocturnes', author: 'Neil Gaiman', category: 'Comics', formats: [P, E], availableCopies: 4, rentalFee: 2.5,
    description: 'Morpheus, the lord of dreams, escapes decades of captivity and sets out to recover his stolen tools of power in this dark fantasy.' },
];
