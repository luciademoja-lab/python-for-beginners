// src/data/exercises.ts
interface Exercise {
  id: string; // unique id "M1E1"
  title: string;
  description: string;
  starterCode: string;
  hint: string;
  expectedOutput: string;
}

interface Module {
  id: string; // e.g. "M1"
  title: string;
  description: string;
  exercises: Exercise[];
}

export const modules: Module[] = [
  // PART 1 – QUICK START
  {
    id: "M1",
    title: "Quick Start",
    description: "First steps with Python – print, input and your first program.",
    exercises: [
      {
        id: "M1E1",
        title: "Print Hello World",
        description: "Write a program that prints \"Hello, World!\" to the console.",
        starterCode: "print('')",
        hint: "Use the print function with the string Hello, World! inside quotes.",
        expectedOutput: "Hello, World!"
      },
      {
        id: "M1E2",
        title: "Personalized Greeting",
        description: "Ask the user for their name and greet them.",
        starterCode: "name = input('Enter your name: ')\nprint(f'Hello, {name}!')",
        hint: "Use input() to read a string and an f‑string to format the output.",
        expectedOutput: "Hello, <any name>!"
      }
      // 8 more exercises would go here (omitted for brevity)
    ]
  },
  // PART 2 – CORE BASICS – VARIABLES & DATA TYPES
  {
    id: "M2",
    title: "Variables & Data Types",
    description: "Understanding Python basics – strings, integers, floats and booleans.",
    exercises: [
      {
        id: "M2E1",
        title: "Swap Two Numbers",
        description: "Swap the values of two variables without using a third variable.",
        starterCode: "a = 5\nb = 10\n# swap\na, b = b, a\nprint(a, b)",
        hint: "Python allows tuple unpacking for swapping.",
        expectedOutput: "10 5"
      }
      // 9 more exercises would go here
    ]
  },
  // PART 2 – CORE BASICS – NUMBERS & STRINGS
  {
    id: "M3",
    title: "Numbers & Strings",
    description: "Arithmetic, string concatenation and f‑strings.",
    exercises: [
      {
        id: "M3E1",
        title: "Simple Calculator",
        description: "Read two numbers and print their sum.",
        starterCode: "a = int(input('First: '))\nb = int(input('Second: '))\nprint(a + b)",
        hint: "Convert input strings to int before adding.",
        expectedOutput: "<sum>"
      }
      // Additional exercises omitted
    ]
  },
  // PART 2 – CORE BASICS – LISTS, TUPLES & DICTS
  {
    id: "M4",
    title: "Collections",
    description: "Lists, tuples and dictionaries basics.",
    exercises: [
      {
        id: "M4E1",
        title: "List Length",
        description: "Create a list of three items and print its length.",
        starterCode: "my_list = [1, 2, 3]\nprint(len(my_list))",
        hint: "Use the len() function.",
        expectedOutput: "3"
      }
    ]
  },
  // PART 2 – CORE BASICS – CONDITIONS
  {
    id: "M5",
    title: "Conditions & Logic",
    description: "If‑elif‑else statements and logical operators.",
    exercises: [
      {
        id: "M5E1",
        title: "Even or Odd",
        description: "Ask for a number and print whether it is even or odd.",
        starterCode: "num = int(input('Number: '))\nif num % 2 == 0:\n    print('Even')\nelse:\n    print('Odd')",
        hint: "Use the modulo operator %.",
        expectedOutput: "Even" // or "Odd" depending on input
      }
    ]
  },
  // PART 2 – CORE BASICS – LOOPS
  {
    id: "M6",
    title: "Loops",
    description: "For‑loops and while‑loops.",
    exercises: [
      {
        id: "M6E1",
        title: "Print 1‑10",
        description: "Use a for‑loop to print numbers from 1 to 10 inclusive.",
        starterCode: "for i in range(1, 11):\n    print(i)",
        hint: "range(start, stop) stops *before* stop.",
        expectedOutput: "1\n2\n3\n4\n5\n6\n7\n8\n9\n10"
      }
    ]
  },
  // PART 3 – FUNCTIONS
  {
    id: "M7",
    title: "Functions",
    description: "Define and call functions, parameters, return values.",
    exercises: [
      {
        id: "M7E1",
        title: "Greet Function",
        description: "Write a function greet(name) that returns \"Hello, name!\" and call it.",
        starterCode: "def greet(name):\n    # TODO\n    return ''\n\nprint(greet('Alice'))",
        hint: "Return an f‑string.",
        expectedOutput: "Hello, Alice!"
      }
    ]
  },
  // PART 4 – PROJECTS (example of a mini‑project)
  {
    id: "M8",
    title: "Smart Calculator (Project)",
    description: "Combine variables, input, conditionals and functions to build a calculator.",
    exercises: [
      {
        id: "M8E1",
        title: "Calculator – Add/Subtract",
        description: "Ask for two numbers and an operator (+ or -) then print the result.",
        starterCode: "a = int(input('First: '))\nb = int(input('Second: '))\nop = input('Operator (+ or -): ')\n# TODO compute result\nprint(result)",
        hint: "Use if/elif to choose operation.",
        expectedOutput: "<result>"
      }
    ]
  },
  // PART 5 – OOP
  {
    id: "M9",
    title: "Object‑Oriented Programming",
    description: "Classes, objects and methods.",
    exercises: [
      {
        id: "M9E1",
        title: "BankAccount Class",
        description: "Define a BankAccount class with deposit and withdraw methods.",
        starterCode: "class BankAccount:\n    def __init__(self, balance=0):\n        self.balance = balance\n    def deposit(self, amount):\n        # TODO\n        pass\n    def withdraw(self, amount):\n        # TODO\n        pass\n\nacc = BankAccount(100)\nacc.deposit(50)\nprint(acc.balance)",
        hint: "Update self.balance inside each method.",
        expectedOutput: "150"
      }
    ]
  },
  // PART 6 – LIBRARIES & FILES (example)
  {
    id: "M10",
    title: "Libraries & Files",
    description: "Using os, requests, pandas and file I/O.",
    exercises: [
      {
        id: "M10E1",
        title: "Read & Write Text File",
        description: "Write a string to a file and then read it back.",
        starterCode: "with open('tmp.txt', 'w') as f:\n    f.write('Hello')\n\nwith open('tmp.txt') as f:\n    content = f.read()\nprint(content)",
        hint: "Use the with statement for safe file handling.",
        expectedOutput: "Hello"
      }
    ]
  }
];
