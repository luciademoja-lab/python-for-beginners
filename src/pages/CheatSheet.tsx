import './CheatSheet.css';

const sections = [
  {
    title: '🖨️ Output & Input',
    color: '#c77dff',
    items: [
      { label: 'Print text', code: "print('Hello, World!')" },
      { label: 'Print variable', code: "name = 'Ada'\nprint(name)" },
      { label: 'Print multiple values', code: "print('Age:', 25)" },
      { label: 'f-string formatting', code: "name = 'Ada'\nprint(f'Hello, {name}!')" },
      { label: 'Get user input', code: "name = input('Enter your name: ')" },
    ],
  },
  {
    title: '📦 Variables & Data Types',
    color: '#7b2ff7',
    items: [
      { label: 'String (text)', code: "name = 'Alice'" },
      { label: 'Integer (whole number)', code: 'age = 25' },
      { label: 'Float (decimal)', code: 'height = 1.75' },
      { label: 'Boolean (true/false)', code: 'is_student = True' },
      { label: 'Check the type', code: "print(type(age))  # <class 'int'>" },
      { label: 'Convert types', code: "x = int('42')\ny = str(100)\nz = float('3.14')" },
    ],
  },
  {
    title: '🔢 Numbers & Arithmetic',
    color: '#5a189a',
    items: [
      { label: 'Basic operators', code: 'a + b   # add\na - b   # subtract\na * b   # multiply\na / b   # divide (float)\na // b  # integer divide\na % b   # remainder\na ** b  # power' },
      { label: 'Useful math', code: 'abs(-5)     # → 5\nround(3.7)  # → 4\nmax(1,2,3)  # → 3\nmin(1,2,3)  # → 1' },
    ],
  },
  {
    title: '🧵 Strings',
    color: '#3c096c',
    items: [
      { label: 'Concatenation', code: "full = 'Ada' + ' ' + 'Lovelace'" },
      { label: 'Length', code: "len('hello')  # → 5" },
      { label: 'Upper / Lower', code: "'hello'.upper()  # → 'HELLO'\n'HELLO'.lower()  # → 'hello'" },
      { label: 'Strip whitespace', code: "'  hello  '.strip()  # → 'hello'" },
      { label: 'Replace', code: "'cats and cats'.replace('cats', 'dogs')" },
      { label: 'Split into list', code: "'a,b,c'.split(',')  # → ['a','b','c']" },
      { label: 'Check if contained', code: "'py' in 'python'  # → True" },
      { label: 'Slicing', code: "s = 'hello'\ns[0]    # → 'h'\ns[-1]   # → 'o'\ns[1:4]  # → 'ell'" },
    ],
  },
  {
    title: '📋 Lists',
    color: '#240046',
    items: [
      { label: 'Create', code: "fruits = ['apple', 'banana', 'cherry']" },
      { label: 'Access', code: "fruits[0]   # → 'apple'\nfruits[-1]  # → 'cherry'" },
      { label: 'Modify', code: "fruits[0] = 'mango'" },
      { label: 'Add items', code: "fruits.append('grape')   # add to end\nfruits.insert(1, 'kiwi') # add at index" },
      { label: 'Remove items', code: "fruits.remove('banana')  # by value\nfruits.pop()             # remove last" },
      { label: 'Length', code: "len(fruits)" },
      { label: 'Sort', code: "fruits.sort()           # alphabetical\nfruits.sort(reverse=True)" },
      { label: 'Check if in list', code: "'apple' in fruits  # → True" },
    ],
  },
  {
    title: '🗂️ Dictionaries',
    color: '#10002b',
    items: [
      { label: 'Create', code: "person = {'name': 'Alice', 'age': 30}" },
      { label: 'Access value', code: "person['name']  # → 'Alice'" },
      { label: 'Add / Update', code: "person['city'] = 'Rome'" },
      { label: 'Delete key', code: "del person['age']" },
      { label: 'Check key exists', code: "'name' in person  # → True" },
      { label: 'All keys / values', code: "person.keys()\nperson.values()\nperson.items()" },
      { label: 'Safe access', code: "person.get('email', 'N/A')" },
    ],
  },
  {
    title: '🔀 Conditions',
    color: '#7b2ff7',
    items: [
      { label: 'if / elif / else', code: "if score >= 90:\n    grade = 'A'\nelif score >= 70:\n    grade = 'B'\nelse:\n    grade = 'C'" },
      { label: 'Comparison operators', code: '==  # equal\n!=  # not equal\n>   # greater than\n<   # less than\n>=  # greater or equal\n<=  # less or equal' },
      { label: 'Logical operators', code: "if age >= 18 and has_id:\n    print('Allowed')\n\nif is_weekend or is_holiday:\n    print('Day off')\n\nif not is_locked:\n    print('Open')" },
    ],
  },
  {
    title: '🔁 Loops',
    color: '#5a189a',
    items: [
      { label: 'for loop over list', code: "for fruit in fruits:\n    print(fruit)" },
      { label: 'for loop with range', code: "for i in range(5):\n    print(i)  # 0,1,2,3,4\n\nfor i in range(1, 6):\n    print(i)  # 1,2,3,4,5" },
      { label: 'while loop', code: "count = 0\nwhile count < 5:\n    print(count)\n    count += 1" },
      { label: 'break & continue', code: "for i in range(10):\n    if i == 5:\n        break      # stop the loop\n    if i % 2 == 0:\n        continue   # skip this iteration\n    print(i)" },
    ],
  },
  {
    title: '🔧 Functions',
    color: '#3c096c',
    items: [
      { label: 'Define & call', code: "def greet(name):\n    return f'Hello, {name}!'\n\nprint(greet('Alice'))" },
      { label: 'Default arguments', code: "def greet(name='World'):\n    return f'Hello, {name}!'\n\ngreet()         # → 'Hello, World!'\ngreet('Alice')  # → 'Hello, Alice!'" },
      { label: 'Multiple return values', code: "def min_max(lst):\n    return min(lst), max(lst)\n\nlo, hi = min_max([3,1,5])" },
    ],
  },
  {
    title: '⚠️ Error Handling',
    color: '#7b2ff7',
    items: [
      { label: 'try / except', code: "try:\n    result = 10 / 0\nexcept ZeroDivisionError:\n    print('Cannot divide by zero!')" },
      { label: 'Multiple exceptions', code: "try:\n    x = int(input())\nexcept ValueError:\n    print('Not a number!')\nexcept Exception as e:\n    print(f'Error: {e}')" },
      { label: 'finally', code: "try:\n    f = open('file.txt')\nexcept FileNotFoundError:\n    print('File not found')\nfinally:\n    print('Always runs')" },
    ],
  },
  {
    title: '🏛️ Classes & Objects',
    color: '#5a189a',
    items: [
      { label: 'Define a class', code: "class Dog:\n    def __init__(self, name, breed):\n        self.name = name\n        self.breed = breed\n\n    def bark(self):\n        return f'{self.name} says: Woof!'" },
      { label: 'Create & use an object', code: "my_dog = Dog('Rex', 'Labrador')\nprint(my_dog.name)   # → 'Rex'\nprint(my_dog.bark()) # → 'Rex says: Woof!'" },
    ],
  },
  {
    title: '📁 File I/O',
    color: '#3c096c',
    items: [
      { label: 'Write to file', code: "with open('notes.txt', 'w') as f:\n    f.write('Hello, file!')" },
      { label: 'Read from file', code: "with open('notes.txt', 'r') as f:\n    content = f.read()\nprint(content)" },
      { label: 'Read lines', code: "with open('notes.txt') as f:\n    for line in f:\n        print(line.strip())" },
    ],
  },
  {
    title: '🐛 Common Errors',
    color: '#7b2ff7',
    items: [
      { label: 'SyntaxError', code: "# Missing colon\nif x > 5  # ← SyntaxError\n    print(x)" },
      { label: 'NameError', code: "# Using a variable before defining it\nprint(score)  # ← NameError" },
      { label: 'TypeError', code: "# Wrong data type\n'hello' + 5  # ← TypeError" },
      { label: 'IndexError', code: "# List index out of range\nlst = [1, 2]\nlst[5]  # ← IndexError" },
      { label: 'KeyError', code: "# Key not in dict\nd = {'a': 1}\nd['b']  # ← KeyError — use d.get('b')" },
      { label: 'ZeroDivisionError', code: "10 / 0  # ← ZeroDivisionError" },
    ],
  },
];

const CheatSheet = () => {
  return (
    <div className="cheatsheet-page">
      <div className="cheatsheet-hero">
        <h1>🐍 Python Cheat Sheet</h1>
        <p>Everything you need in one place — your always-open reference guide.</p>
      </div>

      <div className="cheatsheet-grid">
        {sections.map((section, idx) => (
          <div key={idx} className="cheat-card glass-panel">
            <div
              className="cheat-card-header"
              style={{ borderLeft: `4px solid var(--primary-hover)` }}
            >
              <h2>{section.title}</h2>
            </div>
            <div className="cheat-items">
              {section.items.map((item, iIdx) => (
                <div key={iIdx} className="cheat-item">
                  <span className="cheat-label">{item.label}</span>
                  <pre className="cheat-code">{item.code}</pre>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CheatSheet;
