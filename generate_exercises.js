const fs = require('fs');
const path = require('path');

const modules = [
  { title: "Basics & Variables", desc: "Learn the fundamentals of Python." },
  { title: "Control Flow", desc: "If statements and logical operators." },
  { title: "Loops", desc: "For loops and while loops." },
  { title: "Functions", desc: "Defining and calling functions." },
  { title: "Lists & Tuples", desc: "Working with ordered collections." },
  { title: "Dictionaries", desc: "Key-value pairs." },
  { title: "Strings", desc: "String manipulation and formatting." },
  { title: "Error Handling", desc: "Try, except, and exceptions." },
  { title: "Classes & Objects", desc: "Object-Oriented Programming." },
  { title: "Algorithms Basics", desc: "Simple sorting and searching." }
];

let exercises = [];
let idCounter = 1;

for (let m = 0; m < modules.length; m++) {
  let moduleExercises = [];
  for (let e = 1; e <= 10; e++) {
    const isFirst = m === 0 && e === 1;
    let title, description, codeTemplate, expectedOutput, hint;
    
    if (isFirst) {
      title = "Greet the World";
      description = "Write a function `greet(name)` that takes a name as a parameter and returns a greeting string like 'Hello, [name]!'.";
      codeTemplate = "def greet(name):\n    # Write your code here\n    pass\n\nprint(greet('World'))";
      expectedOutput = "Hello, World!";
      hint = "Use the `+` operator or an f-string to combine strings.";
    } else {
      title = `${modules[m].title} - Exercise ${e}`;
      description = `Practice ${modules[m].title.toLowerCase()}. Write a function \`solve()\` that returns ${m * 10 + e}.`;
      codeTemplate = "def solve():\n    # Write your code here\n    pass\n\nprint(solve())";
      expectedOutput = `${m * 10 + e}`;
      hint = `Return the number ${m * 10 + e}.`;
    }
    
    moduleExercises.push({
      id: idCounter++,
      title,
      description,
      example: isFirst ? "greet('Alice') # Returns: 'Hello, Alice!'" : `solve() # Returns: ${m * 10 + e}`,
      codeTemplate,
      expectedOutput,
      hint
    });
  }
  
  exercises.push({
    id: m + 1,
    title: modules[m].title,
    description: modules[m].desc,
    exercises: moduleExercises
  });
}

const fileContent = `export interface Exercise {
  id: number;
  title: string;
  description: string;
  example: string;
  codeTemplate: string;
  expectedOutput: string;
  hint: string;
}

export interface Module {
  id: number;
  title: string;
  description: string;
  exercises: Exercise[];
}

export const CURRICULUM: Module[] = ${JSON.stringify(exercises, null, 2)};
`;

fs.writeFileSync(path.join(__dirname, 'src', 'data', 'exercises.ts'), fileContent);
console.log('Exercises generated successfully.');
