for (const [users, words] of [
  [1, 1000],
  [1, 10000],
  [1, 20000],
  [5, 10000],
  [5, 20000],
  [10, 20000],
]) {
  const n = users * words;
  const first = users * (3 * words + 3 * 3 * Math.ceil(words / 200) + 15);
  const daily = users * (3 * (60 + 9 + 3) + 20 * 5);
  const mib = (x) => (x / 1048576).toFixed(1);
  console.log(
    [
      users,
      words,
      n,
      2 * n,
      mib(1500 * n),
      mib(600 * n),
      first,
      daily,
      first * 2 + daily,
      users * 60,
      users * 5,
      mib(n * 429),
    ].join(" | "),
  );
}
