// Pandas Quiz 1: questions, answers and explanations.
// Edit this file to change the quiz. Keep the first line "window.QUIZ_DATA = {" and the final "};".
// answer = index of the correct option (0 = A, 1 = B, ...). See README.md.
window.QUIZ_DATA = {
 "title": "Pandas Quiz 1",
 "storage_key": "pandasQuiz1",
 "minutes": 20,
 "status": "sample",
 "note": "SAMPLE questions for testing the system only. They are NOT taken from the 'seven' folder and must be replaced and approved (PRD C2, C6). Set status to \"approved\" once the real questions are in.",
 "questions": [
  {
   "id": 1,
   "text": "What does this code print?",
   "code": "import pandas as pd\ns = pd.Series([10, 20, 30], index=['a', 'b', 'c'])\nprint(s['b'])",
   "options": [
    "10",
    "20",
    "30",
    "A `KeyError`"
   ],
   "answer": 1,
   "explanation": "`s['b']` looks up the value by its index label. Label `'b'` holds `20`. Position 1 would also give `20`, but here the lookup is by label.",
   "source": "SAMPLE: not from the seven folder",
   "check": "s['b']"
  },
  {
   "id": 2,
   "text": "What is `df.shape`?",
   "code": "df = pd.DataFrame({'A': [1, 2, 3], 'B': [4, 5, 6]})",
   "options": [
    "`(2, 3)`",
    "`(3, 2)`",
    "`6`",
    "`(3,)`"
   ],
   "answer": 1,
   "explanation": "`shape` is `(rows, columns)`. Each column holds 3 values, so there are 3 rows and 2 columns: `(3, 2)`. `6` would be `df.size`.",
   "source": "SAMPLE: not from the seven folder",
   "check": "df.shape"
  },
  {
   "id": 3,
   "text": "How many rows does `df.head()` return when it is called with no argument (and `df` has 100 rows)?",
   "code": "",
   "options": [
    "1",
    "5",
    "10",
    "All 100"
   ],
   "answer": 1,
   "explanation": "`head()` returns the first `n` rows, and `n` defaults to 5. Use `df.head(10)` for 10 rows.",
   "source": "SAMPLE: not from the seven folder",
   "check": "len(pd.DataFrame({'x': range(100)}).head())"
  },
  {
   "id": 4,
   "text": "`df` has the default index 0, 1, 2, 3, 4. What is `len(df.loc[1:3])`?",
   "code": "df = pd.DataFrame({'x': [5, 6, 7, 8, 9]})",
   "options": [
    "2",
    "3",
    "4",
    "An error, because `loc` needs labels"
   ],
   "answer": 1,
   "explanation": "`loc` slices by label and includes the end label, so rows 1, 2 and 3 are returned: 3 rows. `iloc[1:3]` slices by position and excludes the end, which gives 2 rows.",
   "source": "SAMPLE: not from the seven folder",
   "check": "len(df.loc[1:3])"
  },
  {
   "id": 5,
   "text": "What does this code return?",
   "code": "df = pd.DataFrame({'name': ['Ann', 'Bob', 'Cid'], 'age': [23, 35, 31]})\ndf[df['age'] > 30]['name'].tolist()",
   "options": [
    "`['Ann']`",
    "`['Bob']`",
    "`['Bob', 'Cid']`",
    "`[False, True, True]`"
   ],
   "answer": 2,
   "explanation": "`df['age'] > 30` is a True/False Series: `[False, True, True]`. Putting it inside `df[...]` keeps only the True rows, Bob (35) and Cid (31). `[False, True, True]` is the mask itself, not the filtered names.",
   "source": "SAMPLE: not from the seven folder",
   "check": "df[df['age'] > 30]['name'].tolist()"
  },
  {
   "id": 6,
   "text": "What is the result for team `'y'`?",
   "code": "df = pd.DataFrame({'team': ['x', 'y', 'x', 'y'], 'pts': [1, 2, 3, 4]})\ndf.groupby('team')['pts'].sum()",
   "options": [
    "2",
    "4",
    "6",
    "10"
   ],
   "answer": 2,
   "explanation": "`groupby('team')` puts the rows of each team together, and `sum()` adds their `pts`. Team `'y'` has 2 and 4, so the sum is 6. Team `'x'` gets 1 + 3 = 4. 10 is the total of all rows.",
   "source": "SAMPLE: not from the seven folder",
   "check": "df.groupby('team')['pts'].sum()['y']"
  },
  {
   "id": 7,
   "text": "What does `s.mean()` return?",
   "code": "s = pd.Series([1, None, 3])",
   "options": [
    "`nan`",
    "`1.333...`",
    "`2.0`",
    "An error, because of the missing value"
   ],
   "answer": 2,
   "explanation": "pandas stores `None` as a missing value (`NaN`), and `mean()` skips missing values by default (`skipna=True`). So it averages 1 and 3: `2.0`. `1.333...` would mean the missing value was counted as 0.",
   "source": "SAMPLE: not from the seven folder",
   "check": "s.mean()"
  },
  {
   "id": 8,
   "text": "Whose name is in the first row of the result?",
   "code": "df = pd.DataFrame({'name': ['Ann', 'Bob', 'Cid'], 'age': [23, 35, 31]})\ndf.sort_values('age', ascending=False)",
   "options": [
    "Ann",
    "Bob",
    "Cid",
    "The order does not change"
   ],
   "answer": 1,
   "explanation": "`ascending=False` sorts from largest to smallest, so the oldest person comes first: Bob (35). With the default `ascending=True`, Ann (23) would come first.",
   "source": "SAMPLE: not from the seven folder",
   "check": "df.sort_values('age', ascending=False).iloc[0]['name']"
  },
  {
   "id": 9,
   "text": "What is `counts['a']`?",
   "code": "s = pd.Series(['a', 'b', 'a', 'c', 'a'])\ncounts = s.value_counts()",
   "options": [
    "1",
    "2",
    "3",
    "5"
   ],
   "answer": 2,
   "explanation": "`value_counts()` counts how often each distinct value appears. `'a'` appears 3 times. 5 is the length of the whole Series.",
   "source": "SAMPLE: not from the seven folder",
   "check": "counts['a']"
  },
  {
   "id": 10,
   "text": "Which line returns `df` without column `'B'`?",
   "code": "df = pd.DataFrame({'A': [1, 2], 'B': [3, 4]})",
   "options": [
    "`df.drop('B', axis=0)`",
    "`df.drop('B', axis=1)`",
    "`df.remove('B')`",
    "`df.delete('B')`"
   ],
   "answer": 1,
   "explanation": "`axis=1` tells `drop` to look for `'B'` among the column labels (`df.drop(columns='B')` does the same). `axis=0`, the default, looks among the row labels and raises a `KeyError` here. DataFrames have no `remove` or `delete` method.",
   "source": "SAMPLE: not from the seven folder",
   "check": "list(df.drop('B', axis=1).columns)"
  }
 ]
};
