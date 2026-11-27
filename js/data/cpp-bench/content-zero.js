const TRACK_ZERO = { id: 'zero', name: 'C++ from Zero', level: 'Beginner', parts: [
 { name: 'Getting started', topics: [
  { id: 'start', title: 'Start here: how this bench works',
    plain: `Pick a topic on the left. Every example is a complete C++ program, and the output under it is the <b>real output</b>, recorded by compiling it with Microsoft's C++ compiler (MSVC, the one inside Visual Studio) in C++20 mode.`,
    think: `This is a workbook with the answers already checked by a real compiler. You read, you predict, you compare. When you want to experiment, you copy the program into Visual Studio and run it yourself.`,
    body: `<h2>What each button does</h2>
<ul>
<li><b>Run</b> on an example puts it in the workbench on the right and shows its recorded output.</li>
<li>If you <b>edit</b> the code, this page cannot compile it. You can ask Claude to trace it (a careful prediction, not a real compiler), or copy it and build it on your machine.</li>
<li><b>Predict</b> questions ask you to type exactly what a program prints. Your answer is checked against the real output.</li>
<li><b>Write</b> questions ask you to write a program. Claude reviews your code against the task, and you can always compare with the model answer and its real output.</li>
</ul>
<h2>Building a program on your own machine</h2>
<p>Open <b>Developer Command Prompt for VS 2022</b> from the Start menu, save the program as <code>main.cpp</code>, and run:</p>
<div class="tbl-wrap"><table class="t"><tr><th>Step</th><th>Command</th></tr>
<tr><td>Compile and link</td><td><code>cl /EHsc /std:c++20 main.cpp</code></td></tr>
<tr><td>Run</td><td><code>main.exe</code></td></tr>
<tr><td>Show more warnings</td><td><code>cl /EHsc /std:c++20 /W4 main.cpp</code></td></tr></table></div>
<p>In Visual Studio itself: <b>File, New, Project, Console App</b>, paste the code over the generated file, and press <b>Ctrl+F5</b>. Set the language standard to C++20 under <b>Project, Properties, C/C++, Language</b>.</p>`,
    examples: [
      { t: 'A complete program', id: 'start-ex1', code: String.raw`
#include <iostream>

int main() {
    std::cout << "The bench is ready.\n";
    std::cout << "2 + 3 = " << 2 + 3 << "\n";
}`, expect: 'Two lines. <code>2 + 3</code> is calculated before it is printed.' },
      { t: 'Programs can read input', id: 'start-ex2', stdin: 'Asha', code: String.raw`
#include <iostream>
#include <string>

int main() {
    std::string name;
    std::cin >> name;
    std::cout << "Hello, " << name << "!\n";
}`, expect: 'When a program reads input, the lesson shows the input it was given. Here it was <code>Asha</code>.' }
    ],
    tips: [`Type the examples yourself in Visual Studio at least once per topic. Your fingers learn the punctuation of C++ faster than your eyes do.`],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'start-p1', code: String.raw`
#include <iostream>

int main() {
    std::cout << "Line one\n";
    std::cout << "Line two\n";
}` },
      { lv: 'e', kind: 'write', q: 'Write a program that prints exactly <code>I am learning C++</code> on one line.', id: 'start-p2', code: String.raw`
#include <iostream>

int main() {
    std::cout << "I am learning C++\n";
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'start-p3', code: String.raw`
#include <iostream>

int main() {
    std::cout << "10 * 4 = " << 10 * 4 << "\n";
    std::cout << "10 - 4 = " << 10 - 4 << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Print three lines: <code>Red</code>, <code>Green</code>, <code>Blue</code>, using a single <code>std::cout</code> statement.', hint: 'You can chain many <code>&lt;&lt;</code> in one statement and put <code>\\n</code> inside the text.', id: 'start-p4', code: String.raw`
#include <iostream>

int main() {
    std::cout << "Red\n" << "Green\n" << "Blue\n";
}` },
      { lv: 'a', kind: 'write', q: 'Print <code>Seconds in a day: 86400</code>, letting the program calculate 24 * 60 * 60.', id: 'start-p5', code: String.raw`
#include <iostream>

int main() {
    std::cout << "Seconds in a day: " << 24 * 60 * 60 << "\n";
}` },
      { lv: 'a', kind: 'think', q: 'Why can this page show the output of an unchanged example, but not of code you edited?', answer: 'The outputs were recorded ahead of time by compiling each example with MSVC. A web page has no C++ compiler, so changed code has to be compiled on your machine (or traced by Claude, which is a prediction, not a run).' },
      { lv: 'h', kind: 'write', q: 'Read one word from input and print it twice on one line with a space between, then a newline. For input <code>echo</code> the output is <code>echo echo</code>.', id: 'start-p7', stdin: 'echo', code: String.raw`
#include <iostream>
#include <string>

int main() {
    std::string word;
    std::cin >> word;
    std::cout << word << " " << word << "\n";
}` },
      { lv: 'h', kind: 'think', q: 'What two commands build and run <code>main.cpp</code> from the Developer Command Prompt?', answer: '<code>cl /EHsc /std:c++20 main.cpp</code> to compile and link, then <code>main.exe</code> to run it.' }
    ] },

  { id: 'hello', title: 'Your first program, line by line',
    plain: `A C++ program is text in a <b>source file</b> (<code>main.cpp</code>). The <b>compiler</b> turns it into machine code, the <b>linker</b> joins that with the libraries it uses, and you get an <code>.exe</code>. Running starts at the function <code>main</code>.`,
    think: `Writing C++ is like writing a recipe in English for a cook who only reads French. The compiler is the translator. If one word is wrong, the translator refuses the whole page and tells you the line number.`,
    syntax: String.raw`#include <iostream>        // bring in the input/output library

int main() {               // the program starts here
    std::cout << "text";   // send text to the screen
    return 0;              // 0 means "finished without errors"
}`,
    body: `<ul>
<li><code>#include &lt;iostream&gt;</code> copies in the declarations for <code>std::cout</code> and <code>std::cin</code>. Lines starting with <code>#</code> are handled by the <b>preprocessor</b> before compiling.</li>
<li><code>int main()</code> is the entry point. It returns an <code>int</code> to the operating system. You may leave out <code>return 0;</code> in <code>main</code> only; it is added for you.</li>
<li><code>std::</code> means "from the standard library". <code>cout</code> lives in the namespace <code>std</code>.</li>
<li>Every statement ends with a semicolon. Braces <code>{ }</code> group statements into a block.</li>
<li><code>//</code> starts a comment to the end of the line; <code>/* ... */</code> can span lines.</li>
</ul>
<h2>From text to running program</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Stage</th><th>Input</th><th>Output</th><th>Typical error</th></tr>
<tr><td>Preprocessor</td><td>main.cpp</td><td>one big expanded text</td><td>cannot open include file</td></tr>
<tr><td>Compiler</td><td>expanded text</td><td>main.obj (machine code)</td><td>syntax error, type mismatch</td></tr>
<tr><td>Linker</td><td>.obj files + libraries</td><td>main.exe</td><td>unresolved external symbol</td></tr>
<tr><td>Run</td><td>main.exe</td><td>what you see</td><td>crash, wrong answer</td></tr></table></div>
<p>If you know C#: there is no virtual machine and no garbage collector. The .exe is native machine code, and you are responsible for many things the .NET runtime did for you.</p>`,
    examples: [
      { t: 'Hello, world', id: 'hello-ex1', code: String.raw`
#include <iostream>

int main() {
    std::cout << "Hello, world!\n";
    return 0;
}` },
      { t: 'Chaining output and using endl', id: 'hello-ex2', code: String.raw`
#include <iostream>

int main() {
    std::cout << "Name: " << "Ravi" << "\n";
    std::cout << "Age: " << 31 << std::endl;   // endl = newline + flush
    // This line is a comment and does nothing.
}`, expect: '<code>std::endl</code> also forces the output to be written right away, which is slower. Prefer <code>"\\n"</code> unless you need the flush.' },
      { t: 'A missing semicolon (does not compile)', id: 'hello-ex3-cerr', code: String.raw`
#include <iostream>

int main() {
    std::cout << "Hello"
    std::cout << " again\n";
}`, expect: 'The compiler reports the error on the line <b>after</b> the missing semicolon, because that is where it noticed something was wrong.' }
    ],
    warn: [`Forgetting <code>std::</code> gives "'cout': undeclared identifier". Many tutorials write <code>using namespace std;</code> at the top to avoid typing it. That is fine in tiny programs, but never put it in a header file, because it leaks into every file that includes it.`],
    tips: [`Read compiler errors from the <b>first</b> one. Later errors are often side effects of the first.`],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'hello-p1', code: String.raw`
#include <iostream>

int main() {
    std::cout << "A";
    std::cout << "B\n";
    std::cout << "C\n";
}` },
      { lv: 'e', kind: 'write', q: 'Print your name on the first line and your city on the second. Use exactly <code>Name: Priya</code> and <code>City: Pune</code>.', id: 'hello-p2', code: String.raw`
#include <iostream>

int main() {
    std::cout << "Name: Priya\n";
    std::cout << "City: Pune\n";
}` },
      { lv: 'i', kind: 'predict', q: 'Comments are ignored. What does this print?', id: 'hello-p3', code: String.raw`
#include <iostream>

int main() {
    // std::cout << "one\n";
    std::cout << "two\n";
    /* std::cout << "three\n"; */
    std::cout << "four\n";
}` },
      { lv: 'i', kind: 'think', q: 'Your program compiles, but the linker says <code>unresolved external symbol</code>. Which stage failed and what does it usually mean?', answer: 'The link stage. A function was declared (so the compiler was happy) but its definition was never found in any .obj file or library: you forgot to define it, or forgot to compile and link the .cpp file that defines it.' },
      { lv: 'a', kind: 'write', q: 'Print this box exactly, using one <code>std::cout</code> per line:<br><code>+---+</code><br><code>| C |</code><br><code>+---+</code>', id: 'hello-p5', code: String.raw`
#include <iostream>

int main() {
    std::cout << "+---+\n";
    std::cout << "| C |\n";
    std::cout << "+---+\n";
}` },
      { lv: 'a', kind: 'predict', q: 'What does this print? Watch the spaces.', id: 'hello-p6', code: String.raw`
#include <iostream>

int main() {
    std::cout << 1 << 2 << 3 << "\n";
    std::cout << 1 << " " << 2 << " " << 3 << "\n";
}` },
      { lv: 'h', kind: 'write', q: 'Print a line containing a double quote and a backslash, exactly: <code>He said "C:\\temp" is full</code>', hint: 'Inside a string, write <code>\\"</code> for a quote and <code>\\\\</code> for a backslash.', id: 'hello-p7', code: String.raw`
#include <iostream>

int main() {
    std::cout << "He said \"C:\\temp\" is full\n";
}` },
      { lv: 'h', kind: 'think', q: 'Why does <code>main</code> return an <code>int</code>, and who reads it?', answer: 'The operating system (or the script that started the program) reads it as the exit code. 0 means success; any other value signals an error. In a batch file you can read it as <code>%ERRORLEVEL%</code>.' }
    ] },

  { id: 'words', title: 'Words you will meet',
    plain: `C++ has its own vocabulary. You do not need to memorise this table now. Come back when a lesson uses a word you do not recognise.`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Word</th><th>Meaning in plain words</th></tr>
<tr><td>Source file</td><td>A <code>.cpp</code> text file with your code</td></tr>
<tr><td>Header</td><td>A <code>.h</code> or library file you <code>#include</code> to get declarations</td></tr>
<tr><td>Compiler</td><td>Turns one source file into machine code (an object file)</td></tr>
<tr><td>Linker</td><td>Joins object files and libraries into one executable</td></tr>
<tr><td>Statement</td><td>One instruction, ending with a semicolon</td></tr>
<tr><td>Expression</td><td>Anything that produces a value: <code>a + 2</code>, <code>f(x)</code></td></tr>
<tr><td>Type</td><td>What kind of value: <code>int</code>, <code>double</code>, <code>std::string</code></td></tr>
<tr><td>Variable</td><td>A named piece of memory that holds a value of one type</td></tr>
<tr><td>Object</td><td>Any value stored in memory. In C++ even an <code>int</code> is an object</td></tr>
<tr><td>Declaration</td><td>Tells the compiler a name exists and its type</td></tr>
<tr><td>Definition</td><td>Actually creates it (allocates the variable, gives the function body)</td></tr>
<tr><td>Function</td><td>A named block of code you can call with arguments</td></tr>
<tr><td>Reference</td><td>Another name for an existing object (<code>int&amp;</code>)</td></tr>
<tr><td>Pointer</td><td>A variable holding the address of an object (<code>int*</code>)</td></tr>
<tr><td>Scope</td><td>The region of code where a name can be used, usually a <code>{ }</code> block</td></tr>
<tr><td>Lifetime</td><td>When an object exists, from creation to destruction</td></tr>
<tr><td>Stack</td><td>Fast memory for local variables, freed automatically at the end of the block</td></tr>
<tr><td>Heap (free store)</td><td>Memory you request with <code>new</code> and must give back</td></tr>
<tr><td>Class / struct</td><td>A type you design, bundling data and functions</td></tr>
<tr><td>Namespace</td><td>A named group that avoids name clashes, like <code>std</code></td></tr>
<tr><td>STL</td><td>The standard library's containers and algorithms (<code>vector</code>, <code>sort</code>…)</td></tr>
<tr><td>Undefined behaviour (UB)</td><td>Code the language gives no meaning to. It may seem to work, crash, or do anything</td></tr>
<tr><td>const</td><td>"Cannot be changed through this name"</td></tr></table></div>`,
    examples: [
      { t: 'Many of these words in one program', id: 'words-ex1', code: String.raw`
#include <iostream>
#include <string>

int square(int n) {          // function definition
    return n * n;            // statement with an expression
}

int main() {
    int count = 3;           // variable of type int
    const std::string label = "squared";  // const object
    int& alias = count;      // reference: another name for count
    alias = 4;               // changes count
    std::cout << count << " " << label << " is " << square(count) << "\n";
}` }
    ],
    practice: [
      { lv: 'e', kind: 'think', q: 'What is the difference between a declaration and a definition?', answer: 'A declaration says a name exists and gives its type (<code>int add(int, int);</code>). A definition creates it: the variable gets memory, or the function gets its body. Everything can be declared many times but defined only once.' },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'words-p2', code: String.raw`
#include <iostream>

int main() {
    int a = 5;
    int& b = a;
    b = 9;
    std::cout << a << "\n";
}` },
      { lv: 'i', kind: 'think', q: 'Which stage reports "syntax error" and which reports "unresolved external symbol"?', answer: 'The compiler reports syntax errors. The linker reports unresolved external symbols.' },
      { lv: 'i', kind: 'write', q: 'Write a function <code>twice(int n)</code> that returns <code>2 * n</code>, and print <code>twice(21)</code>. Output: <code>42</code>.', id: 'words-p4', code: String.raw`
#include <iostream>

int twice(int n) {
    return 2 * n;
}

int main() {
    std::cout << twice(21) << "\n";
}` },
      { lv: 'a', kind: 'think', q: 'A program with undefined behaviour printed the right answer on your machine. Is it correct?', answer: 'No. Undefined behaviour means the language promises nothing. A different compiler, optimisation level, or even an unrelated code change can make it crash or print garbage.' },
      { lv: 'a', kind: 'predict', q: 'What does this print?', id: 'words-p6', code: String.raw`
#include <iostream>

int main() {
    int x = 2;
    {
        int x = 10;   // a different variable in an inner scope
        std::cout << x << "\n";
    }
    std::cout << x << "\n";
}` },
      { lv: 'h', kind: 'write', q: 'Declare a <code>const int days = 7;</code> and a reference <code>const int&amp; d = days;</code>. Print <code>7 7</code> using both names on one line.', id: 'words-p7', code: String.raw`
#include <iostream>

int main() {
    const int days = 7;
    const int& d = days;
    std::cout << days << " " << d << "\n";
}` },
      { lv: 'h', kind: 'think', q: 'Stack or heap: where does a local <code>int</code> inside a function live, and when is it freed?', answer: 'On the stack. It is freed automatically when execution leaves the block where it was declared.' }
    ] }
 ]},
 { name: 'The basics', topics: [
  { id: 'variables', title: 'Variables and types',
    plain: `A <b>variable</b> is a named box that holds one value of one <b>type</b>. The type is fixed when you declare it: an <code>int</code> box can never hold text.`,
    think: `Labelled storage jars. A jar labelled "rice" only takes rice. You can change how much rice is in it, but not turn it into a jar of oil.`,
    syntax: String.raw`type name = value;      // copy initialization
type name{value};       // brace initialization (preferred)
auto name = value;      // let the compiler deduce the type
const type name{value}; // cannot be changed later`,
    body: `<h2>The everyday types</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Type</th><th>Holds</th><th>Example</th><th>Size on MSVC x64</th></tr>
<tr><td><code>int</code></td><td>whole numbers, about ±2.1 billion</td><td><code>42</code></td><td>4 bytes</td></tr>
<tr><td><code>long long</code></td><td>bigger whole numbers</td><td><code>9000000000LL</code></td><td>8 bytes</td></tr>
<tr><td><code>double</code></td><td>decimals, about 15 digits</td><td><code>3.14</code></td><td>8 bytes</td></tr>
<tr><td><code>float</code></td><td>decimals, about 7 digits</td><td><code>3.14f</code></td><td>4 bytes</td></tr>
<tr><td><code>bool</code></td><td><code>true</code> or <code>false</code></td><td><code>true</code></td><td>1 byte</td></tr>
<tr><td><code>char</code></td><td>one character (one byte)</td><td><code>'A'</code></td><td>1 byte</td></tr>
<tr><td><code>std::string</code></td><td>text of any length</td><td><code>"Chennai"</code></td><td>varies</td></tr></table></div>
<p>Unlike C#, a local variable that you do not initialise holds <b>garbage</b>, and reading it is undefined behaviour. Always give a starting value.</p>
<p><b>Brace initialization</b> <code>int n{3.7};</code> refuses to compile because 3.7 would be silently cut to 3. This "narrowing" check is the main reason to prefer braces.</p>`,
    examples: [
      { t: 'Declaring and printing variables', id: 'variables-ex1', code: String.raw`
#include <iostream>
#include <string>

int main() {
    int age{31};
    double height = 1.72;
    bool active = true;
    char grade = 'B';
    std::string city{"Chennai"};

    std::cout << age << " " << height << " " << active << " " << grade << " " << city << "\n";
    std::cout << std::boolalpha << active << "\n";
}`, expect: '<code>bool</code> prints as <code>1</code> unless you send <code>std::boolalpha</code> first.' },
      { t: 'auto picks the type from the value', id: 'variables-ex2', code: String.raw`
#include <iostream>
#include <string>

int main() {
    auto count = 10;        // int
    auto price = 99.5;      // double
    auto name = std::string{"Meena"};
    count = count + 5;
    std::cout << name << " bought " << count << " items at " << price << "\n";
}` },
      { t: 'Narrowing is caught by braces (does not compile)', id: 'variables-ex3-cerr', code: String.raw`
int main() {
    double d = 7.9;
    int a = d;      // allowed: silently becomes 7 (a warning at most)
    int b{d};       // error: narrowing conversion
    return a + b;
}` },
      { t: 'Integer overflow is a real limit', id: 'variables-ex4', code: String.raw`
#include <iostream>
#include <limits>

int main() {
    std::cout << "int max:       " << std::numeric_limits<int>::max() << "\n";
    std::cout << "long long max: " << std::numeric_limits<long long>::max() << "\n";
    long long big = 3000000000LL;
    std::cout << big << "\n";
}`, expect: 'Going past the <code>int</code> maximum is undefined behaviour for signed numbers. Use <code>long long</code> when values can exceed about 2 billion.' }
    ],
    warn: [`<code>int total;</code> without a value is not zero. Reading it before assigning is undefined behaviour. Write <code>int total{};</code> (empty braces give zero) or <code>int total = 0;</code>.`],
    tips: [`Name variables for what they mean: <code>price_with_tax</code> beats <code>p2</code>. C++ is case-sensitive: <code>Total</code> and <code>total</code> are different names.`],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'variables-p1', code: String.raw`
#include <iostream>

int main() {
    int a = 4;
    int b = a;
    a = 10;
    std::cout << a << " " << b << "\n";
}` },
      { lv: 'e', kind: 'write', q: 'Create variables <code>name</code> ("Karthik"), <code>age</code> (28) and <code>salary</code> (55000.5) and print <code>Karthik 28 55000.5</code>.', id: 'variables-p2', code: String.raw`
#include <iostream>
#include <string>

int main() {
    std::string name = "Karthik";
    int age = 28;
    double salary = 55000.5;
    std::cout << name << " " << age << " " << salary << "\n";
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'variables-p3', code: String.raw`
#include <iostream>

int main() {
    bool ok = 5 > 3;
    std::cout << ok << "\n";
    std::cout << std::boolalpha << ok << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Swap the values of two ints <code>x = 3</code> and <code>y = 8</code> using a third variable, then print <code>8 3</code>.', id: 'variables-p4', code: String.raw`
#include <iostream>

int main() {
    int x = 3, y = 8;
    int tmp = x;
    x = y;
    y = tmp;
    std::cout << x << " " << y << "\n";
}` },
      { lv: 'a', kind: 'predict', q: 'Assigning a <code>double</code> to an <code>int</code> drops the fraction. What does this print?', id: 'variables-p5', code: String.raw`
#include <iostream>

int main() {
    double price = 9.99;
    int whole = static_cast<int>(price);
    std::cout << whole << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'The population of India is about 1430000000 and of China about 1410000000. Store both and print their sum: <code>2840000000</code>.', hint: 'The sum does not fit in an <code>int</code>.', id: 'variables-p6', code: String.raw`
#include <iostream>

int main() {
    long long india = 1430000000LL;
    long long china = 1410000000LL;
    std::cout << india + china << "\n";
}` },
      { lv: 'h', kind: 'think', q: 'Why does <code>int n{2.5};</code> fail to compile, while <code>int n = 2.5;</code> compiles?', answer: 'Brace initialization forbids narrowing conversions, where information would be lost (2.5 becomes 2). Copy initialization with <code>=</code> allows it for compatibility with C, at most with a warning.' },
      { lv: 'h', kind: 'write', q: 'Print the value of <code>int{}</code>, <code>double{}</code> and <code>bool{}</code> on one line, separated by spaces: <code>0 0 0</code>.', id: 'variables-p8', code: String.raw`
#include <iostream>

int main() {
    std::cout << int{} << " " << double{} << " " << bool{} << "\n";
}` }
    ] },

  { id: 'io', title: 'Input and output: cout, cin and format',
    plain: `<code>std::cout &lt;&lt;</code> sends values to the screen. <code>std::cin &gt;&gt;</code> reads values typed by the user, separated by spaces or newlines. <code>std::format</code> (C++20) builds text with <code>{}</code> placeholders, like C#'s string interpolation.`,
    think: `<code>cout</code> is a conveyor belt out of the factory and <code>&lt;&lt;</code> puts boxes on it. <code>cin</code> is the belt coming in, and <code>&gt;&gt;</code> takes the next box off it into your variable.`,
    syntax: String.raw`std::cout << value1 << value2 << "\n";
std::cin >> variable1 >> variable2;      // reads words/numbers
std::getline(std::cin, line);            // reads a whole line
std::cout << std::format("{} is {}\n", name, age);`,
    body: `<ul>
<li><code>cin &gt;&gt;</code> skips spaces and stops at the next space. To read a full line with spaces, use <code>std::getline</code>.</li>
<li>If the input is not a number when you read into an <code>int</code>, <code>cin</code> goes into a failed state and the variable gets 0. Check with <code>if (std::cin &gt;&gt; n)</code>.</li>
<li><code>std::format</code> is in <code>&lt;format&gt;</code>. <code>{:.2f}</code> means two decimals, <code>{:&gt;8}</code> right-aligns in 8 characters, <code>{:05}</code> pads with zeros.</li>
<li>With streams, <code>&lt;iomanip&gt;</code> gives <code>std::setprecision</code>, <code>std::fixed</code> and <code>std::setw</code>.</li>
</ul>`,
    examples: [
      { t: 'Read two numbers and add them', id: 'io-ex1', stdin: '12 30', code: String.raw`
#include <iostream>

int main() {
    int a, b;
    std::cin >> a >> b;
    std::cout << a << " + " << b << " = " << a + b << "\n";
}`, expect: 'Input given: <code>12 30</code>.' },
      { t: 'Reading a whole line', id: 'io-ex2', stdin: 'Asha Rao\n27', code: String.raw`
#include <iostream>
#include <string>

int main() {
    std::string fullName;
    int age;
    std::getline(std::cin, fullName);
    std::cin >> age;
    std::cout << fullName << " is " << age << "\n";
}`, expect: 'Input given: <code>Asha Rao</code> on line 1 and <code>27</code> on line 2. With <code>cin &gt;&gt;</code> the name would stop at the space.' },
      { t: 'std::format for neat output', id: 'io-ex3', code: String.raw`
#include <format>
#include <iostream>
#include <string>

int main() {
    std::string item = "Notebook";
    double price = 3.5;
    int qty = 4;
    std::cout << std::format("{} x {} = {:.2f}\n", qty, item, qty * price);
    std::cout << std::format("[{:>8}] [{:<8}] [{:05}]\n", "right", "left", 42);
}` },
      { t: 'Decimals with iomanip', id: 'io-ex4', code: String.raw`
#include <iomanip>
#include <iostream>

int main() {
    double pi = 3.14159265;
    std::cout << pi << "\n";
    std::cout << std::fixed << std::setprecision(2) << pi << "\n";
    std::cout << std::setw(8) << 42 << "|\n";
}`, expect: 'By default <code>cout</code> shows 6 significant digits. <code>setw</code> applies only to the next value; <code>fixed</code> and <code>setprecision</code> stay in effect.' }
    ],
    warn: [`Mixing <code>cin &gt;&gt; n</code> and then <code>getline</code> reads an <b>empty line</b>, because <code>&gt;&gt;</code> leaves the newline behind. Call <code>std::cin.ignore()</code> or <code>std::cin &gt;&gt; std::ws</code> before <code>getline</code>.`],
    tips: [`Prefer <code>std::format</code> for anything with alignment or decimals. It is easier to read than a chain of <code>&lt;&lt;</code> with manipulators.`],
    practice: [
      { lv: 'e', kind: 'write', q: 'Read one integer and print its double. For input <code>21</code> print <code>42</code>.', id: 'io-p1', stdin: '21', code: String.raw`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    std::cout << n * 2 << "\n";
}` },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'io-p2', code: String.raw`
#include <format>
#include <iostream>

int main() {
    std::cout << std::format("{} + {} = {}\n", 2, 3, 2 + 3);
}` },
      { lv: 'i', kind: 'write', q: 'Read a first name and a last name (input <code>Ravi Kumar</code>) and print <code>Kumar, Ravi</code>.', id: 'io-p3', stdin: 'Ravi Kumar', code: String.raw`
#include <iostream>
#include <string>

int main() {
    std::string first, last;
    std::cin >> first >> last;
    std::cout << last << ", " << first << "\n";
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'io-p4', code: String.raw`
#include <format>
#include <iostream>

int main() {
    std::cout << std::format("{:.1f}|{:.3f}\n", 2.26, 1.0 / 3);
}` },
      { lv: 'a', kind: 'write', q: 'Read three prices (input <code>10.5 3.25 6</code>) and print <code>Total: 19.75</code> with exactly two decimals.', id: 'io-p5', stdin: '10.5 3.25 6', code: String.raw`
#include <format>
#include <iostream>

int main() {
    double a, b, c;
    std::cin >> a >> b >> c;
    std::cout << std::format("Total: {:.2f}\n", a + b + c);
}` },
      { lv: 'a', kind: 'predict', q: 'The input is <code>abc</code>. What does this print?', id: 'io-p6', stdin: 'abc', code: String.raw`
#include <iostream>

int main() {
    int n = 5;
    if (std::cin >> n) {
        std::cout << "read " << n << "\n";
    } else {
        std::cout << "not a number, n = " << n << "\n";
    }
}` },
      { lv: 'h', kind: 'write', q: 'Read a number on line 1 and a full sentence on line 2 (input: <code>3</code> then <code>good morning all</code>). Print the sentence that many times, one per line.', hint: 'After <code>cin &gt;&gt; n</code>, use <code>std::cin &gt;&gt; std::ws</code> before <code>getline</code>.', id: 'io-p7', stdin: '3\ngood morning all', code: String.raw`
#include <iostream>
#include <string>

int main() {
    int n;
    std::string line;
    std::cin >> n >> std::ws;
    std::getline(std::cin, line);
    for (int i = 0; i < n; ++i) std::cout << line << "\n";
}` },
      { lv: 'h', kind: 'write', q: 'Print a small table with <code>std::format</code>: item names left-aligned in 10 characters and prices right-aligned in 8 with 2 decimals, for Pen 1.5 and Bag 24. Each line ends right after the price, e.g. <code>Pen           1.50</code>.', id: 'io-p8', code: String.raw`
#include <format>
#include <iostream>

int main() {
    std::cout << std::format("{:<10}{:>8.2f}\n", "Pen", 1.5);
    std::cout << std::format("{:<10}{:>8.2f}\n", "Bag", 24.0);
}` }
    ] },

  { id: 'operators', title: 'Operators and arithmetic',
    plain: `Operators combine values: <code>+ - * / %</code> for arithmetic, <code>== != &lt; &gt; &lt;= &gt;=</code> for comparison, <code>&amp;&amp; || !</code> for logic. The big surprise: dividing two integers throws away the fraction.`,
    think: `Integer division is like sharing 7 sweets among 2 children without cutting any: each gets 3, and <code>%</code> tells you the 1 left over.`,
    syntax: String.raw`a + b   a - b   a * b   a / b   a % b
x += 5;   x -= 2;   x *= 3;   x /= 4;
++x;  x++;  --x;  x--;
static_cast<double>(n)   // convert explicitly`,
    body: `<ul>
<li><code>7 / 2</code> is <code>3</code> because both are <code>int</code>. <code>7.0 / 2</code> is <code>3.5</code>. If either side is a <code>double</code>, the result is a <code>double</code>.</li>
<li><code>%</code> (remainder) works only on integers. <code>-7 % 3</code> is <code>-1</code>: the sign follows the left side.</li>
<li><code>++x</code> increments and gives the new value; <code>x++</code> gives the old value, then increments. On their own line they do the same thing.</li>
<li>Precedence is as in maths: <code>*</code> and <code>/</code> before <code>+</code> and <code>-</code>. Use brackets when in doubt.</li>
<li>Use <code>static_cast&lt;double&gt;(x)</code> to convert on purpose. It is easy to search for and shows intent.</li>
</ul>`,
    examples: [
      { t: 'Integer vs decimal division', id: 'operators-ex1', code: String.raw`
#include <iostream>

int main() {
    int sweets = 7, kids = 2;
    std::cout << sweets / kids << " each, " << sweets % kids << " left\n";
    std::cout << 7.0 / 2 << "\n";
    std::cout << static_cast<double>(sweets) / kids << "\n";
}` },
      { t: 'Compound assignment and increment', id: 'operators-ex2', code: String.raw`
#include <iostream>

int main() {
    int x = 10;
    x += 5;    // 15
    x *= 2;    // 30
    x -= 4;    // 26
    x /= 3;    // 8 (integer division)
    std::cout << x << "\n";

    int a = 5;
    int b = a++;   // b gets 5, then a becomes 6
    int c = ++a;   // a becomes 7, then c gets 7
    std::cout << a << " " << b << " " << c << "\n";
}` },
      { t: 'Precedence and brackets', id: 'operators-ex3', code: String.raw`
#include <iostream>

int main() {
    std::cout << 2 + 3 * 4 << "\n";
    std::cout << (2 + 3) * 4 << "\n";
    std::cout << 10 - 4 - 3 << "\n";     // left to right
    std::cout << 20 / 5 * 2 << "\n";     // left to right
}` }
    ],
    warn: [`An average of ints is the classic trap: <code>double avg = (a + b) / 2;</code> still does integer division first. Write <code>(a + b) / 2.0</code>.`, `Dividing an integer by zero is undefined behaviour (often a crash). Check the divisor first.`],
    tips: [`<code>n % 2 == 0</code> tests for even numbers. <code>n % 10</code> gives the last digit, <code>n / 10</code> drops it.`],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'operators-p1', code: String.raw`
#include <iostream>

int main() {
    std::cout << 17 / 5 << " " << 17 % 5 << "\n";
}` },
      { lv: 'e', kind: 'write', q: 'Given <code>int minutes = 135;</code>, print <code>2 h 15 min</code> using <code>/</code> and <code>%</code>.', id: 'operators-p2', code: String.raw`
#include <iostream>

int main() {
    int minutes = 135;
    std::cout << minutes / 60 << " h " << minutes % 60 << " min\n";
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'operators-p3', code: String.raw`
#include <iostream>

int main() {
    int a = 7, b = 2;
    double r1 = a / b;
    double r2 = a / 2.0;
    std::cout << r1 << " " << r2 << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'The marks are 72, 85 and 90 (ints). Print their average as <code>82.3333</code>.', hint: 'Default <code>cout</code> shows 6 significant digits. Avoid integer division.', id: 'operators-p4', code: String.raw`
#include <iostream>

int main() {
    int a = 72, b = 85, c = 90;
    double avg = (a + b + c) / 3.0;
    std::cout << avg << "\n";
}` },
      { lv: 'a', kind: 'predict', q: 'What does this print?', id: 'operators-p5', code: String.raw`
#include <iostream>

int main() {
    int i = 3;
    int j = i++ + 10;
    int k = ++i + 10;
    std::cout << i << " " << j << " " << k << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Given <code>int n = 4729;</code>, print the sum of its digits: <code>22</code>. Use <code>% 10</code> and <code>/ 10</code> (no loops needed for 4 digits, but a loop is fine).', id: 'operators-p6', code: String.raw`
#include <iostream>

int main() {
    int n = 4729;
    int sum = 0;
    while (n > 0) {
        sum += n % 10;
        n /= 10;
    }
    std::cout << sum << "\n";
}` },
      { lv: 'h', kind: 'predict', q: 'Remainders of negative numbers. What does this print?', id: 'operators-p7', code: String.raw`
#include <iostream>

int main() {
    std::cout << -7 / 2 << " " << -7 % 2 << " " << 7 % -2 << "\n";
}` },
      { lv: 'h', kind: 'write', q: 'Convert 98.6 Fahrenheit to Celsius with <code>(f - 32) * 5 / 9</code> and print <code>37</code>. Then show why <code>(98 - 32) * 5 / 9</code> with ints prints <code>36</code> on a second line.', id: 'operators-p8', code: String.raw`
#include <iostream>

int main() {
    double f = 98.6;
    std::cout << (f - 32) * 5 / 9 << "\n";
    std::cout << (98 - 32) * 5 / 9 << "\n";
}` }
    ] },

  { id: 'conditions', title: 'Making decisions: if, else and switch',
    plain: `<code>if</code> runs a block only when a condition is true. <code>else</code> runs when it is false. <code>switch</code> picks one of many branches by comparing a whole number or <code>enum</code> to fixed values.`,
    think: `A railway junction. The train (your program) reaches the points, the signal (the condition) decides the track, and only one track is taken.`,
    syntax: String.raw`if (condition) {
    ...
} else if (other) {
    ...
} else {
    ...
}

switch (value) {
    case 1: ...; break;
    case 2: ...; break;
    default: ...;
}

result = condition ? valueIfTrue : valueIfFalse;`,
    body: `<ul>
<li>Conditions use <code>==</code> to compare. A single <code>=</code> assigns, and <code>if (x = 5)</code> is always true. MSVC warns about it with <code>/W4</code>.</li>
<li><code>&amp;&amp;</code> (and), <code>||</code> (or), <code>!</code> (not). They <b>short-circuit</b>: in <code>a &amp;&amp; b</code>, if <code>a</code> is false, <code>b</code> is not evaluated.</li>
<li>Any number converts to <code>bool</code>: 0 is false, everything else is true.</li>
<li>In a <code>switch</code>, execution <b>falls through</b> to the next case unless you write <code>break</code>. Unlike C#, the compiler does not stop you.</li>
<li>C++17 lets you declare a variable in the <code>if</code>: <code>if (int r = n % 3; r == 0)</code>.</li>
</ul>`,
    examples: [
      { t: 'Grades with if / else if', id: 'conditions-ex1', code: String.raw`
#include <iostream>

char grade(int marks) {
    if (marks >= 90) return 'A';
    else if (marks >= 75) return 'B';
    else if (marks >= 50) return 'C';
    else return 'F';
}

int main() {
    std::cout << grade(95) << grade(80) << grade(50) << grade(12) << "\n";
}` },
      { t: 'switch with and without break', id: 'conditions-ex2', code: String.raw`
#include <iostream>

int main() {
    int day = 6;
    switch (day) {
        case 6:
        case 7:
            std::cout << "Weekend\n";
            break;
        default:
            std::cout << "Weekday\n";
    }

    int level = 1;
    switch (level) {
        case 1: std::cout << "one ";
        case 2: std::cout << "two ";   // falls through: no break above
        case 3: std::cout << "three\n";
    }
}`, expect: 'Grouping cases 6 and 7 is a deliberate fall-through. The second switch shows the accidental kind.' },
      { t: 'Short-circuit protects a division', id: 'conditions-ex3', code: String.raw`
#include <iostream>

int main() {
    int total = 50, count = 0;
    if (count != 0 && total / count > 10) {
        std::cout << "High average\n";
    } else {
        std::cout << "No data or low average\n";
    }
    int age = 20;
    std::cout << (age >= 18 ? "adult" : "minor") << "\n";
}`, expect: 'Because <code>count != 0</code> is false, <code>total / count</code> never runs, so there is no division by zero.' }
    ],
    warn: [`<code>if (x &gt; 5);</code> with a semicolon has an empty body. The block below it then always runs.`, `Comparing <code>double</code> values with <code>==</code> often fails: <code>0.1 + 0.2 == 0.3</code> is false. Compare with a small tolerance instead.`],
    tips: [`Always use braces, even for one-line bodies. It prevents the bug where a second line looks like it belongs to the <code>if</code> but does not.`],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'conditions-p1', code: String.raw`
#include <iostream>

int main() {
    int t = 32;
    if (t > 30) {
        std::cout << "hot\n";
    } else {
        std::cout << "fine\n";
    }
}` },
      { lv: 'e', kind: 'write', q: 'Given <code>int n = 7;</code>, print <code>odd</code> or <code>even</code>.', id: 'conditions-p2', code: String.raw`
#include <iostream>

int main() {
    int n = 7;
    if (n % 2 == 0) std::cout << "even\n";
    else std::cout << "odd\n";
}` },
      { lv: 'i', kind: 'write', q: 'Given a year (2024), print <code>leap</code> or <code>not leap</code>. A year is leap if divisible by 4, except centuries, unless divisible by 400.', id: 'conditions-p3', code: String.raw`
#include <iostream>

int main() {
    int y = 2024;
    bool leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
    std::cout << (leap ? "leap" : "not leap") << "\n";
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'conditions-p4', code: String.raw`
#include <iostream>

int main() {
    int x = 0;
    if (x) std::cout << "A";
    if (!x) std::cout << "B";
    if (x == 0 || 10 / x > 1) std::cout << "C";
    std::cout << "\n";
}` },
      { lv: 'a', kind: 'predict', q: 'A switch without breaks. What does this print?', id: 'conditions-p5', code: String.raw`
#include <iostream>

int main() {
    int n = 2;
    switch (n) {
        case 1: std::cout << "a";
        case 2: std::cout << "b";
        case 3: std::cout << "c";
                break;
        case 4: std::cout << "d";
    }
    std::cout << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Given <code>int month = 4;</code>, use a <code>switch</code> to print the number of days (ignore leap years): <code>30</code>.', id: 'conditions-p6', code: String.raw`
#include <iostream>

int main() {
    int month = 4;
    int days;
    switch (month) {
        case 2: days = 28; break;
        case 4: case 6: case 9: case 11: days = 30; break;
        default: days = 31;
    }
    std::cout << days << "\n";
}` },
      { lv: 'h', kind: 'write', q: 'Given sides 3, 4 and 5, print the triangle type: <code>equilateral</code>, <code>isosceles</code>, <code>scalene</code>, or <code>not a triangle</code> (when one side is at least the sum of the other two). Expected: <code>scalene</code>.', id: 'conditions-p7', code: String.raw`
#include <iostream>

int main() {
    int a = 3, b = 4, c = 5;
    if (a + b <= c || a + c <= b || b + c <= a) std::cout << "not a triangle\n";
    else if (a == b && b == c) std::cout << "equilateral\n";
    else if (a == b || b == c || a == c) std::cout << "isosceles\n";
    else std::cout << "scalene\n";
}` },
      { lv: 'h', kind: 'think', q: 'Why is <code>if (ptr != nullptr &amp;&amp; ptr-&gt;size &gt; 0)</code> safe but <code>if (ptr-&gt;size &gt; 0 &amp;&amp; ptr != nullptr)</code> not?', answer: '<code>&amp;&amp;</code> evaluates left to right and stops at the first false. In the first form the null check runs first, so the pointer is never dereferenced when it is null. In the second form the dereference happens before the check.' }
    ] },
  { id: 'loops', title: 'Repeating work: for, while and do-while',
    plain: `A loop runs a block again and again. <code>for</code> is best when you know how many times. <code>while</code> runs as long as a condition holds. The <b>range-for</b> visits every element of a container.`,
    think: `Laps around a running track. A <code>for</code> loop is "run 10 laps". A <code>while</code> loop is "keep running while you still have energy". <code>break</code> is leaving the track early; <code>continue</code> is skipping the rest of this lap.`,
    syntax: String.raw`for (int i = 0; i < n; ++i) { ... }   // start; keep going while; step
while (condition) { ... }
do { ... } while (condition);            // runs at least once
for (const auto& item : container) { ... }
break;      // leave the loop now
continue;   // jump to the next round`,
    body: `<ul>
<li>A <code>for</code> loop has three parts: start (<code>int i = 0</code>), test (<code>i &lt; n</code>), step (<code>++i</code>). The test runs <b>before</b> each round.</li>
<li>Counting from 0 to <code>i &lt; n</code> runs exactly <code>n</code> times. Using <code>&lt;=</code> by mistake runs <code>n + 1</code> times: an off-by-one error.</li>
<li><code>do ... while</code> checks at the end, so the body runs at least once. Handy for menus and "ask until valid".</li>
<li>The range-for (like C#'s <code>foreach</code>) works on arrays, <code>std::vector</code>, <code>std::string</code> and every standard container.</li>
</ul>`,
    examples: [
      { t: 'Counting with for', id: 'loops-ex1', code: String.raw`
#include <iostream>

int main() {
    for (int i = 1; i <= 5; ++i) {
        std::cout << i << " ";
    }
    std::cout << "\n";
    for (int i = 10; i > 0; i -= 3) {
        std::cout << i << " ";
    }
    std::cout << "\n";
}` },
      { t: 'while: how many doublings to pass 1000?', id: 'loops-ex2', code: String.raw`
#include <iostream>

int main() {
    int value = 1, steps = 0;
    while (value <= 1000) {
        value *= 2;
        ++steps;
    }
    std::cout << steps << " steps, value " << value << "\n";
}` },
      { t: 'break, continue and range-for', id: 'loops-ex3', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> amounts{500, -1, 250, 900, 0, 300};
    int total = 0;
    for (int a : amounts) {
        if (a < 0) continue;     // skip bad values
        if (a == 0) break;       // 0 marks the end
        total += a;
    }
    std::cout << "Total: " << total << "\n";
}`, expect: '-1 is skipped, and the loop stops at 0, so 300 is never added.' },
      { t: 'Nested loops: a multiplication table', id: 'loops-ex4', code: String.raw`
#include <format>
#include <iostream>

int main() {
    for (int r = 1; r <= 4; ++r) {
        for (int c = 1; c <= 4; ++c) {
            std::cout << std::format("{:4}", r * c);
        }
        std::cout << "\n";
    }
}` }
    ],
    warn: [`A <code>while</code> loop whose condition never becomes false runs forever. Make sure something inside the loop moves it towards the end.`, `Do not change a <code>std::vector</code>'s size (push_back, erase) while looping over it with a range-for. The loop's hidden iterators become invalid.`],
    tips: [`Prefer <code>++i</code> in loop steps. For an <code>int</code> it makes no difference, but for iterators it can avoid a copy, and it is the common C++ style.`],
    practice: [
      { lv: 'e', kind: 'write', q: 'Print the numbers 1 to 10 on one line separated by spaces (a trailing space is fine), then a newline.', id: 'loops-p1', code: String.raw`
#include <iostream>

int main() {
    for (int i = 1; i <= 10; ++i) std::cout << i << " ";
    std::cout << "\n";
}` },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'loops-p2', code: String.raw`
#include <iostream>

int main() {
    int sum = 0;
    for (int i = 1; i <= 4; ++i) sum += i;
    std::cout << sum << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Print the sum of all even numbers from 1 to 100: <code>2550</code>.', id: 'loops-p3', code: String.raw`
#include <iostream>

int main() {
    int sum = 0;
    for (int i = 2; i <= 100; i += 2) sum += i;
    std::cout << sum << "\n";
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'loops-p4', code: String.raw`
#include <iostream>

int main() {
    for (int i = 0; i < 10; ++i) {
        if (i % 3 != 0) continue;
        if (i > 7) break;
        std::cout << i << " ";
    }
    std::cout << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Print 5! (factorial) for n = 1 to 5, one per line as <code>1! = 1</code> up to <code>5! = 120</code>.', id: 'loops-p5', code: String.raw`
#include <iostream>

int main() {
    long long f = 1;
    for (int n = 1; n <= 5; ++n) {
        f *= n;
        std::cout << n << "! = " << f << "\n";
    }
}` },
      { lv: 'a', kind: 'predict', q: 'A do-while loop. What does this print?', id: 'loops-p6', code: String.raw`
#include <iostream>

int main() {
    int n = 10;
    do {
        std::cout << n << " ";
        n += 5;
    } while (n < 10);
    std::cout << "\n";
}` },
      { lv: 'h', kind: 'write', q: 'Print a right triangle of stars with 4 rows: <code>*</code>, <code>**</code>, <code>***</code>, <code>****</code>.', id: 'loops-p7', code: String.raw`
#include <iostream>

int main() {
    for (int r = 1; r <= 4; ++r) {
        for (int c = 0; c < r; ++c) std::cout << "*";
        std::cout << "\n";
    }
}` },
      { lv: 'h', kind: 'write', q: 'Print the prime numbers below 30 on one line, space-separated (trailing space fine): <code>2 3 5 7 11 13 17 19 23 29</code>.', id: 'loops-p8', code: String.raw`
#include <iostream>

int main() {
    for (int n = 2; n < 30; ++n) {
        bool prime = true;
        for (int d = 2; d * d <= n; ++d) {
            if (n % d == 0) { prime = false; break; }
        }
        if (prime) std::cout << n << " ";
    }
    std::cout << "\n";
}` },
      { lv: 'h', kind: 'write', q: 'Print the first 10 Fibonacci numbers starting 0 1: <code>0 1 1 2 3 5 8 13 21 34</code> (trailing space fine).', id: 'loops-p9', code: String.raw`
#include <iostream>

int main() {
    long long a = 0, b = 1;
    for (int i = 0; i < 10; ++i) {
        std::cout << a << " ";
        long long next = a + b;
        a = b;
        b = next;
    }
    std::cout << "\n";
}` }
    ] },

  { id: 'functions', title: 'Functions',
    plain: `A <b>function</b> is a named piece of work. You give it <b>parameters</b>, it does something, and it can <b>return</b> a value. Write a function once, call it many times.`,
    think: `A coffee machine: put in beans and water (arguments), press the button (call), get coffee out (return value). You do not need to know what happens inside.`,
    syntax: String.raw`returnType name(type param1, type param2) {
    ...
    return value;
}
void name();                         // returns nothing
int add(int a, int b);               // declaration (prototype)
double area(double r = 1.0);         // default argument`,
    body: `<ul>
<li>A function must be <b>declared before it is called</b>. Either define it above <code>main</code>, or put a declaration (just the first line plus <code>;</code>) at the top.</li>
<li><code>void</code> means "returns nothing".</li>
<li><b>Overloading</b>: several functions can share a name if their parameter types differ. The compiler picks the best match.</li>
<li><b>Default arguments</b> go at the end of the list and are written in the declaration only.</li>
<li>By default, arguments are <b>copied</b> into parameters. Changing a parameter does not change the caller's variable. The next lesson shows how references change that.</li>
</ul>`,
    examples: [
      { t: 'Define, call and return', id: 'functions-ex1', code: String.raw`
#include <iostream>

double area(double width, double height) {
    return width * height;
}

void printLine(int length) {
    for (int i = 0; i < length; ++i) std::cout << "-";
    std::cout << "\n";
}

int main() {
    printLine(12);
    std::cout << "Area: " << area(3.0, 4.5) << "\n";
    printLine(12);
}` },
      { t: 'Declare first, define later', id: 'functions-ex2', code: String.raw`
#include <iostream>

int cube(int n);          // declaration: main can now call it

int main() {
    std::cout << cube(3) << "\n";
}

int cube(int n) {         // definition
    return n * n * n;
}` },
      { t: 'Overloading and default arguments', id: 'functions-ex3', code: String.raw`
#include <iostream>
#include <string>

void show(int n)                { std::cout << "int: " << n << "\n"; }
void show(double d)             { std::cout << "double: " << d << "\n"; }
void show(const std::string& s) { std::cout << "string: " << s << "\n"; }

double withTax(double amount, double rate = 0.18) {
    return amount * (1 + rate);
}

int main() {
    show(5);
    show(2.5);
    show(std::string{"hi"});
    std::cout << withTax(100) << " " << withTax(100, 0.05) << "\n";
}` },
      { t: 'Parameters are copies', id: 'functions-ex4', code: String.raw`
#include <iostream>

void tryToReset(int n) {
    n = 0;                       // changes only the copy
}

int main() {
    int score = 42;
    tryToReset(score);
    std::cout << score << "\n";
}` }
    ],
    warn: [`Falling off the end of a non-<code>void</code> function without <code>return</code> is undefined behaviour (MSVC warns: "not all control paths return a value"). Every path must return.`],
    tips: [`Keep functions short and give them verb names: <code>calculateTax</code>, <code>printReport</code>. If you cannot name it, it probably does two things.`],
    practice: [
      { lv: 'e', kind: 'write', q: 'Write <code>int maxOf(int a, int b)</code> and print <code>maxOf(8, 13)</code>: <code>13</code>.', id: 'functions-p1', code: String.raw`
#include <iostream>

int maxOf(int a, int b) {
    return a > b ? a : b;
}

int main() {
    std::cout << maxOf(8, 13) << "\n";
}` },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'functions-p2', code: String.raw`
#include <iostream>

int addOne(int n) {
    n = n + 1;
    return n;
}

int main() {
    int x = 5;
    int y = addOne(x);
    std::cout << x << " " << y << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Write <code>bool isPrime(int n)</code> and use it to print <code>true false true</code> for 7, 9 and 13 (use <code>std::boolalpha</code>).', id: 'functions-p3', code: String.raw`
#include <iostream>

bool isPrime(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; ++d)
        if (n % d == 0) return false;
    return true;
}

int main() {
    std::cout << std::boolalpha << isPrime(7) << " " << isPrime(9) << " " << isPrime(13) << "\n";
}` },
      { lv: 'i', kind: 'predict', q: 'Which overload is called? What does this print?', id: 'functions-p4', code: String.raw`
#include <iostream>

void f(int)    { std::cout << "int "; }
void f(double) { std::cout << "double "; }
void f(char)   { std::cout << "char "; }

int main() {
    f(1);
    f(1.0);
    f('1');
    f(1.0f);
    std::cout << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Write <code>std::string repeat(const std::string&amp; s, int times = 2)</code> and print <code>repeat("ab")</code> and <code>repeat("xy", 3)</code> on two lines: <code>abab</code>, <code>xyxyxy</code>.', id: 'functions-p5', code: String.raw`
#include <iostream>
#include <string>

std::string repeat(const std::string& s, int times = 2) {
    std::string result;
    for (int i = 0; i < times; ++i) result += s;
    return result;
}

int main() {
    std::cout << repeat("ab") << "\n" << repeat("xy", 3) << "\n";
}` },
      { lv: 'a', kind: 'predict', q: 'A recursive function calls itself. What does this print?', id: 'functions-p6', code: String.raw`
#include <iostream>

int sumTo(int n) {
    if (n == 0) return 0;
    return n + sumTo(n - 1);
}

int main() {
    std::cout << sumTo(5) << "\n";
}` },
      { lv: 'h', kind: 'write', q: 'Write a recursive <code>long long power(long long base, int exp)</code> and print <code>power(2, 40)</code>: <code>1099511627776</code>.', id: 'functions-p7', code: String.raw`
#include <iostream>

long long power(long long base, int exp) {
    if (exp == 0) return 1;
    long long half = power(base, exp / 2);
    return exp % 2 == 0 ? half * half : half * half * base;
}

int main() {
    std::cout << power(2, 40) << "\n";
}` },
      { lv: 'h', kind: 'think', q: 'Why can a default argument appear in the declaration but not again in the definition?', answer: 'Default arguments are used at the call site, so the caller must see them in the declaration. Repeating them in the definition is an error ("redefinition of default parameter"), because the two could disagree.' }
    ] },

  { id: 'references', title: 'References and passing arguments',
    plain: `A <b>reference</b> (<code>int&amp;</code>) is another name for an existing variable. Passing a parameter by reference lets a function change the caller's variable, or read a large object without copying it.`,
    think: `A nickname. "Bob" and "Robert" are the same person. If Bob gets a haircut, Robert has short hair too. A copy, by contrast, is a twin: what happens to one does not happen to the other.`,
    syntax: String.raw`void f(int x);               // by value: f gets a copy
void f(int& x);              // by reference: f can change the caller's variable
void f(const int& x);        // by const reference: no copy, cannot change
int& r = original;           // r is another name for original`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Parameter</th><th>Copies?</th><th>Can change caller?</th><th>Use for</th></tr>
<tr><td><code>T x</code></td><td>yes</td><td>no</td><td>small types: <code>int</code>, <code>double</code>, <code>char</code></td></tr>
<tr><td><code>T&amp; x</code></td><td>no</td><td>yes</td><td>"out" parameters, modifying in place</td></tr>
<tr><td><code>const T&amp; x</code></td><td>no</td><td>no</td><td>large types you only read: <code>std::string</code>, <code>std::vector</code></td></tr></table></div>
<ul>
<li>A reference must be initialised when created and can never be "re-pointed" to another variable. <code>r = other;</code> copies <code>other</code>'s value into the original.</li>
<li>If you know C#: <code>T&amp;</code> is close to <code>ref</code>. But in C++ even a <code>std::vector</code> or a class object is copied by default when passed by value.</li>
</ul>`,
    examples: [
      { t: 'Value vs reference', id: 'references-ex1', code: String.raw`
#include <iostream>

void byValue(int n)     { n += 100; }
void byReference(int& n) { n += 100; }

int main() {
    int a = 1, b = 1;
    byValue(a);
    byReference(b);
    std::cout << a << " " << b << "\n";
}` },
      { t: 'Swap really needs references', id: 'references-ex2', code: String.raw`
#include <iostream>

void swapInts(int& x, int& y) {
    int tmp = x;
    x = y;
    y = tmp;
}

int main() {
    int first = 3, second = 9;
    swapInts(first, second);
    std::cout << first << " " << second << "\n";
}` },
      { t: 'const reference: read big objects without copying', id: 'references-ex3', code: String.raw`
#include <iostream>
#include <string>
#include <vector>

double average(const std::vector<double>& values) {
    double sum = 0;
    for (double v : values) sum += v;
    return values.empty() ? 0 : sum / values.size();
}

void greet(const std::string& name) {
    std::cout << "Hello, " << name << "\n";
    // name += "!";   // would not compile: name is const
}

int main() {
    std::vector<double> temps{31.5, 29.0, 33.5};
    std::cout << average(temps) << "\n";
    greet("Meena");   // a temporary string can bind to const&
}` },
      { t: 'A reference is an alias, not a pointer', id: 'references-ex4', code: String.raw`
#include <iostream>

int main() {
    int x = 10, y = 20;
    int& r = x;
    r = y;        // assigns 20 to x; r still refers to x
    y = 99;
    std::cout << x << " " << y << " " << r << "\n";
}` }
    ],
    warn: [`Never return a reference to a local variable. The local dies when the function returns, and the reference then refers to nothing (a "dangling reference", undefined behaviour).`],
    tips: [`Rule of thumb: pass small built-in types by value, everything else you only read by <code>const&amp;</code>, and use a plain <code>&amp;</code> only when the function's job is to modify the argument.`],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'references-p1', code: String.raw`
#include <iostream>

void doubleIt(int& n) { n *= 2; }

int main() {
    int v = 7;
    doubleIt(v);
    doubleIt(v);
    std::cout << v << "\n";
}` },
      { lv: 'e', kind: 'write', q: 'Write <code>void addBonus(int&amp; salary, int bonus)</code>. Starting from 50000, add 5000 and print <code>55000</code>.', id: 'references-p2', code: String.raw`
#include <iostream>

void addBonus(int& salary, int bonus) {
    salary += bonus;
}

int main() {
    int salary = 50000;
    addBonus(salary, 5000);
    std::cout << salary << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Write <code>void minMax(const std::vector&lt;int&gt;&amp; v, int&amp; lo, int&amp; hi)</code> that returns both through references. For {4, 9, 1, 7} print <code>1 9</code>.', id: 'references-p3', code: String.raw`
#include <iostream>
#include <vector>

void minMax(const std::vector<int>& v, int& lo, int& hi) {
    lo = hi = v[0];
    for (int x : v) {
        if (x < lo) lo = x;
        if (x > hi) hi = x;
    }
}

int main() {
    int lo, hi;
    minMax({4, 9, 1, 7}, lo, hi);
    std::cout << lo << " " << hi << "\n";
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'references-p4', code: String.raw`
#include <iostream>

int main() {
    int a = 1;
    int& b = a;
    int c = b;
    b = 5;
    c = 8;
    std::cout << a << " " << b << " " << c << "\n";
}` },
      { lv: 'a', kind: 'predict', q: 'The range-for variable can be a copy or a reference. What does this print?', id: 'references-p5', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{1, 2, 3};
    for (int x : v) x *= 10;
    for (int& x : v) x += 1;
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Write <code>void toUpper(std::string&amp; s)</code> that changes every lowercase letter to uppercase in place, and print <code>HELLO, WORLD</code> from <code>"hello, world"</code>.', hint: '<code>std::toupper</code> from <code>&lt;cctype&gt;</code>; loop with <code>char&amp; c</code>.', id: 'references-p6', code: String.raw`
#include <cctype>
#include <iostream>
#include <string>

void toUpper(std::string& s) {
    for (char& c : s) c = static_cast<char>(std::toupper(static_cast<unsigned char>(c)));
}

int main() {
    std::string s = "hello, world";
    toUpper(s);
    std::cout << s << "\n";
}` },
      { lv: 'h', kind: 'think', q: 'Why does <code>void f(std::string&amp; s)</code> refuse <code>f("text")</code> while <code>void g(const std::string&amp; s)</code> accepts <code>g("text")</code>?', answer: '<code>"text"</code> must first be converted to a temporary <code>std::string</code>. A non-const reference cannot bind to a temporary (changing it would be pointless and is usually a bug), but a const reference can, and the temporary lives until the call ends.' },
      { lv: 'h', kind: 'write', q: 'Write <code>void rotate3(int&amp; a, int&amp; b, int&amp; c)</code> so that a gets b, b gets c and c gets a. Starting with 1 2 3, print <code>2 3 1</code>.', id: 'references-p8', code: String.raw`
#include <iostream>

void rotate3(int& a, int& b, int& c) {
    int tmp = a;
    a = b;
    b = c;
    c = tmp;
}

int main() {
    int a = 1, b = 2, c = 3;
    rotate3(a, b, c);
    std::cout << a << " " << b << " " << c << "\n";
}` }
    ] }
 ]},
 { name: 'Working with data', topics: [
  { id: 'vectors', title: 'Lists of values: vector and array',
    plain: `<code>std::vector&lt;T&gt;</code> is a list that can grow. <code>std::array&lt;T, N&gt;</code> has a fixed size known when you compile. Both keep their elements side by side in memory, and you reach them by position starting at 0.`,
    think: `A vector is a train you can add carriages to. An array is a row of exactly N lockers bolted to the wall. In both, locker numbers start at 0.`,
    syntax: String.raw`#include <vector>
std::vector<int> v{1, 2, 3};    // three elements
std::vector<int> z(5, 0);       // five zeros (round brackets!)
v.push_back(4);                 // add at the end
v.size()   v[0]   v.at(0)   v.back()   v.empty()
v.pop_back();   v.clear();

#include <array>
std::array<double, 3> a{1.5, 2.5, 3.5};`,
    body: `<ul>
<li><code>v[i]</code> does no checking. A wrong index is undefined behaviour. <code>v.at(i)</code> checks and throws <code>std::out_of_range</code>.</li>
<li><code>size()</code> returns an unsigned type (<code>std::size_t</code>). Loop with <code>std::size_t i</code> or use a range-for to avoid signed/unsigned warnings.</li>
<li><code>std::vector&lt;int&gt; v(5)</code> makes five zeros. <code>std::vector&lt;int&gt; v{5}</code> makes one element, 5. The bracket shape matters.</li>
<li>Avoid old C arrays (<code>int a[10];</code>) in new code. They do not know their own size and decay to pointers when passed to functions.</li>
<li>If you know C#: <code>std::vector</code> is <code>List&lt;T&gt;</code>, but copying a vector copies all its elements.</li>
</ul>`,
    examples: [
      { t: 'Build, read and loop', id: 'vectors-ex1', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> marks{72, 85, 90};
    marks.push_back(64);
    std::cout << "Count: " << marks.size() << "\n";
    std::cout << "First: " << marks[0] << ", last: " << marks.back() << "\n";

    int total = 0;
    for (int m : marks) total += m;
    std::cout << "Average: " << static_cast<double>(total) / marks.size() << "\n";
}` },
      { t: 'Round vs curly brackets', id: 'vectors-ex2', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> a(3, 7);   // 3 elements, each 7
    std::vector<int> b{3, 7};   // 2 elements: 3 and 7
    std::vector<int> c(4);      // 4 zeros
    std::cout << a.size() << " " << b.size() << " " << c.size() << "\n";
    for (int x : a) std::cout << x << " ";
    std::cout << "\n";
}` },
      { t: 'at() checks the index', id: 'vectors-ex3', code: String.raw`
#include <iostream>
#include <stdexcept>
#include <vector>

int main() {
    std::vector<int> v{10, 20, 30};
    try {
        std::cout << v.at(1) << "\n";
        std::cout << v.at(5) << "\n";
    } catch (const std::out_of_range&) {
        std::cout << "Index 5 is out of range\n";
    }
}` },
      { t: 'std::array and a 2-D vector', id: 'vectors-ex4', code: String.raw`
#include <array>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::array<std::string, 3> days{"Mon", "Tue", "Wed"};
    std::cout << days.size() << " days, middle is " << days[1] << "\n";

    std::vector<std::vector<int>> grid(2, std::vector<int>(3, 0));
    grid[1][2] = 5;
    for (const auto& row : grid) {
        for (int x : row) std::cout << x << " ";
        std::cout << "\n";
    }
}` }
    ],
    warn: [`<code>for (int i = 0; i &lt;= v.size(); ++i)</code> reads one past the end. Valid indexes are 0 to <code>size() - 1</code>.`, `<code>v.back()</code> or <code>v[0]</code> on an empty vector is undefined behaviour. Check <code>v.empty()</code> first.`],
    tips: [`If you know roughly how many elements you will add, call <code>v.reserve(n)</code> first. The vector then allocates once instead of growing many times.`],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'vectors-p1', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{4, 8, 15};
    v.push_back(16);
    v[0] = 1;
    std::cout << v.size() << " " << v[0] << " " << v.back() << "\n";
}` },
      { lv: 'e', kind: 'write', q: 'Make a vector of the numbers 5, 3, 9, 1 and print the largest: <code>9</code>.', id: 'vectors-p2', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{5, 3, 9, 1};
    int best = v[0];
    for (int x : v) if (x > best) best = x;
    std::cout << best << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Fill a vector with the squares of 1 to 6 using <code>push_back</code>, then print them space-separated (trailing space fine): <code>1 4 9 16 25 36</code>.', id: 'vectors-p3', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> sq;
    for (int i = 1; i <= 6; ++i) sq.push_back(i * i);
    for (int x : sq) std::cout << x << " ";
    std::cout << "\n";
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'vectors-p4', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> a(2, 9);
    std::vector<int> b{2, 9};
    std::cout << a[0] + a[1] << " " << b[0] + b[1] << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Reverse the vector {1, 2, 3, 4, 5} in place by swapping elements from both ends (no library algorithms), then print <code>5 4 3 2 1</code> (trailing space fine).', id: 'vectors-p5', code: String.raw`
#include <iostream>
#include <utility>
#include <vector>

int main() {
    std::vector<int> v{1, 2, 3, 4, 5};
    for (std::size_t i = 0, j = v.size() - 1; i < j; ++i, --j) {
        std::swap(v[i], v[j]);
    }
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}` },
      { lv: 'a', kind: 'predict', q: 'A copy of a vector is independent. What does this print?', id: 'vectors-p6', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> a{1, 2, 3};
    std::vector<int> b = a;
    b.push_back(4);
    b[0] = 100;
    std::cout << a.size() << " " << a[0] << " " << b.size() << " " << b[0] << "\n";
}` },
      { lv: 'h', kind: 'write', q: 'Given {3, 8, 2, 8, 5, 2, 9}, print the values that appear more than once, each once, in order of first appearance: <code>8 2</code> (trailing space fine). Use only vectors and loops.', id: 'vectors-p7', code: String.raw`
#include <iostream>
#include <vector>

bool contains(const std::vector<int>& v, int x) {
    for (int y : v) if (y == x) return true;
    return false;
}

int main() {
    std::vector<int> v{3, 8, 2, 8, 5, 2, 9};
    std::vector<int> seen, dups;
    for (int x : v) {
        if (contains(seen, x) && !contains(dups, x)) dups.push_back(x);
        seen.push_back(x);
    }
    for (int x : dups) std::cout << x << " ";
    std::cout << "\n";
}` },
      { lv: 'h', kind: 'write', q: 'Make a 3x3 grid (vector of vectors) holding row * 3 + column, and print the sum of its main diagonal: <code>12</code>.', id: 'vectors-p8', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<std::vector<int>> g(3, std::vector<int>(3));
    for (int r = 0; r < 3; ++r)
        for (int c = 0; c < 3; ++c)
            g[r][c] = r * 3 + c;
    int sum = 0;
    for (int i = 0; i < 3; ++i) sum += g[i][i];
    std::cout << sum << "\n";
}` }
    ] },

  { id: 'strings', title: 'Text: std::string and char',
    plain: `<code>std::string</code> holds text of any length and grows as needed. A single character is a <code>char</code>, written in single quotes: <code>'A'</code>. Strings use double quotes: <code>"A"</code>.`,
    think: `A string is a necklace of beads, each bead a <code>char</code>. You can count the beads, look at bead number 3, cut out a piece, or thread on more.`,
    syntax: String.raw`#include <string>
std::string s = "Hello";
s.size()   s[0]   s + " there"   s += "!"
s.substr(start, count)     s.find("ll")    // npos if not found
s == "Hello"   s < "World"  // compare
std::to_string(42)   std::stoi("42")   std::stod("3.5")`,
    body: `<ul>
<li><code>s.find(x)</code> returns the position, or <code>std::string::npos</code> if it is not there. Always compare with <code>npos</code>, never with -1 or 0.</li>
<li>Strings in C++ are <b>mutable</b>, unlike C#. <code>s[0] = 'J';</code> changes the string in place.</li>
<li><code>"abc"</code> on its own is an old C-style array of chars, not a <code>std::string</code>. <code>"a" + "b"</code> does not compile; <code>std::string{"a"} + "b"</code> does.</li>
<li>Comparing with <code>==</code> and <code>&lt;</code> compares the text, character by character (case-sensitive).</li>
<li><code>&lt;cctype&gt;</code> has <code>std::isdigit</code>, <code>std::isalpha</code>, <code>std::toupper</code> and friends for single characters.</li>
</ul>`,
    examples: [
      { t: 'Joining, measuring and indexing', id: 'strings-ex1', code: String.raw`
#include <iostream>
#include <string>

int main() {
    std::string first = "Asha", last = "Rao";
    std::string full = first + " " + last;
    std::cout << full << " has " << full.size() << " characters\n";
    std::cout << "Initials: " << full[0] << full[5] << "\n";
    full[0] = 'U';
    std::cout << full << "\n";
}` },
      { t: 'find and substr', id: 'strings-ex2', code: String.raw`
#include <iostream>
#include <string>

int main() {
    std::string email = "ravi@co.com";
    std::size_t at = email.find('@');
    if (at != std::string::npos) {
        std::cout << "User: " << email.substr(0, at) << "\n";
        std::cout << "Domain: " << email.substr(at + 1) << "\n";
    }
    if (email.find("gmail") == std::string::npos) std::cout << "Not gmail\n";
}` },
      { t: 'Numbers to text and back', id: 'strings-ex3', code: String.raw`
#include <iostream>
#include <string>

int main() {
    int qty = 3;
    std::string label = "Qty: " + std::to_string(qty);
    std::cout << label << "\n";
    int n = std::stoi("120");
    double d = std::stod("2.5");
    std::cout << n + 1 << " " << d * 2 << "\n";
}` },
      { t: 'Counting characters with cctype', id: 'strings-ex4', code: String.raw`
#include <cctype>
#include <iostream>
#include <string>

int main() {
    std::string text = "Order 66 shipped on 2026-01-05!";
    int letters = 0, digits = 0, other = 0;
    for (char c : text) {
        unsigned char u = static_cast<unsigned char>(c);
        if (std::isalpha(u)) ++letters;
        else if (std::isdigit(u)) ++digits;
        else ++other;
    }
    std::cout << letters << " letters, " << digits << " digits, " << other << " other\n";
}` }
    ],
    warn: [`<code>if (s.find("x"))</code> is wrong twice: a match at position 0 counts as false, and "not found" (<code>npos</code>) counts as true. Compare with <code>npos</code>.`, `Pass a <code>char</code> to the <code>&lt;cctype&gt;</code> functions through <code>static_cast&lt;unsigned char&gt;</code>. A negative <code>char</code> (non-English letters) is undefined behaviour there.`],
    tips: [`C++20 adds <code>s.starts_with("http")</code> and <code>s.ends_with(".cpp")</code>. C++23 adds <code>s.contains("x")</code>.`],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'strings-p1', code: String.raw`
#include <iostream>
#include <string>

int main() {
    std::string s = "Chennai";
    std::cout << s.size() << " " << s[0] << " " << s.substr(0, 4) << "\n";
}` },
      { lv: 'e', kind: 'write', q: 'Given <code>std::string city = "Pune";</code>, print <code>Welcome to Pune!</code> by joining strings with <code>+</code>.', id: 'strings-p2', code: String.raw`
#include <iostream>
#include <string>

int main() {
    std::string city = "Pune";
    std::string msg = "Welcome to " + city + "!";
    std::cout << msg << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Count how many times the letter <code>a</code> appears in <code>"banana bread"</code>. Print <code>4</code>.', id: 'strings-p3', code: String.raw`
#include <iostream>
#include <string>

int main() {
    std::string s = "banana bread";
    int count = 0;
    for (char c : s) if (c == 'a') ++count;
    std::cout << count << "\n";
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'strings-p4', code: String.raw`
#include <iostream>
#include <string>

int main() {
    std::string a = "apple", b = "Banana";
    std::cout << (a < b) << " " << (a.find('p')) << " " << (a.find('z') == std::string::npos) << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Reverse <code>"stressed"</code> with a loop (no library reverse) and print <code>desserts</code>.', id: 'strings-p5', code: String.raw`
#include <iostream>
#include <string>

int main() {
    std::string s = "stressed";
    std::string r;
    for (std::size_t i = s.size(); i > 0; --i) r += s[i - 1];
    std::cout << r << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Split <code>"10,20,30,40"</code> on commas and print the sum of the numbers: <code>100</code>.', hint: 'Loop with <code>find(\',\', start)</code> and <code>substr</code>, then <code>std::stoi</code>.', id: 'strings-p6', code: String.raw`
#include <iostream>
#include <string>

int main() {
    std::string s = "10,20,30,40";
    int sum = 0;
    std::size_t start = 0;
    while (true) {
        std::size_t comma = s.find(',', start);
        sum += std::stoi(s.substr(start, comma - start));
        if (comma == std::string::npos) break;
        start = comma + 1;
    }
    std::cout << sum << "\n";
}` },
      { lv: 'h', kind: 'write', q: 'Check whether <code>"Never odd or even"</code> is a palindrome ignoring spaces and case. Print <code>palindrome</code> or <code>not a palindrome</code>.', id: 'strings-p7', code: String.raw`
#include <cctype>
#include <iostream>
#include <string>

int main() {
    std::string s = "Never odd or even";
    std::string clean;
    for (char c : s) {
        unsigned char u = static_cast<unsigned char>(c);
        if (std::isalpha(u)) clean += static_cast<char>(std::tolower(u));
    }
    bool same = true;
    for (std::size_t i = 0; i < clean.size() / 2; ++i)
        if (clean[i] != clean[clean.size() - 1 - i]) same = false;
    std::cout << (same ? "palindrome" : "not a palindrome") << "\n";
}` },
      { lv: 'h', kind: 'predict', q: 'A <code>char</code> is a small number. What does this print?', id: 'strings-p8', code: String.raw`
#include <iostream>

int main() {
    char c = 'A';
    c = c + 2;
    int code = c;
    char digit = '0' + 7;
    std::cout << c << " " << code << " " << digit << "\n";
}` }
    ] },

  { id: 'scope-const', title: 'Scope, lifetime and const',
    plain: `A name is visible only inside the <b>block</b> (<code>{ }</code>) where it is declared: its <b>scope</b>. A local variable is created when execution reaches it and destroyed at the end of its block: its <b>lifetime</b>. <code>const</code> marks values that must not change.`,
    think: `A meeting room booking. The room (variable) exists from the time you book it until the meeting block ends, and only people inside that meeting can use it. <code>const</code> is a sign on the whiteboard saying "do not erase".`,
    syntax: String.raw`{
    int local = 1;      // lives until the closing brace
}
const double pi = 3.14159;       // read-only after initialisation
constexpr int maxUsers = 100;    // known at compile time
static int calls = 0;            // inside a function: keeps its value between calls`,
    body: `<ul>
<li>An inner block can declare a name that <b>shadows</b> an outer one. Legal, but confusing; MSVC warns with <code>/W4</code>.</li>
<li><code>const</code> means "cannot change after it is set". <code>constexpr</code> also means "the value is known while compiling", so it can size a <code>std::array</code>.</li>
<li>A <code>static</code> local variable is created once, the first time, and keeps its value between calls.</li>
<li>Globals (declared outside every function) live for the whole program. Avoid mutable globals: any function can change them, which makes bugs hard to trace.</li>
<li>When an object's lifetime ends, C++ runs its <b>destructor</b> right away. This is the base of RAII, covered in the advanced track.</li>
</ul>`,
    examples: [
      { t: 'Blocks and shadowing', id: 'scope-const-ex1', code: String.raw`
#include <iostream>

int main() {
    int x = 1;
    {
        int y = 2;
        int x = 10;            // shadows the outer x
        std::cout << x + y << "\n";
    }
    // y does not exist here
    std::cout << x << "\n";
    for (int i = 0; i < 2; ++i) { /* i lives only in the loop */ }
}` },
      { t: 'const and constexpr', id: 'scope-const-ex2', code: String.raw`
#include <array>
#include <iostream>

constexpr int square(int n) { return n * n; }

int main() {
    const double taxRate = 0.18;
    constexpr int size = square(3);          // computed by the compiler
    std::array<int, size> slots{};           // needs a compile-time size
    std::cout << slots.size() << " " << 1000 * (1 + taxRate) << "\n";
}` },
      { t: 'A static local remembers', id: 'scope-const-ex3', code: String.raw`
#include <iostream>

int nextTicket() {
    static int counter = 100;   // set once, kept between calls
    return ++counter;
}

int main() {
    std::cout << nextTicket() << " " << nextTicket() << " " << nextTicket() << "\n";
}`, expect: 'Calls in a chain like this run left to right since C++17.' },
      { t: 'Changing a const does not compile', id: 'scope-const-ex4-cerr', code: String.raw`
int main() {
    const int limit = 10;
    limit = 20;
    return limit;
}` }
    ],
    warn: [`Do not return a reference or pointer to a local variable: its lifetime ends when the function returns.`],
    tips: [`Make every variable <code>const</code> unless it needs to change. Readers then know at a glance which values are fixed, and the compiler stops accidental changes.`],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'scope-const-p1', code: String.raw`
#include <iostream>

int main() {
    int n = 5;
    {
        n = 6;
        int n2 = n * 2;
        std::cout << n2 << " ";
    }
    std::cout << n << "\n";
}` },
      { lv: 'e', kind: 'think', q: 'Which line fails to compile, and why? <code>const int a = 3; int b = a; b = 4; a = 5;</code>', answer: '<code>a = 5;</code>. <code>a</code> is const. Copying it into <code>b</code> is fine, and <code>b</code> is an ordinary int that can change.' },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'scope-const-p3', code: String.raw`
#include <iostream>

int count() {
    static int n = 0;
    int m = 0;
    ++n;
    ++m;
    return n * 10 + m;
}

int main() {
    std::cout << count() << " " << count() << " " << count() << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Use a <code>constexpr int</code> for the number of days in a week and a <code>std::array&lt;std::string, days&gt;</code> of day names. Print the last one: <code>Sun</code>.', id: 'scope-const-p4', code: String.raw`
#include <array>
#include <iostream>
#include <string>

int main() {
    constexpr int days = 7;
    std::array<std::string, days> names{"Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"};
    std::cout << names[days - 1] << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Write <code>int idGenerator()</code> using a static local, starting at 1. Print three ids on one line: <code>1 2 3</code>.', id: 'scope-const-p5', code: String.raw`
#include <iostream>

int idGenerator() {
    static int next = 1;
    return next++;
}

int main() {
    int a = idGenerator();
    int b = idGenerator();
    int c = idGenerator();
    std::cout << a << " " << b << " " << c << "\n";
}` },
      { lv: 'a', kind: 'predict', q: 'Shadowing in a loop. What does this print?', id: 'scope-const-p6', code: String.raw`
#include <iostream>

int main() {
    int total = 0;
    for (int i = 1; i <= 3; ++i) {
        int total = i * 100;
        std::cout << total << " ";
    }
    std::cout << total << "\n";
}` },
      { lv: 'h', kind: 'write', q: 'Write a <code>constexpr</code> function <code>factorial(int n)</code>, use <code>static_assert(factorial(5) == 120);</code> to check it at compile time, and print <code>factorial(10)</code>: <code>3628800</code>.', id: 'scope-const-p7', code: String.raw`
#include <iostream>

constexpr long long factorial(int n) {
    long long r = 1;
    for (int i = 2; i <= n; ++i) r *= i;
    return r;
}

static_assert(factorial(5) == 120);

int main() {
    std::cout << factorial(10) << "\n";
}` },
      { lv: 'h', kind: 'think', q: 'What is the difference between <code>const int n = readNumber();</code> and <code>constexpr int n = readNumber();</code>?', answer: 'The const version is fine: the value is computed at run time and then fixed. The constexpr version only compiles if <code>readNumber()</code> can be evaluated by the compiler, which a function reading input cannot.' }
    ] },

  { id: 'enums-structs', title: 'Your own types: enum class and struct',
    plain: `An <code>enum class</code> is a type with a fixed list of named values, such as order states. A <code>struct</code> bundles several values into one object, such as an employee's name, department and salary.`,
    think: `An enum is a set of radio buttons: exactly one choice from a known list. A struct is a form with several fields that always travel together.`,
    syntax: String.raw`enum class Status { Pending, Shipped, Cancelled };
Status s = Status::Shipped;

struct Employee {
    std::string name;
    int dept = 0;          // default member value
    double salary = 0.0;
};
Employee e{"Asha", 20, 120000};
e.salary += 1000;`,
    body: `<ul>
<li><code>enum class</code> values must be written with the type name (<code>Status::Shipped</code>) and do not silently convert to <code>int</code>. Use <code>static_cast&lt;int&gt;</code> if you need the number.</li>
<li>Old-style <code>enum</code> (without <code>class</code>) leaks its names into the surrounding scope and converts to <code>int</code>. Prefer <code>enum class</code>.</li>
<li>A <code>struct</code> with only public data can be filled with braces in member order: <b>aggregate initialisation</b>. C++20 also allows designated initialisers: <code>Employee{.name = "Asha", .dept = 20}</code>.</li>
<li>In C++, <code>struct</code> and <code>class</code> are the same thing except that <code>struct</code> members are public by default. Unlike C#, a struct is not a special "value type": every C++ type is copied by value unless you use references or pointers.</li>
</ul>`,
    examples: [
      { t: 'An enum class with a switch', id: 'enums-structs-ex1', code: String.raw`
#include <iostream>
#include <string>

enum class Status { Pending, Shipped, Cancelled };

std::string label(Status s) {
    switch (s) {
        case Status::Pending:   return "pending";
        case Status::Shipped:   return "shipped";
        case Status::Cancelled: return "cancelled";
    }
    return "unknown";
}

int main() {
    Status s = Status::Shipped;
    std::cout << label(s) << " " << static_cast<int>(s) << "\n";
}` },
      { t: 'A struct and a vector of structs', id: 'enums-structs-ex2', code: String.raw`
#include <iostream>
#include <string>
#include <vector>

struct Employee {
    std::string name;
    int dept = 0;
    double salary = 0.0;
};

int main() {
    std::vector<Employee> staff{
        {"Asha", 20, 120000},
        {"Ravi", 20, 85000},
        {"Meena", 10, 70000}
    };
    double payroll = 0;
    for (const Employee& e : staff) {
        if (e.dept == 20) payroll += e.salary;
    }
    std::cout << "Engineering payroll: " << payroll << "\n";
}` },
      { t: 'Designated initialisers and copying', id: 'enums-structs-ex3', code: String.raw`
#include <iostream>

struct Point {
    int x = 0;
    int y = 0;
};

int main() {
    Point a{.x = 3, .y = 4};
    Point b = a;      // copies both fields
    b.x = 100;
    Point c{.y = 7};  // x keeps its default 0
    std::cout << a.x << "," << a.y << " " << b.x << "," << b.y << " " << c.x << "," << c.y << "\n";
}` }
    ],
    warn: [`A switch over an enum without a <code>default</code> gets a compiler warning when you forget a value (with <code>/W4</code>). That warning is useful: leave out <code>default</code> so you hear about new enum values.`],
    tips: [`Give every struct member a default value (<code>int dept = 0;</code>). Then a struct created with <code>{}</code> never contains garbage.`],
    practice: [
      { lv: 'e', kind: 'write', q: 'Define <code>struct Book { std::string title; int pages; };</code>, create <code>{"Dune", 412}</code> and print <code>Dune has 412 pages</code>.', id: 'enums-structs-p1', code: String.raw`
#include <iostream>
#include <string>

struct Book {
    std::string title;
    int pages;
};

int main() {
    Book b{"Dune", 412};
    std::cout << b.title << " has " << b.pages << " pages\n";
}` },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'enums-structs-p2', code: String.raw`
#include <iostream>

enum class Size { Small, Medium, Large };

int main() {
    Size s = Size::Large;
    std::cout << static_cast<int>(s) << " " << static_cast<int>(Size::Small) << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Write <code>enum class Light { Red, Yellow, Green };</code> and a function <code>Light next(Light l)</code> (Red to Green, Green to Yellow, Yellow to Red). Starting from Red, call it 3 times and print the number of each state: <code>2 1 0</code>.', id: 'enums-structs-p3', code: String.raw`
#include <iostream>

enum class Light { Red, Yellow, Green };

Light next(Light l) {
    switch (l) {
        case Light::Red:    return Light::Green;
        case Light::Green:  return Light::Yellow;
        case Light::Yellow: return Light::Red;
    }
    return Light::Red;
}

int main() {
    Light l = Light::Red;
    for (int i = 0; i < 3; ++i) {
        l = next(l);
        std::cout << static_cast<int>(l) << " ";
    }
    std::cout << "\n";
}` },
      { lv: 'i', kind: 'predict', q: 'Structs are copied by value. What does this print?', id: 'enums-structs-p4', code: String.raw`
#include <iostream>

struct Counter { int value = 0; };

void bump(Counter c) { c.value++; }
void bumpRef(Counter& c) { c.value++; }

int main() {
    Counter c;
    bump(c);
    bumpRef(c);
    bumpRef(c);
    std::cout << c.value << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Store three products (name, price, qty) in a <code>std::vector</code> of structs: Pen 1.5 x 10, Book 12 x 2, Bag 24 x 1. Print the total value: <code>63</code>.', id: 'enums-structs-p5', code: String.raw`
#include <iostream>
#include <string>
#include <vector>

struct Product {
    std::string name;
    double price = 0;
    int qty = 0;
};

int main() {
    std::vector<Product> items{{"Pen", 1.5, 10}, {"Book", 12, 2}, {"Bag", 24, 1}};
    double total = 0;
    for (const auto& p : items) total += p.price * p.qty;
    std::cout << total << "\n";
}` },
      { lv: 'a', kind: 'think', q: 'Why does <code>int n = Status::Shipped;</code> fail with <code>enum class</code> but work with a plain <code>enum</code>?', answer: '<code>enum class</code> values are strongly typed and never convert to int implicitly. This prevents mistakes like comparing a status with an unrelated number. You must write <code>static_cast&lt;int&gt;(Status::Shipped)</code>.' },
      { lv: 'h', kind: 'write', q: 'Given a vector of <code>struct Student { std::string name; int marks; };</code> with Anu 81, Vikram 95, Priya 88, print the name of the top student: <code>Vikram</code>.', id: 'enums-structs-p7', code: String.raw`
#include <iostream>
#include <string>
#include <vector>

struct Student {
    std::string name;
    int marks = 0;
};

int main() {
    std::vector<Student> s{{"Anu", 81}, {"Vikram", 95}, {"Priya", 88}};
    const Student* best = &s[0];
    for (const auto& st : s) if (st.marks > best->marks) best = &st;
    std::cout << best->name << "\n";
}` },
      { lv: 'h', kind: 'predict', q: 'Nested structs. What does this print?', id: 'enums-structs-p8', code: String.raw`
#include <iostream>
#include <string>

struct Address { std::string city; int pin = 0; };
struct Person  { std::string name; Address home; };

int main() {
    Person p{"Meena", {"Madurai", 625001}};
    Person q = p;
    q.home.city = "Salem";
    std::cout << p.home.city << " " << q.home.city << " " << q.home.pin << "\n";
}` }
    ] }
 ]},
 { name: 'Memory and classes', topics: [
  { id: 'pointers', title: 'Pointers',
    plain: `A <b>pointer</b> is a variable that holds the <b>address</b> of another object. <code>&amp;x</code> gives the address of <code>x</code>; <code>*p</code> gives the object a pointer points to. <code>nullptr</code> means "points to nothing".`,
    think: `A pointer is a slip of paper with a house address on it. The slip is not the house. You can copy the slip, change it to another address, or leave it blank (nullptr). Going to the address and opening the door is dereferencing (<code>*p</code>).`,
    syntax: String.raw`int x = 5;
int* p = &x;      // p holds the address of x
*p = 9;           // changes x
p = nullptr;      // points to nothing
if (p) { ... }    // test before using
Point* pp = &pt;  pp->x   // same as (*pp).x`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th></th><th>Reference <code>int&amp;</code></th><th>Pointer <code>int*</code></th></tr>
<tr><td>Can be empty</td><td>no</td><td>yes, <code>nullptr</code></td></tr>
<tr><td>Can be re-seated</td><td>no</td><td>yes, <code>p = &amp;other;</code></td></tr>
<tr><td>Syntax to use</td><td>like the object itself</td><td><code>*p</code>, <code>p-&gt;member</code></td></tr>
<tr><td>Typical use</td><td>parameters, aliases</td><td>optional objects, arrays, linked structures, low-level code</td></tr></table></div>
<ul>
<li>Dereferencing <code>nullptr</code> or a pointer to an object that no longer exists is undefined behaviour, usually a crash.</li>
<li>Adding 1 to a pointer into an array moves it to the next <b>element</b>, not the next byte.</li>
<li>In modern C++ you rarely need raw pointers that <b>own</b> memory. Use references, containers and smart pointers; keep raw pointers for "points at something someone else owns".</li>
</ul>`,
    examples: [
      { t: 'Address-of and dereference', id: 'pointers-ex1', code: String.raw`
#include <iostream>

int main() {
    int stock = 40;
    int* p = &stock;
    *p -= 15;                       // change stock through the pointer
    std::cout << stock << " " << *p << "\n";
    std::cout << std::boolalpha << (p == &stock) << "\n";
}`, expect: 'We compare the addresses instead of printing them, because addresses change on every run.' },
      { t: 'nullptr and checking before use', id: 'pointers-ex2', code: String.raw`
#include <iostream>
#include <string>
#include <vector>

const std::string* findName(const std::vector<std::string>& names, char first) {
    for (const auto& n : names) {
        if (!n.empty() && n[0] == first) return &n;
    }
    return nullptr;
}

int main() {
    std::vector<std::string> names{"Asha", "Ravi", "Meena"};
    if (const std::string* p = findName(names, 'R')) std::cout << "Found " << *p << "\n";
    if (findName(names, 'Z') == nullptr) std::cout << "No name starts with Z\n";
}` },
      { t: 'Pointers walk through an array', id: 'pointers-ex3', code: String.raw`
#include <array>
#include <iostream>

int main() {
    std::array<int, 4> a{10, 20, 30, 40};
    int* p = a.data();     // address of the first element
    std::cout << *p << " " << *(p + 2) << " " << p[3] << "\n";
    ++p;
    std::cout << *p << "\n";
}` },
      { t: 'The arrow operator on structs', id: 'pointers-ex4', code: String.raw`
#include <iostream>

struct Account { int id; double balance; };

void deposit(Account* acc, double amount) {
    if (acc) acc->balance += amount;
}

int main() {
    Account a{7, 100.0};
    deposit(&a, 50.0);
    deposit(nullptr, 50.0);   // safely ignored
    std::cout << a.id << ": " << a.balance << "\n";
}` }
    ],
    warn: [`<code>int* a, b;</code> declares <b>one</b> pointer and one plain int. Declare one pointer per line.`, `Returning the address of a local variable gives a dangling pointer. The variable is gone after the function returns.`],
    tips: [`Read pointer declarations right to left: <code>const int* p</code> is "pointer to a const int"; <code>int* const p</code> is "const pointer to an int".`],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'pointers-p1', code: String.raw`
#include <iostream>

int main() {
    int a = 3;
    int* p = &a;
    *p = *p + 4;
    std::cout << a << "\n";
}` },
      { lv: 'e', kind: 'write', q: 'Write <code>void triple(int* n)</code> that multiplies the pointed-to value by 3. Call it with the address of a variable holding 7 and print <code>21</code>.', id: 'pointers-p2', code: String.raw`
#include <iostream>

void triple(int* n) {
    *n *= 3;
}

int main() {
    int v = 7;
    triple(&v);
    std::cout << v << "\n";
}` },
      { lv: 'i', kind: 'predict', q: 'Re-pointing a pointer. What does this print?', id: 'pointers-p3', code: String.raw`
#include <iostream>

int main() {
    int a = 1, b = 2;
    int* p = &a;
    *p = 10;
    p = &b;
    *p = 20;
    std::cout << a << " " << b << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Using a pointer that starts at <code>v.data()</code> and moves with <code>++</code>, sum the vector {2, 4, 6, 8}. Print <code>20</code>.', id: 'pointers-p4', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{2, 4, 6, 8};
    int sum = 0;
    for (const int* p = v.data(); p != v.data() + v.size(); ++p) sum += *p;
    std::cout << sum << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Write <code>int* findFirstNegative(std::vector&lt;int&gt;&amp; v)</code> returning a pointer to the first negative number, or nullptr. For {3, -2, 5, -9}, set that number to 0 through the pointer and print the vector: <code>3 0 5 -9</code> (trailing space fine).', id: 'pointers-p5', code: String.raw`
#include <iostream>
#include <vector>

int* findFirstNegative(std::vector<int>& v) {
    for (int& x : v) if (x < 0) return &x;
    return nullptr;
}

int main() {
    std::vector<int> v{3, -2, 5, -9};
    if (int* p = findFirstNegative(v)) *p = 0;
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}` },
      { lv: 'a', kind: 'predict', q: 'Pointer to pointer. What does this print?', id: 'pointers-p6', code: String.raw`
#include <iostream>

int main() {
    int x = 5;
    int* p = &x;
    int** pp = &p;
    **pp = 12;
    std::cout << x << " " << *p << "\n";
}` },
      { lv: 'h', kind: 'think', q: 'Why is this function wrong? <code>int* make() { int n = 42; return &amp;n; }</code>', answer: '<code>n</code> is a local variable. Its lifetime ends when <code>make</code> returns, so the caller receives a dangling pointer. Reading through it is undefined behaviour, even if it happens to print 42 sometimes. Return the value instead: <code>int make() { return 42; }</code>.' },
      { lv: 'h', kind: 'predict', q: 'Pointer difference counts elements. What does this print?', id: 'pointers-p8', code: String.raw`
#include <array>
#include <iostream>

int main() {
    std::array<double, 6> a{};
    double* first = &a[1];
    double* last = &a[5];
    std::cout << (last - first) << "\n";
}` }
    ] },

  { id: 'new-delete', title: 'Stack, heap, new and delete',
    plain: `Local variables live on the <b>stack</b> and are freed automatically. Memory from <code>new</code> lives on the <b>heap</b> and stays until you call <code>delete</code>. Forgetting <code>delete</code> leaks memory; deleting twice is undefined behaviour. Modern C++ lets containers and smart pointers do this for you.`,
    think: `The stack is a hotel room: you check in, and housekeeping clears it automatically when you check out. The heap is a storage unit you rent: it stays rented, and you keep paying, until you hand back the key yourself.`,
    syntax: String.raw`int* p = new int{5};      // one int on the heap
delete p;                 // give it back

int* arr = new int[n];    // n ints
delete[] arr;             // arrays need delete[]

auto sp = std::make_unique<int>(5);   // freed automatically`,
    body: `<ul>
<li>Every <code>new</code> needs exactly one matching <code>delete</code>, and <code>new[]</code> needs <code>delete[]</code>. If an exception or early <code>return</code> skips the <code>delete</code>, the memory leaks.</li>
<li>After <code>delete p;</code> the pointer still holds the old address but must not be used. Setting it to <code>nullptr</code> makes mistakes easier to catch.</li>
<li>In C#, the garbage collector frees objects. In C++ nothing does unless you arrange it. The C++ way is to tie memory to an object whose destructor frees it: <code>std::vector</code>, <code>std::string</code>, <code>std::unique_ptr</code>.</li>
<li>Rule of thumb for new code: no naked <code>new</code> or <code>delete</code>. Use <code>std::vector</code> for many objects and <code>std::make_unique</code> for one.</li>
</ul>`,
    examples: [
      { t: 'new and delete by hand', id: 'new-delete-ex1', code: String.raw`
#include <iostream>

int main() {
    int* count = new int{3};
    *count += 2;
    std::cout << *count << "\n";
    delete count;
    count = nullptr;

    int n = 4;
    double* prices = new double[n]{1.5, 2.5, 3.5, 4.5};
    double sum = 0;
    for (int i = 0; i < n; ++i) sum += prices[i];
    std::cout << sum << "\n";
    delete[] prices;
}` },
      { t: 'The same with a vector and unique_ptr', id: 'new-delete-ex2', code: String.raw`
#include <iostream>
#include <memory>
#include <vector>

int main() {
    auto count = std::make_unique<int>(3);
    *count += 2;
    std::cout << *count << "\n";

    std::vector<double> prices{1.5, 2.5, 3.5, 4.5};
    double sum = 0;
    for (double p : prices) sum += p;
    std::cout << sum << "\n";
}   // both freed here automatically, even if an exception is thrown`, expect: 'Same output, no <code>delete</code>, no way to leak.' },
      { t: 'Seeing when objects are destroyed', id: 'new-delete-ex3', code: String.raw`
#include <iostream>
#include <memory>
#include <string>

struct Noisy {
    std::string name;
    explicit Noisy(std::string n) : name(n) { std::cout << "create " << name << "\n"; }
    ~Noisy() { std::cout << "destroy " << name << "\n"; }
};

int main() {
    Noisy a{"stack object"};
    {
        auto b = std::make_unique<Noisy>("heap object");
        std::cout << "inside block\n";
    }
    std::cout << "end of main\n";
}`, expect: 'The heap object is destroyed when its <code>unique_ptr</code> goes out of scope; the stack object at the end of <code>main</code>.' },
      { t: 'A leak (not run)', src: String.raw`void process(int size) {
    int* buffer = new int[size];
    if (size > 100) return;      // leak: delete[] is skipped
    // ... use buffer ...
    delete[] buffer;
}`, label: 'leak.cpp' }
    ],
    warn: [`Mixing forms is undefined behaviour: <code>delete</code> on memory from <code>new[]</code>, or <code>delete[]</code> on memory from <code>new</code>.`, `Using memory after <code>delete</code> ("use after free") can silently corrupt other data. It is one of the most common security bugs in C and C++.`],
    tips: [`Visual Studio can find leaks: add <code>#define _CRTDBG_MAP_ALLOC</code>, include <code>&lt;crtdbg.h&gt;</code> and call <code>_CrtDumpMemoryLeaks()</code> at the end of a Debug build. AddressSanitizer (<code>/fsanitize=address</code>) catches use-after-free.`],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'new-delete-p1', code: String.raw`
#include <iostream>

int main() {
    int* p = new int{10};
    int* q = p;
    *q = 25;
    std::cout << *p << "\n";
    delete p;
}` },
      { lv: 'e', kind: 'think', q: 'Where does each live: <code>int a = 1;</code> inside a function, and <code>new int{1}</code>?', answer: '<code>a</code> lives on the stack and is freed at the end of its block. The <code>new int</code> lives on the heap until someone calls <code>delete</code> on its address.' },
      { lv: 'i', kind: 'write', q: 'Allocate an array of 5 ints with <code>new[]</code>, fill it with 1, 2, 3, 4, 5, print their sum <code>15</code>, and free it correctly.', id: 'new-delete-p3', code: String.raw`
#include <iostream>

int main() {
    int* a = new int[5];
    for (int i = 0; i < 5; ++i) a[i] = i + 1;
    int sum = 0;
    for (int i = 0; i < 5; ++i) sum += a[i];
    std::cout << sum << "\n";
    delete[] a;
}` },
      { lv: 'i', kind: 'write', q: 'Rewrite the previous task with <code>std::vector&lt;int&gt;</code> instead of <code>new[]</code>. Output: <code>15</code>.', id: 'new-delete-p4', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> a(5);
    for (int i = 0; i < 5; ++i) a[i] = i + 1;
    int sum = 0;
    for (int x : a) sum += x;
    std::cout << sum << "\n";
}` },
      { lv: 'a', kind: 'predict', q: 'Order of destruction. What does this print?', id: 'new-delete-p5', code: String.raw`
#include <iostream>
#include <memory>

struct Tag {
    char c;
    explicit Tag(char ch) : c(ch) {}
    ~Tag() { std::cout << c; }
};

int main() {
    Tag a{'A'};
    auto b = std::make_unique<Tag>('B');
    Tag c{'C'};
    b.reset();
    std::cout << "|";
}` },
      { lv: 'a', kind: 'think', q: 'This function leaks when <code>size &gt; 100</code>. Give two ways to fix it.<br><code>void f(int size) { int* buf = new int[size]; if (size &gt; 100) return; delete[] buf; }</code>', answer: 'Either add <code>delete[] buf;</code> before every early return (fragile), or, much better, use <code>std::vector&lt;int&gt; buf(size);</code> (or <code>std::make_unique&lt;int[]&gt;(size)</code>) so the memory is freed automatically on every path.' },
      { lv: 'h', kind: 'write', q: 'Write a function <code>std::unique_ptr&lt;std::string&gt; makeGreeting(const std::string&amp; name)</code> that returns a heap string <code>"Hello, " + name</code>. Print <code>Hello, Asha</code>.', id: 'new-delete-p7', code: String.raw`
#include <iostream>
#include <memory>
#include <string>

std::unique_ptr<std::string> makeGreeting(const std::string& name) {
    return std::make_unique<std::string>("Hello, " + name);
}

int main() {
    auto g = makeGreeting("Asha");
    std::cout << *g << "\n";
}` },
      { lv: 'h', kind: 'predict', q: 'Scopes and destructors. What does this print?', id: 'new-delete-p8', code: String.raw`
#include <iostream>

struct Step {
    int n;
    explicit Step(int x) : n(x) { std::cout << "+" << n; }
    ~Step() { std::cout << "-" << n; }
};

int main() {
    Step a{1};
    for (int i = 2; i <= 3; ++i) {
        Step s{i};
    }
    std::cout << "\n";
}` }
    ] },

  { id: 'classes', title: 'Classes: data and behaviour together',
    plain: `A <b>class</b> bundles data (<b>members</b>) with the functions that work on it (<b>member functions</b>). <code>private</code> members can be touched only by the class itself, so the class can protect its rules. A <b>constructor</b> sets up a new object.`,
    think: `A bank account in a branch. You cannot walk into the vault and change your balance (private data). You go to the counter and ask for a deposit or withdrawal (public member functions), and the clerk checks the rules first.`,
    syntax: String.raw`class Account {
public:
    Account(std::string owner, double opening);   // constructor
    void deposit(double amount);
    double balance() const;                      // const: does not change the object
private:
    std::string owner_;
    double balance_ = 0;
};

Account::Account(std::string owner, double opening)
    : owner_(owner), balance_(opening) {}        // member initialiser list`,
    body: `<ul>
<li>The <b>member initialiser list</b> (<code>: owner_(owner), balance_(opening)</code>) initialises members directly. Prefer it to assigning inside the body. Members are initialised in the order they are <b>declared</b> in the class, not the order in the list.</li>
<li>A member function marked <code>const</code> promises not to change the object. Only <code>const</code> functions can be called on a <code>const</code> object or through a <code>const&amp;</code>.</li>
<li>Mark single-argument constructors <code>explicit</code> to stop surprise conversions (<code>Account a = 5;</code>).</li>
<li>Unlike C#, a class object is a value: <code>Account b = a;</code> makes an independent copy, and objects can live on the stack with no <code>new</code>.</li>
<li>A common naming style marks private members with a trailing underscore, as here.</li>
</ul>`,
    examples: [
      { t: 'A class that guards its rules', id: 'classes-ex1', code: String.raw`
#include <iostream>
#include <string>

class Account {
public:
    Account(std::string owner, double opening) : owner_(owner), balance_(opening) {}

    bool withdraw(double amount) {
        if (amount <= 0 || amount > balance_) return false;
        balance_ -= amount;
        return true;
    }
    void deposit(double amount) { if (amount > 0) balance_ += amount; }
    double balance() const { return balance_; }
    const std::string& owner() const { return owner_; }

private:
    std::string owner_;
    double balance_;
};

int main() {
    Account acc{"Ravi", 1000};
    acc.deposit(250);
    std::cout << std::boolalpha << acc.withdraw(5000) << " " << acc.withdraw(200) << "\n";
    std::cout << acc.owner() << ": " << acc.balance() << "\n";
}` },
      { t: 'Several constructors and default values', id: 'classes-ex2', code: String.raw`
#include <iostream>

class Rect {
public:
    Rect() = default;                          // uses the defaults below
    Rect(double w, double h) : w_(w), h_(h) {}
    explicit Rect(double side) : Rect(side, side) {}   // delegates

    double area() const { return w_ * h_; }
private:
    double w_ = 1;
    double h_ = 1;
};

int main() {
    Rect a;
    Rect b{3, 4};
    Rect c{5};
    std::cout << a.area() << " " << b.area() << " " << c.area() << "\n";
}` },
      { t: 'Private really is private (does not compile)', id: 'classes-ex3-cerr', code: String.raw`
class Counter {
public:
    void add() { ++value_; }
private:
    int value_ = 0;
};

int main() {
    Counter c;
    c.add();
    c.value_ = 100;
}` },
      { t: 'const objects need const member functions', id: 'classes-ex4', code: String.raw`
#include <iostream>
#include <string>

class Label {
public:
    explicit Label(std::string t) : text_(t) {}
    std::size_t length() const { return text_.size(); }
    void shout() { text_ += "!"; }
    const std::string& text() const { return text_; }
private:
    std::string text_;
};

void print(const Label& l) {
    std::cout << l.text() << " (" << l.length() << ")\n";
    // l.shout();   // error: shout is not const
}

int main() {
    Label l{"Hello"};
    l.shout();
    print(l);
}` }
    ],
    warn: [`Forgetting <code>const</code> on a getter like <code>double balance()</code> means it cannot be called through a <code>const Account&amp;</code>. Mark every function that does not change the object as <code>const</code>.`, `Initialising members in a different order than they are declared can read a member before it is set. MSVC warns about it with <code>/W4</code>.`],
    tips: [`Start with everything private and make public only what users of the class need. A small public surface is easier to keep correct.`],
    practice: [
      { lv: 'e', kind: 'write', q: 'Write a class <code>Counter</code> with a private <code>int count_ = 0;</code>, a member <code>void increment()</code> and a const <code>int value() const</code>. Increment 3 times and print <code>3</code>.', id: 'classes-p1', code: String.raw`
#include <iostream>

class Counter {
public:
    void increment() { ++count_; }
    int value() const { return count_; }
private:
    int count_ = 0;
};

int main() {
    Counter c;
    c.increment();
    c.increment();
    c.increment();
    std::cout << c.value() << "\n";
}` },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'classes-p2', code: String.raw`
#include <iostream>

class Box {
public:
    Box(int w, int h) : w_(w), h_(h) {}
    int area() const { return w_ * h_; }
    void grow() { ++w_; ++h_; }
private:
    int w_, h_;
};

int main() {
    Box b{2, 3};
    b.grow();
    std::cout << b.area() << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Write a class <code>Temperature</code> constructed from Celsius, with <code>double fahrenheit() const</code>. Print <code>Temperature{37}.fahrenheit()</code>: <code>98.6</code>.', id: 'classes-p3', code: String.raw`
#include <iostream>

class Temperature {
public:
    explicit Temperature(double celsius) : c_(celsius) {}
    double fahrenheit() const { return c_ * 9 / 5 + 32; }
private:
    double c_;
};

int main() {
    std::cout << Temperature{37}.fahrenheit() << "\n";
}` },
      { lv: 'i', kind: 'predict', q: 'Objects are values. What does this print?', id: 'classes-p4', code: String.raw`
#include <iostream>

class Wallet {
public:
    void add(int n) { money_ += n; }
    int money() const { return money_; }
private:
    int money_ = 0;
};

int main() {
    Wallet a;
    a.add(50);
    Wallet b = a;
    b.add(25);
    std::cout << a.money() << " " << b.money() << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Write a class <code>Stack</code> of ints backed by a private <code>std::vector&lt;int&gt;</code>, with <code>push</code>, <code>pop</code> (returns the top and removes it), and <code>bool empty() const</code>. Push 1, 2, 3, then pop until empty, printing <code>3 2 1</code> (trailing space fine).', id: 'classes-p5', code: String.raw`
#include <iostream>
#include <vector>

class Stack {
public:
    void push(int x) { items_.push_back(x); }
    int pop() {
        int top = items_.back();
        items_.pop_back();
        return top;
    }
    bool empty() const { return items_.empty(); }
private:
    std::vector<int> items_;
};

int main() {
    Stack s;
    s.push(1);
    s.push(2);
    s.push(3);
    while (!s.empty()) std::cout << s.pop() << " ";
    std::cout << "\n";
}` },
      { lv: 'a', kind: 'predict', q: 'Members are initialised in declaration order. What does this print?', id: 'classes-p6', code: String.raw`
#include <iostream>

class Pair {
public:
    Pair(int v) : second_(v * 2), first_(v) {}
    void show() const { std::cout << first_ << " " << second_ << "\n"; }
private:
    int first_;
    int second_;
};

int main() {
    Pair p{4};
    p.show();
}` },
      { lv: 'h', kind: 'write', q: 'Write a class <code>Fraction</code> that stores a numerator and denominator reduced to lowest terms in the constructor (use <code>std::gcd</code> from <code>&lt;numeric&gt;</code>), with <code>Fraction plus(const Fraction&amp; o) const</code> and <code>void print() const</code> printing <code>n/d</code>. Print 1/6 plus 1/3: <code>1/2</code>.', id: 'classes-p7', code: String.raw`
#include <iostream>
#include <numeric>

class Fraction {
public:
    Fraction(int n, int d) {
        int g = std::gcd(n, d);
        num_ = n / g;
        den_ = d / g;
    }
    Fraction plus(const Fraction& o) const {
        return Fraction(num_ * o.den_ + o.num_ * den_, den_ * o.den_);
    }
    void print() const { std::cout << num_ << "/" << den_ << "\n"; }
private:
    int num_ = 0, den_ = 1;
};

int main() {
    Fraction a{1, 6}, b{1, 3};
    a.plus(b).print();
}` },
      { lv: 'h', kind: 'think', q: 'Why should a one-argument constructor usually be <code>explicit</code>?', answer: 'Without <code>explicit</code>, the compiler may use it as an automatic conversion: a function taking a <code>Temperature</code> would silently accept the number 37. With <code>explicit</code> you must write <code>Temperature{37}</code>, so conversions are visible in the code.' }
    ] },

  { id: 'files-headers', title: 'Splitting code into headers and source files',
    plain: `Real programs use many files. A <b>header</b> (<code>.h</code>) holds <b>declarations</b>: what exists. A <b>source file</b> (<code>.cpp</code>) holds <b>definitions</b>: how it works. Other files <code>#include</code> the header to use it, and the linker joins everything at the end.`,
    think: `A restaurant menu and a kitchen. The menu (header) tells customers which dishes exist and what goes in. The kitchen (source file) knows how to make them. Many tables can read the same menu; there is only one kitchen.`,
    body: `<h2>The rules that keep this working</h2>
<ul>
<li>Each <code>.cpp</code> file is compiled <b>alone</b> into its own <code>.obj</code>. It only knows what it <code>#include</code>s.</li>
<li><code>#include "point.h"</code> literally pastes the file in. Quotes search your project first; angle brackets <code>&lt;vector&gt;</code> search the library folders.</li>
<li>Protect every header against being included twice with <code>#pragma once</code> (or classic include guards).</li>
<li><b>One Definition Rule (ODR)</b>: a function or global variable may be <b>declared</b> many times but <b>defined</b> once in the whole program. Define functions in headers only if they are <code>inline</code>, templates, or written inside the class body (those are implicitly inline).</li>
<li>Never write <code>using namespace std;</code> in a header.</li>
</ul>
<h2>Building several files</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Task</th><th>Command (Developer Command Prompt)</th></tr>
<tr><td>Compile and link both files</td><td><code>cl /EHsc /std:c++20 main.cpp point.cpp</code></td></tr>
<tr><td>Name the output</td><td><code>cl /EHsc /std:c++20 main.cpp point.cpp /Fe:shapes.exe</code></td></tr>
<tr><td>Compile only (no link)</td><td><code>cl /c /EHsc /std:c++20 point.cpp</code></td></tr></table></div>
<p>In Visual Studio, add files with <b>Project, Add New Item</b>. Every <code>.cpp</code> in the project is compiled and linked for you.</p>`,
    examples: [
      { t: 'The header: declarations only', src: String.raw`#pragma once
#include <string>

struct Point {
    double x = 0;
    double y = 0;
};

double distance(const Point& a, const Point& b);
std::string describe(const Point& p);`, label: 'point.h' },
      { t: 'The source file: definitions', src: String.raw`#include "point.h"
#include <cmath>
#include <format>

double distance(const Point& a, const Point& b) {
    return std::hypot(b.x - a.x, b.y - a.y);
}

std::string describe(const Point& p) {
    return std::format("({}, {})", p.x, p.y);
}`, label: 'point.cpp' },
      { t: 'Using it', src: String.raw`#include <iostream>
#include "point.h"

int main() {
    Point a{0, 0}, b{3, 4};
    std::cout << describe(a) << " to " << describe(b)
              << " is " << distance(a, b) << "\n";
}`, label: 'main.cpp' },
      { t: 'The same program in one file, so you can see its output', id: 'files-headers-ex4', code: String.raw`
#include <cmath>
#include <format>
#include <iostream>
#include <string>

// --- point.h ---
struct Point {
    double x = 0;
    double y = 0;
};
double distance(const Point& a, const Point& b);
std::string describe(const Point& p);

// --- main.cpp ---
int main() {
    Point a{0, 0}, b{3, 4};
    std::cout << describe(a) << " to " << describe(b) << " is " << distance(a, b) << "\n";
}

// --- point.cpp ---
double distance(const Point& a, const Point& b) {
    return std::hypot(b.x - a.x, b.y - a.y);
}
std::string describe(const Point& p) {
    return std::format("({}, {})", p.x, p.y);
}` },
      { t: 'Classic include guards', src: String.raw`#ifndef SHAPES_POINT_H
#define SHAPES_POINT_H
// ... declarations ...
#endif`, label: 'point.h (old style)' }
    ],
    warn: [`Defining a normal (non-inline) function in a header that two <code>.cpp</code> files include gives the linker error <code>LNK2005: already defined</code>. Put the body in the <code>.cpp</code>, or mark it <code>inline</code>.`, `Declaring a function but forgetting to compile its <code>.cpp</code> gives <code>LNK2019: unresolved external symbol</code>.`],
    tips: [`Include what you use: every file should <code>#include</code> the headers for the names it uses directly, rather than relying on another header to bring them in by accident.`],
    practice: [
      { lv: 'e', kind: 'think', q: 'Which goes in the header and which in the .cpp: <code>int add(int a, int b);</code> and <code>int add(int a, int b) { return a + b; }</code>?', answer: 'The declaration <code>int add(int a, int b);</code> goes in the header. The definition with the body goes in the .cpp file.' },
      { lv: 'e', kind: 'think', q: 'What does <code>#pragma once</code> prevent?', answer: 'It stops the same header from being pasted into one .cpp file twice (for example when two other headers both include it), which would otherwise cause "redefinition" errors for structs and classes.' },
      { lv: 'i', kind: 'think', q: 'You get <code>LNK2019: unresolved external symbol "double __cdecl distance(...)"</code>. Name two likely causes.', answer: 'point.cpp was not compiled and linked (not in the project or missing from the <code>cl</code> command), or the definition does not match the declaration exactly (different parameter types, or different namespace).' },
      { lv: 'i', kind: 'predict', q: 'This is the one-file version of a program split into a header and two sources. What does it print?', id: 'files-headers-p4', code: String.raw`
#include <iostream>

// --- math_utils.h ---
int square(int n);
int cube(int n);

// --- main.cpp ---
int main() {
    std::cout << square(4) + cube(2) << "\n";
}

// --- math_utils.cpp ---
int square(int n) { return n * n; }
int cube(int n) { return n * square(n); }` },
      { lv: 'a', kind: 'write', q: 'Write in one file, but organised as if it were a header plus source: declare <code>double circleArea(double r);</code> above <code>main</code>, define it below <code>main</code> using <code>std::numbers::pi</code> (from <code>&lt;numbers&gt;</code>), and print <code>circleArea(2)</code>: <code>12.5664</code>.', id: 'files-headers-p5', code: String.raw`
#include <iostream>
#include <numbers>

double circleArea(double r);

int main() {
    std::cout << circleArea(2) << "\n";
}

double circleArea(double r) {
    return std::numbers::pi * r * r;
}` },
      { lv: 'a', kind: 'think', q: 'Why is it fine to write a member function body inside the class in a header, but not a free function body?', answer: 'Member functions defined inside the class body are implicitly <code>inline</code>, which allows identical definitions in several .cpp files. A free function defined in a header without <code>inline</code> is defined once per .cpp that includes it, breaking the One Definition Rule.' },
      { lv: 'h', kind: 'write', q: 'Show the effect of an <code>inline</code> function as it would appear in a header: define <code>inline int clamp100(int v)</code> returning v limited to 0..100, and print <code>clamp100(-5)</code>, <code>clamp100(42)</code>, <code>clamp100(250)</code> on one line: <code>0 42 100</code>.', id: 'files-headers-p7', code: String.raw`
#include <iostream>

inline int clamp100(int v) {
    if (v < 0) return 0;
    if (v > 100) return 100;
    return v;
}

int main() {
    std::cout << clamp100(-5) << " " << clamp100(42) << " " << clamp100(250) << "\n";
}` },
      { lv: 'h', kind: 'think', q: 'Write the <code>cl</code> command that builds <code>main.cpp</code>, <code>point.cpp</code> and <code>shape.cpp</code> into <code>app.exe</code> with C++20.', answer: '<code>cl /EHsc /std:c++20 main.cpp point.cpp shape.cpp /Fe:app.exe</code>' }
    ] }
 ]},
 { name: 'Review', topics: [
  { id: 'bugs-basic', title: 'Spot the bug: programs that look right but are not',
    plain: `Each program below compiles, but does not do what its author meant (or contains code that must never run). Read it, decide what is wrong, then open the answer.`,
    think: `Proofreading. The spell checker (the compiler) is happy, because every word is spelled correctly. Only a careful reader notices that the sentence says the opposite of what was meant.`,
    body: `<p>Most beginner bugs fall into a few families: <b>assignment vs comparison</b>, <b>integer arithmetic</b>, <b>off-by-one</b>, <b>uninitialised values</b>, <b>dangling references</b>, and <b>missing break</b>. Turn on <code>/W4</code> in Visual Studio: it catches several of these for you.</p>`,
    bugs: [
      { t: 'The discount that always applies', id: 'bugs-basic-bug1', code: String.raw`
#include <iostream>

int main() {
    int items = 3;
    double total = 300;
    if (items = 10) {
        total *= 0.9;
    }
    std::cout << total << "\n";
}`, a: '<code>items = 10</code> assigns 10 and the result, 10, counts as true, so the discount always applies (and <code>items</code> is now 10). It should be <code>items == 10</code> (or <code>&gt;=</code>). MSVC warns C4706 at <code>/W4</code>.' },
      { t: 'The average that loses its decimals', id: 'bugs-basic-bug2', code: String.raw`
#include <iostream>

int main() {
    int a = 7, b = 8;
    double avg = (a + b) / 2;
    std::cout << avg << "\n";
}`, a: '<code>(a + b) / 2</code> is integer division, giving 7, before it is stored in the double. Write <code>(a + b) / 2.0</code>.' },
      { t: 'One loop too many', src: String.raw`std::vector<int> v{1, 2, 3};
int sum = 0;
for (std::size_t i = 0; i <= v.size(); ++i) {
    sum += v[i];
}`, a: '<code>&lt;=</code> makes the loop read <code>v[3]</code>, one past the end. That is undefined behaviour: it may add garbage or crash. Use <code>i &lt; v.size()</code>, or better a range-for.' },
      { t: 'A total that starts with garbage', src: String.raw`int total;
for (int x : prices) total += x;
std::cout << total;`, a: '<code>total</code> is never initialised, so it starts with whatever was in memory. Reading it is undefined behaviour. Write <code>int total = 0;</code>.' },
      { t: 'The switch that says too much', id: 'bugs-basic-bug5', code: String.raw`
#include <iostream>

int main() {
    int stars = 2;
    switch (stars) {
        case 1: std::cout << "poor ";
        case 2: std::cout << "ok ";
        case 3: std::cout << "good ";
        default: std::cout << "unknown";
    }
    std::cout << "\n";
}`, a: 'Every case is missing <code>break</code>, so execution falls through: it prints <code>ok good unknown</code> instead of <code>ok</code>.' },
      { t: 'The if that does nothing', id: 'bugs-basic-bug6', code: String.raw`
#include <iostream>

int main() {
    int balance = 50;
    if (balance < 0);
    {
        std::cout << "Overdrawn!\n";
    }
}`, a: 'The semicolon after the <code>if</code> is an empty statement, so the <code>if</code> controls nothing. The block below is an ordinary block that always runs. Remove the semicolon. MSVC warns about this one: C4390, empty controlled statement.' },
      { t: 'The reference to nothing', src: String.raw`const std::string& greeting() {
    std::string s = "hello";
    return s;
}
// caller:
std::cout << greeting();`, a: 'The function returns a reference to a local string that is destroyed when the function returns. The caller reads a dangling reference: undefined behaviour. Return <code>std::string</code> by value.' },
      { t: 'The loop that never ends', id: 'bugs-basic-bug8', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{5, 6, 7};
    int count = 0;
    for (int i = static_cast<int>(v.size()) - 1; i >= 0; --i) ++count;
    std::cout << count << "\n";
    // The author first wrote:
    //   for (std::size_t i = v.size() - 1; i >= 0; --i)
    // and the program never stopped.
}`, a: '<code>std::size_t</code> is unsigned, so <code>i &gt;= 0</code> is always true. When <code>i</code> is 0, <code>--i</code> wraps around to a huge number. The fixed version above uses a signed <code>int</code>. MSVC warns about the comparison being always true.' },
      { t: 'Comparing signed and unsigned', id: 'bugs-basic-bug9', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{1, 2, 3};
    int limit = -1;
    if (v.size() > static_cast<std::size_t>(limit)) std::cout << "bigger\n";
    else std::cout << "not bigger\n";
}`, a: 'This prints <code>not bigger</code>. Converting -1 to the unsigned <code>std::size_t</code> gives the largest possible value, so 3 is not bigger. Without the cast the compiler does the same conversion silently (with a warning). Compare signed with signed: <code>static_cast&lt;int&gt;(v.size()) &gt; limit</code>, or use <code>std::ssize(v)</code>.' }
    ],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this buggy program actually print?', id: 'bugs-basic-p1', code: String.raw`
#include <iostream>

int main() {
    int x = 3;
    if (x = 0) std::cout << "zero\n";
    else std::cout << "not zero, x is " << x << "\n";
}` },
      { lv: 'e', kind: 'write', q: 'Fix the average program so that the average of 7 and 8 prints <code>7.5</code>.', id: 'bugs-basic-p2', code: String.raw`
#include <iostream>

int main() {
    int a = 7, b = 8;
    double avg = (a + b) / 2.0;
    std::cout << avg << "\n";
}`, starter: String.raw`
#include <iostream>

int main() {
    int a = 7, b = 8;
    double avg = (a + b) / 2;
    std::cout << avg << "\n";
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'bugs-basic-p3', code: String.raw`
#include <iostream>

int main() {
    int count = 0;
    for (int i = 0; i <= 5; ++i) ++count;
    std::cout << count << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Fix the switch so that 2 stars prints only <code>ok</code>.', id: 'bugs-basic-p4', code: String.raw`
#include <iostream>

int main() {
    int stars = 2;
    switch (stars) {
        case 1: std::cout << "poor"; break;
        case 2: std::cout << "ok"; break;
        case 3: std::cout << "good"; break;
        default: std::cout << "unknown";
    }
    std::cout << "\n";
}`, starter: String.raw`
#include <iostream>

int main() {
    int stars = 2;
    switch (stars) {
        case 1: std::cout << "poor";
        case 2: std::cout << "ok";
        case 3: std::cout << "good";
        default: std::cout << "unknown";
    }
    std::cout << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Print the elements of {5, 6, 7} in reverse order, <code>7 6 5</code> (trailing space fine), with an index loop that cannot wrap around.', id: 'bugs-basic-p5', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{5, 6, 7};
    for (std::size_t i = v.size(); i-- > 0; ) std::cout << v[i] << " ";
    std::cout << "\n";
}` },
      { lv: 'a', kind: 'think', q: 'Why might a program with an uninitialised variable work in Debug and fail in Release?', answer: 'In a Debug build MSVC fills uninitialised stack memory with a fixed pattern (0xCC) and adds runtime checks, while in Release the memory holds whatever was there before and the optimiser may assume the read never happens. The behaviour is undefined, so both results are "allowed".' },
      { lv: 'h', kind: 'predict', q: 'Integer overflow avoided with long long, but one line still overflows before the conversion. What does this print?', id: 'bugs-basic-p7', code: String.raw`
#include <iostream>

int main() {
    int perDay = 86400;
    long long good = static_cast<long long>(perDay) * 365 * 100;
    std::cout << good << "\n";
    std::cout << (good > 2147483647 ? "too big for int" : "fits in int") << "\n";
}` },
      { lv: 'h', kind: 'write', q: 'Fix <code>greeting()</code> so it no longer returns a dangling reference, and print <code>hello</code>.', id: 'bugs-basic-p8', code: String.raw`
#include <iostream>
#include <string>

std::string greeting() {
    std::string s = "hello";
    return s;
}

int main() {
    std::cout << greeting() << "\n";
}`, starter: String.raw`
#include <iostream>
#include <string>

const std::string& greeting() {
    std::string s = "hello";
    return s;
}

int main() {
    std::cout << greeting() << "\n";
}` }
    ] },

  { id: 'cheat-basic', title: 'Cheat sheet',
    plain: `The beginner track on one page. Keep it open while you write your first programs.`,
    body: `<h2>Program skeleton and building</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Need</th><th>Write</th></tr>
<tr><td>Print</td><td><code>std::cout &lt;&lt; "x = " &lt;&lt; x &lt;&lt; "\\n";</code></td></tr>
<tr><td>Read a word / number</td><td><code>std::cin &gt;&gt; x;</code></td></tr>
<tr><td>Read a line</td><td><code>std::getline(std::cin, line);</code></td></tr>
<tr><td>Formatted text</td><td><code>std::format("{:.2f}", price)</code></td></tr>
<tr><td>Build</td><td><code>cl /EHsc /std:c++20 /W4 main.cpp</code></td></tr></table></div>
<h2>Types and variables</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Need</th><th>Write</th></tr>
<tr><td>Whole number</td><td><code>int n{0};</code> or <code>long long big{0};</code></td></tr>
<tr><td>Decimal</td><td><code>double d{0.0};</code></td></tr>
<tr><td>Text / one character</td><td><code>std::string s{"hi"};</code> / <code>char c{'A'};</code></td></tr>
<tr><td>Let the compiler pick</td><td><code>auto x = 3.5;</code></td></tr>
<tr><td>Fixed value</td><td><code>const int max = 10;</code> / <code>constexpr int n = 4;</code></td></tr>
<tr><td>Convert</td><td><code>static_cast&lt;double&gt;(n)</code>, <code>std::to_string(n)</code>, <code>std::stoi(s)</code></td></tr></table></div>
<h2>Control flow</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Need</th><th>Write</th></tr>
<tr><td>Decide</td><td><code>if (a &gt; b) { } else if (...) { } else { }</code></td></tr>
<tr><td>Pick by value</td><td><code>switch (n) { case 1: ...; break; default: ...; }</code></td></tr>
<tr><td>Count</td><td><code>for (int i = 0; i &lt; n; ++i) { }</code></td></tr>
<tr><td>Every element</td><td><code>for (const auto&amp; x : v) { }</code></td></tr>
<tr><td>While true</td><td><code>while (cond) { }</code> / <code>do { } while (cond);</code></td></tr></table></div>
<h2>Functions and parameters</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Need</th><th>Write</th></tr>
<tr><td>Small value in</td><td><code>int f(int x)</code></td></tr>
<tr><td>Big object, read only</td><td><code>void f(const std::string&amp; s)</code></td></tr>
<tr><td>Change the caller's variable</td><td><code>void f(int&amp; x)</code></td></tr>
<tr><td>Maybe-missing object</td><td><code>void f(const Item* p)</code>, check <code>if (p)</code></td></tr></table></div>
<h2>Containers and strings</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Need</th><th>Write</th></tr>
<tr><td>Growable list</td><td><code>std::vector&lt;int&gt; v{1, 2}; v.push_back(3); v.size();</code></td></tr>
<tr><td>Fixed list</td><td><code>std::array&lt;int, 3&gt; a{};</code></td></tr>
<tr><td>Checked access</td><td><code>v.at(i)</code> (throws <code>std::out_of_range</code>)</td></tr>
<tr><td>Find in text</td><td><code>if (s.find("x") != std::string::npos)</code></td></tr>
<tr><td>Part of text</td><td><code>s.substr(start, count)</code></td></tr></table></div>
<h2>Classes and memory</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Need</th><th>Write</th></tr>
<tr><td>Data bundle</td><td><code>struct P { int x = 0; int y = 0; };</code></td></tr>
<tr><td>Named choices</td><td><code>enum class Color { Red, Green };</code></td></tr>
<tr><td>Class with rules</td><td><code>class A { public: ... private: ... };</code></td></tr>
<tr><td>Getter</td><td><code>int value() const { return value_; }</code></td></tr>
<tr><td>One heap object</td><td><code>auto p = std::make_unique&lt;T&gt;(args);</code></td></tr>
<tr><td>Header guard</td><td><code>#pragma once</code></td></tr></table></div>`,
    examples: [
      { t: 'Most of the sheet in one program', id: 'cheat-basic-ex1', code: String.raw`
#include <format>
#include <iostream>
#include <string>
#include <vector>

enum class Level { Junior, Senior };

struct Employee {
    std::string name;
    Level level = Level::Junior;
    double salary = 0;
};

double raise(const Employee& e) {
    return e.level == Level::Senior ? e.salary * 0.10 : e.salary * 0.05;
}

int main() {
    std::vector<Employee> staff{{"Asha", Level::Senior, 120000}, {"John", Level::Junior, 55000}};
    double total = 0;
    for (const auto& e : staff) {
        double r = raise(e);
        total += r;
        std::cout << std::format("{:<6}{:>10.2f}\n", e.name, r);
    }
    std::cout << std::format("{:<6}{:>10.2f}\n", "Total", total);
}` }
    ],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'cheat-basic-p1', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{3, 1, 4};
    v.push_back(1);
    int sum = 0;
    for (int x : v) sum += x;
    std::cout << v.size() << " " << sum << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Read numbers until the input ends (input: <code>4 8 15 16 23 42</code>) and print the count and the total: <code>6 108</code>.', hint: '<code>while (std::cin &gt;&gt; n)</code> stops when input runs out.', id: 'cheat-basic-p2', stdin: '4 8 15 16 23 42', code: String.raw`
#include <iostream>

int main() {
    int n, count = 0, total = 0;
    while (std::cin >> n) {
        ++count;
        total += n;
    }
    std::cout << count << " " << total << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Given a vector of words {"apple", "kiwi", "banana", "fig"}, print the longest word and its length: <code>banana 6</code>.', id: 'cheat-basic-p3', code: String.raw`
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> words{"apple", "kiwi", "banana", "fig"};
    std::string longest;
    for (const auto& w : words) if (w.size() > longest.size()) longest = w;
    std::cout << longest << " " << longest.size() << "\n";
}` },
      { lv: 'h', kind: 'write', q: 'Write a class <code>Inventory</code> holding a vector of <code>struct Item { std::string name; int qty; }</code>, with <code>void add(std::string name, int qty)</code> (adds to the existing item if the name exists) and <code>int total() const</code>. Add pen 5, book 2, pen 3 and print <code>2 items, 10 units</code>.', id: 'cheat-basic-p4', code: String.raw`
#include <iostream>
#include <string>
#include <vector>

struct Item {
    std::string name;
    int qty = 0;
};

class Inventory {
public:
    void add(const std::string& name, int qty) {
        for (auto& it : items_) {
            if (it.name == name) { it.qty += qty; return; }
        }
        items_.push_back({name, qty});
    }
    int total() const {
        int t = 0;
        for (const auto& it : items_) t += it.qty;
        return t;
    }
    std::size_t count() const { return items_.size(); }
private:
    std::vector<Item> items_;
};

int main() {
    Inventory inv;
    inv.add("pen", 5);
    inv.add("book", 2);
    inv.add("pen", 3);
    std::cout << inv.count() << " items, " << inv.total() << " units\n";
}` },
      { lv: 'h', kind: 'predict', q: 'Everything together. What does this print?', id: 'cheat-basic-p5', code: String.raw`
#include <iostream>
#include <string>

struct Score { std::string who; int points = 0; };

void award(Score& s, int pts) { s.points += pts; }
Score copyWithBonus(Score s) { s.points += 100; return s; }

int main() {
    Score a{"Anu", 10};
    award(a, 5);
    Score b = copyWithBonus(a);
    award(b, 1);
    std::cout << a.points << " " << b.points << "\n";
}` },
      { lv: 'i', kind: 'think', q: 'Which parameter style would you choose for each: a <code>double</code> price you only read; a <code>std::vector&lt;Order&gt;</code> you only read; a counter the function must increase?', answer: '<code>double price</code> (by value), <code>const std::vector&lt;Order&gt;&amp; orders</code> (const reference, no copy), and <code>int&amp; counter</code> (non-const reference so the caller sees the change).' }
    ] }
 ]}
]};
