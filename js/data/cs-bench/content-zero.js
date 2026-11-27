const CS_ZERO = { id: 'zero', name: 'C# from Zero', level: 'Beginner', parts: [
 { name: 'Getting started', topics: [
  { id: 'start', title: 'Start here: how this bench works',
    plain: 'Pick a topic on the left. Every example shows the <b>real output</b>, recorded by compiling and running it on <b>.NET 10</b>. Press <b>Run</b> to load an example into the workbench on the right.',
    think: 'It is a lab notebook where every experiment has already been run once, and the result is taped next to it. You can still change the experiment and ask what would happen.',
    body: `<h2>What you can do here</h2>
<ul>
<li><b>Read</b> a lesson: plain words first, then the syntax, then examples with their real output.</li>
<li><b>Run</b> an example: it opens in the workbench with the output it really printed.</li>
<li><b>Change</b> the code: the page can't run new code itself, so press <b>Ask Claude</b> to have Claude trace what your version does, or copy it into your own project.</li>
<li><b>Practice</b>: <i>What does it print?</i> questions are checked exactly against the real output. <i>Write it</i> questions are checked by Claude, and each has a model solution with its real output.</li>
</ul>
<h2>Run the code on your own machine</h2>
<p>Install the .NET SDK, then in a terminal:</p>
<div class="tbl-wrap"><table class="t"><tr><th>Step</th><th>Command</th></tr>
<tr><td>Make a console project</td><td><code>dotnet new console -o Demo</code></td></tr>
<tr><td>Go into it</td><td><code>cd Demo</code></td></tr>
<tr><td>Replace <code>Program.cs</code> with the example, then run</td><td><code>dotnet run</code></td></tr></table></div>
<p>The examples use <b>top-level statements</b> (no <code>class Program</code> or <code>Main</code> needed) and the <b>implicit usings</b> of an ASP.NET Core project, so <code>System</code>, <code>System.Linq</code>, <code>System.Collections.Generic</code> and friends are already imported. If something does not compile in a plain console project, make the project with <code>dotnet new web</code> instead.</p>`,
    examples: [
      { t: 'Your first look', id: 'start-ex1', code: String.raw`
Console.WriteLine("Hello from .NET!");
Console.WriteLine($"2 + 3 = {2 + 3}");` },
      { t: 'A slightly bigger program', id: 'start-ex2', code: String.raw`
var names = new List<string> { "Asha", "Ravi", "Meena" };
foreach (var name in names)
{
    Console.WriteLine($"Hello, {name}!");
}
Console.WriteLine($"That was {names.Count} people.");`, expect: '<code>foreach</code> walks the list in order.' }
    ],
    tips: ['Press <b>Ctrl+Enter</b> in the workbench to show the output of the code in it.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'start-p1', code: String.raw`
Console.WriteLine("A");
Console.WriteLine("B" + "C");` },
      { lv: 'e', kind: 'write', q: 'Print <code>Hello, C#!</code> on one line.', id: 'start-p2', code: String.raw`
Console.WriteLine("Hello, C#!");` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'start-p3', code: String.raw`
int a = 4, b = 5;
Console.WriteLine($"{a} x {b} = {a * b}");` },
      { lv: 'i', kind: 'write', q: 'Print the numbers 1, 2 and 3, each on its own line, using a loop.', id: 'start-p4', code: String.raw`
for (int i = 1; i <= 3; i++)
{
    Console.WriteLine(i);
}` },
      { lv: 'a', kind: 'write', q: 'Make a list with the words <code>red</code>, <code>green</code> and <code>blue</code> and print them on one line separated by commas: <code>red, green, blue</code>.', hint: 'Use <code>string.Join</code>.', id: 'start-p5', code: String.raw`
var colors = new List<string> { "red", "green", "blue" };
Console.WriteLine(string.Join(", ", colors));` },
      { lv: 'h', kind: 'think', q: 'The examples here do not have <code>using System;</code> at the top. Why do they still compile, and what would you do if one did not compile in your own console project?', answer: 'The project turns on <b>implicit usings</b>, which import common namespaces such as <code>System</code> and <code>System.Linq</code> for you. The examples use the larger set from an ASP.NET Core project, so in a plain console project you may need to add a <code>using</code> line yourself, or create the project with <code>dotnet new web</code>.' }
    ] },
  { id: 'hello', title: 'Your first program',
    plain: 'A C# program is text in a <code>.cs</code> file. The <b>compiler</b> turns it into <b>IL</b> (intermediate language), and the <b>.NET runtime</b> turns the IL into machine code and runs it.',
    think: 'You write a recipe in English (C#). The compiler translates it into a universal kitchen language (IL). Each kitchen (the runtime on Windows, Linux or Mac) cooks from that.',
    syntax: String.raw`// Top-level statements: the file itself is the program
Console.WriteLine("Hello!");

// The classic way, still valid
class Program
{
    static void Main(string[] args)
    {
        Console.WriteLine("Hello!");
    }
}`,
    body: `<p>Since C# 9 a program can start with <b>top-level statements</b>: you just write the statements, and the compiler wraps them in a hidden <code>Main</code> method for you. Only one file in a project can do this.</p>
<h2>What happens when you run <code>dotnet run</code></h2>
<p>The <b>SDK</b> (the developer kit) builds your project. The <b>C# compiler</b> (Roslyn) checks your code and writes <b>IL</b> into an <b>assembly</b> (a <code>.dll</code>). When the program starts, the <b>CLR</b> (Common Language Runtime) loads the assembly, and the <b>JIT</b> (just-in-time compiler) turns each method into machine code the first time it is called. The CLR also manages memory for you with a <b>garbage collector</b>.</p>
<div class="tbl-wrap"><table class="t"><tr><th>Command</th><th>What it does</th></tr>
<tr><td><code>dotnet new console -o Demo</code></td><td>Creates a project folder with <code>Demo.csproj</code> and <code>Program.cs</code></td></tr>
<tr><td><code>dotnet build</code></td><td>Compiles the project into <code>bin/Debug/net10.0/Demo.dll</code></td></tr>
<tr><td><code>dotnet run</code></td><td>Builds if needed, then runs it</td></tr></table></div>
<p><b>If you know C++:</b> there are no header files, no linker step you manage, and no <code>delete</code>. The runtime frees objects you no longer use.</p>`,
    examples: [
      { t: 'Hello with top-level statements', id: 'hello-ex1', code: String.raw`
Console.WriteLine("Hello, world!");
Console.Write("Same line, ");
Console.WriteLine("then a new line.");`, expect: '<code>Write</code> stays on the same line; <code>WriteLine</code> ends the line.' },
      { t: 'The classic Main method (a whole Program.cs without top-level statements)', label: 'Program.cs', src: String.raw`namespace HelloApp;

class Program
{
    static void Main(string[] args)
    {
        Console.WriteLine("Hello from a Main method.");
    }
}` },
      { t: 'A typo the compiler catches', id: 'hello-ex3-cerr', code: String.raw`
Console.WriteLine("Hello")
Console.WriteLine("World");`, expect: 'The compiler stops at the missing semicolon and tells you the line and column.' }
    ],
    warn: ['C# is case-sensitive: <code>console.writeline</code> does not compile. It must be <code>Console.WriteLine</code>.'],
    tips: ['Read compiler errors from the top. The first error is usually the real one; later ones are often caused by it.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'hello-p1', code: String.raw`
Console.Write("Good ");
Console.Write("morning");
Console.WriteLine("!");` },
      { lv: 'e', kind: 'write', q: 'Print two lines: <code>Line one</code> and <code>Line two</code>.', id: 'hello-p2', code: String.raw`
Console.WriteLine("Line one");
Console.WriteLine("Line two");` },
      { lv: 'i', kind: 'predict', q: 'What does this print? (<code>\\n</code> inside a string is a new line.)', id: 'hello-p3', code: String.raw`
Console.WriteLine("a\nb");
Console.WriteLine("c\td");` },
      { lv: 'i', kind: 'write', q: 'Print <code>C:\\temp\\file.txt</code> exactly, using a verbatim string (<code>@"..."</code>) so you do not have to double the backslashes.', id: 'hello-p4', code: String.raw`
Console.WriteLine(@"C:\temp\file.txt");` },
      { lv: 'a', kind: 'write', q: 'Write a static class <code>App</code> with a method <code>Run()</code> that prints <code>Running</code>, and call it from a top-level statement.', id: 'hello-p5', code: String.raw`
App.Run();

static class App
{
    public static void Run() => Console.WriteLine("Running");
}` },
      { lv: 'a', kind: 'think', q: 'Put these in the order they happen when you type <code>dotnet run</code>: JIT compiles a method to machine code, the C# compiler writes IL into a .dll, the CLR loads the assembly.', answer: 'The C# compiler writes IL into a .dll, then the CLR loads the assembly, then the JIT compiles each method to machine code the first time it is called.' },
      { lv: 'h', kind: 'think', q: 'Why can only one file in a project use top-level statements?', answer: 'Top-level statements become the program\'s single entry point (a hidden <code>Main</code>). A program can only have one entry point, so two files with top-level statements would give the compiler two starting places.' }
    ] },
  { id: 'words', title: 'Words you will meet',
    plain: 'A short dictionary of the .NET words that appear in every lesson and every error message.',
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Word</th><th>Meaning in plain words</th></tr>
<tr><td>CLR</td><td>Common Language Runtime: the engine that loads and runs .NET programs, manages memory and handles exceptions</td></tr>
<tr><td>BCL</td><td>Base Class Library: the built-in types such as <code>string</code>, <code>List&lt;T&gt;</code>, <code>File</code>, <code>HttpClient</code></td></tr>
<tr><td>SDK</td><td>The developer kit: the compiler, the <code>dotnet</code> command and project templates</td></tr>
<tr><td>Runtime</td><td>What a machine needs to run a .NET app (the CLR plus the libraries), without the developer tools</td></tr>
<tr><td>Assembly</td><td>A compiled unit, usually a <code>.dll</code>, holding IL code and metadata</td></tr>
<tr><td>Namespace</td><td>A name prefix that groups types, like <code>System.Collections.Generic</code></td></tr>
<tr><td>Type</td><td>A kind of value: <code>int</code>, <code>string</code>, or a class you write</td></tr>
<tr><td>Value type</td><td>A type whose variable holds the value itself (<code>int</code>, <code>double</code>, <code>bool</code>, structs). Copying copies the value</td></tr>
<tr><td>Reference type</td><td>A type whose variable holds a reference to an object (classes, <code>string</code>, arrays). Copying copies the reference</td></tr>
<tr><td>Object</td><td>One instance of a type in memory, made with <code>new</code></td></tr>
<tr><td>GC</td><td>Garbage collector: frees objects that nothing refers to any more</td></tr>
<tr><td>IL</td><td>Intermediate Language: the CPU-independent code the compiler produces</td></tr>
<tr><td>JIT</td><td>Just-in-time compiler: turns IL into machine code while the program runs</td></tr>
<tr><td>NuGet</td><td>The package manager for .NET libraries (like npm or pip)</td></tr>
<tr><td>Project</td><td>A <code>.csproj</code> file plus source files that build into one assembly</td></tr>
<tr><td>Solution</td><td>A <code>.sln</code> or <code>.slnx</code> file that groups several projects</td></tr></table></div>`,
    examples: [
      { t: 'Asking the runtime about itself', id: 'words-ex1', code: String.raw`
Console.WriteLine(typeof(int).FullName);
Console.WriteLine(typeof(string).FullName);
Console.WriteLine(typeof(List<int>).Namespace);
Console.WriteLine(typeof(int).IsValueType);
Console.WriteLine(typeof(string).IsValueType);`, expect: '<code>int</code> is just a short name for <code>System.Int32</code>, a value type. <code>string</code> is <code>System.String</code>, a reference type.' }
    ],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'words-p1', code: String.raw`
Console.WriteLine(typeof(double).Name);
Console.WriteLine(typeof(bool).Name);` },
      { lv: 'e', kind: 'think', q: 'Which one runs your program: the SDK or the runtime? Which one do you need on a server that only runs the app?', answer: 'The <b>runtime</b> runs the program. A server that only runs the app needs the runtime (or a self-contained build); the SDK is only needed to build.' },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'words-p2', code: String.raw`
Console.WriteLine(typeof(int[]).IsValueType);
Console.WriteLine(typeof(DateTime).IsValueType);` },
      { lv: 'i', kind: 'write', q: 'Print the namespace of <code>StringBuilder</code>. Expected output: <code>System.Text</code>.', id: 'words-p3', code: String.raw`
Console.WriteLine(typeof(System.Text.StringBuilder).Namespace);` },
      { lv: 'a', kind: 'write', q: 'Print the full name of the type behind the C# keyword <code>long</code>. Expected output: <code>System.Int64</code>.', id: 'words-p4', code: String.raw`
Console.WriteLine(typeof(long).FullName);` },
      { lv: 'a', kind: 'write', q: 'Print <code>True</code> if <code>decimal</code> is a value type and <code>False</code> if not, then the same for <code>object</code>, each on its own line.', id: 'words-p5', code: String.raw`
Console.WriteLine(typeof(decimal).IsValueType);
Console.WriteLine(typeof(object).IsValueType);` },
      { lv: 'h', kind: 'think', q: 'A NuGet package contains assemblies. What is inside an assembly, and why can one assembly run on both Windows and Linux?', answer: 'An assembly holds <b>IL</b> code plus <b>metadata</b> describing its types. IL is not tied to a CPU or OS; the runtime on each machine JIT-compiles it to that machine\'s code.' }
    ] }
 ]},
 { name: 'The basics', topics: [
  { id: 'variables', title: 'Variables and types',
    plain: 'A variable is a named box that holds a value of one <b>type</b>. Once declared, the type never changes.',
    think: 'Labelled jars on a shelf. A jar labelled <code>int</code> only ever holds whole numbers.',
    syntax: String.raw`int count = 3;
double price = 9.99;
decimal money = 19.95m;
bool done = false;
char letter = 'A';
string name = "Asha";
var total = 10;          // the compiler infers int
const int Max = 100;     // can never change`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Type</th><th>Holds</th><th>Example</th></tr>
<tr><td><code>int</code></td><td>Whole numbers, about ±2.1 billion</td><td><code>42</code></td></tr>
<tr><td><code>long</code></td><td>Bigger whole numbers</td><td><code>9_000_000_000L</code></td></tr>
<tr><td><code>double</code></td><td>Fractions, fast but binary (inexact)</td><td><code>0.1</code></td></tr>
<tr><td><code>decimal</code></td><td>Fractions, exact in base 10. Use for money</td><td><code>19.95m</code></td></tr>
<tr><td><code>bool</code></td><td><code>true</code> or <code>false</code></td><td><code>true</code></td></tr>
<tr><td><code>char</code></td><td>One UTF-16 character</td><td><code>'A'</code></td></tr>
<tr><td><code>string</code></td><td>Text</td><td><code>"hi"</code></td></tr></table></div>
<h2>Value types and reference types</h2>
<p>Assigning a <b>value type</b> (int, double, bool, structs) copies the value. Assigning a <b>reference type</b> (classes, arrays, lists) copies the <i>reference</i>, so both variables point to the same object.</p>
<p><b>If you know C++:</b> a C# class variable behaves like a pointer that the runtime manages. There is no copy constructor for classes.</p>`,
    examples: [
      { t: 'Declaring and using variables', id: 'variables-ex1', code: String.raw`
int apples = 5;
int oranges = 3;
var total = apples + oranges;
double average = total / 2.0;
Console.WriteLine($"Total: {total}");
Console.WriteLine($"Average: {average}");`, expect: '<code>var</code> still means a fixed type; here the compiler picks <code>int</code>.' },
      { t: 'double is inexact, decimal is exact', id: 'variables-ex2', code: String.raw`
double d = 0.1 + 0.2;
decimal m = 0.1m + 0.2m;
Console.WriteLine(d == 0.3);
Console.WriteLine(m == 0.3m);
Console.WriteLine(d);`, expect: 'Binary floating point can\'t store 0.1 exactly. Use <code>decimal</code> for money.' },
      { t: 'Value copy vs reference copy', id: 'variables-ex3', code: String.raw`
int a = 1;
int b = a;      // copies the value
b = 99;
Console.WriteLine($"a = {a}, b = {b}");

int[] x = { 1, 2, 3 };
int[] y = x;    // copies the reference: same array
y[0] = 99;
Console.WriteLine($"x[0] = {x[0]}, y[0] = {y[0]}");`, expect: 'Changing <code>y</code> changed <code>x</code> too, because arrays are reference types.' },
      { t: 'The type can\'t change', id: 'variables-ex4-cerr', code: String.raw`
var count = 10;
count = "ten";
Console.WriteLine(count);` }
    ],
    warn: ['Integer division drops the fraction: <code>7 / 2</code> is <code>3</code>. Write <code>7 / 2.0</code> to get <code>3.5</code>.',
      'An <code>int</code> that goes past its maximum wraps around silently (unless you use <code>checked</code>).'],
    tips: ['Use <code>var</code> when the type is obvious from the right side (<code>var list = new List&lt;int&gt;();</code>), and write the type when it is not.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'variables-p1', code: String.raw`
int a = 7;
int b = 2;
Console.WriteLine(a / b);
Console.WriteLine(a % b);` },
      { lv: 'e', kind: 'write', q: 'Store your age (use 30) in an <code>int</code> and a name (use <code>Asha</code>) in a <code>string</code>, then print <code>Asha is 30</code>.', id: 'variables-p2', code: String.raw`
int age = 30;
string name = "Asha";
Console.WriteLine($"{name} is {age}");` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'variables-p3', code: String.raw`
var list1 = new List<int> { 1, 2 };
var list2 = list1;
list2.Add(3);
Console.WriteLine(list1.Count);` },
      { lv: 'i', kind: 'write', q: 'Compute the average of 7 and 8 as a <code>double</code> and print it. Expected output: <code>7.5</code>.', id: 'variables-p4', code: String.raw`
int a = 7, b = 8;
double avg = (a + b) / 2.0;
Console.WriteLine(avg);` },
      { lv: 'a', kind: 'predict', q: 'What does this print?', id: 'variables-p5', code: String.raw`
int big = int.MaxValue;
big = big + 1;
Console.WriteLine(big);` },
      { lv: 'a', kind: 'write', q: 'Add <code>0.10m</code> to a decimal total three times, starting from 0, and print the total. Expected output: <code>0.30</code>.', id: 'variables-p6', code: String.raw`
decimal total = 0;
for (int i = 0; i < 3; i++) total += 0.10m;
Console.WriteLine(total);` },
      { lv: 'h', kind: 'write', q: 'Use a <code>checked</code> block to add 1 to <code>int.MaxValue</code>, catch the <code>OverflowException</code>, and print <code>Overflow!</code>.', id: 'variables-p7', code: String.raw`
try
{
    int big = int.MaxValue;
    checked { big = big + 1; }
    Console.WriteLine(big);
}
catch (OverflowException)
{
    Console.WriteLine("Overflow!");
}` }
    ] },
  { id: 'strings', title: 'Strings and formatting',
    plain: 'A <code>string</code> is text. Strings are <b>immutable</b>: every method that "changes" a string returns a new one. <b>Interpolation</b> (<code>$"..."</code>) puts values inside text.',
    think: 'A string is a printed label. To change the words you print a new label; the old one stays as it was.',
    syntax: String.raw`string s = "Hello";
string t = $"Name: {name}, total: {total:N2}";
string path = @"C:\temp\data.csv";      // verbatim: backslashes are literal
string json = """{"id": 1}""";           // raw string literal
s.Length  s.ToUpper()  s.Contains("ell")  s.Substring(1, 3)  s.Replace("l", "L")
string.Join(", ", items)  s.Split(',')  s.Trim()`,
    body: `<h2>Format specifiers</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Write</th><th>Gives (en-US)</th></tr>
<tr><td><code>{1234.5:N2}</code></td><td>1,234.50</td></tr>
<tr><td><code>{0.256:P1}</code></td><td>25.6%</td></tr>
<tr><td><code>{19.9m:C}</code></td><td>$19.90</td></tr>
<tr><td><code>{42:D5}</code></td><td>00042</td></tr>
<tr><td><code>{255:X}</code></td><td>FF</td></tr>
<tr><td><code>{"ab",5}|</code></td><td><code>&nbsp;&nbsp;&nbsp;ab|</code> (right-aligned in 5)</td></tr>
<tr><td><code>{"ab",-5}|</code></td><td><code>ab&nbsp;&nbsp;&nbsp;|</code> (left-aligned)</td></tr></table></div>
<p>Number and currency formats follow the current <b>culture</b>. This bench records with en-US, so a machine set to another culture may print <code>1.234,50</code> instead.</p>`,
    examples: [
      { t: 'Common string operations', id: 'strings-ex1', code: String.raw`
string s = "  Hello, World  ";
string t = s.Trim();
Console.WriteLine($"[{t}]");
Console.WriteLine(t.Length);
Console.WriteLine(t.ToUpper());
Console.WriteLine(t.Contains("World"));
Console.WriteLine(t.Substring(0, 5));
Console.WriteLine(t.Replace("World", "C#"));
Console.WriteLine(t.IndexOf(','));` },
      { t: 'Strings are immutable', id: 'strings-ex2', code: String.raw`
string a = "cat";
string b = a.ToUpper();
Console.WriteLine(a);
Console.WriteLine(b);
a.Replace("c", "b");      // result thrown away
Console.WriteLine(a);`, expect: 'The original stays "cat". You must use the returned string.' },
      { t: 'Formatting numbers and aligning columns', id: 'strings-ex3', code: String.raw`
decimal price = 1234.5m;
double rate = 0.0725;
Console.WriteLine($"Price: {price:C}");
Console.WriteLine($"Rate: {rate:P2}");
Console.WriteLine($"Count: {7:D3}");
Console.WriteLine($"|{"Item",-8}|{"Qty",5}|");
Console.WriteLine($"|{"Pen",-8}|{12,5}|");` },
      { t: 'Split, join and raw strings', id: 'strings-ex4', code: String.raw`
string csv = "red,green,blue";
string[] parts = csv.Split(',');
Console.WriteLine(parts.Length);
Console.WriteLine(string.Join(" | ", parts));
string json = """{"name": "Asha", "age": 30}""";
Console.WriteLine(json);` }
    ],
    warn: ['Building a long string with <code>+=</code> in a loop makes a new string every time. For many pieces use <code>StringBuilder</code> or <code>string.Join</code>.',
      'Comparing user text with <code>==</code> is case-sensitive. Use <code>string.Equals(a, b, StringComparison.OrdinalIgnoreCase)</code> to ignore case.'],
    tips: ['<code>string.IsNullOrWhiteSpace(s)</code> checks for null, empty and spaces in one call.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'strings-p1', code: String.raw`
string s = "banana";
Console.WriteLine(s.Length);
Console.WriteLine(s.ToUpper());
Console.WriteLine(s.IndexOf('n'));` },
      { lv: 'e', kind: 'write', q: 'Given <code>string first = "Ada"</code> and <code>string last = "Lovelace"</code>, print <code>Lovelace, Ada</code> using interpolation.', id: 'strings-p2', code: String.raw`
string first = "Ada";
string last = "Lovelace";
Console.WriteLine($"{last}, {first}");` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'strings-p3', code: String.raw`
string s = "hello";
s.ToUpper();
Console.WriteLine(s);
s = s.ToUpper();
Console.WriteLine(s);` },
      { lv: 'i', kind: 'write', q: 'Print <code>1234567.891</code> with thousands separators and 2 decimals. Expected output: <code>1,234,567.89</code>.', id: 'strings-p4', code: String.raw`
double n = 1234567.891;
Console.WriteLine($"{n:N2}");` },
      { lv: 'a', kind: 'write', q: 'Reverse the word <code>stressed</code> and print the result (<code>desserts</code>).', hint: 'Turn it into a char array, use <code>Array.Reverse</code>, then <code>new string(...)</code>.', id: 'strings-p5', code: String.raw`
string word = "stressed";
char[] chars = word.ToCharArray();
Array.Reverse(chars);
Console.WriteLine(new string(chars));` },
      { lv: 'a', kind: 'predict', q: 'What does this print?', id: 'strings-p6', code: String.raw`
string line = "  a, b ,c  ";
var parts = line.Split(',');
foreach (var p in parts) Console.WriteLine($"[{p.Trim()}]");` },
      { lv: 'h', kind: 'write', q: 'Count the vowels in <code>"Programming in C#"</code> (a, e, i, o, u, any case) and print <code>Vowels: 5</code>.', id: 'strings-p7', code: String.raw`
string text = "Programming in C#";
int count = 0;
foreach (char c in text.ToLower())
{
    if ("aeiou".Contains(c)) count++;
}
Console.WriteLine($"Vowels: {count}");` }
    ] },
  { id: 'console-io', title: 'Reading input and printing output',
    plain: '<code>Console.ReadLine()</code> reads one line of text the user types. It returns a <code>string?</code> (null at the end of input), so you usually convert it with <code>int.Parse</code> or <code>int.TryParse</code>.',
    think: 'ReadLine is a waiter taking one order at a time. The order is always written as words; you turn it into numbers yourself.',
    syntax: String.raw`string? line = Console.ReadLine();
int n = int.Parse(line ?? "0");
if (int.TryParse(line, out int value)) { /* use value */ }
string[] parts = (Console.ReadLine() ?? "").Split(' ');`,
    body: `<p>On this bench, the text a program reads comes from the <b>Input</b> box under the workbench. In each example it is shown above the output.</p>
<ul><li><code>int.Parse("abc")</code> throws a <code>FormatException</code>. <code>int.TryParse</code> returns <code>false</code> instead, which is safer for user input.</li>
<li><code>Console.ReadLine()</code> returns <code>null</code> when there is no more input. With nullable checking on, the compiler warns if you treat it as a definite string, so use <code>?? ""</code>.</li></ul>`,
    examples: [
      { t: 'Read a name and greet', id: 'console-io-ex1', stdin: 'Meena', code: String.raw`
Console.Write("What is your name? ");
string name = Console.ReadLine() ?? "stranger";
Console.WriteLine();
Console.WriteLine($"Hello, {name}!");` },
      { t: 'Read two numbers on one line', id: 'console-io-ex2', stdin: '12 30', code: String.raw`
string[] parts = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries);
int a = int.Parse(parts[0]);
int b = int.Parse(parts[1]);
Console.WriteLine($"{a} + {b} = {a + b}");` },
      { t: 'TryParse for safe input', id: 'console-io-ex3', stdin: '42\nabc\n7', code: String.raw`
string? line;
while ((line = Console.ReadLine()) != null)
{
    if (int.TryParse(line, out int n))
        Console.WriteLine($"{n} doubled is {n * 2}");
    else
        Console.WriteLine($"'{line}' is not a number");
}`, expect: 'The loop ends when ReadLine returns null at the end of the input.' }
    ],
    warn: ['<code>int.Parse</code> on text that is not a number crashes the program with a <code>FormatException</code>. Prefer <code>TryParse</code> for anything a person types.'],
    tips: ['<code>Console.Error.WriteLine</code> writes to the error stream, which stays separate from normal output when you redirect it to a file.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'The input is <code>5</code>. What does this print?', id: 'console-io-p1', stdin: '5', code: String.raw`
int n = int.Parse(Console.ReadLine() ?? "0");
Console.WriteLine(n * n);` },
      { lv: 'e', kind: 'write', q: 'Read a word and print it in capitals. With the input <code>hello</code> it prints <code>HELLO</code>.', id: 'console-io-p2', stdin: 'hello', code: String.raw`
string word = Console.ReadLine() ?? "";
Console.WriteLine(word.ToUpper());` },
      { lv: 'i', kind: 'write', q: 'Read three numbers on one line and print their sum. With the input <code>4 5 6</code> it prints <code>15</code>.', id: 'console-io-p3', stdin: '4 5 6', code: String.raw`
var nums = (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(int.Parse);
Console.WriteLine(nums.Sum());` },
      { lv: 'i', kind: 'predict', q: 'The input is <code>12x</code>. What does this print?', id: 'console-io-p4', stdin: '12x', code: String.raw`
string line = Console.ReadLine() ?? "";
bool ok = int.TryParse(line, out int n);
Console.WriteLine(ok);
Console.WriteLine(n);` },
      { lv: 'a', kind: 'write', q: 'Read lines until the input ends and print how many lines there were and their total length. Input: three lines <code>ab</code>, <code>cde</code>, <code>f</code>. Expected: <code>3 lines, 6 characters</code>.', id: 'console-io-p5', stdin: 'ab\ncde\nf', code: String.raw`
int lines = 0, chars = 0;
string? line;
while ((line = Console.ReadLine()) != null)
{
    lines++;
    chars += line.Length;
}
Console.WriteLine($"{lines} lines, {chars} characters");` },
      { lv: 'h', kind: 'write', q: 'Read numbers (one per line) until the input ends, skip lines that are not numbers, and print the largest. Input: <code>3</code>, <code>x</code>, <code>17</code>, <code>9</code>. Expected: <code>Max: 17</code>.', id: 'console-io-p6', stdin: '3\nx\n17\n9', code: String.raw`
int? max = null;
string? line;
while ((line = Console.ReadLine()) != null)
{
    if (int.TryParse(line, out int n) && (max == null || n > max)) max = n;
}
Console.WriteLine($"Max: {max}");` }
    ] },
  { id: 'operators', title: 'Operators',
    plain: 'Operators compute values: arithmetic (<code>+ - * / %</code>), comparison (<code>== != &lt; &gt;</code>), logic (<code>&amp;&amp; || !</code>) and assignment shortcuts (<code>+= ++</code>).',
    think: 'The buttons on a calculator, plus a few for asking yes/no questions.',
    syntax: String.raw`a + b   a - b   a * b   a / b   a % b
a == b  a != b  a < b  a <= b
x && y  x || y  !x
n += 5;  n++;  ++n;
cond ? valueIfTrue : valueIfFalse
value ?? fallback`,
    body: `<ul><li><b>Integer division</b> keeps only the whole part: <code>7 / 2</code> is <code>3</code>; <code>%</code> gives the remainder.</li>
<li><code>&amp;&amp;</code> and <code>||</code> <b>short-circuit</b>: the right side only runs if needed.</li>
<li><code>n++</code> gives the old value, then adds one; <code>++n</code> adds first.</li>
<li>Precedence: <code>*</code> and <code>/</code> before <code>+</code> and <code>-</code>. When unsure, add brackets.</li></ul>`,
    examples: [
      { t: 'Arithmetic', id: 'operators-ex1', code: String.raw`
int a = 17, b = 5;
Console.WriteLine(a + b);
Console.WriteLine(a - b);
Console.WriteLine(a * b);
Console.WriteLine(a / b);
Console.WriteLine(a % b);
Console.WriteLine(a / (double)b);
Console.WriteLine(2 + 3 * 4);
Console.WriteLine((2 + 3) * 4);` },
      { t: 'Increment, compound assignment and the conditional operator', id: 'operators-ex2', code: String.raw`
int n = 5;
Console.WriteLine(n++);
Console.WriteLine(n);
Console.WriteLine(++n);
n += 10;
n *= 2;
Console.WriteLine(n);
string size = n > 20 ? "big" : "small";
Console.WriteLine(size);` },
      { t: 'Short-circuit keeps you safe', id: 'operators-ex3', code: String.raw`
string? s = null;
if (s != null && s.Length > 3)
    Console.WriteLine("long");
else
    Console.WriteLine("null or short");
Console.WriteLine(s ?? "(none)");` }
    ],
    warn: ['<code>=</code> assigns, <code>==</code> compares. C# refuses <code>if (x = 5)</code> for ints, so this mistake is caught at compile time.'],
    tips: ['<code>Math.Round(2.5)</code> gives 2 (banker\'s rounding). Use <code>Math.Round(2.5, MidpointRounding.AwayFromZero)</code> for 3.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'operators-p1', code: String.raw`
Console.WriteLine(10 / 3);
Console.WriteLine(10 % 3);
Console.WriteLine(10 / 3.0 > 3);` },
      { lv: 'e', kind: 'write', q: 'Print whether 2024 is even: <code>True</code>.', id: 'operators-p2', code: String.raw`
int year = 2024;
Console.WriteLine(year % 2 == 0);` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'operators-p3', code: String.raw`
int x = 3;
int y = x++ + ++x;
Console.WriteLine(x);
Console.WriteLine(y);` },
      { lv: 'i', kind: 'write', q: 'Convert 100 minutes to hours and minutes and print <code>1 h 40 min</code>.', id: 'operators-p4', code: String.raw`
int total = 100;
Console.WriteLine($"{total / 60} h {total % 60} min");` },
      { lv: 'a', kind: 'write', q: 'A year is a leap year if it is divisible by 4, except years divisible by 100, unless also divisible by 400. Print the result for 1900, 2000 and 2024 on separate lines (<code>False</code>, <code>True</code>, <code>True</code>).', id: 'operators-p5', code: String.raw`
foreach (int y in new[] { 1900, 2000, 2024 })
{
    bool leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
    Console.WriteLine(leap);
}` },
      { lv: 'a', kind: 'predict', q: 'What does this print?', id: 'operators-p6', code: String.raw`
Console.WriteLine(Math.Round(2.5));
Console.WriteLine(Math.Round(3.5));
Console.WriteLine(Math.Round(2.5, MidpointRounding.AwayFromZero));` },
      { lv: 'h', kind: 'think', q: 'Why does <code>if (list != null &amp;&amp; list.Count &gt; 0)</code> never crash, but <code>if (list.Count &gt; 0 &amp;&amp; list != null)</code> can?', answer: '<code>&amp;&amp;</code> evaluates left to right and stops as soon as the result is known. In the first form, a null list stops the check before <code>.Count</code> is read. In the second form <code>.Count</code> runs first and throws a <code>NullReferenceException</code> when the list is null.' }
    ] }
 ]},
 { name: 'Control flow and methods', topics: [
  { id: 'conditions', title: 'Decisions: if, switch and patterns',
    plain: '<code>if</code> runs code only when a condition is true. A <code>switch</code> <b>expression</b> picks a value from several cases, and <b>patterns</b> let a case test ranges and types.',
    think: 'A railway junction: the train goes down one track depending on the signal.',
    syntax: String.raw`if (score >= 90) grade = "A";
else if (score >= 75) grade = "B";
else grade = "C";

string label = score switch
{
    >= 90 => "A",
    >= 75 and < 90 => "B",
    _ => "C"          // _ means "anything else"
};`,
    body: `<ul><li>The classic <code>switch</code> <b>statement</b> needs a <code>break</code> (or return) at the end of every case; C# never falls through silently.</li>
<li>The <code>switch</code> <b>expression</b> (C# 8+) returns a value and is usually shorter. If no arm matches, it throws at run time, so end with <code>_</code>.</li>
<li>Patterns: relational (<code>&gt; 5</code>), logical (<code>and</code>, <code>or</code>, <code>not</code>), type (<code>is string s</code>) and constant (<code>null</code>).</li></ul>`,
    examples: [
      { t: 'if / else if / else', id: 'conditions-ex1', code: String.raw`
int temperature = 31;
if (temperature > 30)
    Console.WriteLine("Hot");
else if (temperature > 20)
    Console.WriteLine("Warm");
else
    Console.WriteLine("Cool");` },
      { t: 'switch expression with relational patterns', id: 'conditions-ex2', code: String.raw`
foreach (int score in new[] { 95, 80, 62, 40 })
{
    string grade = score switch
    {
        >= 90 => "A",
        >= 75 => "B",
        >= 60 => "C",
        _ => "F"
    };
    Console.WriteLine($"{score}: {grade}");
}` },
      { t: 'switch statement and type patterns', id: 'conditions-ex3', code: String.raw`
object[] things = { 42, "hello", 3.5, true };
foreach (object o in things)
{
    switch (o)
    {
        case int i when i > 10:
            Console.WriteLine($"big int {i}");
            break;
        case string s:
            Console.WriteLine($"string of length {s.Length}");
            break;
        case double d:
            Console.WriteLine($"double {d}");
            break;
        default:
            Console.WriteLine($"something else: {o}");
            break;
    }
}` }
    ],
    warn: ['A <code>switch</code> expression with no matching arm throws <code>SwitchExpressionException</code>. Always finish with <code>_ =&gt; ...</code> unless you have truly covered every case.'],
    tips: ['<code>if (x is &gt;= 1 and &lt;= 9)</code> reads better than <code>if (x &gt;= 1 &amp;&amp; x &lt;= 9)</code> once you are used to patterns.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'conditions-p1', code: String.raw`
int n = 0;
if (n > 0) Console.WriteLine("positive");
else if (n < 0) Console.WriteLine("negative");
else Console.WriteLine("zero");` },
      { lv: 'e', kind: 'write', q: 'Given <code>int age = 17</code>, print <code>minor</code> if age is under 18 and <code>adult</code> otherwise.', id: 'conditions-p2', code: String.raw`
int age = 17;
Console.WriteLine(age < 18 ? "minor" : "adult");` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'conditions-p3', code: String.raw`
string Day(int d) => d switch
{
    1 or 7 => "weekend",
    >= 2 and <= 6 => "weekday",
    _ => "invalid"
};
Console.WriteLine(Day(1));
Console.WriteLine(Day(4));
Console.WriteLine(Day(9));` },
      { lv: 'i', kind: 'write', q: 'Write FizzBuzz for 1 to 15 with a switch expression on a tuple <code>(i % 3, i % 5)</code>. Print Fizz for multiples of 3, Buzz for 5, FizzBuzz for both, else the number, one per line.', id: 'conditions-p4', code: String.raw`
for (int i = 1; i <= 15; i++)
{
    string s = (i % 3, i % 5) switch
    {
        (0, 0) => "FizzBuzz",
        (0, _) => "Fizz",
        (_, 0) => "Buzz",
        _ => i.ToString()
    };
    Console.WriteLine(s);
}` },
      { lv: 'a', kind: 'write', q: 'Write <code>string Describe(object o)</code> that returns <code>"null"</code> for null, <code>"empty string"</code> for <code>""</code>, <code>"text: X"</code> for other strings, <code>"number"</code> for any int, and <code>"other"</code> otherwise. Print it for <code>null</code>, <code>""</code>, <code>"hi"</code>, <code>5</code>, <code>2.0</code>.', id: 'conditions-p5', code: String.raw`
string Describe(object? o) => o switch
{
    null => "null",
    "" => "empty string",
    string s => $"text: {s}",
    int => "number",
    _ => "other"
};
foreach (var o in new object?[] { null, "", "hi", 5, 2.0 })
    Console.WriteLine(Describe(o));` },
      { lv: 'a', kind: 'predict', q: 'What does this print?', id: 'conditions-p6', code: String.raw`
int x = 15;
if (x is > 10 and < 20 and not 15)
    Console.WriteLine("A");
else if (x is 15 or 25)
    Console.WriteLine("B");
else
    Console.WriteLine("C");` },
      { lv: 'h', kind: 'think', q: 'A switch statement in C# refuses to compile when one case "falls through" into the next. Why did the language designers choose that, and how do you share code between two cases?', answer: 'Silent fall-through is a classic C and C++ bug. C# requires every non-empty case to end with <code>break</code>, <code>return</code>, <code>throw</code> or <code>goto case</code>. To share code, stack the labels (<code>case 1: case 2:</code>) or use <code>case 1 or 2:</code>.' }
    ] },
  { id: 'loops', title: 'Loops: for, while, foreach',
    plain: 'A loop repeats code. <code>for</code> counts, <code>while</code> repeats while a condition holds, and <code>foreach</code> visits every item in a collection.',
    think: 'Walking laps of a track: <code>for</code> counts laps, <code>while</code> runs until you are tired, <code>foreach</code> stops at every bench on the way.',
    syntax: String.raw`for (int i = 0; i < 5; i++) { }
while (condition) { }
do { } while (condition);
foreach (var item in items) { }
break;     // leave the loop
continue;  // skip to the next round`,
    body: `<p>You can't add or remove items from a <code>List</code> while a <code>foreach</code> walks it; the runtime throws <code>InvalidOperationException</code>. Loop backwards with <code>for</code>, or build a new list, or use <code>RemoveAll</code>.</p>`,
    examples: [
      { t: 'Counting with for', id: 'loops-ex1', code: String.raw`
for (int i = 1; i <= 5; i++)
{
    Console.Write(i * i + " ");
}
Console.WriteLine();` },
      { t: 'while and do-while', id: 'loops-ex2', code: String.raw`
int n = 37;
int steps = 0;
while (n != 1)
{
    n = n % 2 == 0 ? n / 2 : 3 * n + 1;
    steps++;
}
Console.WriteLine($"Collatz steps: {steps}");

int k = 10;
do
{
    Console.WriteLine($"do runs at least once, k = {k}");
} while (k < 5);` },
      { t: 'foreach, break and continue', id: 'loops-ex3', code: String.raw`
var words = new[] { "apple", "", "banana", "STOP", "cherry" };
foreach (var w in words)
{
    if (w == "") continue;
    if (w == "STOP") break;
    Console.WriteLine(w);
}` },
      { t: 'Changing a list inside foreach crashes', id: 'loops-ex4', code: String.raw`
var nums = new List<int> { 1, 2, 3, 4 };
try
{
    foreach (var n in nums)
        if (n % 2 == 0) nums.Remove(n);
}
catch (InvalidOperationException ex)
{
    Console.WriteLine(ex.Message);
}
nums.RemoveAll(n => n % 2 == 0);
Console.WriteLine(string.Join(",", nums));` }
    ],
    warn: ['Off-by-one errors are the most common loop bug. For an array of length <code>n</code>, valid indexes are <code>0</code> to <code>n - 1</code>, so use <code>i &lt; n</code>, not <code>i &lt;= n</code>.'],
    tips: ['Prefer <code>foreach</code> when you need the items and not the index. It can\'t go out of bounds.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'loops-p1', code: String.raw`
for (int i = 10; i > 0; i -= 3)
    Console.Write(i + " ");
Console.WriteLine();` },
      { lv: 'e', kind: 'write', q: 'Print the sum of the numbers 1 to 100. Expected output: <code>5050</code>.', id: 'loops-p2', code: String.raw`
int sum = 0;
for (int i = 1; i <= 100; i++) sum += i;
Console.WriteLine(sum);` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'loops-p3', code: String.raw`
int i = 0;
while (true)
{
    i++;
    if (i % 2 == 0) continue;
    if (i > 7) break;
    Console.Write(i);
}
Console.WriteLine();` },
      { lv: 'i', kind: 'write', q: 'Print a 4-row triangle of stars: <code>*</code>, <code>**</code>, <code>***</code>, <code>****</code>, one row per line.', id: 'loops-p4', code: String.raw`
for (int row = 1; row <= 4; row++)
{
    Console.WriteLine(new string('*', row));
}` },
      { lv: 'a', kind: 'write', q: 'Print the multiplication table for 1 to 3 as a grid, each cell right-aligned in width 3: first line <code>  1  2  3</code>.', id: 'loops-p5', code: String.raw`
for (int r = 1; r <= 3; r++)
{
    for (int c = 1; c <= 3; c++)
        Console.Write($"{r * c,3}");
    Console.WriteLine();
}` },
      { lv: 'a', kind: 'predict', q: 'What does this print?', id: 'loops-p6', code: String.raw`
var list = new List<int> { 5, 6, 7, 8 };
for (int i = list.Count - 1; i >= 0; i--)
    if (list[i] % 2 == 0) list.RemoveAt(i);
Console.WriteLine(string.Join(" ", list));` },
      { lv: 'h', kind: 'write', q: 'Print the first 10 prime numbers on one line, separated by spaces: <code>2 3 5 7 11 13 17 19 23 29</code>.', id: 'loops-p7', code: String.raw`
var primes = new List<int>();
for (int n = 2; primes.Count < 10; n++)
{
    bool isPrime = true;
    for (int d = 2; d * d <= n; d++)
        if (n % d == 0) { isPrime = false; break; }
    if (isPrime) primes.Add(n);
}
Console.WriteLine(string.Join(" ", primes));` }
    ] },
  { id: 'methods', title: 'Methods: parameters and return values',
    plain: 'A method is a named block of code you can call with inputs (<b>parameters</b>) and that can give back a result (<b>return value</b>). Parameters are copied in by default; <code>ref</code>, <code>out</code> and <code>in</code> pass the variable itself.',
    think: 'A vending machine: you put in coins (arguments), press a button (call), and get a snack back (return value).',
    syntax: String.raw`static int Add(int a, int b) => a + b;
static void Greet(string name = "friend") { }      // optional
static int Sum(params int[] numbers) { }          // any number of args
static void Swap(ref int a, ref int b) { }        // change caller's variables
static bool TryHalf(int n, out int half) { }      // extra result
static double Area(in Big shape) { }              // read-only by reference
Greet(name: "Asha");                              // named argument`,
    body: `<ul><li>In a file with top-level statements, methods you write among the statements are <b>local functions</b>. In a class they are usually <code>static</code> or instance methods.</li>
<li><b>Overloading</b>: several methods can share a name if their parameter lists differ.</li>
<li><code>=&gt;</code> gives a one-expression body: <code>int Square(int x) =&gt; x * x;</code></li></ul>
<p><b>If you know C++:</b> <code>ref</code> is like a <code>T&amp;</code> parameter, and <code>in</code> is like <code>const T&amp;</code>. Class objects are already passed as references.</p>`,
    examples: [
      { t: 'Defining and calling methods', id: 'methods-ex1', code: String.raw`
int Square(int x) => x * x;
double Average(params double[] values) => values.Sum() / values.Length;
void Greet(string name = "friend", string greeting = "Hello") =>
    Console.WriteLine($"{greeting}, {name}!");

Console.WriteLine(Square(7));
Console.WriteLine(Average(2, 4, 9));
Greet();
Greet("Ravi");
Greet(greeting: "Welcome", name: "Meena");` },
      { t: 'ref and out', id: 'methods-ex2', code: String.raw`
void Swap(ref int a, ref int b) { (a, b) = (b, a); }
bool TryDivide(int x, int y, out int result)
{
    if (y == 0) { result = 0; return false; }
    result = x / y;
    return true;
}

int p = 1, q = 2;
Swap(ref p, ref q);
Console.WriteLine($"p = {p}, q = {q}");
if (TryDivide(10, 3, out int r)) Console.WriteLine($"10 / 3 = {r}");
Console.WriteLine(TryDivide(1, 0, out _));` },
      { t: 'Value parameter vs reference object', id: 'methods-ex3', code: String.raw`
void Reset(int n) { n = 0; }
void Clear(List<int> list) { list.Clear(); }
void Replace(List<int> list) { list = new List<int> { 99 }; }

int number = 5;
Reset(number);
Console.WriteLine(number);

var items = new List<int> { 1, 2, 3 };
Replace(items);
Console.WriteLine(items.Count);
Clear(items);
Console.WriteLine(items.Count);`, expect: 'A method gets a copy of the reference: it can change the list\'s contents, but pointing its parameter at a new list does not affect the caller.' },
      { t: 'Overloading', id: 'methods-ex4', code: String.raw`
Console.WriteLine(Fmt.Describe(5));
Console.WriteLine(Fmt.Describe("five"));
Console.WriteLine(Fmt.Describe(5, 2));

static class Fmt
{
    public static string Describe(int n) => $"int {n}";
    public static string Describe(string s) => $"string '{s}'";
    public static string Describe(int a, int b) => $"two ints {a},{b}";
}` }
    ],
    warn: ['Every <code>out</code> parameter must be assigned before the method returns, or it does not compile.'],
    tips: ['Return a <b>tuple</b> for small multiple results: <code>(int min, int max) Range(...)</code>, then <code>var (lo, hi) = Range(...)</code>.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'methods-p1', code: String.raw`
int Twice(int x) => x * 2;
Console.WriteLine(Twice(Twice(3)));` },
      { lv: 'e', kind: 'write', q: 'Write <code>int Max3(int a, int b, int c)</code> and print <code>Max3(4, 9, 2)</code>, which is <code>9</code>.', id: 'methods-p2', code: String.raw`
int Max3(int a, int b, int c) => Math.Max(a, Math.Max(b, c));
Console.WriteLine(Max3(4, 9, 2));` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'methods-p3', code: String.raw`
void AddOne(int n) { n++; }
void AddOneRef(ref int n) { n++; }
int a = 1;
AddOne(a);
AddOneRef(ref a);
Console.WriteLine(a);` },
      { lv: 'i', kind: 'write', q: 'Write <code>int Sum(params int[] xs)</code> and print <code>Sum()</code>, <code>Sum(1)</code> and <code>Sum(1, 2, 3)</code> on separate lines (0, 1, 6).', id: 'methods-p4', code: String.raw`
int Sum(params int[] xs)
{
    int total = 0;
    foreach (int x in xs) total += x;
    return total;
}
Console.WriteLine(Sum());
Console.WriteLine(Sum(1));
Console.WriteLine(Sum(1, 2, 3));` },
      { lv: 'a', kind: 'write', q: 'Write <code>(int min, int max) MinMax(int[] values)</code> returning a tuple, call it on <code>{ 4, -2, 9, 0 }</code>, deconstruct it and print <code>min=-2 max=9</code>.', id: 'methods-p5', code: String.raw`
(int min, int max) MinMax(int[] values)
{
    int lo = values[0], hi = values[0];
    foreach (int v in values)
    {
        if (v < lo) lo = v;
        if (v > hi) hi = v;
    }
    return (lo, hi);
}
var (min, max) = MinMax(new[] { 4, -2, 9, 0 });
Console.WriteLine($"min={min} max={max}");` },
      { lv: 'a', kind: 'predict', q: 'What does this print?', id: 'methods-p6', code: String.raw`
string Tag(string text, string tag = "b", bool upper = false) =>
    $"<{tag}>{(upper ? text.ToUpper() : text)}</{tag}>";
Console.WriteLine(Tag("hi"));
Console.WriteLine(Tag("hi", upper: true));
Console.WriteLine(Tag(tag: "i", text: "x"));` },
      { lv: 'h', kind: 'write', q: 'Write a recursive <code>long Fact(int n)</code> and print <code>Fact(20)</code>. Expected: <code>2432902008176640000</code>.', id: 'methods-p7', code: String.raw`
long Fact(int n) => n <= 1 ? 1 : n * Fact(n - 1);
Console.WriteLine(Fact(20));` }
    ] },
  { id: 'collections-basics', title: 'Arrays, List, Dictionary and HashSet',
    plain: 'An <b>array</b> has a fixed size. A <code>List&lt;T&gt;</code> grows as you add. A <code>Dictionary&lt;K,V&gt;</code> finds a value by its key. A <code>HashSet&lt;T&gt;</code> keeps each value once.',
    think: 'An egg carton (array, fixed slots), a shopping list (List, add as you go), a phone book (Dictionary, look up by name) and a guest list at the door (HashSet, nobody twice).',
    syntax: String.raw`int[] nums = { 3, 1, 2 };            int[] zeros = new int[5];
var list = new List<string> { "a" };    list.Add("b"); list.Remove("a"); list[0]
var ages = new Dictionary<string, int> { ["Asha"] = 30 };
ages["Ravi"] = 25;  ages.TryGetValue("x", out int a);  ages.ContainsKey("Asha")
var seen = new HashSet<int>();  seen.Add(5);  // returns false if already there`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Type</th><th>Find by index</th><th>Find by value or key</th><th>Add</th></tr>
<tr><td>Array</td><td>O(1)</td><td>O(n)</td><td>fixed size</td></tr>
<tr><td><code>List&lt;T&gt;</code></td><td>O(1)</td><td>O(n)</td><td>O(1) at the end</td></tr>
<tr><td><code>Dictionary&lt;K,V&gt;</code></td><td>n/a</td><td>O(1) by key</td><td>O(1)</td></tr>
<tr><td><code>HashSet&lt;T&gt;</code></td><td>n/a</td><td>O(1)</td><td>O(1)</td></tr></table></div>
<p>Reading a missing key with <code>dict[key]</code> throws <code>KeyNotFoundException</code>. Use <code>TryGetValue</code> or <code>GetValueOrDefault</code>.</p>
<p><b>If you know C++:</b> <code>List&lt;T&gt;</code> is like <code>std::vector</code>, <code>Dictionary</code> like <code>std::unordered_map</code>, <code>HashSet</code> like <code>std::unordered_set</code>, and <code>SortedDictionary</code> like <code>std::map</code>.</p>`,
    examples: [
      { t: 'Arrays and List', id: 'collections-basics-ex1', code: String.raw`
int[] scores = { 70, 85, 90 };
Console.WriteLine(scores.Length);
Console.WriteLine(scores[1]);

var names = new List<string> { "Asha", "Ravi" };
names.Add("Meena");
names.Insert(0, "John");
names.Remove("Ravi");
Console.WriteLine(names.Count);
Console.WriteLine(string.Join(", ", names));
Console.WriteLine(names.Contains("Meena"));` },
      { t: 'Dictionary: count words', id: 'collections-basics-ex2', code: String.raw`
string text = "the cat and the hat and the bat";
var counts = new Dictionary<string, int>();
foreach (var word in text.Split(' '))
{
    counts[word] = counts.GetValueOrDefault(word) + 1;
}
foreach (var (word, count) in counts)
    Console.WriteLine($"{word}: {count}");
Console.WriteLine(counts.TryGetValue("dog", out int d) ? d : -1);`, expect: 'A Dictionary keeps insertion order in practice, but the docs do not promise it. Sort the keys when order matters.' },
      { t: 'HashSet removes duplicates', id: 'collections-basics-ex3', code: String.raw`
var seen = new HashSet<int>();
foreach (int n in new[] { 4, 2, 4, 7, 2, 9 })
{
    if (!seen.Add(n)) Console.WriteLine($"duplicate: {n}");
}
Console.WriteLine($"unique: {seen.Count}");
var a = new HashSet<int> { 1, 2, 3 };
a.IntersectWith(new[] { 2, 3, 4 });
Console.WriteLine(string.Join(",", a));` },
      { t: 'Index out of range', id: 'collections-basics-ex4', code: String.raw`
var list = new List<int> { 10, 20, 30 };
try
{
    Console.WriteLine(list[3]);
}
catch (ArgumentOutOfRangeException)
{
    Console.WriteLine("Index 3 is past the end: valid indexes are 0 to 2.");
}
Console.WriteLine(list[^1]);`, expect: '<code>^1</code> means "one from the end".' }
    ],
    warn: ['A Dictionary key must not change while it is in the dictionary. Use immutable keys such as strings, numbers or records.'],
    tips: ['Ranges work on arrays and strings: <code>arr[1..3]</code> is elements 1 and 2, <code>arr[^2..]</code> is the last two.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'collections-basics-p1', code: String.raw`
var list = new List<int> { 3, 1, 2 };
list.Add(5);
list.Sort();
Console.WriteLine(string.Join(" ", list));
Console.WriteLine(list[0] + list[^1]);` },
      { lv: 'e', kind: 'write', q: 'Make a Dictionary of fruit prices: apple 30, banana 10. Print the price of banana: <code>10</code>.', id: 'collections-basics-p2', code: String.raw`
var prices = new Dictionary<string, int> { ["apple"] = 30, ["banana"] = 10 };
Console.WriteLine(prices["banana"]);` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'collections-basics-p3', code: String.raw`
var set = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { "Red", "red", "Blue" };
Console.WriteLine(set.Count);
Console.WriteLine(set.Contains("BLUE"));` },
      { lv: 'i', kind: 'write', q: 'Given <code>int[] nums = { 4, 8, 15, 16, 23, 42 }</code>, print the elements at indexes 1 to 3 using a range, joined with commas: <code>8,15,16</code>.', id: 'collections-basics-p4', code: String.raw`
int[] nums = { 4, 8, 15, 16, 23, 42 };
Console.WriteLine(string.Join(",", nums[1..4]));` },
      { lv: 'a', kind: 'write', q: 'Count how many times each letter appears in <code>"mississippi"</code> and print the letters in alphabetical order as <code>i=4 m=1 p=2 s=4</code>.', id: 'collections-basics-p5', code: String.raw`
var counts = new SortedDictionary<char, int>();
foreach (char c in "mississippi")
    counts[c] = counts.GetValueOrDefault(c) + 1;
Console.WriteLine(string.Join(" ", counts.Select(kv => $"{kv.Key}={kv.Value}")));` },
      { lv: 'a', kind: 'predict', q: 'What does this print?', id: 'collections-basics-p6', code: String.raw`
var d = new Dictionary<string, List<int>>();
void Add(string k, int v)
{
    if (!d.TryGetValue(k, out var list)) d[k] = list = new List<int>();
    list.Add(v);
}
Add("a", 1); Add("b", 2); Add("a", 3);
Console.WriteLine(d["a"].Count);
Console.WriteLine(d.Count);` },
      { lv: 'h', kind: 'write', q: 'Given <code>int[] nums = { 2, 7, 11, 15 }</code> and target 9, find the two indexes whose values add to the target in one pass with a Dictionary, and print <code>0 1</code>.', id: 'collections-basics-p7', code: String.raw`
int[] nums = { 2, 7, 11, 15 };
int target = 9;
var seen = new Dictionary<int, int>();
for (int i = 0; i < nums.Length; i++)
{
    if (seen.TryGetValue(target - nums[i], out int j))
    {
        Console.WriteLine($"{j} {i}");
        break;
    }
    seen[nums[i]] = i;
}` }
    ] }
 ]},
 { name: 'Types you write', topics: [
  { id: 'classes', title: 'Classes, properties and constructors',
    plain: 'A <b>class</b> is a blueprint for objects. It bundles data (<b>fields</b> and <b>properties</b>) with behaviour (<b>methods</b>). A <b>constructor</b> sets up a new object.',
    think: 'A class is the cookie cutter; each cookie you cut is an object with its own decorations.',
    syntax: String.raw`class Account
{
    private decimal _balance;                 // field
    public string Owner { get; }              // read-only property
    public decimal Balance => _balance;       // computed property
    public static int Count { get; private set; }

    public Account(string owner) { Owner = owner; Count++; }   // constructor
    public void Deposit(decimal amount) { _balance += amount; } // method
}
// primary constructor (C# 12)
class Point(int x, int y) { public int X => x; public int Y => y; }`,
    body: `<ul><li><b>Properties</b> look like fields to callers but run code. <code>{ get; set; }</code> is an auto-property; <code>{ get; init; }</code> can only be set while the object is created.</li>
<li><code>private</code> members are hidden outside the class; <code>public</code> ones are not. The default for members is <code>private</code>.</li>
<li><code>static</code> members belong to the class, not to any one object.</li>
<li>With nullable checking on, a non-nullable <code>string</code> property must be given a value (in the constructor, with <code>= ""</code>, or marked <code>required</code>).</li></ul>`,
    examples: [
      { t: 'A class with state and behaviour', id: 'classes-ex1', code: String.raw`
var acc = new Account("Asha");
acc.Deposit(100m);
acc.Withdraw(30m);
Console.WriteLine($"{acc.Owner}: {acc.Balance:C}");
Console.WriteLine(acc.Withdraw(500m));

class Account
{
    private decimal _balance;
    public string Owner { get; }
    public decimal Balance => _balance;

    public Account(string owner) => Owner = owner;

    public void Deposit(decimal amount) => _balance += amount;

    public bool Withdraw(decimal amount)
    {
        if (amount > _balance) return false;
        _balance -= amount;
        return true;
    }
}` },
      { t: 'Object initializers, init and required', id: 'classes-ex2', code: String.raw`
var p = new Person { Name = "Ravi", Age = 25 };
Console.WriteLine($"{p.Name} ({p.Age})");
p.Age = 26;
Console.WriteLine(p.Age);

class Person
{
    public required string Name { get; init; }
    public int Age { get; set; }
}`, expect: '<code>Name</code> must be set when the object is created and can\'t change after; <code>Age</code> can.' },
      { t: 'Static members and a primary constructor', id: 'classes-ex3', code: String.raw`
var a = new Counter("clicks");
var b = new Counter("views");
a.Hit(); a.Hit(); b.Hit();
Console.WriteLine($"{a.Name}={a.Value}, {b.Name}={b.Value}, total={Counter.Total}");

class Counter(string name)
{
    public static int Total { get; private set; }
    public string Name => name;
    public int Value { get; private set; }
    public void Hit() { Value++; Total++; }
}` },
      { t: 'Private means private', id: 'classes-ex4-cerr', code: String.raw`
var s = new Safe();
Console.WriteLine(s._code);

class Safe
{
    private int _code = 1234;
    public bool Check(int guess) => guess == _code;
}` }
    ],
    warn: ['Two variables can refer to the same object. <code>var b = a;</code> does not copy a class object; changes through <code>b</code> show up in <code>a</code>.'],
    tips: ['Keep fields private and expose properties. You can later add checks to a property without changing any caller.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'classes-p1', code: String.raw`
var d = new Dog { Name = "Rex" };
var e = d;
e.Name = "Max";
Console.WriteLine(d.Name);

class Dog { public string Name { get; set; } = ""; }` },
      { lv: 'e', kind: 'write', q: 'Write a class <code>Rect</code> with <code>Width</code> and <code>Height</code> properties and an <code>Area</code> property. Create a 3 by 4 rectangle and print <code>12</code>.', id: 'classes-p2', code: String.raw`
var r = new Rect { Width = 3, Height = 4 };
Console.WriteLine(r.Area);

class Rect
{
    public int Width { get; set; }
    public int Height { get; set; }
    public int Area => Width * Height;
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'classes-p3', code: String.raw`
new Ticket(); new Ticket(); var t = new Ticket();
Console.WriteLine(t.Number);
Console.WriteLine(Ticket.Issued);

class Ticket
{
    public static int Issued;
    public int Number { get; }
    public Ticket() { Issued++; Number = Issued; }
}` },
      { lv: 'i', kind: 'write', q: 'Write a class <code>Temperature</code> whose <code>Celsius</code> setter throws <code>ArgumentOutOfRangeException</code> below -273.15, and a <code>Fahrenheit</code> property computed from it. Set 100 and print <code>212</code>.', id: 'classes-p4', code: String.raw`
var t = new Temperature { Celsius = 100 };
Console.WriteLine(t.Fahrenheit);

class Temperature
{
    private double _c;
    public double Celsius
    {
        get => _c;
        set
        {
            if (value < -273.15) throw new ArgumentOutOfRangeException(nameof(value));
            _c = value;
        }
    }
    public double Fahrenheit => _c * 9 / 5 + 32;
}` },
      { lv: 'a', kind: 'write', q: 'Write a <code>Stack</code>-like class <code>IntStack</code> with <code>Push</code>, <code>Pop</code> (throws <code>InvalidOperationException</code> when empty) and <code>Count</code>, backed by a List. Push 1, 2, 3, pop once and print <code>3 2</code> (popped value, then count).', id: 'classes-p5', code: String.raw`
var s = new IntStack();
s.Push(1); s.Push(2); s.Push(3);
int top = s.Pop();
Console.WriteLine($"{top} {s.Count}");

class IntStack
{
    private readonly List<int> _items = new();
    public int Count => _items.Count;
    public void Push(int x) => _items.Add(x);
    public int Pop()
    {
        if (_items.Count == 0) throw new InvalidOperationException("Stack is empty");
        int x = _items[^1];
        _items.RemoveAt(_items.Count - 1);
        return x;
    }
}` },
      { lv: 'a', kind: 'predict', q: 'What does this print?', id: 'classes-p6', code: String.raw`
var a = new Box(5);
var b = new Box(5);
Console.WriteLine(a == b);
Console.WriteLine(a.Value == b.Value);

class Box(int value) { public int Value => value; }` },
      { lv: 'h', kind: 'think', q: 'Why does the compiler warn on <code>public string Name { get; set; }</code> in a class when nullable checking is on, and what are three ways to fix it?', answer: 'The property is non-nullable, but nothing guarantees it is set, so a new object would hold <code>null</code>. Fixes: give it a default (<code>= "";</code>), set it in every constructor, or mark it <code>required</code> so callers must set it. (Or make it <code>string?</code> if null is really allowed.)' }
    ] },
  { id: 'records-structs', title: 'Records and structs',
    plain: 'A <b>record</b> is a class (or struct) made for data: it compares by <b>value</b>, prints nicely and copies with <code>with</code>. A <b>struct</b> is a value type: assigning it copies all its fields.',
    think: 'Two receipts with the same items and total are "equal" (records), even though they are two pieces of paper. A struct is a photocopy: change the copy and the original does not change.',
    syntax: String.raw`record Person(string Name, int Age);          // reference type, value equality
record struct Point(int X, int Y);             // value type record
struct Size { public int W; public int H; }    // plain struct
var older = person with { Age = person.Age + 1 };`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th></th><th>class</th><th>record</th><th>struct</th></tr>
<tr><td>Kind</td><td>reference</td><td>reference (or <code>record struct</code>)</td><td>value</td></tr>
<tr><td><code>==</code> compares</td><td>identity (same object)</td><td>all the values</td><td>all the values (with <code>Equals</code>)</td></tr>
<tr><td>Assignment</td><td>copies the reference</td><td>copies the reference</td><td>copies the data</td></tr>
<tr><td>Good for</td><td>things with identity and behaviour</td><td>data, DTOs, messages</td><td>small values (points, money)</td></tr></table></div>`,
    examples: [
      { t: 'Records: value equality, printing and with', id: 'records-structs-ex1', code: String.raw`
var a = new Person("Asha", 30);
var b = new Person("Asha", 30);
Console.WriteLine(a == b);
Console.WriteLine(ReferenceEquals(a, b));
Console.WriteLine(a);
var older = a with { Age = 31 };
Console.WriteLine(older);
Console.WriteLine(a.Age);
var (name, age) = older;
Console.WriteLine($"{name} is {age}");

record Person(string Name, int Age);` },
      { t: 'Struct copies vs class references', id: 'records-structs-ex2', code: String.raw`
var s1 = new PointS { X = 1 };
var s2 = s1;
s2.X = 99;
Console.WriteLine($"struct: s1.X = {s1.X}");

var c1 = new PointC { X = 1 };
var c2 = c1;
c2.X = 99;
Console.WriteLine($"class:  c1.X = {c1.X}");

struct PointS { public int X; }
class PointC { public int X; }` },
      { t: 'Records in a collection', id: 'records-structs-ex3', code: String.raw`
var orders = new List<Order>
{
    new(1, "Pen", 2.5m),
    new(2, "Book", 12m),
    new(1, "Pen", 2.5m)
};
Console.WriteLine(orders.Distinct().Count());
var set = new HashSet<Order>(orders);
Console.WriteLine(set.Contains(new Order(2, "Book", 12m)));

record Order(int Id, string Item, decimal Price);`, expect: 'Records hash and compare by value, so duplicates collapse in Distinct and HashSet.' }
    ],
    warn: ['A record\'s value equality is shallow: if it holds a <code>List</code>, two records are equal only when they hold the <b>same</b> list object, not equal contents.'],
    tips: ['Keep structs small (a few fields) and immutable (<code>readonly struct</code>). Big mutable structs are copied a lot and cause confusing bugs.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'records-structs-p1', code: String.raw`
var p = new Pt(1, 2);
Console.WriteLine(p);
Console.WriteLine(p == new Pt(1, 2));

record Pt(int X, int Y);` },
      { lv: 'e', kind: 'write', q: 'Declare <code>record Book(string Title, int Year)</code>, create <code>Dune</code> from 1965 and print it. Expected: <code>Book { Title = Dune, Year = 1965 }</code>.', id: 'records-structs-p2', code: String.raw`
var b = new Book("Dune", 1965);
Console.WriteLine(b);

record Book(string Title, int Year);` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'records-structs-p3', code: String.raw`
var list = new List<Counter> { new Counter() };
var c = list[0];
c.N = 5;
Console.WriteLine(list[0].N);

struct Counter { public int N; }` },
      { lv: 'i', kind: 'write', q: 'With <code>record Money(decimal Amount, string Currency)</code>, make 10 USD, then use <code>with</code> to make 25 USD, and print both on separate lines.', id: 'records-structs-p4', code: String.raw`
var a = new Money(10m, "USD");
var b = a with { Amount = 25m };
Console.WriteLine(a);
Console.WriteLine(b);

record Money(decimal Amount, string Currency);` },
      { lv: 'a', kind: 'write', q: 'Write <code>readonly record struct Vec(double X, double Y)</code> with an <code>operator +</code> and a <code>Length</code> property. Print <code>(new Vec(1, 2) + new Vec(2, 2)).Length</code>, which is <code>5</code>.', id: 'records-structs-p5', code: String.raw`
Console.WriteLine((new Vec(1, 2) + new Vec(2, 2)).Length);

readonly record struct Vec(double X, double Y)
{
    public static Vec operator +(Vec a, Vec b) => new(a.X + b.X, a.Y + b.Y);
    public double Length => Math.Sqrt(X * X + Y * Y);
}` },
      { lv: 'a', kind: 'predict', q: 'What does this print?', id: 'records-structs-p6', code: String.raw`
var a = new Team("A", new List<string> { "x" });
var b = new Team("A", new List<string> { "x" });
var c = a with { };
Console.WriteLine(a == b);
Console.WriteLine(a == c);

record Team(string Name, List<string> Members);` },
      { lv: 'h', kind: 'think', q: 'You keep 10 million 2D points in a List. Would you make the point a class or a struct, and why?', answer: 'A small immutable <b>struct</b> (or <code>readonly record struct</code>). The list then stores the numbers inline in one block of memory: no object per point, no object headers, no references to chase and far less work for the garbage collector. A class would mean 10 million separate heap objects.' }
    ] },
  { id: 'inheritance', title: 'Inheritance and polymorphism',
    plain: 'A class can <b>inherit</b> from one base class and reuse its members. Methods marked <code>virtual</code> can be <code>override</code>n, so calling through the base type runs the right version (<b>polymorphism</b>).',
    think: 'Every vehicle can "honk", but a bicycle rings a bell and a truck blasts a horn. You just say "honk" and each one does its own thing.',
    syntax: String.raw`abstract class Shape
{
    public abstract double Area();                  // must be overridden
    public virtual string Name => "shape";          // may be overridden
}
class Circle(double r) : Shape
{
    public override double Area() => Math.PI * r * r;
    public override string Name => "circle";
}
sealed class Square : Shape { ... }                 // no one can inherit from it`,
    body: `<ul><li>C# classes inherit from <b>one</b> base class only (but can implement many interfaces).</li>
<li><code>base.Method()</code> calls the base version from an override; <code>: base(args)</code> calls the base constructor.</li>
<li>An <code>abstract</code> class can't be created with <code>new</code>.</li>
<li>Every type ultimately inherits from <code>object</code>, which gives <code>ToString</code>, <code>Equals</code> and <code>GetHashCode</code>.</li></ul>`,
    examples: [
      { t: 'Polymorphism through a base type', id: 'inheritance-ex1', code: String.raw`
var shapes = new List<Shape> { new Circle(1), new Rect(2, 3) };
foreach (var s in shapes)
    Console.WriteLine($"{s.Name}: {s.Area():F2}");

abstract class Shape
{
    public abstract double Area();
    public virtual string Name => "shape";
}
class Circle(double r) : Shape
{
    public override double Area() => Math.PI * r * r;
    public override string Name => "circle";
}
class Rect(double w, double h) : Shape
{
    public override double Area() => w * h;
}` },
      { t: 'base calls and constructor chaining', id: 'inheritance-ex2', code: String.raw`
var m = new Manager("Asha", 3);
Console.WriteLine(m.Describe());

class Employee
{
    public string Name { get; }
    public Employee(string name) { Name = name; Console.WriteLine("Employee ctor"); }
    public virtual string Describe() => $"Employee {Name}";
}
class Manager : Employee
{
    public int Reports { get; }
    public Manager(string name, int reports) : base(name)
    {
        Reports = reports;
        Console.WriteLine("Manager ctor");
    }
    public override string Describe() => base.Describe() + $" managing {Reports}";
}`, expect: 'The base constructor runs first.' },
      { t: 'override vs new (hiding)', id: 'inheritance-ex3', code: String.raw`
Animal a = new Dog();
Console.WriteLine(a.Sound());
Console.WriteLine(a.Kind());
Console.WriteLine(((Dog)a).Kind());

class Animal
{
    public virtual string Sound() => "...";
    public string Kind() => "animal";
}
class Dog : Animal
{
    public override string Sound() => "Woof";
    public new string Kind() => "dog";
}`, expect: '<code>override</code> follows the real object; <code>new</code> only hides the method, so the variable\'s declared type decides.' }
    ],
    warn: ['Deep inheritance trees become hard to change. Prefer composition (a field holding a helper object) or interfaces when "is a" is not really true.'],
    tips: ['Mark classes <code>sealed</code> unless you designed them for inheritance. It documents the intent and lets the JIT call methods directly.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'inheritance-p1', code: String.raw`
Base b = new Derived();
Console.WriteLine(b.Hello());

class Base { public virtual string Hello() => "base"; }
class Derived : Base { public override string Hello() => "derived"; }` },
      { lv: 'e', kind: 'write', q: 'Write <code>class Animal</code> with a virtual <code>Speak()</code> returning <code>"..."</code>, and <code>class Cat : Animal</code> that returns <code>"Meow"</code>. Print <code>Speak()</code> of a Cat stored in an Animal variable.', id: 'inheritance-p2', code: String.raw`
Animal a = new Cat();
Console.WriteLine(a.Speak());

class Animal { public virtual string Speak() => "..."; }
class Cat : Animal { public override string Speak() => "Meow"; }` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'inheritance-p3', code: String.raw`
new C();

class A { public A() => Console.Write("A"); }
class B : A { public B() => Console.Write("B"); }
class C : B { public C() { Console.Write("C"); Console.WriteLine(); } }` },
      { lv: 'i', kind: 'write', q: 'Make an abstract class <code>Payment</code> with abstract <code>decimal Fee(decimal amount)</code>. <code>Card</code> charges 2%, <code>Cash</code> charges 0. Print the fee of each for 200 (<code>4.00</code> then <code>0</code>).', id: 'inheritance-p4', code: String.raw`
var payments = new Payment[] { new Card(), new Cash() };
foreach (var p in payments) Console.WriteLine(p.Fee(200m));

abstract class Payment { public abstract decimal Fee(decimal amount); }
class Card : Payment { public override decimal Fee(decimal amount) => amount * 0.02m; }
class Cash : Payment { public override decimal Fee(decimal amount) => 0; }` },
      { lv: 'a', kind: 'predict', q: 'What does this print?', id: 'inheritance-p5', code: String.raw`
Shape s = new Square();
Console.WriteLine(s.Name());
Console.WriteLine(s is Square);
Console.WriteLine(s.GetType().Name);

class Shape { public virtual string Name() => "shape"; }
class Rectangle : Shape { public override string Name() => "rect"; }
class Square : Rectangle { }` },
      { lv: 'a', kind: 'write', q: 'Override <code>ToString</code> in <code>class Point(int x, int y)</code> so that <code>Console.WriteLine(new Point(2, 3))</code> prints <code>(2, 3)</code>.', id: 'inheritance-p6', code: String.raw`
Console.WriteLine(new Point(2, 3));

class Point(int x, int y)
{
    public override string ToString() => $"({x}, {y})";
}` },
      { lv: 'h', kind: 'think', q: 'Why is it risky to call a virtual method from a base class constructor?', answer: 'The override in the derived class runs <b>before</b> the derived constructor has run, so it sees the derived object\'s fields still at their defaults (null, 0). It can read uninitialised data or crash with a NullReferenceException.' }
    ] },
  { id: 'interfaces', title: 'Interfaces',
    plain: 'An <b>interface</b> is a contract: a list of members a type promises to have. A class can implement many interfaces, and code can work with "anything that is <code>IComparable</code>" without knowing the exact type.',
    think: 'A power socket standard. Any device with the right plug works, no matter who made it.',
    syntax: String.raw`interface IShape
{
    double Area();
    string Describe() => $"Area {Area():F1}";   // default method (C# 8)
}
class Square(double s) : IShape, IComparable<Square>
{
    public double Area() => s * s;
    public int CompareTo(Square? other) => Area().CompareTo(other?.Area() ?? 0);
}`,
    body: `<ul><li>By convention interface names start with <code>I</code>.</li>
<li>Common built-in ones: <code>IEnumerable&lt;T&gt;</code> (can be looped over), <code>IDisposable</code> (has <code>Dispose</code>), <code>IComparable&lt;T&gt;</code> (can be sorted), <code>IEquatable&lt;T&gt;</code>.</li>
<li>Interfaces are the base of <b>dependency injection</b>: code asks for <code>ILogger</code> or <code>IRepository</code>, and the app decides which class to give it.</li></ul>
<p><b>If you know C++:</b> an interface is like a class with only pure virtual functions, but C# also allows default implementations and static members.</p>`,
    examples: [
      { t: 'One interface, several implementations', id: 'interfaces-ex1', code: String.raw`
var notifiers = new List<INotifier> { new EmailNotifier(), new SmsNotifier() };
foreach (var n in notifiers) n.Send("Server is up");
Console.WriteLine(notifiers[0].Describe());

interface INotifier
{
    void Send(string message);
    string Describe() => $"Notifier: {GetType().Name}";
}
class EmailNotifier : INotifier
{
    public void Send(string message) => Console.WriteLine($"Email: {message}");
}
class SmsNotifier : INotifier
{
    public void Send(string message) => Console.WriteLine($"SMS: {message}");
}` },
      { t: 'IComparable makes a type sortable', id: 'interfaces-ex2', code: String.raw`
var versions = new List<Version2> { new(1, 10), new(1, 2), new(0, 9) };
versions.Sort();
Console.WriteLine(string.Join(" ", versions));

record Version2(int Major, int Minor) : IComparable<Version2>
{
    public int CompareTo(Version2? other) =>
        other is null ? 1 : (Major, Minor).CompareTo((other.Major, other.Minor));
    public override string ToString() => $"{Major}.{Minor}";
}` },
      { t: 'Programming against an interface', id: 'interfaces-ex3', code: String.raw`
IStore store = new MemoryStore();
var service = new Greeter(store);
service.Greet("Asha");
service.Greet("Asha");

interface IStore { int Increment(string key); }
class MemoryStore : IStore
{
    private readonly Dictionary<string, int> _d = new();
    public int Increment(string key) => _d[key] = _d.GetValueOrDefault(key) + 1;
}
class Greeter(IStore store)
{
    public void Greet(string name) =>
        Console.WriteLine($"Hello {name}, visit #{store.Increment(name)}");
}`, expect: '<code>Greeter</code> does not know or care which store it gets. Swapping in a database store later needs no change to Greeter.' }
    ],
    warn: ['Adding a member to a published interface breaks every class that implements it, unless you give the new member a default implementation.'],
    tips: ['Name an interface after a role (<code>IClock</code>, <code>IEmailSender</code>), not after a class.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'interfaces-p1', code: String.raw`
IGreeter g = new Polite();
Console.WriteLine(g.Greet("Ravi"));

interface IGreeter { string Greet(string name); }
class Polite : IGreeter { public string Greet(string name) => $"Good day, {name}."; }` },
      { lv: 'e', kind: 'write', q: 'Write <code>interface IAnimal { string Sound(); }</code>, classes <code>Dog</code> and <code>Cow</code>, and print each sound from a list of IAnimal (<code>Woof</code>, <code>Moo</code>).', id: 'interfaces-p2', code: String.raw`
var animals = new List<IAnimal> { new Dog(), new Cow() };
foreach (var a in animals) Console.WriteLine(a.Sound());

interface IAnimal { string Sound(); }
class Dog : IAnimal { public string Sound() => "Woof"; }
class Cow : IAnimal { public string Sound() => "Moo"; }` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'interfaces-p3', code: String.raw`
object d = new Duck();
Console.WriteLine(d is IFly);
Console.WriteLine(d is ISwim);
IFly f = (IFly)d;
Console.WriteLine(f.Move());

interface IFly { string Move() => "flying"; }
interface ISwim { }
class Duck : IFly, ISwim { }` },
      { lv: 'i', kind: 'write', q: 'Write <code>interface IClock { int Hour { get; } }</code> and a <code>FixedClock</code> that always returns 14. Write <code>string Greeting(IClock c)</code> returning <code>"Good afternoon"</code> from 12 to 17 and <code>"Hello"</code> otherwise, and print it for the fixed clock.', id: 'interfaces-p4', code: String.raw`
string Greeting(IClock c) => c.Hour is >= 12 and <= 17 ? "Good afternoon" : "Hello";
Console.WriteLine(Greeting(new FixedClock()));

interface IClock { int Hour { get; } }
class FixedClock : IClock { public int Hour => 14; }` },
      { lv: 'a', kind: 'write', q: 'Make <code>record Player(string Name, int Score)</code> implement <code>IComparable&lt;Player&gt;</code> so that a higher score sorts first. Sort Asha 70, Ravi 95, Meena 80 and print the names in order: <code>Ravi Meena Asha</code>.', id: 'interfaces-p5', code: String.raw`
var players = new List<Player> { new("Asha", 70), new("Ravi", 95), new("Meena", 80) };
players.Sort();
Console.WriteLine(string.Join(" ", players.Select(p => p.Name)));

record Player(string Name, int Score) : IComparable<Player>
{
    public int CompareTo(Player? other) => (other?.Score ?? 0).CompareTo(Score);
}` },
      { lv: 'a', kind: 'predict', q: 'What does this print?', id: 'interfaces-p6', code: String.raw`
var c = new Counter();
foreach (int n in c) Console.Write(n + " ");
Console.WriteLine();

class Counter : IEnumerable<int>
{
    public IEnumerator<int> GetEnumerator()
    {
        for (int i = 3; i > 0; i--) yield return i;
    }
    System.Collections.IEnumerator System.Collections.IEnumerable.GetEnumerator() => GetEnumerator();
}` },
      { lv: 'h', kind: 'think', q: 'Code that calls <code>DateTime.Now</code> directly is hard to test. How does an interface such as <code>IClock</code> (or .NET\'s <code>TimeProvider</code>) fix that?', answer: 'The code asks for the time through the interface instead of the static clock. In production you pass the real clock; in a test you pass a fake that returns a fixed time, so the result is predictable. .NET 8+ ships <code>TimeProvider</code> for exactly this.' }
    ] },
  { id: 'enums', title: 'Enums',
    plain: 'An <b>enum</b> gives names to a fixed set of related number values, such as days or order states. <code>[Flags]</code> enums combine several values with <code>|</code>.',
    think: 'The labelled positions on a dial: OFF, LOW, HIGH. Under the hood each label is just a number.',
    syntax: String.raw`enum Status { Pending, Shipped, Delivered }          // 0, 1, 2
enum Code { Ok = 200, NotFound = 404 }
[Flags] enum Perm { None = 0, Read = 1, Write = 2, Run = 4 }
var p = Perm.Read | Perm.Write;   p.HasFlag(Perm.Write)
Enum.Parse<Status>("Shipped")   Enum.GetValues<Status>()`,
    body: `<p>An enum variable can hold <b>any</b> number of its underlying type, even one with no name: <code>(Status)42</code> compiles. Validate values that come from outside with <code>Enum.IsDefined</code>.</p>`,
    examples: [
      { t: 'Using an enum', id: 'enums-ex1', code: String.raw`
var s = Status.Shipped;
Console.WriteLine(s);
Console.WriteLine((int)s);
Console.WriteLine(s == Status.Shipped);
string text = s switch
{
    Status.Pending => "waiting",
    Status.Shipped => "on the way",
    Status.Delivered => "arrived",
    _ => "unknown"
};
Console.WriteLine(text);
foreach (var v in Enum.GetValues<Status>()) Console.Write(v + " ");
Console.WriteLine();

enum Status { Pending, Shipped, Delivered }` },
      { t: 'Flags', id: 'enums-ex2', code: String.raw`
var p = Perm.Read | Perm.Write;
Console.WriteLine(p);
Console.WriteLine(p.HasFlag(Perm.Write));
Console.WriteLine(p.HasFlag(Perm.Run));
p |= Perm.Run;
p &= ~Perm.Write;
Console.WriteLine(p);
Console.WriteLine((int)p);

[Flags]
enum Perm { None = 0, Read = 1, Write = 2, Run = 4 }` },
      { t: 'Parsing and validating', id: 'enums-ex3', code: String.raw`
Console.WriteLine(Enum.Parse<Color>("Green"));
Console.WriteLine(Enum.TryParse<Color>("Purple", out var c) ? c.ToString() : "not a color");
var weird = (Color)7;
Console.WriteLine(weird);
Console.WriteLine(Enum.IsDefined(weird));

enum Color { Red, Green, Blue }` }
    ],
    warn: ['Flags values must be powers of two (1, 2, 4, 8...). Using 1, 2, 3 makes 3 look like "1 and 2".'],
    tips: ['Never renumber an enum that is stored in a database or sent over the network. Add new names at the end with new numbers.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'enums-p1', code: String.raw`
Console.WriteLine(Size.Large);
Console.WriteLine((int)Size.Large);

enum Size { Small = 1, Medium, Large }` },
      { lv: 'e', kind: 'write', q: 'Declare <code>enum Light { Red, Yellow, Green }</code> and print the name of the value with number 2: <code>Green</code>.', id: 'enums-p2', code: String.raw`
Console.WriteLine((Light)2);

enum Light { Red, Yellow, Green }` },
      { lv: 'i', kind: 'write', q: 'Write <code>Light Next(Light l)</code> that cycles Red → Green → Yellow → Red, and print the next light after Yellow: <code>Red</code>.', id: 'enums-p3', code: String.raw`
Light Next(Light l) => l switch
{
    Light.Red => Light.Green,
    Light.Green => Light.Yellow,
    _ => Light.Red
};
Console.WriteLine(Next(Light.Yellow));

enum Light { Red, Yellow, Green }` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'enums-p4', code: String.raw`
var d = Days.Sat | Days.Sun;
Console.WriteLine(d);
Console.WriteLine(d.HasFlag(Days.Mon));
Console.WriteLine((int)d);

[Flags] enum Days { None = 0, Mon = 1, Tue = 2, Sat = 32, Sun = 64 }` },
      { lv: 'a', kind: 'write', q: 'With <code>[Flags] enum Perm { None = 0, Read = 1, Write = 2, Run = 4 }</code>, start from <code>Read | Run</code>, add Write, remove Run and print the result: <code>Read, Write</code>.', id: 'enums-p5', code: String.raw`
var p = Perm.Read | Perm.Run;
p |= Perm.Write;
p &= ~Perm.Run;
Console.WriteLine(p);

[Flags] enum Perm { None = 0, Read = 1, Write = 2, Run = 4 }` },
      { lv: 'h', kind: 'think', q: 'An API receives an order status as a number in JSON. Why should it check <code>Enum.IsDefined</code> before using it?', answer: 'Casting any int to an enum always succeeds, so a client could send 42 and you would get a <code>Status</code> with no name. Switches would fall into the default branch and the bad value could be stored. Checking rejects it at the edge.' }
    ] },
  { id: 'nullable', title: 'Null and nullable types',
    plain: '<code>null</code> means "no object". <code>int?</code> lets a value type be null. With <b>nullable reference types</b> on, <code>string</code> means "never null" and <code>string?</code> means "may be null", and the compiler warns when you might use a null.',
    think: 'An empty parking space. <code>?.</code> says "look at the car, if there is one", and <code>??</code> says "if the space is empty, use this spare instead".',
    syntax: String.raw`int? maybe = null;          maybe.HasValue   maybe ?? 0
string? name = null;
int? len = name?.Length;     // null if name is null
string shown = name ?? "(none)";
name ??= "default";          // assign only if null
string sure = name!;         // "trust me, not null" (no check!)`,
    body: `<p>Calling a member on a null reference throws <code>NullReferenceException</code>, the most common .NET crash. Nullable reference types (on in every new project) find most of these at compile time. The warnings (CS8600-CS8625) are there to help: fix them rather than silencing them with <code>!</code>.</p>`,
    examples: [
      { t: 'Nullable value types', id: 'nullable-ex1', code: String.raw`
int? score = null;
Console.WriteLine(score.HasValue);
Console.WriteLine(score ?? -1);
score = 42;
Console.WriteLine(score.Value + 1);
int? missing = null;
int? sum = score + missing;
Console.WriteLine(sum is null);` },
      { t: '?. and ?? together', id: 'nullable-ex2', code: String.raw`
string?[] names = { "Asha", null, "Ravi" };
foreach (var n in names)
{
    int length = n?.Length ?? 0;
    Console.WriteLine($"{n ?? "(missing)"} -> {length}");
}
Customer? c = null;
Console.WriteLine(c?.Address?.City ?? "no city");

record Customer(Address? Address);
record Address(string City);` },
      { t: 'A NullReferenceException', id: 'nullable-ex3', code: String.raw`
string? text = FindText(false);
try
{
    Console.WriteLine(text!.Length);
}
catch (NullReferenceException)
{
    Console.WriteLine("Crashed: text was null. The ! only silenced the warning.");
}
if (text is not null) Console.WriteLine(text.Length);
else Console.WriteLine("Checked first: no crash.");

static string? FindText(bool found) => found ? "hello" : null;` }
    ],
    warn: ['The null-forgiving operator <code>!</code> does nothing at run time. It only hides the warning, so a wrong <code>!</code> still crashes.'],
    tips: ['Prefer <code>is null</code> and <code>is not null</code>: they can\'t be fooled by a class that overloads <code>==</code>.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'nullable-p1', code: String.raw`
string? s = null;
Console.WriteLine(s ?? "empty");
Console.WriteLine(s?.Length ?? -1);` },
      { lv: 'e', kind: 'write', q: 'Given <code>int? discount = null</code>, print the price 100 minus the discount, treating null as 0: <code>100</code>.', id: 'nullable-p2', code: String.raw`
int? discount = null;
Console.WriteLine(100 - (discount ?? 0));` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'nullable-p3', code: String.raw`
string? a = null;
a ??= "first";
a ??= "second";
Console.WriteLine(a);` },
      { lv: 'i', kind: 'write', q: 'Write <code>string Initials(string? first, string? last)</code> that uses the first letter of each name, or <code>?</code> when a name is null or empty. Print <code>Initials("Ada", null)</code>: <code>A?</code>.', id: 'nullable-p4', code: String.raw`
string Initials(string? first, string? last)
{
    char F(string? s) => string.IsNullOrEmpty(s) ? '?' : s[0];
    return $"{F(first)}{F(last)}";
}
Console.WriteLine(Initials("Ada", null));` },
      { lv: 'a', kind: 'predict', q: 'What does this print?', id: 'nullable-p5', code: String.raw`
int? x = 5, y = null;
Console.WriteLine(x + y == null);
Console.WriteLine(x > y);
Console.WriteLine(x < y);` },
      { lv: 'a', kind: 'write', q: 'Given a <code>Dictionary&lt;string, string&gt;</code> of capitals with France → Paris, write <code>string? Capital(string country)</code> using <code>TryGetValue</code> and print the capitals of France and Peru with <code>?? "unknown"</code>: <code>Paris</code>, <code>unknown</code>.', id: 'nullable-p6', code: String.raw`
var capitals = new Dictionary<string, string> { ["France"] = "Paris" };
string? Capital(string country) => capitals.TryGetValue(country, out var c) ? c : null;
Console.WriteLine(Capital("France") ?? "unknown");
Console.WriteLine(Capital("Peru") ?? "unknown");` },
      { lv: 'h', kind: 'think', q: 'Nullable reference types are only compile-time checks. Name two ways a <code>string</code> (non-nullable) variable can still end up null at run time.', answer: 'For example: JSON deserialization or reflection filling an object without the property, code compiled with nullable checks off passing null in, an array of strings (<code>new string[3]</code> holds nulls), a struct\'s default value, or someone using <code>!</code> wrongly. The checks reduce null bugs; they do not make null impossible.' }
    ] },
  { id: 'exceptions', title: 'Exceptions: try, catch, finally',
    plain: 'When something goes wrong, code <b>throws</b> an exception. It travels up the call stack until a <code>catch</code> handles it. <code>finally</code> always runs, error or not.',
    think: 'A fire alarm. Whoever is trained for that kind of fire (the matching catch) deals with it; the doors close on the way out no matter what (finally).',
    syntax: String.raw`try
{
    RiskyWork();
}
catch (FileNotFoundException ex) when (ex.FileName is not null)
{
    Console.WriteLine(ex.Message);
}
catch (Exception)
{
    throw;            // rethrow, keeping the original stack trace
}
finally
{
    Cleanup();
}
class OrderException(string msg) : Exception(msg);`,
    body: `<ul><li>Catch the <b>most specific</b> type first; the first matching <code>catch</code> wins.</li>
<li><code>throw;</code> rethrows and keeps the stack trace. <code>throw ex;</code> resets it, which hides where the error happened.</li>
<li>Use exceptions for unexpected failures, not normal control flow. For expected cases (bad user input) use <code>TryParse</code>-style methods.</li>
<li>An exception nobody catches ends the program and prints the error with a stack trace.</li></ul>`,
    examples: [
      { t: 'Catching specific exceptions', id: 'exceptions-ex1', code: String.raw`
string[] inputs = { "10", "abc", "0" };
foreach (var s in inputs)
{
    try
    {
        int n = int.Parse(s);
        Console.WriteLine(100 / n);
    }
    catch (FormatException)
    {
        Console.WriteLine($"'{s}' is not a number");
    }
    catch (DivideByZeroException)
    {
        Console.WriteLine("can't divide by zero");
    }
    finally
    {
        Console.WriteLine("  (checked " + s + ")");
    }
}` },
      { t: 'Custom exceptions and when filters', id: 'exceptions-ex2', code: String.raw`
void Withdraw(decimal balance, decimal amount)
{
    if (amount > balance) throw new InsufficientFundsException(amount - balance);
    Console.WriteLine("ok");
}

try { Withdraw(50m, 80m); }
catch (InsufficientFundsException ex) when (ex.Missing > 10m)
{
    Console.WriteLine($"Big shortfall: {ex.Message}");
}

class InsufficientFundsException(decimal missing)
    : Exception($"Missing {missing:C}")
{
    public decimal Missing => missing;
}` },
      { t: 'Unhandled exception ends the program', id: 'exceptions-ex3', code: String.raw`
Console.WriteLine("Starting");
var list = new List<int>();
Console.WriteLine(list.First());
Console.WriteLine("never printed");`, expect: 'Nothing catches the <code>InvalidOperationException</code>, so the runtime prints it with a stack trace on the error stream and the program ends with a failure exit code.' }
    ],
    warn: ['An empty <code>catch { }</code> swallows every error, including bugs, and leaves no trace. Catch only what you can handle, and log the rest.'],
    tips: ['<code>ArgumentNullException.ThrowIfNull(x)</code> and <code>ArgumentOutOfRangeException.ThrowIfNegative(n)</code> are one-line guards for method arguments.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'exceptions-p1', code: String.raw`
try
{
    Console.WriteLine("A");
    throw new InvalidOperationException("boom");
}
catch (InvalidOperationException ex)
{
    Console.WriteLine("B " + ex.Message);
}
finally
{
    Console.WriteLine("C");
}` },
      { lv: 'e', kind: 'write', q: 'Try to parse <code>"12a"</code> with <code>int.Parse</code>, catch the <code>FormatException</code> and print <code>Not a number</code>.', id: 'exceptions-p2', code: String.raw`
try
{
    int n = int.Parse("12a");
    Console.WriteLine(n);
}
catch (FormatException)
{
    Console.WriteLine("Not a number");
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'exceptions-p3', code: String.raw`
int F()
{
    try { return 1; }
    finally { Console.WriteLine("finally"); }
}
Console.WriteLine(F());` },
      { lv: 'i', kind: 'write', q: 'Write <code>double Sqrt(double x)</code> that throws <code>ArgumentOutOfRangeException</code> for negative x. Call it with -4 inside try/catch and print <code>Negative input</code>.', id: 'exceptions-p4', code: String.raw`
double Sqrt(double x)
{
    ArgumentOutOfRangeException.ThrowIfNegative(x);
    return Math.Sqrt(x);
}
try { Console.WriteLine(Sqrt(-4)); }
catch (ArgumentOutOfRangeException) { Console.WriteLine("Negative input"); }` },
      { lv: 'a', kind: 'predict', q: 'What does this print?', id: 'exceptions-p5', code: String.raw`
try
{
    try { throw new ArgumentException("inner"); }
    catch (ArgumentException ex) when (ex.Message == "other") { Console.WriteLine("filtered"); }
    finally { Console.WriteLine("inner finally"); }
}
catch (Exception ex)
{
    Console.WriteLine("outer " + ex.Message);
}` },
      { lv: 'a', kind: 'write', q: 'Define <code>class ValidationException(string field) : Exception</code> with a <code>Field</code> property and message <code>"Invalid field: X"</code>. Throw it for <code>"email"</code>, catch it and print the message.', id: 'exceptions-p6', code: String.raw`
try { throw new ValidationException("email"); }
catch (ValidationException ex) { Console.WriteLine(ex.Message); }

class ValidationException(string fieldName) : Exception($"Invalid field: {fieldName}")
{
    public string Field => fieldName;
}` },
      { lv: 'h', kind: 'think', q: 'In a catch block, what is the difference between <code>throw;</code> and <code>throw ex;</code>, and which should you use when you only want to log and rethrow?', answer: '<code>throw;</code> rethrows the same exception and keeps the original stack trace, which points to where it really failed. <code>throw ex;</code> rethrows it as if it started in the catch block, losing that information. Use <code>throw;</code>.' }
    ] }
 ]},
 { name: 'Projects and review', topics: [
  { id: 'projects', title: 'Projects, namespaces and NuGet',
    plain: 'Real programs are split into many files, grouped by <b>namespace</b>, inside a <b>project</b> (<code>.csproj</code>). Several projects live in a <b>solution</b>. Libraries from other people come as <b>NuGet</b> packages.',
    think: 'A namespace is a folder label for types; a project is one binder that becomes one book (assembly); a solution is the shelf that holds the binders.',
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Command</th><th>What it does</th></tr>
<tr><td><code>dotnet new sln -n Shop</code></td><td>Creates a solution file</td></tr>
<tr><td><code>dotnet new classlib -o Shop.Core</code></td><td>Creates a library project</td></tr>
<tr><td><code>dotnet new webapi -o Shop.Api</code></td><td>Creates an ASP.NET Core API project</td></tr>
<tr><td><code>dotnet sln add Shop.Core Shop.Api</code></td><td>Adds the projects to the solution</td></tr>
<tr><td><code>dotnet add Shop.Api reference Shop.Core</code></td><td>Lets the API use the library</td></tr>
<tr><td><code>dotnet add package Dapper</code></td><td>Adds a NuGet package</td></tr></table></div>
<p>Inside one project every <code>.cs</code> file is compiled together, so a class in one file can use a class in another with no includes. <b>If you know C++:</b> no headers, no include order, no linker settings: the project file lists the packages and references, and the build does the rest.</p>`,
    examples: [
      { t: 'A project file', label: 'Shop.Api.csproj', src: String.raw`<Project Sdk="Microsoft.NET.Sdk.Web">

  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Dapper" Version="2.1.66" />
    <ProjectReference Include="..\Shop.Core\Shop.Core.csproj" />
  </ItemGroup>

</Project>` },
      { t: 'One type per file, grouped by namespace', label: 'Shop.Core/Models/Product.cs', src: String.raw`namespace Shop.Core.Models;   // file-scoped namespace (C# 10)

public record Product(int Id, string Name, decimal Price);` },
      { t: 'Using it from another file', label: 'Shop.Api/Program.cs', src: String.raw`using Shop.Core.Models;

var p = new Product(1, "Pen", 1.50m);
Console.WriteLine(p);` },
      { t: 'Namespaces in one file', id: 'projects-ex1', code: String.raw`
using Shop.Billing;
using Inv = Shop.Inventory;

var invoice = new Invoice(120m);
Console.WriteLine(invoice.Total);
Console.WriteLine(new Inv.Item("Pen").Name);
Console.WriteLine(typeof(Invoice).FullName);

namespace Shop.Billing
{
    public record Invoice(decimal Total);
}
namespace Shop.Inventory
{
    public record Item(string Name);
}`, expect: 'A <code>using</code> alias (<code>Inv</code>) shortens a long namespace or settles a name clash.' }
    ],
    warn: ['<code>public</code> types are visible to other projects; <code>internal</code> (the default for top-level types) are visible only inside their own project.'],
    tips: ['Match folders to namespaces (<code>Models/Product.cs</code> → <code>Shop.Core.Models</code>). Tools and people find things faster.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'projects-p1', code: String.raw`
Console.WriteLine(typeof(Geo.Point).FullName);

namespace Geo
{
    record Point(int X, int Y);
}` },
      { lv: 'e', kind: 'think', q: 'Which command adds the NuGet package <code>Serilog</code> to the project in the current folder?', answer: '<code>dotnet add package Serilog</code>' },
      { lv: 'i', kind: 'write', q: 'Put a static class <code>MathUtil</code> with <code>int Cube(int x)</code> in namespace <code>Tools</code>, import it with <code>using Tools;</code>, and print <code>MathUtil.Cube(3)</code> (27).', id: 'projects-p2', code: String.raw`
using Tools;

Console.WriteLine(MathUtil.Cube(3));

namespace Tools
{
    static class MathUtil
    {
        public static int Cube(int x) => x * x * x;
    }
}` },
      { lv: 'i', kind: 'write', q: 'Two namespaces <code>A</code> and <code>B</code> both define <code>class Logger</code> with a <code>Name</code> property returning "A" or "B". Use aliases to create one of each and print <code>A B</code>.', id: 'projects-p3', code: String.raw`
using LogA = A.Logger;
using LogB = B.Logger;

Console.WriteLine($"{new LogA().Name} {new LogB().Name}");

namespace A { class Logger { public string Name => "A"; } }
namespace B { class Logger { public string Name => "B"; } }` },
      { lv: 'a', kind: 'predict', q: 'What does this print?', id: 'projects-p4', code: String.raw`
using static System.Math;

Console.WriteLine(Max(3, 7));
Console.WriteLine(Abs(-2.5));
Console.WriteLine(Round(PI, 3));` },
      { lv: 'a', kind: 'think', q: 'You have Shop.Api (web) and Shop.Core (business rules). Which project should reference which, and why should Shop.Core not reference ASP.NET Core?', answer: 'Shop.Api references Shop.Core. Keeping Shop.Core free of web types means the business rules can be reused (in a worker, a test, a CLI) and tested without a web server, and changes to the web layer can\'t break them.' },
      { lv: 'h', kind: 'think', q: 'Two NuGet packages you use need different versions of the same third library. What does the .NET build do, and what can you do about it?', answer: 'NuGet picks one version for the whole app (normally the lowest version that satisfies everyone, or the highest if you reference it directly). If the packages truly need incompatible versions you get warnings (NU1605/NU1608) or runtime errors. Fixes: reference the shared library directly at a version that works for both, update the packages, or use central package management (Directory.Packages.props) to pin versions.' }
    ] },
  { id: 'bugs-basic', title: 'Spot the bug: classic beginner mistakes',
    plain: 'Each program below compiles and runs, but does the wrong thing. Find the bug before opening the answer.',
    bugs: [
      { t: 'The average is wrong', id: 'bugs-basic-bug1', code: String.raw`
int a = 3, b = 4;
double average = (a + b) / 2;
Console.WriteLine(average);`, a: '<code>(a + b) / 2</code> is integer division, giving 3, before it is stored in the double. Write <code>(a + b) / 2.0</code>.' },
      { t: 'The name did not change', id: 'bugs-basic-bug2', code: String.raw`
string name = "asha";
name.ToUpper();
Console.WriteLine(name);`, a: 'Strings are immutable. <code>ToUpper</code> returns a new string that is thrown away. Write <code>name = name.ToUpper();</code>.' },
      { t: 'One item is missing', id: 'bugs-basic-bug3', code: String.raw`
int[] data = { 5, 10, 15, 20 };
int sum = 0;
for (int i = 1; i < data.Length; i++) sum += data[i];
Console.WriteLine(sum);`, a: 'The loop starts at 1, so it skips <code>data[0]</code>. Start at <code>i = 0</code>, or use <code>foreach</code>.' },
      { t: 'Both lists changed', id: 'bugs-basic-bug4', code: String.raw`
var original = new List<int> { 1, 2, 3 };
var backup = original;
original.Clear();
Console.WriteLine(backup.Count);`, a: '<code>backup = original</code> copies the reference, so both names point to one list. Copy it with <code>new List&lt;int&gt;(original)</code> or <code>original.ToList()</code>.' },
      { t: 'The money does not add up', id: 'bugs-basic-bug5', code: String.raw`
double total = 0;
for (int i = 0; i < 10; i++) total += 0.1;
Console.WriteLine(total == 1.0);
Console.WriteLine(total);`, a: '<code>double</code> can\'t store 0.1 exactly, so ten of them make 0.9999999999999999. Use <code>decimal</code> for money (<code>0.1m</code>).' },
      { t: 'Comparing words', id: 'bugs-basic-bug6', code: String.raw`
string input = "Yes";
if (input == "yes") Console.WriteLine("confirmed");
else Console.WriteLine("not confirmed");`, a: '<code>==</code> on strings is case-sensitive. Use <code>string.Equals(input, "yes", StringComparison.OrdinalIgnoreCase)</code>.' },
      { t: 'The struct in the list', id: 'bugs-basic-bug7', code: String.raw`
var points = new List<P> { new P { X = 1 } };
var p = points[0];
p.X = 50;
Console.WriteLine(points[0].X);

struct P { public int X; }`, a: '<code>points[0]</code> returns a <b>copy</b> of the struct, so changing <code>p</code> leaves the list alone. Write it back with <code>points[0] = p;</code>, or use a class or an immutable record struct.' },
      { t: 'Missing switch arm', id: 'bugs-basic-bug8', code: String.raw`
string Label(int n) => n switch
{
    1 => "one",
    2 => "two",
    _ => "many"
};
Console.WriteLine(Label(0));`, a: 'Not a crash, but a logic bug: 0 and negative numbers are labelled "many". Add an arm such as <code>&lt;= 0 =&gt; "none"</code> before the catch-all.' }
    ],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'bugs-basic-p1', code: String.raw`
int x = 10;
int y = 4;
Console.WriteLine(x / y * 2.0);` },
      { lv: 'i', kind: 'write', q: 'Fix this so it prints <code>3.5</code>: <code>int a = 7; double half = a / 2; Console.WriteLine(half);</code>', id: 'bugs-basic-p2', code: String.raw`
int a = 7;
double half = a / 2.0;
Console.WriteLine(half);` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'bugs-basic-p3', code: String.raw`
var a = new[] { 1, 2, 3 };
var b = a;
b[0] = 100;
Console.WriteLine(a[0]);` },
      { lv: 'a', kind: 'write', q: 'Remove all negative numbers from <code>new List&lt;int&gt; { 3, -1, -2, 4, -5 }</code> without the "collection was modified" error, and print the rest joined by spaces: <code>3 4</code>.', id: 'bugs-basic-p4', code: String.raw`
var list = new List<int> { 3, -1, -2, 4, -5 };
list.RemoveAll(n => n < 0);
Console.WriteLine(string.Join(" ", list));` },
      { lv: 'a', kind: 'write', q: 'Add 0.1 ten times in a way that the total equals exactly 1, and print <code>True</code>.', id: 'bugs-basic-p5', code: String.raw`
decimal total = 0;
for (int i = 0; i < 10; i++) total += 0.1m;
Console.WriteLine(total == 1.0m);` },
      { lv: 'h', kind: 'think', q: 'A method returns <code>List&lt;Order&gt;</code> from a private field directly. A caller clears the list it got back, and the class\'s own data disappears. Why, and how do you prevent it?', answer: 'The method returned a reference to its own private list, so the caller holds the same object. Return a read-only view (<code>_orders.AsReadOnly()</code> or type <code>IReadOnlyList&lt;Order&gt;</code>) or a copy (<code>_orders.ToList()</code>).' }
    ] },
  { id: 'cheat-basic', title: 'Cheat sheet',
    plain: 'The basics on one page.',
    body: `<h2>Types</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Need</th><th>Use</th></tr>
<tr><td>Whole number</td><td><code>int</code> (or <code>long</code>)</td></tr>
<tr><td>Money</td><td><code>decimal</code> with <code>m</code> suffix</td></tr>
<tr><td>Measurement, science</td><td><code>double</code></td></tr>
<tr><td>Yes / no</td><td><code>bool</code></td></tr>
<tr><td>Text</td><td><code>string</code>; many pieces: <code>StringBuilder</code></td></tr>
<tr><td>Data with value equality</td><td><code>record</code></td></tr>
<tr><td>Object with identity and behaviour</td><td><code>class</code></td></tr>
<tr><td>Small immutable value</td><td><code>readonly record struct</code></td></tr>
<tr><td>Fixed set of names</td><td><code>enum</code></td></tr></table></div>
<h2>Collections</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Need</th><th>Use</th></tr>
<tr><td>Ordered items, grows</td><td><code>List&lt;T&gt;</code></td></tr>
<tr><td>Look up by key</td><td><code>Dictionary&lt;K,V&gt;</code></td></tr>
<tr><td>Unique items, fast "contains"</td><td><code>HashSet&lt;T&gt;</code></td></tr>
<tr><td>First in, first out</td><td><code>Queue&lt;T&gt;</code></td></tr>
<tr><td>Last in, first out</td><td><code>Stack&lt;T&gt;</code></td></tr>
<tr><td>Sorted by key</td><td><code>SortedDictionary&lt;K,V&gt;</code></td></tr></table></div>
<h2>Null handling</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Write</th><th>Means</th></tr>
<tr><td><code>a?.B</code></td><td><code>a.B</code>, or null if a is null</td></tr>
<tr><td><code>a ?? b</code></td><td>a, or b if a is null</td></tr>
<tr><td><code>a ??= b</code></td><td>set a to b only if a is null</td></tr>
<tr><td><code>x is null</code> / <code>is not null</code></td><td>safe null tests</td></tr></table></div>
<h2>C# next to C++</h2>
<div class="tbl-wrap"><table class="t"><tr><th>C#</th><th>C++</th></tr>
<tr><td><code>List&lt;T&gt;</code></td><td><code>std::vector&lt;T&gt;</code></td></tr>
<tr><td><code>Dictionary&lt;K,V&gt;</code></td><td><code>std::unordered_map&lt;K,V&gt;</code></td></tr>
<tr><td>class variable</td><td>a managed pointer (no delete needed)</td></tr>
<tr><td><code>struct</code></td><td>a value type, like a plain C++ struct</td></tr>
<tr><td><code>ref</code> / <code>in</code> parameter</td><td><code>T&amp;</code> / <code>const T&amp;</code></td></tr>
<tr><td><code>using var x = ...</code></td><td>RAII destructor at end of scope</td></tr></table></div>`,
    examples: [
      { t: 'Everything at once', id: 'cheat-basic-ex1', code: String.raw`
var orders = new List<Order>
{
    new(1, "Pen", 2.50m, Status.Shipped),
    new(2, "Book", 12.00m, Status.Pending),
    new(3, "Bag", 30.00m, Status.Shipped)
};
decimal shipped = 0;
foreach (var o in orders)
    if (o.Status == Status.Shipped) shipped += o.Price;
Console.WriteLine($"Shipped total: {shipped:C}");

var byStatus = new Dictionary<Status, int>();
foreach (var o in orders) byStatus[o.Status] = byStatus.GetValueOrDefault(o.Status) + 1;
foreach (var (status, count) in byStatus) Console.WriteLine($"{status}: {count}");

Order? missing = orders.Find(o => o.Id == 9);
Console.WriteLine(missing?.Item ?? "no order 9");

enum Status { Pending, Shipped }
record Order(int Id, string Item, decimal Price, Status Status);` }
    ],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'cheat-basic-p1', code: String.raw`
var q = new Queue<string>();
q.Enqueue("a"); q.Enqueue("b");
var s = new Stack<string>();
s.Push("a"); s.Push("b");
Console.WriteLine(q.Dequeue() + s.Pop());` },
      { lv: 'i', kind: 'write', q: 'Make a <code>record Item(string Name, decimal Price)</code> list with Pen 1.50 and Book 12.00, and print the total with the currency format: <code>$13.50</code>.', id: 'cheat-basic-p2', code: String.raw`
var items = new List<Item> { new("Pen", 1.50m), new("Book", 12.00m) };
decimal total = 0;
foreach (var i in items) total += i.Price;
Console.WriteLine($"{total:C}");

record Item(string Name, decimal Price);` },
      { lv: 'a', kind: 'write', q: 'Read words separated by spaces from the input and print each distinct word once, in the order first seen. Input: <code>to be or not to be</code>. Expected: <code>to be or not</code>.', id: 'cheat-basic-p3', stdin: 'to be or not to be', code: String.raw`
var seen = new HashSet<string>();
var order = new List<string>();
foreach (var w in (Console.ReadLine() ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries))
    if (seen.Add(w)) order.Add(w);
Console.WriteLine(string.Join(" ", order));` },
      { lv: 'h', kind: 'predict', q: 'What does this print?', id: 'cheat-basic-p4', code: String.raw`
var counts = new Dictionary<string, int>();
foreach (var w in "b a b c a b".Split(' '))
    counts[w] = counts.GetValueOrDefault(w) + 1;
string top = "";
int best = 0;
foreach (var (word, n) in counts)
    if (n > best) (top, best) = (word, n);
Console.WriteLine($"{top} {best}");` }
    ] }
 ]}
]};
