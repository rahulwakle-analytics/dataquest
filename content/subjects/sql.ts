import { mc, tf, type QuestionSeed } from "../seed-types";

/** Extra questions that only appear in the SQL final assessment. */
export const sqlFinalQuestions: QuestionSeed[] = [
  mc(
    "In which order are these clauses logically evaluated?",
    ["FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY", "SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY", "FROM, SELECT, WHERE, ORDER BY, GROUP BY, HAVING", "WHERE, FROM, GROUP BY, SELECT, HAVING, ORDER BY"],
    "Rows are read and filtered, then grouped and group-filtered, then the SELECT list is computed and finally sorted. This is why a column alias is not visible in WHERE.",
    { topic: "Query execution", difficulty: "medium" },
  ),
  mc(
    "What does this return when the table has 10 rows and 3 of them have a NULL email?",
    ["10 and 7", "7 and 7", "10 and 10", "3 and 7"],
    "COUNT(*) counts rows; COUNT(email) ignores NULLs.",
    { type: "output_prediction", topic: "NULL handling", difficulty: "medium", code: "SELECT COUNT(*), COUNT(email) FROM users;", codeLanguage: "sql" },
  ),
  tf("WHERE price = NULL returns the rows where price is missing.", false, "Comparisons with NULL are unknown, never true. Use IS NULL.", { topic: "NULL handling" }),
  mc(
    "Which query returns each order with the running total of revenue by date?",
    [
      "SELECT order_date, amount, SUM(amount) OVER (ORDER BY order_date) FROM orders;",
      "SELECT order_date, SUM(amount) FROM orders GROUP BY order_date;",
      "SELECT order_date, amount, SUM(amount) FROM orders;",
      "SELECT order_date, amount, COUNT(*) OVER () FROM orders;",
    ],
    "A window SUM with ORDER BY accumulates values up to the current row while keeping each row.",
    { type: "code_interpretation", topic: "Window functions", difficulty: "hard" },
  ),
  mc(
    "A query joining orders to order_items reports revenue that is too high. What is the most likely cause?",
    ["Order-level amounts are repeated once per item row after the join", "The join should be a CROSS JOIN", "SUM ignores duplicates", "The ORDER BY clause is missing"],
    "Joining to a finer-grained table repeats order-level values; aggregate at the right grain first.",
    { type: "scenario", topic: "Joins", difficulty: "hard" },
  ),
];
