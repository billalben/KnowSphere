import type { SeedCourse } from "./types";

export const COURSES: SeedCourse[] = [
  {
    slug: "modern-javascript-essentials",
    title: "Modern JavaScript Essentials",
    smallDesc: "Learn the language features you will use every day, one small example at a time.",
    level: "BEGINNER",
    priceCents: 0,
    durationMinutes: 210,
    categories: ["Web Development", "Programming"],
    instructor: "Nadia Benali",
    popularity: 10,
    description: [
      "JavaScript has grown a lot, but you only need a small part of it to be productive. This course covers that part properly.",
      "## What you will learn",
      "- Work with values, functions, arrays and objects",
      "- Write asynchronous code that is easy to read",
      "- Split a program into modules",
      "## Who it is for",
      "Beginners, and anyone who learned JavaScript years ago and wants to catch up. No setup needed beyond a browser.",
    ],
    chapters: [
      {
        title: "Values and functions",
        lessons: [
          {
            title: "Variables with const and let",
            body: [
              "Use `const` by default and `let` when a value has to be reassigned. You will rarely need anything else.",
              "$ const taxRate = 0.2;",
              "$ let total = 0;",
              "$ total = 100 * (1 + taxRate);",
              "`const` stops the **name** from being reassigned. It does not freeze the value, so you can still add items to a `const` array.",
              "## Try it",
              "- Reassign a `const` and read the error message",
              "- Push an item into a `const` array and see that it works",
            ],
            quiz: [
              {
                text: "What does const prevent?",
                answers: [
                  ["Reassigning the variable", true, "The name stays bound to the same value."],
                  ["Changing the contents of an array", false, "The array itself can still change."],
                  ["Reading the variable before use", false, "That is the temporal dead zone, which let has too."],
                ],
              },
              {
                text: "Which keyword should you reach for first?",
                answers: [
                  ["const", true, "It signals that the value will not be reassigned."],
                  ["let", false, "Use it only when you need to reassign."],
                  ["var", false, "It is function-scoped and easy to misuse."],
                ],
              },
            ],
          },
          {
            title: "Functions and arrow functions",
            body: [
              "A function takes inputs and returns an output. Keep it that simple and your code stays easy to test.",
              "$ const withTax = (price, rate = 0.2) => price * (1 + rate);",
              "The arrow form is handy for short functions. A default value such as `rate = 0.2` saves the caller from repeating the usual case.",
              "Prefer returning a value over changing something outside the function. It makes the result predictable.",
            ],
          },
        ],
      },
      {
        title: "Working with data",
        lessons: [
          {
            title: "Transforming arrays",
            body: [
              "Most everyday code turns one list into another. Three methods cover nearly all of it:",
              "- `map` changes every item",
              "- `filter` keeps some items",
              "- `reduce` combines items into one value",
              "$ const names = users",
              "$   .filter((user) => user.active)",
              "$   .map((user) => user.name);",
              "Each method returns a new array, so the original stays untouched.",
            ],
            quiz: [
              {
                text: "Which methods return a new array?",
                answers: [
                  ["map", true, "It returns one result per item."],
                  ["filter", true, "It returns the items that pass the test."],
                  ["forEach", false, "It returns undefined."],
                ],
              },
            ],
          },
          {
            title: "Objects and destructuring",
            body: [
              "Objects group related values. Destructuring pulls out the ones you need by name.",
              "$ const { name, email } = user;",
              "To change an object without modifying the original, spread it into a new one:",
              "$ const updated = { ...user, name: \"Hana\" };",
              "Later keys win, so the order matters.",
            ],
          },
        ],
      },
      {
        title: "Asynchronous code",
        lessons: [
          {
            title: "Promises and async/await",
            body: [
              "Network requests take time. A promise represents a result that will arrive later, and `await` pauses the function until it does.",
              "$ async function loadUser(id) {",
              "$   const response = await fetch(`/api/users/${id}`);",
              "$   if (!response.ok) throw new Error(\"Request failed\");",
              "$   return response.json();",
              "$ }",
              "Note that `fetch` does not fail on a 404. Always check `response.ok`.",
            ],
          },
          {
            title: "Organizing code with modules",
            body: [
              "A module is a file that exports what others may use and keeps the rest private.",
              "$ export function formatPrice(cents) { /* ... */ }",
              "$ import { formatPrice } from \"./format.js\";",
              "Group code by what it is about, not by what kind of code it is. A `cart.js` file is easier to find than a `helpers.js` file.",
            ],
          },
        ],
      },
    ],
    reviews: [
      [5, "Clear, short lessons with no filler. I finally understand when to use map and when to use reduce."],
      [5, "Great refresher after a few years away from JavaScript."],
      [4, "Really good pace. I would have liked one bigger project at the end."],
      [4, "The async lesson alone was worth the time."],
    ],
  },
  {
    slug: "react-from-the-ground-up",
    title: "React from the Ground Up",
    smallDesc: "Build a solid mental model of components, state and effects before adding libraries.",
    level: "BEGINNER",
    priceCents: 4900,
    durationMinutes: 340,
    categories: ["Web Development"],
    instructor: "Nadia Benali",
    popularity: 9,
    description: [
      "React is easier once you see it as a function from data to interface. This course builds that idea step by step.",
      "## What you will learn",
      "- Break a design into components",
      "- Decide where state should live",
      "- Know when you do not need an effect",
      "## Before you start",
      "You should be comfortable with functions, arrays and objects in JavaScript.",
    ],
    chapters: [
      {
        title: "Thinking in components",
        lessons: [
          {
            title: "Your first component",
            body: [
              "A component is a function that returns markup. Its inputs are called props.",
              "$ function Price({ cents }) {",
              "$   return <strong>${(cents / 100).toFixed(2)}</strong>;",
              "$ }",
              "Given the same props, a component should return the same markup. That one rule explains most of React.",
            ],
          },
          {
            title: "Splitting a design",
            body: [
              "Take a screenshot of any page and draw a box around each part with one job. Those boxes are your components.",
              "- If a part repeats, it is a component",
              "- If a part has its own state, it is a component",
              "- If a name is hard to find, the part is doing too much",
              "Start with a few large components. Splitting later is cheap, joining is not.",
            ],
            quiz: [
              {
                text: "Which are good reasons to extract a component?",
                answers: [
                  ["The markup repeats", true, "One definition, many uses."],
                  ["It has its own state", true, "Keeping state close limits what re-renders."],
                  ["The file has more than 20 lines", false, "Length alone is not a reason."],
                ],
              },
            ],
          },
        ],
      },
      {
        title: "State",
        lessons: [
          {
            title: "Adding state",
            body: [
              "State is data that changes over time and affects what is on screen.",
              "$ const [count, setCount] = useState(0);",
              "Setting state asks React to render again. The current render keeps its old value, which is why logging right after `setCount` shows the previous number.",
              "When the next value depends on the last one, pass a function: `setCount((c) => c + 1)`.",
            ],
            quiz: [
              {
                text: "Why use setCount((c) => c + 1)?",
                answers: [
                  ["It always works from the latest value", true, "Several updates in a row add up correctly."],
                  ["It is faster", false, "Performance is not the reason."],
                  ["It skips the render", false, "It still schedules one."],
                ],
              },
            ],
          },
          {
            title: "Deciding where state lives",
            body: [
              "Put state in the closest component that contains everything using it. If two siblings need it, move it to their parent.",
              "Before adding state, ask whether you can calculate the value instead. A filtered list does not need its own state, only the list and the filter do.",
            ],
          },
        ],
      },
      {
        title: "Effects",
        lessons: [
          {
            title: "What effects are for",
            body: [
              "An effect connects your component to something outside React: a timer, a socket, a map widget.",
              "$ useEffect(() => {",
              "$   const id = setInterval(tick, 1000);",
              "$   return () => clearInterval(id);",
              "$ }, []);",
              "The returned function cleans up. Forgetting it is the most common source of leaks.",
            ],
          },
          {
            title: "You might not need an effect",
            body: [
              "If something happens because the user clicked, handle it in the click handler. If a value can be calculated while rendering, calculate it there.",
              "Effects that only copy props into state cause an extra render and are easy to get out of sync. Delete them when you find them.",
            ],
          },
        ],
      },
    ],
    reviews: [
      [5, "The lesson about not needing effects changed how I write components."],
      [5, "Best explanation of state placement I have come across."],
      [4, "Solid course. Some experience with JavaScript really is required."],
      [5, "I had tried React twice before and gave up. Not this time."],
    ],
  },
  {
    slug: "nextjs-app-router-in-practice",
    title: "Next.js App Router in Practice",
    smallDesc: "Server components, data fetching and server actions, explained through a real app.",
    level: "INTERMEDIATE",
    priceCents: 7900,
    durationMinutes: 420,
    categories: ["Web Development"],
    instructor: "Tomas Lindqvist",
    popularity: 8,
    description: [
      "Learn how the App Router fits together by building a small booking app, from the first route to deployment.",
      "## What you will learn",
      "- Choose between server and client components",
      "- Fetch data where it is needed and stream slow parts",
      "- Handle forms with server actions, safely",
      "## Before you start",
      "You should have built at least one small app with React.",
    ],
    chapters: [
      {
        title: "Routing and rendering",
        lessons: [
          {
            title: "Routes, layouts and pages",
            body: [
              "Folders define the URL. A `page.tsx` makes a route visible, and a `layout.tsx` wraps everything beneath it.",
              "Layouts keep their state while you move between their pages, which makes them the right place for navigation.",
              "- `(group)` folders organize files without changing the URL",
              "- `[slug]` folders match any value",
            ],
          },
          {
            title: "Server and client components",
            body: [
              "Components run on the server unless you say otherwise. They can read from the database and send no JavaScript to the browser.",
              "Add `\"use client\"` only when you need state, effects or browser APIs. Keep that boundary as low in the tree as you can.",
            ],
            quiz: [
              {
                text: "Which of these need a client component?",
                answers: [
                  ["A dropdown that opens on click", true, "It needs state and an event handler."],
                  ["A table of rows from the database", false, "It can render on the server."],
                  ["Reading from localStorage", true, "That API only exists in the browser."],
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Data",
        lessons: [
          {
            title: "Fetching in parallel",
            body: [
              "Two awaits in a row run one after the other. If they do not depend on each other, start them together.",
              "$ const [course, reviews] = await Promise.all([",
              "$   getCourse(slug),",
              "$   getReviews(slug),",
              "$ ]);",
              "This is often the biggest speed gain on a slow page, and it is one line.",
            ],
          },
          {
            title: "Streaming with Suspense",
            body: [
              "Wrap a slow part in `Suspense` and the rest of the page appears right away.",
              "Give the fallback the same size as the final content, otherwise the page jumps when the data arrives.",
            ],
          },
        ],
      },
      {
        title: "Mutations",
        lessons: [
          {
            title: "Server actions",
            body: [
              "A server action is a function that runs on the server and can be called from a form.",
              "Treat every action like a public endpoint, because it is one:",
              "- Check who is calling",
              "- Validate the input",
              "- Check that they may change this particular record",
            ],
            quiz: [
              {
                text: "A server action is only used on an admin page. Does it need its own permission check?",
                answers: [
                  ["Yes, always", true, "Anyone can call the action directly without opening the page."],
                  ["No, the page is protected", false, "The page check does not cover the action."],
                ],
              },
            ],
          },
          {
            title: "Refreshing data after a change",
            body: [
              "After a mutation, tell Next.js which pages are out of date with `revalidatePath`. The next visit gets fresh data.",
              "For small interactions such as a like button, update the screen first and correct it if the request fails.",
            ],
          },
        ],
      },
    ],
    reviews: [
      [5, "The part about treating actions as public endpoints should be required reading."],
      [4, "Very practical. I refactored a work project along the way."],
      [5, "Server components finally make sense to me."],
    ],
  },
  {
    slug: "typescript-beyond-the-basics",
    title: "TypeScript Beyond the Basics",
    smallDesc: "Use the type system to rule out bugs instead of fighting it.",
    level: "ADVANCED",
    priceCents: 5900,
    durationMinutes: 280,
    categories: ["Programming", "Web Development"],
    instructor: "Tomas Lindqvist",
    popularity: 5,
    description: [
      "You know how to annotate a function. Now learn to design types that make wrong states impossible to write down.",
      "## What you will learn",
      "- Model states with discriminated unions",
      "- Write generics that stay readable",
      "- Validate data at the edges of your app",
    ],
    chapters: [
      {
        title: "Modeling with types",
        lessons: [
          {
            title: "Discriminated unions",
            body: [
              "Three optional fields can describe eight states, most of them nonsense. A union describes only the real ones.",
              "$ type Request =",
              "$   | { status: \"loading\" }",
              "$   | { status: \"error\"; message: string }",
              "$   | { status: \"success\"; data: User };",
              "After checking `status`, TypeScript knows exactly which fields exist.",
            ],
            quiz: [
              {
                text: "What makes a union discriminated?",
                answers: [
                  ["A shared field with a different literal value in each member", true, "TypeScript narrows on that field."],
                  ["Having more than two members", false, "Two are enough."],
                  ["Using the enum keyword", false, "String literals work well."],
                ],
              },
            ],
          },
          {
            title: "Exhaustive checks",
            body: [
              "Assign the leftover case to `never` and the compiler tells you when a new state is not handled.",
              "$ default: {",
              "$   const unhandled: never = request;",
              "$   throw new Error(`Unhandled: ${unhandled}`);",
              "$ }",
              "Adding a state now produces a list of every place to update.",
            ],
          },
        ],
      },
      {
        title: "Generics",
        lessons: [
          {
            title: "Generics that earn their place",
            body: [
              "A type parameter should appear at least twice. It exists to link one part of a signature to another.",
              "$ function first<T>(items: T[]): T | undefined {",
              "$   return items[0];",
              "$ }",
              "If the parameter appears once, a plain type would do the same job.",
            ],
          },
          {
            title: "Constraints and keyof",
            body: [
              "Constrain a parameter to say what you need from it.",
              "$ function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {",
              "$   return items.map((item) => item[key]);",
              "$ }",
              "Now a misspelled key is an error, and the result has the right type.",
            ],
          },
        ],
      },
      {
        title: "Types at the edges",
        lessons: [
          {
            title: "Validating unknown data",
            body: [
              "Types disappear when the program runs. Data from an API, a form or the environment can be anything.",
              "Parse it once at the edge with a schema, then let the inferred type flow through the rest of the code. Avoid `as`, which only silences the compiler.",
            ],
            quiz: [
              {
                text: "What does writing data as User do at runtime?",
                answers: [
                  ["Nothing", true, "Assertions are removed when compiling."],
                  ["Throws if the data does not match", false, "Only a real check can do that."],
                  ["Converts the data", false, "The value is left as it is."],
                ],
              },
            ],
          },
        ],
      },
    ],
    reviews: [
      [5, "Dense in the best way. I now reach for unions before booleans."],
      [4, "Challenging, but every example comes from real code."],
      [5, "Our whole team adopted the exhaustive check pattern."],
    ],
  },
  {
    slug: "sql-for-everyday-questions",
    title: "SQL for Everyday Questions",
    smallDesc: "Answer real questions from a database with clear, correct queries.",
    level: "BEGINNER",
    priceCents: 0,
    durationMinutes: 190,
    categories: ["Data"],
    instructor: "Grace Mwangi",
    popularity: 8,
    description: [
      "How many customers came back last month? Which product sells best? SQL answers these in a few lines, and you can learn those lines in an afternoon.",
      "## What you will learn",
      "- Filter, sort and group data",
      "- Combine tables without losing or doubling rows",
      "- Check whether a result can be trusted",
    ],
    chapters: [
      {
        title: "Reading data",
        lessons: [
          {
            title: "Select, filter and sort",
            body: [
              "Every query starts with what you want and where it lives.",
              "$ SELECT name, city",
              "$ FROM customers",
              "$ WHERE country = 'Portugal'",
              "$ ORDER BY name;",
              "Name the columns you need rather than using `*`. The query says what it is for, and it keeps working when the table grows.",
            ],
          },
          {
            title: "Handling missing values",
            body: [
              "`NULL` means unknown. Comparing anything with unknown gives unknown, so `= NULL` never matches.",
              "$ SELECT name FROM customers WHERE phone IS NULL;",
              "Watch out for `<>` as well: `WHERE city <> 'Porto'` also drops rows without a city.",
            ],
            quiz: [
              {
                text: "How do you find rows without a phone number?",
                answers: [
                  ["WHERE phone IS NULL", true, "IS NULL is the only reliable test."],
                  ["WHERE phone = NULL", false, "This never matches any row."],
                  ["WHERE phone = ''", false, "An empty string is a value, not a missing one."],
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Summarizing",
        lessons: [
          {
            title: "Grouping and counting",
            body: [
              "`GROUP BY` turns many rows into one row per group.",
              "$ SELECT city, count(*) AS customers",
              "$ FROM customers",
              "$ GROUP BY city",
              "$ HAVING count(*) > 10;",
              "`WHERE` filters rows before grouping. `HAVING` filters the groups afterwards.",
            ],
            quiz: [
              {
                text: "You want only cities with more than 10 customers. What do you use?",
                answers: [
                  ["HAVING", true, "The count exists only after grouping."],
                  ["WHERE", false, "It runs before the groups are made."],
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Combining tables",
        lessons: [
          {
            title: "Inner and left joins",
            body: [
              "An inner join keeps rows that match on both sides. A left join keeps every row from the first table, matched or not.",
              "$ SELECT c.name, count(o.id) AS orders",
              "$ FROM customers c",
              "$ LEFT JOIN orders o ON o.customer_id = c.id",
              "$ GROUP BY c.id, c.name;",
              "Counting `o.id` instead of `*` gives customers without orders a correct zero.",
            ],
          },
          {
            title: "Checking your result",
            body: [
              "A query that runs is not the same as a query that is right. Two quick checks catch most mistakes:",
              "- Compare the row count before and after each join",
              "- Pick one row and work out the answer by hand",
              "If a join doubled your rows, every total after it is wrong.",
            ],
          },
        ],
      },
    ],
    reviews: [
      [5, "I use what I learned here every single week at work."],
      [5, "Short and practical. The left join lesson fixed a report we had been getting wrong."],
      [4, "Great start. Looking forward to something on window functions."],
      [5, "Perfect for non-developers."],
    ],
  },
  {
    slug: "python-for-data-analysis",
    title: "Python for Data Analysis",
    smallDesc: "Load, clean and chart real datasets with pandas, and explain what you found.",
    level: "INTERMEDIATE",
    priceCents: 4500,
    durationMinutes: 360,
    categories: ["Data", "Programming"],
    instructor: "Grace Mwangi",
    popularity: 7,
    description: [
      "Most analysis is cleaning, and most mistakes happen there. This course treats that part with the care it deserves.",
      "## What you will learn",
      "- Load and inspect data with pandas",
      "- Clean it without losing track of what changed",
      "- Choose a chart that answers the question",
    ],
    chapters: [
      {
        title: "Getting data in",
        lessons: [
          {
            title: "Loading and inspecting a file",
            body: [
              "Before any analysis, look at the data.",
              "$ import pandas as pd",
              "$ trips = pd.read_csv(\"trips.csv\")",
              "$ trips.info()",
              "$ trips.describe()",
              "`info` shows types and missing values. `describe` shows ranges, where impossible values stand out.",
            ],
          },
          {
            title: "Fixing types",
            body: [
              "Dates often load as text, and numbers too when a file contains a stray symbol.",
              "$ trips[\"start\"] = pd.to_datetime(trips[\"start\"])",
              "$ trips[\"fare\"] = pd.to_numeric(trips[\"fare\"], errors=\"coerce\")",
              "`coerce` turns bad values into missing ones. Count them afterwards so nothing disappears unnoticed.",
            ],
            quiz: [
              {
                text: "What should you do right after using errors=\"coerce\"?",
                answers: [
                  ["Count the missing values", true, "It shows how many values could not be converted."],
                  ["Delete the column", false, "Most values are probably fine."],
                  ["Nothing", false, "Silent data loss is the risk here."],
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Cleaning",
        lessons: [
          {
            title: "Missing values",
            body: [
              "Ask why a value is missing before you fill it. A blank discount may mean zero, while a blank age means nobody asked.",
              "- Drop rows when only a few are affected",
              "- Fill with a value when you know what the blank means",
              "- Otherwise keep the gap and mention it",
            ],
          },
          {
            title: "Finding duplicates",
            body: [
              "Two identical rows can be a mistake or two real events. Check with the columns that should be unique.",
              "$ trips.duplicated(subset=[\"trip_id\"]).sum()",
              "If there is no unique column, that is worth raising with whoever owns the data.",
            ],
          },
        ],
      },
      {
        title: "Telling the story",
        lessons: [
          {
            title: "Choosing a chart",
            body: [
              "Start from the question, not the chart type.",
              "- Change over time: a line",
              "- Comparing categories: bars, sorted by size",
              "- Relation between two numbers: a scatter plot",
              "Put the conclusion in the title. \"Weekend trips doubled in June\" beats \"Trips by month\".",
            ],
            quiz: [
              {
                text: "Which chart fits monthly revenue over two years?",
                answers: [
                  ["Line chart", true, "It shows a trend over time."],
                  ["Pie chart", false, "It hides the order of the months."],
                  ["Scatter plot", false, "Use it for the relation between two numbers."],
                ],
              },
            ],
          },
        ],
      },
    ],
    reviews: [
      [5, "Finally a data course that takes cleaning seriously."],
      [4, "Good examples and an honest view of messy data."],
      [4, "Helpful, though I needed some Python basics first."],
    ],
  },
  {
    slug: "ui-design-fundamentals",
    title: "UI Design Fundamentals",
    smallDesc: "Spacing, type and color for people who build interfaces but did not study design.",
    level: "BEGINNER",
    priceCents: 3900,
    durationMinutes: 240,
    categories: ["Design"],
    instructor: "Oliver Hartmann",
    popularity: 7,
    description: [
      "Good interfaces come from a handful of rules applied consistently. You can learn the rules, no talent required.",
      "## What you will learn",
      "- Use spacing to show what belongs together",
      "- Build a clear hierarchy with type",
      "- Pick colors that work in light and dark",
    ],
    chapters: [
      {
        title: "Layout",
        lessons: [
          {
            title: "Spacing shows relationships",
            body: [
              "Things that belong together sit close together. The space between groups should be clearly larger than the space inside them.",
              "Pick a small scale, for example 4, 8, 16, 24 and 48 pixels, and use nothing else. Consistency does more than any single value.",
            ],
            quiz: [
              {
                text: "A label sits exactly halfway between two inputs. What is wrong?",
                answers: [
                  ["It is unclear which input it belongs to", true, "Move it closer to its own input."],
                  ["The label is too small", false, "Size is not the problem here."],
                  ["Nothing", false, "Readers have to guess."],
                ],
              },
            ],
          },
          {
            title: "Alignment",
            body: [
              "Every edge you add is another line for the eye to follow. Align things to edges that already exist.",
              "Squint at your screen. If you can still see the structure, the alignment works.",
            ],
          },
        ],
      },
      {
        title: "Type and color",
        lessons: [
          {
            title: "Hierarchy with type",
            body: [
              "You can create hierarchy in three ways: size, weight and color. Change one or two at a time.",
              "Making secondary text lighter often works better than making primary text bigger.",
              "- One font family is enough",
              "- Three or four sizes per page",
              "- Keep lines between 50 and 75 characters",
            ],
          },
          {
            title: "A working color palette",
            body: [
              "Start with grays, since they make up most of an interface. Add one brand color for actions, then colors for success, warning and error.",
              "Test text contrast early. Body text needs a ratio of at least 4.5 to 1.",
            ],
            quiz: [
              {
                text: "What contrast ratio does body text need?",
                answers: [
                  ["At least 4.5 to 1", true, "This is the WCAG AA level."],
                  ["At least 2 to 1", false, "Too low for many readers."],
                  ["Exactly 21 to 1", false, "That is black on white, the maximum."],
                ],
              },
            ],
          },
        ],
      },
      {
        title: "Putting it together",
        lessons: [
          {
            title: "Redesigning a settings page",
            body: [
              "We take a crowded settings page and fix it in order: group, space, align, then style.",
              "Notice how late color comes in. If a layout works in gray, it will work in any palette.",
            ],
          },
        ],
      },
    ],
    reviews: [
      [5, "As a developer, this gave me rules I can follow without guessing."],
      [5, "My side project looks twice as good after one evening."],
      [4, "Straightforward and useful. The redesign lesson is the highlight."],
      [3, "Good content, but I already knew about half of it."],
    ],
  },
  {
    slug: "accessible-web-interfaces",
    title: "Accessible Web Interfaces",
    smallDesc: "Make your interface work with a keyboard, a screen reader and tired eyes.",
    level: "INTERMEDIATE",
    priceCents: 2900,
    durationMinutes: 200,
    categories: ["Design", "Web Development"],
    instructor: "Oliver Hartmann",
    popularity: 4,
    description: [
      "Accessibility is mostly good HTML and a few habits. Learn them once and apply them to everything you build.",
      "## What you will learn",
      "- Use the right element instead of rebuilding it",
      "- Manage focus in dialogs and menus",
      "- Test your own work in ten minutes",
    ],
    chapters: [
      {
        title: "Foundations",
        lessons: [
          {
            title: "Start with the right element",
            body: [
              "A `button` can be focused, reacts to Enter and Space, and announces itself. A clickable `div` does none of that.",
              "- Goes somewhere: use a link",
              "- Does something: use a button",
              "The first rule of ARIA is to avoid ARIA when an HTML element already does the job.",
            ],
            quiz: [
              {
                text: "Clicking opens another page. Which element fits?",
                answers: [
                  ["A link", true, "It can also be opened in a new tab."],
                  ["A button", false, "Buttons are for actions on the page."],
                  ["A div with onClick", false, "It cannot be reached with a keyboard."],
                ],
              },
            ],
          },
          {
            title: "Names and labels",
            body: [
              "Every control needs a name. For inputs, that is a `label`. A placeholder is not a label, since it disappears while typing.",
              "Icon-only buttons need a name too: `aria-label=\"Close\"`.",
            ],
          },
        ],
      },
      {
        title: "Interaction",
        lessons: [
          {
            title: "Keyboard and focus",
            body: [
              "Put your mouse away and use Tab. You should always see where you are, and the order should follow the page.",
              "When a dialog opens, move focus into it. When it closes, send focus back to the button that opened it.",
            ],
            quiz: [
              {
                text: "Where should focus go when a dialog closes?",
                answers: [
                  ["Back to the element that opened it", true, "Users continue where they left off."],
                  ["To the top of the page", false, "They would have to start over."],
                  ["It does not matter", false, "Keyboard users lose their place."],
                ],
              },
            ],
          },
          {
            title: "A ten-minute test",
            body: [
              "Run this check before every release:",
              "- Tab through the page",
              "- Zoom to 200 percent",
              "- Turn on a screen reader and complete one task",
              "- Run an automated checker, which finds about a third of the issues",
            ],
          },
        ],
      },
    ],
    reviews: [
      [5, "The ten-minute test is now part of our release checklist."],
      [5, "Practical and free of jargon."],
      [4, "Good overview. I would love a follow-up on complex widgets."],
    ],
  },
  {
    slug: "docker-and-ci-for-developers",
    title: "Docker and CI for Developers",
    smallDesc: "Package your app once, test every change and deploy without surprises.",
    level: "INTERMEDIATE",
    priceCents: 5500,
    durationMinutes: 310,
    categories: ["DevOps"],
    instructor: "Tomas Lindqvist",
    popularity: 6,
    description: [
      "\"It works on my machine\" is a packaging problem. Containers and a small pipeline solve most of it.",
      "## What you will learn",
      "- Write small, fast Docker images",
      "- Run your app and its database locally with one command",
      "- Set up a pipeline that catches problems early",
    ],
    chapters: [
      {
        title: "Containers",
        lessons: [
          {
            title: "Images and containers",
            body: [
              "An image is a packaged app with everything it needs. A container is a running copy of it.",
              "$ docker build -t shop .",
              "$ docker run -p 3000:3000 shop",
              "Containers are disposable. Anything worth keeping, such as a database, belongs in a volume.",
            ],
          },
          {
            title: "Writing a good Dockerfile",
            body: [
              "Docker reuses unchanged steps, so copy what changes least first.",
              "$ COPY package.json pnpm-lock.yaml ./",
              "$ RUN pnpm install --frozen-lockfile",
              "$ COPY . .",
              "With this order, editing your code does not reinstall every dependency.",
            ],
            quiz: [
              {
                text: "Why copy the lockfile before the rest of the code?",
                answers: [
                  ["So installs are cached until dependencies change", true, "Code edits then rebuild in seconds."],
                  ["Docker requires it", false, "Any order works, just slower."],
                  ["It makes the image more secure", false, "It only affects caching."],
                ],
              },
            ],
          },
          {
            title: "Local setup with Compose",
            body: [
              "Compose describes your app and the services it needs in one file, so a new teammate starts with `docker compose up`.",
              "Give the database a named volume and a health check, so the app waits until it is ready.",
            ],
          },
        ],
      },
      {
        title: "Continuous integration",
        lessons: [
          {
            title: "Your first pipeline",
            body: [
              "Run the same checks you run locally, on every pull request: lint, types, tests, build.",
              "Order them from fast to slow. A typo should fail in seconds, not after ten minutes.",
            ],
          },
          {
            title: "Keeping it fast and trusted",
            body: [
              "A pipeline people ignore is worse than none. Fix or remove flaky tests the day you notice them.",
              "- Cache dependencies",
              "- Run independent jobs in parallel",
              "- Keep the whole run under ten minutes",
            ],
            quiz: [
              {
                text: "A test fails at random once a week. What should you do?",
                answers: [
                  ["Fix it or remove it soon", true, "People stop trusting a pipeline that cries wolf."],
                  ["Re-run until it passes", false, "This teaches everyone to ignore failures."],
                  ["Turn off the pipeline", false, "You would lose every other check."],
                ],
              },
            ],
          },
        ],
      },
    ],
    reviews: [
      [5, "Cut our image build from six minutes to forty seconds."],
      [4, "Exactly the level of detail a developer needs."],
      [5, "The advice on flaky tests is spot on."],
    ],
  },
  {
    slug: "landing-your-first-dev-job",
    title: "Landing Your First Dev Job",
    smallDesc: "Portfolio, applications and interviews, without the myths.",
    level: "BEGINNER",
    priceCents: 0,
    durationMinutes: 130,
    categories: ["Career"],
    instructor: "Nadia Benali",
    popularity: 6,
    description: [
      "Finding a first job is a skill of its own. This short course covers what to show, what to say and how to keep going.",
      "## What you will learn",
      "- Choose projects that show how you work",
      "- Write applications that get read",
      "- Prepare for interviews without memorizing puzzles",
    ],
    chapters: [
      {
        title: "Your portfolio",
        lessons: [
          {
            title: "Two good projects beat ten",
            body: [
              "Reviewers spend a few minutes on your portfolio. Make those minutes easy.",
              "- A live link that works",
              "- A short readme that says what it does and why",
              "- One decision you made and what you would change",
              "Finish something small. A complete project says more than an ambitious half.",
            ],
            quiz: [
              {
                text: "What helps a reviewer most?",
                answers: [
                  ["A working live demo", true, "They can see the result right away."],
                  ["A clear readme", true, "It explains your thinking."],
                  ["A long list of unfinished repos", false, "It hides your best work."],
                ],
              },
            ],
          },
          {
            title: "Writing about your work",
            body: [
              "Describe the problem first, then what you did, then the result. Technology comes last.",
              "\"Cut page load from four seconds to one\" is stronger than \"Used React and Redis\".",
            ],
          },
        ],
      },
      {
        title: "Applying and interviewing",
        lessons: [
          {
            title: "Applications that get read",
            body: [
              "Ten tailored applications beat a hundred identical ones. Read the listing, pick the two points that match you best and lead with those.",
              "Apply even if you meet only part of the list. It describes an ideal, not a minimum.",
            ],
          },
          {
            title: "Preparing for the interview",
            body: [
              "Prepare three stories: a bug you tracked down, a decision you changed your mind about, and something you built with others.",
              "In a coding task, think out loud. Interviewers want to know what working with you is like.",
            ],
          },
        ],
      },
    ],
    reviews: [
      [5, "Honest and encouraging. I rewrote my readmes the same day."],
      [4, "Short, but every lesson has something you can use."],
      [5, "The three stories tip helped me in my very next interview."],
    ],
  },
];
