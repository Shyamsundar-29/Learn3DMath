/* Track 2: C# and .NET in Depth. Format: see AUTHORING.md */
const CS_DOTNET = { id: 'dotnet', name: 'C# and .NET in Depth', level: 'Advanced', parts: [
{ name: 'Types and functions', topics: [
  { id: 'generics', title: 'Generics: one piece of code for many types',
    plain: 'A <b>generic</b> type or method takes a type as a parameter, like <code>List&lt;T&gt;</code>. You write the code once and the compiler checks every use with the real type. <b>Constraints</b> (<code>where T : ...</code>) say what <code>T</code> must be able to do.',
    think: 'A generic is a labelled storage box with an empty label holder. The box works the same for books or plates; once you slide in a label (<code>List&lt;Book&gt;</code>), only books go in.',
    syntax: String.raw`static T Max<T>(T a, T b) where T : IComparable<T> { ... }
class Repository<T> where T : class, IEntity, new() { ... }
interface IProducer<out T> { T Produce(); }      // covariant
interface IConsumer<in T> { void Accept(T item); } // contravariant`,
    body: `<p>If you know C++: C# generics are <b>not</b> templates. The compiler checks the generic code once, against its constraints, and the runtime creates one shared version for all reference types and a specialised version per value type. You can only call members the constraints promise.</p>
<div class="tbl-wrap"><table class="t"><tr><th>Constraint</th><th>Means</th></tr>
<tr><td><code>where T : class</code> / <code>struct</code></td><td>Reference type / non-nullable value type</td></tr>
<tr><td><code>where T : new()</code></td><td>Has a public parameterless constructor</td></tr>
<tr><td><code>where T : IComparable&lt;T&gt;</code></td><td>Implements the interface (or derives from a base class)</td></tr>
<tr><td><code>where T : notnull</code></td><td>Not a nullable type</td></tr>
<tr><td><code>where T : INumber&lt;T&gt;</code></td><td>Generic math: <code>+</code>, <code>T.Zero</code>, comparisons</td></tr></table></div>
<p><b>Variance</b>: <code>IEnumerable&lt;out T&gt;</code> is covariant, so a sequence of strings can be used as a sequence of objects. <code>Action&lt;in T&gt;</code> is contravariant: something that accepts any object can be used where you need something that accepts strings. Classes like <code>List&lt;T&gt;</code> are never variant.</p>`,
    examples: [
      { t: 'A generic method with a constraint', id: 'generics-ex1', code: String.raw`
static T Max<T>(T a, T b) where T : IComparable<T> => a.CompareTo(b) >= 0 ? a : b;

Console.WriteLine(Max(3, 7));
Console.WriteLine(Max("pear", "apple"));
var box = new Box<int>(42);
Console.WriteLine(box);

record Box<T>(T Value) where T : struct;`, expect: 'One method works for <code>int</code> and <code>string</code> because both implement <code>IComparable&lt;T&gt;</code>.' },
      { t: 'Variance: out and in', id: 'generics-ex2', code: String.raw`
IEnumerable<string> names = new List<string> { "Asha", "Ravi" };
IEnumerable<object> objects = names;          // covariance: IEnumerable<out T>
Console.WriteLine(objects.Count());

Action<object> printAny = o => Console.WriteLine($"[{o}]");
Action<string> printText = printAny;          // contravariance: Action<in T>
printText("hello");`, expect: 'Both assignments are safe: you only ever <i>read</i> strings out of the sequence, and something that accepts any object can certainly accept a string.' },
      { t: 'Generic math with INumber<T>', id: 'generics-ex3', code: String.raw`
using System.Numerics;

static T Sum<T>(IEnumerable<T> items) where T : INumber<T>
{
    T total = T.Zero;
    foreach (var x in items) total += x;
    return total;
}

Console.WriteLine(Sum(new[] { 1, 2, 3 }));
Console.WriteLine(Sum(new[] { 1.5, 2.25 }));
Console.WriteLine(Sum(new decimal[] { 0.1m, 0.2m }));`, expect: 'Since .NET 7, interfaces can have <b>static abstract</b> members, so <code>T.Zero</code> and <code>+</code> work in generic code.' },
      { t: 'Breaking a constraint is a compile error', id: 'generics-ex4-cerr', code: String.raw`
static T Max<T>(T a, T b) where T : IComparable<T> => a.CompareTo(b) >= 0 ? a : b;

var winner = Max(new object(), new object());
Console.WriteLine(winner);`, expect: '<code>object</code> does not implement <code>IComparable&lt;object&gt;</code>, so the call is rejected before the program runs.' }
    ],
    warn: ['<code>List&lt;string&gt;</code> cannot be assigned to <code>List&lt;object&gt;</code>. If it could, you could <code>Add(42)</code> through the object view and break the string list. Use <code>IEnumerable&lt;object&gt;</code> or <code>IReadOnlyList&lt;object&gt;</code> when you only read.',
      'A static field in a generic class exists once <b>per closed type</b>: <code>Cache&lt;int&gt;.Count</code> and <code>Cache&lt;string&gt;.Count</code> are different fields.'],
    tips: ['Reach for constraints that describe behaviour (<code>IComparable&lt;T&gt;</code>, <code>INumber&lt;T&gt;</code>) rather than taking <code>object</code> and casting. You keep type safety and avoid boxing value types.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'generics-p1', code: String.raw`
static void Show<T>(T value) => Console.WriteLine($"{typeof(T).Name}: {value}");

Show(5);
Show("five");
Show(5.0);` },
      { lv: 'e', kind: 'write', q: 'Write a generic method <code>Swap&lt;T&gt;(ref T a, ref T b)</code>. Swap <code>int x = 1, y = 2</code> and print <code>2 1</code>.', id: 'generics-p2', code: String.raw`
static void Swap<T>(ref T a, ref T b) => (a, b) = (b, a);

int x = 1, y = 2;
Swap(ref x, ref y);
Console.WriteLine($"{x} {y}");` },
      { lv: 'i', kind: 'predict', q: 'What does this print? Look at what <code>default</code> means for each type.', id: 'generics-p3', code: String.raw`
static T? FirstOrNone<T>(List<T> list) => list.Count > 0 ? list[0] : default;

Console.WriteLine(FirstOrNone(new List<int>()));
Console.WriteLine(FirstOrNone(new List<string>()) ?? "null");
Console.WriteLine(FirstOrNone(new List<int> { 7 }));` },
      { lv: 'i', kind: 'write', q: 'Write <code>class Repository&lt;T&gt; where T : IEntity</code> with <code>Add(T item)</code> and <code>Find(int id)</code> returning <code>T?</code>. Add customers (1, "Asha") and (2, "Ravi"), then print <code>2: Ravi</code> using <code>Find(2)</code>.', hint: 'Declare <code>interface IEntity { int Id { get; } }</code> and <code>record Customer(int Id, string Name) : IEntity;</code>.', id: 'generics-p4', code: String.raw`
var repo = new Repository<Customer>();
repo.Add(new Customer(1, "Asha"));
repo.Add(new Customer(2, "Ravi"));
var c = repo.Find(2);
Console.WriteLine($"{c?.Id}: {c?.Name}");

interface IEntity { int Id { get; } }
record Customer(int Id, string Name) : IEntity;

class Repository<T> where T : IEntity
{
    private readonly List<T> _items = new();
    public void Add(T item) => _items.Add(item);
    public T? Find(int id) => _items.FirstOrDefault(x => x.Id == id);
}` },
      { lv: 'a', kind: 'write', q: 'Using generic math, write <code>Average&lt;T&gt;(T[] values) where T : INumber&lt;T&gt;</code> that returns a <code>T</code>. Print the average of <code>{ 1, 2, 3, 4 }</code> (ints) and of <code>{ 1.0, 2.0, 4.0 }</code> (doubles), each on its own line.', hint: 'Count with <code>T.CreateChecked(values.Length)</code>. Integer division truncates, so the first line is 2.', id: 'generics-p5', code: String.raw`
using System.Numerics;

static T Average<T>(T[] values) where T : INumber<T>
{
    T sum = T.Zero;
    foreach (var v in values) sum += v;
    return sum / T.CreateChecked(values.Length);
}

Console.WriteLine(Average(new[] { 1, 2, 3, 4 }));
Console.WriteLine(Average(new[] { 1.0, 2.0, 4.0 }));` },
      { lv: 'h', kind: 'predict', q: 'Static fields in generic classes. What does this print?', id: 'generics-p6', code: String.raw`
Counter<int>.Count++;
Counter<int>.Count++;
Counter<string>.Count++;
Console.WriteLine($"{Counter<int>.Count} {Counter<string>.Count}");

static class Counter<T> { public static int Count; }` },
      { lv: 'h', kind: 'think', q: 'Why does the runtime share one compiled version of <code>List&lt;T&gt;</code> for all reference types, but make a separate one for <code>List&lt;int&gt;</code> and <code>List&lt;double&gt;</code>?', answer: 'Every reference is the same size (a pointer), so code that moves references around works for any class. Value types differ in size and layout, so <code>List&lt;int&gt;</code> needs code that stores 4-byte ints inline. The upside: no boxing, so generic collections of value types are fast.' }
    ] },

  { id: 'delegates-lambdas', title: 'Delegates, lambdas and closures',
    plain: 'A <b>delegate</b> is a typed reference to a method. <code>Func&lt;...&gt;</code> returns a value, <code>Action&lt;...&gt;</code> returns nothing. A <b>lambda</b> (<code>x =&gt; x * 2</code>) is a short way to write one. When a lambda uses a local variable from outside, it <b>captures</b> the variable itself, not a copy of its value.',
    think: 'A delegate is a phone number written on a card. You can pass the card around and anyone holding it can call that method later.',
    syntax: String.raw`Func<int, int, int> add = (a, b) => a + b;   // last type argument = return type
Action<string> log = msg => Console.WriteLine(msg);
Func<double, double> root = Math.Sqrt;         // method group
Predicate<int> isEven = n => n % 2 == 0;
static int Twice(int x) => x * 2;              // static local function`,
    body: `<p>If you know C++: a delegate is like <code>std::function</code>, and a lambda that captures is like a C++ lambda with <code>[&amp;]</code>. C# always captures by reference to the variable; the compiler moves captured locals into a hidden class so they live as long as the lambda.</p>
<ul><li>Delegates are <b>multicast</b>: <code>+=</code> adds another method, and invoking runs them all in order. A <code>Func</code> returns the <i>last</i> result.</li>
<li>Mark a lambda <code>static</code> (<code>static x =&gt; x * 2</code>) to forbid captures and avoid the hidden allocation.</li></ul>`,
    examples: [
      { t: 'Func, Action and method groups', id: 'delegates-lambdas-ex1', code: String.raw`
Func<int, int, int> add = (a, b) => a + b;
Func<int, int> square = x => x * x;
Action<string> log = msg => Console.WriteLine($"log: {msg}");

log($"{add(2, 3)} {square(4)}");
Func<string, int> length = s => s.Length;
Console.WriteLine(length("delegate"));
Func<double, double> root = Math.Sqrt;   // a method group becomes a delegate
Console.WriteLine(root(81));` },
      { t: 'Closures keep their variables alive', id: 'delegates-lambdas-ex2', code: String.raw`
Func<int> MakeCounter()
{
    int count = 0;
    return () => ++count;
}

var first = MakeCounter();
var second = MakeCounter();
Console.WriteLine(first());
Console.WriteLine(first());
Console.WriteLine(second());`, expect: 'Each call to <code>MakeCounter</code> creates a new <code>count</code>. The returned lambda keeps it alive after the method has returned.' },
      { t: 'The captured loop variable', id: 'delegates-lambdas-ex3', code: String.raw`
var actions = new List<Action>();
for (int i = 0; i < 3; i++)
    actions.Add(() => Console.Write(i + " "));
foreach (var a in actions) a();
Console.WriteLine();

actions.Clear();
foreach (var n in new[] { 0, 1, 2 })
    actions.Add(() => Console.Write(n + " "));
foreach (var a in actions) a();
Console.WriteLine();`, expect: 'The <code>for</code> loop has <b>one</b> <code>i</code>, and it is 3 when the lambdas finally run. A <code>foreach</code> variable is new on every pass (since C# 5), so it prints 0 1 2.' },
      { t: 'Multicast delegates', id: 'delegates-lambdas-ex4', code: String.raw`
Action greet = () => Console.WriteLine("Hello");
greet += () => Console.WriteLine("Bonjour");
greet();

Func<int> pick = () => 1;
pick += () => 2;
Console.WriteLine(pick());`, expect: 'An <code>Action</code> runs every method in the list. A multicast <code>Func</code> runs them all but only returns the last value.' }
    ],
    warn: ['Capturing a <code>for</code> loop counter is the classic closure bug. Copy it first: <code>int copy = i; actions.Add(() =&gt; Use(copy));</code>, or loop with <code>foreach</code>.',
      'A lambda that captures <code>this</code> or a big object keeps it alive as long as the delegate lives, for example while it sits in an event or a cache.'],
    tips: ['Prefer <code>Func</code> and <code>Action</code> over declaring your own delegate types, unless a named type makes an API clearer.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'delegates-lambdas-p1', code: String.raw`
Func<int, int> twice = x => x * 2;
Func<int, int> plusOne = x => x + 1;
Console.WriteLine(plusOne(twice(5)));
Console.WriteLine(twice(plusOne(5)));` },
      { lv: 'e', kind: 'write', q: 'Write <code>static List&lt;int&gt; Apply(List&lt;int&gt; items, Func&lt;int, int&gt; f)</code> that returns a new list with <code>f</code> applied to each item. Apply "times two" to <code>{ 1, 2, 3 }</code> and print <code>2 4 6</code>.', id: 'delegates-lambdas-p2', code: String.raw`
static List<int> Apply(List<int> items, Func<int, int> f)
{
    var result = new List<int>();
    foreach (var x in items) result.Add(f(x));
    return result;
}

Console.WriteLine(string.Join(" ", Apply(new List<int> { 1, 2, 3 }, x => x * 2)));` },
      { lv: 'i', kind: 'predict', q: 'The lambda is created while <code>factor</code> is 2. What does it print?', id: 'delegates-lambdas-p3', code: String.raw`
int factor = 2;
Func<int, int> multiply = x => x * factor;
factor = 10;
Console.WriteLine(multiply(3));` },
      { lv: 'i', kind: 'write', q: 'Write <code>static Func&lt;A, C&gt; Compose&lt;A, B, C&gt;(Func&lt;A, B&gt; f, Func&lt;B, C&gt; g)</code> that runs <code>f</code> then <code>g</code>. Compose "length of a string" with "is it even" and print the result for <code>"code"</code> and <code>"tests"</code>: <code>True</code> then <code>False</code>.', id: 'delegates-lambdas-p4', code: String.raw`
static Func<A, C> Compose<A, B, C>(Func<A, B> f, Func<B, C> g) => x => g(f(x));

var evenLength = Compose<string, int, bool>(s => s.Length, n => n % 2 == 0);
Console.WriteLine(evenLength("code"));
Console.WriteLine(evenLength("tests"));` },
      { lv: 'a', kind: 'write', q: 'Write <code>Memoize(Func&lt;int, int&gt; f)</code> that returns a function caching results in a <code>Dictionary</code>. Wrap a "square" function that counts how often it really runs. Call the wrapped one with 4, 4 and 5, then print <code>16 16 25 calls=2</code>.', id: 'delegates-lambdas-p5', code: String.raw`
static Func<int, int> Memoize(Func<int, int> f)
{
    var cache = new Dictionary<int, int>();
    return x =>
    {
        if (!cache.TryGetValue(x, out var value))
        {
            value = f(x);
            cache[x] = value;
        }
        return value;
    };
}

int calls = 0;
var square = Memoize(x => { calls++; return x * x; });
Console.WriteLine($"{square(4)} {square(4)} {square(5)} calls={calls}");` },
      { lv: 'h', kind: 'predict', q: 'Removing a delegate: what does this print?', id: 'delegates-lambdas-p6', code: String.raw`
Func<int>? f = () => 1;
f += () => 2;
f += () => 3;
f -= () => 3;
Console.WriteLine(f!());
Console.WriteLine(f.GetInvocationList().Length);` },
      { lv: 'h', kind: 'think', q: 'Why can a lambda that captures a local variable cost an allocation, while <code>static x =&gt; x * 2</code> costs none after the first use?', answer: 'Captured locals are moved into a compiler-generated "display class" object on the heap, and the delegate points at it, so each time the enclosing code runs a new object (and delegate) may be created. A lambda with no captures has no state, so the compiler caches a single delegate instance in a static field and reuses it.' }
    ] },

  { id: 'events', title: 'Events',
    plain: 'An <b>event</b> is a delegate that only its owner can raise. Other code can only <code>+=</code> (subscribe) and <code>-=</code> (unsubscribe). The standard shape is <code>EventHandler&lt;TArgs&gt;</code>: a sender and an args object.',
    think: 'An event is a newsletter. Readers sign up or cancel, but only the publisher can send an issue.',
    syntax: String.raw`public event EventHandler<OrderPlacedEventArgs>? OrderPlaced;

protected virtual void OnOrderPlaced(OrderPlacedEventArgs e)
    => OrderPlaced?.Invoke(this, e);   // nobody subscribed: the event is null`,
    body: `<p>The <code>?.Invoke</code> form reads the delegate field once, so a subscriber leaving on another thread between the null check and the call cannot cause a crash.</p>
<p>The publisher holds references to all subscribers. If a short-lived object subscribes to a long-lived publisher and never unsubscribes, the publisher keeps it alive: a classic .NET memory leak.</p>`,
    examples: [
      { t: 'Raising an event with EventHandler<T>', id: 'events-ex1', code: String.raw`
var thermostat = new Thermostat();
thermostat.TemperatureChanged += (sender, e) => Console.WriteLine($"Now {e.Celsius} C");
thermostat.Set(21);
thermostat.Set(21);
thermostat.Set(25);

class TemperatureChangedEventArgs(int celsius) : EventArgs
{
    public int Celsius { get; } = celsius;
}

class Thermostat
{
    private int _current;
    public event EventHandler<TemperatureChangedEventArgs>? TemperatureChanged;

    public void Set(int value)
    {
        if (value == _current) return;
        _current = value;
        TemperatureChanged?.Invoke(this, new TemperatureChangedEventArgs(value));
    }
}`, expect: 'The second <code>Set(21)</code> changes nothing, so no event is raised.' },
      { t: 'Unsubscribing needs the same handler', id: 'events-ex2', code: String.raw`
var button = new Button();
void OnClick(object? sender, EventArgs e) => Console.WriteLine("clicked");

button.Click += OnClick;
button.Press();
button.Click -= OnClick;
button.Press();
Console.WriteLine("done");

class Button
{
    public event EventHandler? Click;
    public void Press() => Click?.Invoke(this, EventArgs.Empty);
}`, expect: 'Keep a reference to the handler (here a local function) so <code>-=</code> removes the same delegate.' },
      { t: 'Only the owner can raise it', id: 'events-ex3-cerr', code: String.raw`
var button = new Button();
button.Click?.Invoke(button, EventArgs.Empty);

class Button
{
    public event EventHandler? Click;
    public void Press() => Click?.Invoke(this, EventArgs.Empty);
}`, expect: 'Outside the class, an event only allows <code>+=</code> and <code>-=</code>. That is the whole difference from a public delegate field.' }
    ],
    warn: ['Subscribing with a lambda and later writing <code>-= (s, e) =&gt; ...</code> does nothing: that is a new, different delegate. Store the handler in a variable if you need to unsubscribe.'],
    tips: ['For one-off notifications in async code, an awaited <code>Task</code> or a <code>Channel</code> is often simpler than an event.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'events-p1', code: String.raw`
var bell = new Bell();
bell.Rang += (s, e) => Console.WriteLine("first");
bell.Rang += (s, e) => Console.WriteLine("second");
bell.Ring();

class Bell
{
    public event EventHandler? Rang;
    public void Ring() => Rang?.Invoke(this, EventArgs.Empty);
}` },
      { lv: 'e', kind: 'write', q: 'Write a class <code>Counter</code> with an event <code>EventHandler? LimitReached</code> raised when <code>Increment()</code> brings the count to 3. Subscribe a handler that prints <code>limit reached</code>, call <code>Increment()</code> four times, then print <code>count=4</code>.', id: 'events-p2', code: String.raw`
var counter = new Counter();
counter.LimitReached += (s, e) => Console.WriteLine("limit reached");
for (int i = 0; i < 4; i++) counter.Increment();
Console.WriteLine($"count={counter.Count}");

class Counter
{
    public int Count { get; private set; }
    public event EventHandler? LimitReached;
    public void Increment()
    {
        Count++;
        if (Count == 3) LimitReached?.Invoke(this, EventArgs.Empty);
    }
}` },
      { lv: 'i', kind: 'predict', q: 'The handler is removed with a lambda that looks identical. What does this print?', id: 'events-p3', code: String.raw`
var bell = new Bell();
bell.Rang += (s, e) => Console.WriteLine("ding");
bell.Rang -= (s, e) => Console.WriteLine("ding");
bell.Ring();

class Bell
{
    public event EventHandler? Rang;
    public void Ring() => Rang?.Invoke(this, EventArgs.Empty);
}` },
      { lv: 'i', kind: 'write', q: 'Write a <code>Stock</code> class with a <code>decimal Price</code> property and an event <code>EventHandler&lt;PriceChangedEventArgs&gt;? PriceChanged</code> carrying the old and new price. Change the price from 10 to 12, then to 12 again (no event), then to 9. Print <code>10 -&gt; 12</code> and <code>12 -&gt; 9</code>.', id: 'events-p4', code: String.raw`
var stock = new Stock { Price = 10 };
stock.PriceChanged += (s, e) => Console.WriteLine($"{e.Old} -> {e.New}");
stock.Price = 12;
stock.Price = 12;
stock.Price = 9;

class PriceChangedEventArgs(decimal oldPrice, decimal newPrice) : EventArgs
{
    public decimal Old { get; } = oldPrice;
    public decimal New { get; } = newPrice;
}

class Stock
{
    private decimal _price;
    public event EventHandler<PriceChangedEventArgs>? PriceChanged;
    public decimal Price
    {
        get => _price;
        set
        {
            if (value == _price) return;
            var old = _price;
            _price = value;
            PriceChanged?.Invoke(this, new PriceChangedEventArgs(old, value));
        }
    }
}` },
      { lv: 'a', kind: 'write', q: 'Write a handler that unsubscribes itself after it runs once. Raise the event three times and print <code>handled once</code> exactly once, then <code>raised 3 times</code>.', hint: 'Declare the handler variable first (<code>EventHandler? handler = null;</code>), then assign a lambda that does <code>publisher.Fired -= handler;</code>.', id: 'events-p5', code: String.raw`
var publisher = new Publisher();
EventHandler? handler = null;
handler = (s, e) =>
{
    Console.WriteLine("handled once");
    publisher.Fired -= handler;
};
publisher.Fired += handler;
for (int i = 0; i < 3; i++) publisher.Fire();
Console.WriteLine($"raised {publisher.Times} times");

class Publisher
{
    public int Times { get; private set; }
    public event EventHandler? Fired;
    public void Fire() { Times++; Fired?.Invoke(this, EventArgs.Empty); }
}` },
      { lv: 'h', kind: 'think', q: 'A window subscribes to a static <code>AppSettings.Changed</code> event and is later closed. Why might it never be garbage collected, and what are two fixes?', answer: 'The static event holds a delegate whose target is the window, and statics live for the whole app, so the window stays reachable. Fix it by unsubscribing when the window closes (for example in <code>Dispose</code>), or by using a weak event pattern / a message bus that holds weak references.' },
      { lv: 'h', kind: 'think', q: 'Why is <code>Changed?.Invoke(this, e)</code> safer than <code>if (Changed != null) Changed(this, e);</code> in multi-threaded code?', answer: 'The second form reads the field twice. Another thread can remove the last handler between the check and the call, making the field null and causing a <code>NullReferenceException</code>. <code>?.</code> reads the delegate into a temporary once, and delegates are immutable, so the call is safe.' }
    ] },

  { id: 'extension-methods', title: 'Extension methods and extension members',
    plain: 'An <b>extension method</b> is a static method with <code>this</code> before its first parameter. You call it as if it were an instance method: <code>"hi".Shout()</code>. LINQ is built this way. C# 14 adds <b>extension blocks</b>, which can also add properties and static members.',
    think: 'Extension methods are a toolbelt you clip onto a type you do not own. The type is unchanged; the compiler just lets you reach the tools with a dot.',
    syntax: String.raw`static class StringExtensions
{
    public static string Shout(this string s) => s.ToUpper() + "!";
}

// C# 14 extension block
static class TextExtensions
{
    extension(string s)
    {
        public bool IsBlank => string.IsNullOrWhiteSpace(s);
    }
}`,
    body: `<p>Extensions are resolved at compile time from the namespaces you import. They cannot see private members, and an instance method with the same signature always wins.</p>
<p>Because they work on interfaces, one extension on <code>IEnumerable&lt;T&gt;</code> serves every collection. That is how <code>Where</code>, <code>Select</code> and friends reach arrays, lists and your own types.</p>`,
    examples: [
      { t: 'Classic extension methods', id: 'extension-methods-ex1', code: String.raw`
Console.WriteLine("hello".Shout());
Console.WriteLine("the quick brown fox".WordCount());

static class StringExtensions
{
    public static string Shout(this string s) => s.ToUpper() + "!";
    public static int WordCount(this string s) =>
        s.Split(' ', StringSplitOptions.RemoveEmptyEntries).Length;
}` },
      { t: 'Extending an interface: works for every collection', id: 'extension-methods-ex2', code: String.raw`
int[] odd = { 5, 1, 9 };
var even = new List<int> { 8, 2, 6, 4 };
Console.WriteLine(odd.Median());
Console.WriteLine(even.Median());

static class StatsExtensions
{
    public static double Median(this IEnumerable<int> source)
    {
        var sorted = source.OrderBy(x => x).ToArray();
        int mid = sorted.Length / 2;
        return sorted.Length % 2 == 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2.0;
    }
}` },
      { t: 'C# 14 extension blocks: properties and static members', id: 'extension-methods-ex3', code: String.raw`
Console.WriteLine("   ".IsBlank);
Console.WriteLine("abc".IsBlank);
Console.WriteLine("ab".Repeat(3));
Console.WriteLine(int.Squared(7));

static class TextExtensions
{
    extension(string s)
    {
        public bool IsBlank => string.IsNullOrWhiteSpace(s);
        public string Repeat(int times) => string.Concat(Enumerable.Repeat(s, times));
    }

    extension(int)
    {
        public static int Squared(int x) => x * x;
    }
}`, expect: 'An extension block names the receiver once and can declare properties (<code>IsBlank</code>) and static members called on the type itself (<code>int.Squared</code>).' },
      { t: 'An instance method beats an extension', id: 'extension-methods-ex4', code: String.raw`
var p = new Printer();
p.Print();

class Printer
{
    public void Print() => Console.WriteLine("instance method");
}

static class PrinterExtensions
{
    public static void Print(this Printer p) => Console.WriteLine("extension method");
}` }
    ],
    warn: ['An extension can be called on <code>null</code> without a <code>NullReferenceException</code> at the call site, because it is just a static call. Check for null inside if that matters.'],
    tips: ['Put extensions in a namespace named after what they extend, so callers opt in with one <code>using</code>.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'extension-methods-p1', code: String.raw`
Console.WriteLine(5.IsEven());
Console.WriteLine(10.IsEven());

static class IntExtensions
{
    public static bool IsEven(this int n) => n % 2 == 0;
}` },
      { lv: 'e', kind: 'write', q: 'Write an extension <code>Truncate(this string s, int max)</code> that cuts text longer than <code>max</code> and adds <code>...</code>. Print <code>"Hello, world".Truncate(5)</code> and <code>"Hi".Truncate(5)</code>: <code>Hello...</code> and <code>Hi</code>.', id: 'extension-methods-p2', code: String.raw`
Console.WriteLine("Hello, world".Truncate(5));
Console.WriteLine("Hi".Truncate(5));

static class StringExtensions
{
    public static string Truncate(this string s, int max) =>
        s.Length <= max ? s : s[..max] + "...";
}` },
      { lv: 'i', kind: 'predict', q: 'An extension called on null. What does this print?', id: 'extension-methods-p3', code: String.raw`
string? name = null;
Console.WriteLine(name.OrDefault("anonymous"));
Console.WriteLine("Asha".OrDefault("anonymous"));

static class StringExtensions
{
    public static string OrDefault(this string? s, string fallback) => s ?? fallback;
}` },
      { lv: 'i', kind: 'write', q: 'Write <code>static IEnumerable&lt;T&gt; EveryOther&lt;T&gt;(this IEnumerable&lt;T&gt; source)</code> that yields items at positions 0, 2, 4... Print <code>a c e</code> for the letters a to f.', id: 'extension-methods-p4', code: String.raw`
var letters = new[] { "a", "b", "c", "d", "e", "f" };
Console.WriteLine(string.Join(" ", letters.EveryOther()));

static class SequenceExtensions
{
    public static IEnumerable<T> EveryOther<T>(this IEnumerable<T> source)
    {
        int i = 0;
        foreach (var item in source)
            if (i++ % 2 == 0) yield return item;
    }
}` },
      { lv: 'a', kind: 'write', q: 'Using a C# 14 extension block on <code>IEnumerable&lt;int&gt;</code>, add a property <code>Total</code> (the sum) and a method <code>Above(int limit)</code> (how many are bigger). For <code>{ 3, 8, 1, 9 }</code> print <code>21 2</code> using <code>Total</code> and <code>Above(5)</code>.', id: 'extension-methods-p5', code: String.raw`
int[] values = { 3, 8, 1, 9 };
Console.WriteLine($"{values.Total} {values.Above(5)}");

static class NumberExtensions
{
    extension(IEnumerable<int> source)
    {
        public int Total => source.Sum();
        public int Above(int limit) => source.Count(x => x > limit);
    }
}` },
      { lv: 'h', kind: 'predict', q: 'Which method runs? Look at the declared type of each variable.', id: 'extension-methods-p6', code: String.raw`
Animal a = new Dog();
Dog d = new Dog();
Console.WriteLine(a.Describe());
Console.WriteLine(d.Describe());

class Animal { }
class Dog : Animal { }

static class AnimalExtensions
{
    public static string Describe(this Animal a) => "some animal";
    public static string Describe(this Dog d) => "a dog";
}` },
      { lv: 'h', kind: 'think', q: 'Extension methods look like instance methods. Why can they not be used to override behaviour polymorphically?', answer: 'They are static methods chosen at compile time from the <b>declared</b> (static) type of the expression. There is no virtual dispatch: an <code>Animal</code> variable holding a <code>Dog</code> still calls the <code>Animal</code> extension. Use virtual methods or interfaces when behaviour must depend on the runtime type.' }
    ] },

  { id: 'pattern-matching', title: 'Pattern matching and switch expressions',
    plain: '<b>Patterns</b> test the shape of a value: its type, its properties, its range, or the items in a list. A <b>switch expression</b> picks a result from the first pattern that matches, and the compiler warns if you missed a case.',
    think: 'Pattern matching is a sorting machine at a post office: parcels slide past a row of gates, and each parcel drops through the first gate whose shape it fits.',
    syntax: String.raw`string Describe(object o) => o switch
{
    int n when n < 0           => "negative int",     // type pattern + guard
    int n                      => $"int {n}",
    string { Length: 0 }       => "empty string",     // property pattern
    >= 0.0 and < 1.0           => "fraction",          // relational + logical (on double)
    [var first, .., var last]  => "list",               // list pattern (on arrays/lists)
    null                       => "nothing",
    _                          => "something else"     // discard: everything
};`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Pattern</th><th>Example</th></tr>
<tr><td>Type</td><td><code>case Circle c</code>, <code>obj is string s</code></td></tr>
<tr><td>Property</td><td><code>{ Status: "paid", Amount: &gt; 100 }</code></td></tr>
<tr><td>Relational and logical</td><td><code>&gt;= 90</code>, <code>&gt;= 80 and &lt; 90</code>, <code>not null</code></td></tr>
<tr><td>Tuple / positional</td><td><code>(0, 0)</code>, <code>("rock", "scissors")</code></td></tr>
<tr><td>List</td><td><code>[]</code>, <code>[1, ..]</code>, <code>[_, _, .. var rest]</code></td></tr></table></div>`,
    examples: [
      { t: 'Type and property patterns', id: 'pattern-matching-ex1', code: String.raw`
Shape[] shapes = { new Circle(1), new Rect(2, 3), new Rect(4, 4) };
foreach (var s in shapes)
{
    string text = s switch
    {
        Circle c => $"circle, area {Math.PI * c.R * c.R:F2}",
        Rect { W: var w, H: var h } when w == h => $"square, area {w * h}",
        Rect r => $"rectangle, area {r.W * r.H}",
        _ => "unknown"
    };
    Console.WriteLine(text);
}

abstract record Shape;
record Circle(double R) : Shape;
record Rect(double W, double H) : Shape;` },
      { t: 'Relational and logical patterns', id: 'pattern-matching-ex2', code: String.raw`
static string Grade(int score) => score switch
{
    < 0 or > 100 => "invalid",
    >= 90 => "A",
    >= 75 => "B",
    >= 50 => "C",
    _ => "F"
};

foreach (var s in new[] { 95, 80, 50, 12, 140 })
    Console.WriteLine($"{s}: {Grade(s)}");` },
      { t: 'List patterns', id: 'pattern-matching-ex3', code: String.raw`
static string Describe(int[] xs) => xs switch
{
    [] => "empty",
    [var only] => $"one item: {only}",
    [var first, .., var last] when first == last => $"starts and ends with {first}",
    [var first, .. var middle, var last] => $"{first}..{last} with {middle.Length} in between",
};

Console.WriteLine(Describe([]));
Console.WriteLine(Describe([7]));
Console.WriteLine(Describe([4, 1, 4]));
Console.WriteLine(Describe([1, 2, 3, 4, 5]));` },
      { t: 'Tuple patterns', id: 'pattern-matching-ex4', code: String.raw`
static string Play(string a, string b) => (a, b) switch
{
    _ when a == b => "draw",
    ("rock", "scissors") or ("scissors", "paper") or ("paper", "rock") => "player 1 wins",
    _ => "player 2 wins"
};

Console.WriteLine(Play("rock", "scissors"));
Console.WriteLine(Play("paper", "scissors"));
Console.WriteLine(Play("rock", "rock"));` }
    ],
    warn: ['Order matters: the first matching arm wins. Put specific cases (like <code>when w == h</code>) before general ones, or the compiler reports the later arm as unreachable.'],
    tips: ['If a switch expression has no arm for some input, it throws <code>SwitchExpressionException</code> at run time. End with <code>_ =&gt; ...</code> unless you have truly covered every case.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'pattern-matching-p1', code: String.raw`
object[] things = { 42, "hi", 3.5, null! };
foreach (var t in things)
{
    Console.WriteLine(t switch
    {
        int i => $"int {i}",
        string s => $"string of {s.Length}",
        null => "null",
        _ => "other"
    });
}` },
      { lv: 'e', kind: 'write', q: 'Write <code>static string Size(int bytes)</code> with a switch expression: under 1024 is <code>"B"</code>, under 1048576 is <code>"KB"</code>, otherwise <code>"MB"</code>. Print the result for 500, 2048 and 5000000 on one line: <code>B KB MB</code>.', id: 'pattern-matching-p2', code: String.raw`
static string Size(int bytes) => bytes switch
{
    < 1024 => "B",
    < 1048576 => "KB",
    _ => "MB"
};

Console.WriteLine($"{Size(500)} {Size(2048)} {Size(5000000)}");` },
      { lv: 'i', kind: 'predict', q: 'Property patterns. What does this print?', id: 'pattern-matching-p3', code: String.raw`
Order[] orders = { new("paid", 250), new("paid", 40), new("refunded", 90) };
foreach (var o in orders)
{
    Console.WriteLine(o switch
    {
        { Status: "paid", Amount: > 100 } => "big sale",
        { Status: "paid" } => "sale",
        { Status: "refunded" } => "refund",
        _ => "?"
    });
}

record Order(string Status, decimal Amount);` },
      { lv: 'i', kind: 'write', q: 'Write <code>static string Quadrant((int X, int Y) p)</code> using a tuple switch: <code>(0, 0)</code> is <code>"origin"</code>, positive X and Y is <code>"Q1"</code>, negative X and positive Y is <code>"Q2"</code>, both negative <code>"Q3"</code>, otherwise <code>"Q4 or axis"</code>. Print the result for (0,0), (2,3), (-1,5) and (-2,-2), one per line.', id: 'pattern-matching-p4', code: String.raw`
static string Quadrant((int X, int Y) p) => p switch
{
    (0, 0) => "origin",
    ( > 0, > 0) => "Q1",
    ( < 0, > 0) => "Q2",
    ( < 0, < 0) => "Q3",
    _ => "Q4 or axis"
};

foreach (var p in new[] { (0, 0), (2, 3), (-1, 5), (-2, -2) })
    Console.WriteLine(Quadrant(p));` },
      { lv: 'a', kind: 'write', q: 'Write <code>static int Sum(int[] xs)</code> recursively using only list patterns: <code>[]</code> is 0 and <code>[var head, .. var tail]</code> is <code>head + Sum(tail)</code>. Print <code>Sum([1, 2, 3, 4])</code>: <code>10</code>.', id: 'pattern-matching-p5', code: String.raw`
static int Sum(int[] xs) => xs switch
{
    [] => 0,
    [var head, .. var tail] => head + Sum(tail)
};

Console.WriteLine(Sum([1, 2, 3, 4]));` },
      { lv: 'h', kind: 'predict', q: 'A switch expression that does not cover everything. What does this print?', id: 'pattern-matching-p6', code: String.raw`
using System.Runtime.CompilerServices;

static string Sign(int n) => n switch
{
    < 0 => "negative",
    > 0 => "positive",
    _ => "zero"
};

static string Day(int d)
{
    try
    {
#pragma warning disable CS8509
        return d switch { 1 => "Mon", 2 => "Tue" };
#pragma warning restore CS8509
    }
    catch (SwitchExpressionException)
    {
        return "no match";
    }
}

Console.WriteLine($"{Sign(-3)} {Sign(0)} {Day(2)} {Day(9)}");` },
      { lv: 'h', kind: 'think', q: 'When would you still prefer virtual methods over a switch on types, and when is the switch better?', answer: 'Virtual methods suit an open set of types: adding a new subclass needs no change elsewhere. A switch suits a closed set of data shapes with many operations (parsers, interpreters, UI states): adding a new operation is one new switch, and the compiler can warn about missing cases when the hierarchy is sealed or a union-like set of records.' }
    ] },

  { id: 'immutability', title: 'Records, init and immutable collections',
    plain: 'An <b>immutable</b> object never changes after it is built. <b>Records</b> make this easy: they have value equality, a readable <code>ToString</code>, and <code>with</code> expressions that copy with changes. <code>init</code> setters can only be used while creating the object.',
    think: 'An immutable object is a printed receipt. To fix a mistake you print a corrected receipt; you never scribble on the old one, so anyone holding it can trust it.',
    syntax: String.raw`record Point(int X, int Y);                  // positional record (class)
record struct Size(int W, int H);           // record struct (value type)
class Settings { public required string Name { get; init; } }
var moved = point with { X = 10 };           // non-destructive copy`,
    body: `<p>Immutable objects are safe to share between threads, safe as dictionary keys, and easy to reason about. The cost is extra allocations when you "change" them, which is usually small.</p>
<div class="tbl-wrap"><table class="t"><tr><th>Need</th><th>Use</th></tr>
<tr><td>Small data type with value equality</td><td><code>record</code> / <code>record struct</code></td></tr>
<tr><td>Set once in an object initializer</td><td><code>{ get; init; }</code>, <code>required</code></td></tr>
<tr><td>A list you change by building new versions</td><td><code>ImmutableList&lt;T&gt;</code>, <code>ImmutableArray&lt;T&gt;</code></td></tr>
<tr><td>Lookup table built once, read a lot</td><td><code>FrozenDictionary</code>, <code>FrozenSet</code> (.NET 8+)</td></tr>
<tr><td>Just stop callers changing your list</td><td><code>IReadOnlyList&lt;T&gt;</code> / <code>AsReadOnly()</code> (a view, not a copy)</td></tr></table></div>`,
    examples: [
      { t: 'Records: value equality and with', id: 'immutability-ex1', code: String.raw`
var a = new Point(1, 2);
var b = new Point(1, 2);
var c = a with { Y = 5 };

Console.WriteLine(a == b);
Console.WriteLine(ReferenceEquals(a, b));
Console.WriteLine(a);
Console.WriteLine(c);

record Point(int X, int Y);`, expect: 'Two separate objects, yet equal, because records compare their values. <code>with</code> leaves <code>a</code> untouched.' },
      { t: 'init and required', id: 'immutability-ex2', code: String.raw`
var s = new ServerSettings { Host = "db.local", Port = 5432 };
Console.WriteLine($"{s.Host}:{s.Port}");
var copy = s with { Port = 6543 };
Console.WriteLine($"{copy.Host}:{copy.Port} (original still {s.Port})");

record ServerSettings
{
    public required string Host { get; init; }
    public int Port { get; init; } = 80;
}` },
      { t: 'Immutable and frozen collections', id: 'immutability-ex3', code: String.raw`
using System.Collections.Frozen;
using System.Collections.Immutable;

var v1 = ImmutableList.Create(1, 2, 3);
var v2 = v1.Add(4);
Console.WriteLine($"{v1.Count} {v2.Count}");

var codes = new Dictionary<string, int> { ["IN"] = 91, ["US"] = 1, ["UK"] = 44 }
    .ToFrozenDictionary();
Console.WriteLine(codes["IN"]);
Console.WriteLine(codes.ContainsKey("FR"));` },
      { t: 'A read-only view is not a copy', id: 'immutability-ex4', code: String.raw`
using System.Collections.Immutable;

var items = new List<string> { "a", "b" };
IReadOnlyList<string> view = items.AsReadOnly();
items.Add("c");
Console.WriteLine(view.Count);

var snapshot = items.ToImmutableArray();
items.Add("d");
Console.WriteLine($"{view.Count} {snapshot.Length}");`, expect: 'The read-only view sees later changes. Take a snapshot (<code>ToImmutableArray</code>, <code>ToArray</code>) if you need a frozen copy.' }
    ],
    warn: ['A record is only shallowly immutable. <code>record Team(List&lt;string&gt; Members)</code> still lets anyone add to the list, and <code>with</code> copies the reference, so both records share it.'],
    tips: ['Use <code>record struct</code> for small value types like coordinates or money, so they live inline without a heap allocation.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'immutability-p1', code: String.raw`
var p1 = new Person("Asha", 30);
var p2 = p1 with { Age = 31 };
Console.WriteLine(p1.Age);
Console.WriteLine(p2);
Console.WriteLine(p1 == p2 with { Age = 30 });

record Person(string Name, int Age);` },
      { lv: 'e', kind: 'write', q: 'Declare <code>record Money(decimal Amount, string Currency)</code>. Create 10.50 INR, make a copy with Amount 20 using <code>with</code>, and print both: <code>Money { Amount = 10.50, Currency = INR }</code> then <code>Money { Amount = 20, Currency = INR }</code>.', id: 'immutability-p2', code: String.raw`
var price = new Money(10.50m, "INR");
var doubled = price with { Amount = 20 };
Console.WriteLine(price);
Console.WriteLine(doubled);

record Money(decimal Amount, string Currency);` },
      { lv: 'i', kind: 'predict', q: 'Shallow immutability. What does this print?', id: 'immutability-p3', code: String.raw`
var t1 = new Team("Core", new List<string> { "Asha" });
var t2 = t1 with { Name = "Platform" };
t2.Members.Add("Ravi");
Console.WriteLine(t1.Members.Count);
Console.WriteLine(t1 == t2);

record Team(string Name, List<string> Members);` },
      { lv: 'i', kind: 'write', q: 'Build an <code>ImmutableList&lt;string&gt;</code> with "a", build a second version by adding "b", and a third by removing "a" from the second. Print the counts of all three: <code>1 2 1</code>.', id: 'immutability-p4', code: String.raw`
using System.Collections.Immutable;

var v1 = ImmutableList.Create("a");
var v2 = v1.Add("b");
var v3 = v2.Remove("a");
Console.WriteLine($"{v1.Count} {v2.Count} {v3.Count}");` },
      { lv: 'a', kind: 'write', q: 'Make <code>record Team(string Name, ImmutableArray&lt;string&gt; Members)</code> with a method <code>Team Join(string person)</code> that returns a new team. Start with "Core" and no members, join "Asha" then "Ravi", and print the original count and the final members: <code>0</code> then <code>Asha, Ravi</code>.', id: 'immutability-p5', code: String.raw`
using System.Collections.Immutable;

var empty = new Team("Core", ImmutableArray<string>.Empty);
var full = empty.Join("Asha").Join("Ravi");
Console.WriteLine(empty.Members.Length);
Console.WriteLine(string.Join(", ", full.Members));

record Team(string Name, ImmutableArray<string> Members)
{
    public Team Join(string person) => this with { Members = Members.Add(person) };
}` },
      { lv: 'h', kind: 'predict', q: 'record struct and readonly. What does this print?', id: 'immutability-p6', code: String.raw`
var a = new Vector(1, 2);
var b = a;
b.X = 10;
Console.WriteLine($"{a.X} {b.X}");
Console.WriteLine(a == new Vector(1, 2));
Console.WriteLine(new Size(2, 3) with { H = 4 });

record struct Vector(int X, int Y);
readonly record struct Size(int W, int H);` },
      { lv: 'h', kind: 'think', q: 'When is <code>FrozenDictionary</code> a better choice than <code>Dictionary</code> or <code>ImmutableDictionary</code>?', answer: 'When the table is built once (at startup) and then read many times. Freezing spends extra time up front analysing the keys to pick the fastest lookup strategy, so reads are faster than a normal <code>Dictionary</code>. <code>ImmutableDictionary</code> is for data you keep changing by creating new versions; its lookups are slower (a tree).' }
    ] }
]},

{ name: 'LINQ and sequences', topics: [
  { id: 'linq-basics', title: 'LINQ basics: filter, project, sort',
    plain: '<b>LINQ</b> lets you query any sequence with methods like <code>Where</code> (filter), <code>Select</code> (transform) and <code>OrderBy</code> (sort). Most operators are <b>deferred</b>: the query runs only when you loop over it or call <code>ToList()</code>, <code>Count()</code> and similar.',
    think: 'A LINQ query is a recipe, not a meal. Writing the recipe cooks nothing; each time you serve it (enumerate), it is cooked again from whatever is in the fridge right now.',
    syntax: String.raw`var names = people
    .Where(p => p.Age >= 18)       // filter
    .OrderBy(p => p.Name)          // sort (ThenBy for ties)
    .Select(p => p.Name)           // project
    .ToList();                     // run it now

// the same as query syntax
var names2 = (from p in people
              where p.Age >= 18
              orderby p.Name
              select p.Name).ToList();`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Runs later (deferred)</th><th>Runs now (immediate)</th></tr>
<tr><td><code>Where</code>, <code>Select</code>, <code>OrderBy</code>, <code>Skip</code>, <code>Take</code>, <code>Distinct</code>, <code>GroupBy</code></td><td><code>ToList</code>, <code>ToArray</code>, <code>ToDictionary</code>, <code>Count</code>, <code>Sum</code>, <code>First</code>, <code>Any</code>, <code>Max</code></td></tr></table></div>
<p>If you know SQL: <code>Where</code> is WHERE, <code>Select</code> is the SELECT list, <code>OrderBy</code> is ORDER BY. The same LINQ query can run in memory (LINQ to Objects) or be translated to SQL by Entity Framework.</p>`,
    examples: [
      { t: 'Method syntax', id: 'linq-basics-ex1', code: String.raw`
var staff = new List<Employee>
{
    new("Asha", "Engineering", 120000), new("Ravi", "Engineering", 85000),
    new("Meena", "Sales", 70000), new("John", "Sales", 55000), new("Priya", "HR", 60000)
};

var wellPaid = staff
    .Where(e => e.Salary >= 65000)
    .OrderByDescending(e => e.Salary)
    .Select(e => $"{e.Name} ({e.Salary:N0})");

foreach (var line in wellPaid) Console.WriteLine(line);

record Employee(string Name, string Dept, decimal Salary);` },
      { t: 'The same query in query syntax', id: 'linq-basics-ex2', code: String.raw`
var staff = new List<Employee>
{
    new("Asha", "Engineering", 120000), new("Ravi", "Engineering", 85000),
    new("Meena", "Sales", 70000), new("John", "Sales", 55000)
};

var query = from e in staff
            where e.Dept == "Engineering"
            orderby e.Name
            select new { e.Name, Monthly = e.Salary / 12 };

foreach (var x in query) Console.WriteLine($"{x.Name}: {x.Monthly:N0} a month");

record Employee(string Name, string Dept, decimal Salary);`, expect: '<code>new { ... }</code> creates an anonymous type, handy for shaping results inside one method.' },
      { t: 'Deferred execution', id: 'linq-basics-ex3', code: String.raw`
var numbers = new List<int> { 1, 2, 3 };
var big = numbers.Where(n => n > 1);   // nothing runs yet

numbers.Add(10);
Console.WriteLine(string.Join(", ", big));   // runs now, sees 10

var frozen = numbers.Where(n => n > 1).ToList();   // runs now
numbers.Add(20);
Console.WriteLine(string.Join(", ", frozen));`, expect: 'The query reads the list when you enumerate it, not when you write it. <code>ToList()</code> takes a snapshot.' },
      { t: 'Element and aggregate operators', id: 'linq-basics-ex4', code: String.raw`
int[] scores = { 72, 95, 58, 88, 95 };
Console.WriteLine(scores.First());
Console.WriteLine(scores.FirstOrDefault(s => s > 100));
Console.WriteLine(scores.Any(s => s < 60));
Console.WriteLine(scores.All(s => s > 50));
Console.WriteLine($"{scores.Count()} {scores.Sum()} {scores.Average():F1} {scores.Max()}");
Console.WriteLine(string.Join(" ", scores.Distinct().Order()));` }
    ],
    warn: ['<code>First()</code> throws on an empty sequence and <code>Single()</code> throws if there is not exactly one item. Use the <code>OrDefault</code> versions when "none" is a normal case, and remember the default of <code>int</code> is 0, not null.'],
    tips: ['Name a query variable after what it <i>will</i> produce (<code>activeUsers</code>), and call <code>ToList()</code> once if you need the results more than once.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'linq-basics-p1', code: String.raw`
int[] xs = { 5, 3, 8, 1, 9, 2 };
var result = xs.Where(x => x % 2 == 1).Select(x => x * 10).OrderBy(x => x);
Console.WriteLine(string.Join(" ", result));` },
      { lv: 'e', kind: 'write', q: 'From <code>{ "kiwi", "apple", "fig", "banana", "plum" }</code>, print the words with more than 3 letters, in upper case and alphabetical order, joined by commas: <code>APPLE,BANANA,KIWI,PLUM</code>.', id: 'linq-basics-p2', code: String.raw`
string[] fruit = { "kiwi", "apple", "fig", "banana", "plum" };
var result = fruit.Where(f => f.Length > 3).OrderBy(f => f).Select(f => f.ToUpper());
Console.WriteLine(string.Join(",", result));` },
      { lv: 'i', kind: 'predict', q: 'Deferred execution with a counter. What does this print?', id: 'linq-basics-p3', code: String.raw`
int calls = 0;
var numbers = new[] { 1, 2, 3, 4 };
var doubled = numbers.Select(n => { calls++; return n * 2; });

Console.WriteLine(calls);
Console.WriteLine(doubled.Count());
Console.WriteLine(doubled.Sum());
Console.WriteLine(calls);` },
      { lv: 'i', kind: 'write', q: 'Given orders (Id, Customer, Total): (1,"Asha",250), (2,"Ravi",40), (3,"Asha",90), (4,"Meena",400). Print the ids of orders over 80, highest total first, then the number of distinct customers: <code>4 1 3</code> and <code>3</code>.', id: 'linq-basics-p4', code: String.raw`
var orders = new[]
{
    new Order(1, "Asha", 250), new Order(2, "Ravi", 40),
    new Order(3, "Asha", 90), new Order(4, "Meena", 400)
};
var ids = orders.Where(o => o.Total > 80).OrderByDescending(o => o.Total).Select(o => o.Id);
Console.WriteLine(string.Join(" ", ids));
Console.WriteLine(orders.Select(o => o.Customer).Distinct().Count());

record Order(int Id, string Customer, decimal Total);` },
      { lv: 'a', kind: 'write', q: 'Using query syntax with <code>let</code>, list words from <code>{ "level", "linq", "noon", "query", "radar" }</code> that are palindromes, with their length: <code>level:5 noon:4 radar:5</code>.', id: 'linq-basics-p5', code: String.raw`
string[] words = { "level", "linq", "noon", "query", "radar" };
var palindromes = from w in words
                  let reversed = new string(w.Reverse().ToArray())
                  where w == reversed
                  select $"{w}:{w.Length}";
Console.WriteLine(string.Join(" ", palindromes));` },
      { lv: 'h', kind: 'predict', q: 'Sorting by two keys. What does this print?', id: 'linq-basics-p6', code: String.raw`
var people = new[] { ("Ravi", 30), ("Asha", 25), ("John", 30), ("Meena", 25) };
var sorted = people.OrderByDescending(p => p.Item2).ThenBy(p => p.Item1);
Console.WriteLine(string.Join(" ", sorted.Select(p => p.Item1)));
var wrong = people.OrderByDescending(p => p.Item2).OrderBy(p => p.Item1);
Console.WriteLine(string.Join(" ", wrong.Select(p => p.Item1)));` },
      { lv: 'h', kind: 'think', q: 'Why is it risky to return a deferred LINQ query from a method that reads from a database connection or a file it then closes?', answer: 'The query has not run yet when the method returns. When the caller finally enumerates it, the connection or file is already disposed, so you get an error (or stale results). Materialise with <code>ToList()</code> inside the method, or make the method itself an iterator that keeps the resource open while the caller enumerates.' }
    ] },

  { id: 'linq-advanced', title: 'LINQ in depth: grouping, joins and more',
    plain: '<code>GroupBy</code> buckets items by a key, <code>Join</code> matches two sequences, <code>SelectMany</code> flattens nested lists, and <code>Aggregate</code> folds a sequence into one value. Newer .NET adds handy ones such as <code>CountBy</code>, <code>MaxBy</code>, <code>Chunk</code> and <code>Index</code>.',
    think: 'GroupBy is sorting mail into pigeonholes by street; SelectMany is tipping every pigeonhole out onto one table.',
    syntax: String.raw`orders.GroupBy(o => o.Customer)
      .Select(g => new { Customer = g.Key, Total = g.Sum(o => o.Total) });
customers.Join(orders, c => c.Id, o => o.CustomerId, (c, o) => (c.Name, o.Total));
orders.SelectMany(o => o.Lines);
numbers.Aggregate(0, (acc, n) => acc + n);
words.CountBy(w => w.Length);        // .NET 9`,
    body: `<p>If you know SQL: <code>GroupBy</code> plus <code>Select</code> is GROUP BY with aggregates, <code>Join</code> is an INNER JOIN, and <code>GroupJoin</code> plus <code>DefaultIfEmpty</code> gives a LEFT JOIN.</p>
<p>In memory, <code>Join</code> builds a hash table of one side, so it is O(n + m), not a nested loop.</p>`,
    examples: [
      { t: 'GroupBy with totals', id: 'linq-advanced-ex1', code: String.raw`
var orders = new[]
{
    new Order("Asha", "Books", 250), new Order("Ravi", "Games", 40),
    new Order("Asha", "Games", 90), new Order("Meena", "Books", 400), new Order("Ravi", "Books", 60)
};

foreach (var g in orders.GroupBy(o => o.Customer).OrderBy(g => g.Key))
    Console.WriteLine($"{g.Key}: {g.Count()} orders, {g.Sum(o => o.Total)} total");

record Order(string Customer, string Category, decimal Total);` },
      { t: 'Join and left join', id: 'linq-advanced-ex2', code: String.raw`
var depts = new[] { new Dept(10, "Sales"), new Dept(20, "Engineering"), new Dept(40, "Marketing") };
var people = new[] { new Person("Asha", 20), new Person("Meena", 10), new Person("Priya", 99) };

var inner = depts.Join(people, d => d.Id, p => p.DeptId, (d, p) => $"{p.Name} in {d.Name}");
Console.WriteLine(string.Join("; ", inner));

var left = depts.GroupJoin(people, d => d.Id, p => p.DeptId,
                           (d, ps) => $"{d.Name}: {(ps.Any() ? string.Join(",", ps.Select(p => p.Name)) : "nobody")}");
Console.WriteLine(string.Join("; ", left));

record Dept(int Id, string Name);
record Person(string Name, int DeptId);`, expect: 'Priya (department 99) matches nothing. Marketing has nobody and only shows up in the left join.' },
      { t: 'SelectMany and Aggregate', id: 'linq-advanced-ex3', code: String.raw`
var carts = new[]
{
    new Cart("Asha", new[] { "pen", "book" }),
    new Cart("Ravi", new[] { "book", "lamp", "pen" })
};

var allItems = carts.SelectMany(c => c.Items);
Console.WriteLine(string.Join(" ", allItems));
Console.WriteLine(string.Join(" ", allItems.Distinct().Order()));

int product = new[] { 1, 2, 3, 4 }.Aggregate(1, (acc, n) => acc * n);
Console.WriteLine(product);

record Cart(string Owner, string[] Items);` },
      { t: 'Newer operators: Chunk, MaxBy, CountBy, Index', id: 'linq-advanced-ex4', code: String.raw`
string[] words = { "linq", "is", "really", "quite", "neat", "ok" };

foreach (var chunk in words.Chunk(4)) Console.WriteLine(string.Join(",", chunk));
Console.WriteLine(words.MaxBy(w => w.Length));
foreach (var (length, count) in words.CountBy(w => w.Length).OrderBy(p => p.Key))
    Console.WriteLine($"{length} letters: {count}");
foreach (var (i, w) in words.Take(2).Index()) Console.WriteLine($"{i}={w}");` }
    ],
    warn: ['Calling <code>g.Count()</code>, <code>g.Sum()</code> and <code>g.Max()</code> on the same group walks it three times. For big groups compute what you need in one pass, or materialise the group first.'],
    tips: ['<code>ToLookup</code> is the immediate version of <code>GroupBy</code>: a ready-made multi-value dictionary you can index with <code>lookup[key]</code>.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'linq-advanced-p1', code: String.raw`
int[] xs = { 1, 2, 3, 4, 5, 6, 7 };
foreach (var g in xs.GroupBy(x => x % 3))
    Console.WriteLine($"{g.Key}: {string.Join(" ", g)}");` },
      { lv: 'e', kind: 'write', q: 'Flatten <code>new[] { new[] { 1, 2 }, new[] { 3 }, new[] { 4, 5, 6 } }</code> with <code>SelectMany</code> and print the sum: <code>21</code>.', id: 'linq-advanced-p2', code: String.raw`
int[][] nested = { new[] { 1, 2 }, new[] { 3 }, new[] { 4, 5, 6 } };
Console.WriteLine(nested.SelectMany(x => x).Sum());` },
      { lv: 'i', kind: 'predict', q: 'Join with a duplicate key. What does this print?', id: 'linq-advanced-p3', code: String.raw`
var colors = new[] { (1, "red"), (2, "blue") };
var cars = new[] { ("Swift", 1), ("City", 2), ("Polo", 1), ("Nano", 3) };
var pairs = colors.Join(cars, c => c.Item1, car => car.Item2, (c, car) => $"{car.Item1}:{c.Item2}");
Console.WriteLine(string.Join(" ", pairs));` },
      { lv: 'i', kind: 'write', q: 'Given sales (Region, Amount): ("North",100), ("South",250), ("North",300), ("East",50), ("South",20). Print each region with its total, biggest total first, as <code>North=400 South=270 East=50</code>.', id: 'linq-advanced-p4', code: String.raw`
var sales = new[] { ("North", 100), ("South", 250), ("North", 300), ("East", 50), ("South", 20) };
var totals = sales.GroupBy(s => s.Item1)
                  .Select(g => (Region: g.Key, Total: g.Sum(s => s.Item2)))
                  .OrderByDescending(t => t.Total)
                  .Select(t => $"{t.Region}={t.Total}");
Console.WriteLine(string.Join(" ", totals));` },
      { lv: 'a', kind: 'write', q: 'Use <code>Aggregate</code> to build the longest run of increasing numbers in <code>{ 1, 2, 5, 3, 4, 6, 8, 2 }</code> and print its length: <code>4</code> (3, 4, 6, 8).', hint: 'Carry a tuple <code>(best, current, previous)</code> through <code>Aggregate</code>.', id: 'linq-advanced-p5', code: String.raw`
int[] xs = { 1, 2, 5, 3, 4, 6, 8, 2 };
var result = xs.Aggregate((Best: 0, Run: 0, Prev: int.MinValue), (s, x) =>
{
    int run = x > s.Prev ? s.Run + 1 : 1;
    return (Math.Max(s.Best, run), run, x);
});
Console.WriteLine(result.Best);` },
      { lv: 'h', kind: 'predict', q: 'GroupBy is deferred too. What does this print?', id: 'linq-advanced-p6', code: String.raw`
var list = new List<string> { "ant", "bee" };
var byLetter = list.GroupBy(w => w[0]);
var lookup = list.ToLookup(w => w[0]);
list.Add("bat");
Console.WriteLine(byLetter.First(g => g.Key == 'b').Count());
Console.WriteLine(lookup['b'].Count());` },
      { lv: 'h', kind: 'think', q: 'In-memory <code>Join</code> is O(n + m). How does it do that, and which side does it hash?', answer: 'It builds a hash lookup (like <code>ToLookup</code>) from the <b>inner</b> sequence (the one passed as the argument), then streams the outer sequence and finds matches for each item in constant time on average. That is why putting the smaller sequence as the inner one saves memory.' }
    ] },

  { id: 'iterators', title: 'Iterators and yield return',
    plain: 'A method that uses <code>yield return</code> becomes an <b>iterator</b>: it hands out one item at a time and pauses until the caller asks for the next. Nothing runs until someone starts enumerating. This is how LINQ stays lazy.',
    think: 'An iterator is a ticket dispenser at a deli counter. It does not print a thousand tickets up front; it prints the next one when the next customer pulls.',
    syntax: String.raw`IEnumerable<int> Evens(int max)
{
    for (int i = 0; i <= max; i += 2)
        yield return i;      // hand out one item, pause here
    yield break;             // optional: stop early
}

async IAsyncEnumerable<string> ReadLinesAsync() { ... yield return line; ... }`,
    body: `<p>The compiler rewrites an iterator into a small state machine class. Local variables become fields, and each <code>MoveNext()</code> resumes after the last <code>yield return</code>.</p>
<p>Because the state machine holds its place, an iterator can describe an <b>infinite</b> sequence safely, as long as the caller stops (for example with <code>Take</code>).</p>`,
    examples: [
      { t: 'Watch the iterator pause', id: 'iterators-ex1', code: String.raw`
IEnumerable<int> Numbers()
{
    Console.WriteLine("  start");
    yield return 1;
    Console.WriteLine("  after 1");
    yield return 2;
    Console.WriteLine("  end");
}

var seq = Numbers();
Console.WriteLine("created");
foreach (var n in seq) Console.WriteLine($"got {n}");`, expect: '"created" prints before "start": calling the method only builds the iterator.' },
      { t: 'An infinite sequence, taken lazily', id: 'iterators-ex2', code: String.raw`
static IEnumerable<long> Fibonacci()
{
    long a = 0, b = 1;
    while (true)
    {
        yield return a;
        (a, b) = (b, a + b);
    }
}

Console.WriteLine(string.Join(" ", Fibonacci().Take(10)));
Console.WriteLine(Fibonacci().First(x => x > 1000));` },
      { t: 'finally runs when the caller stops early', id: 'iterators-ex3', code: String.raw`
static IEnumerable<string> Lines()
{
    Console.WriteLine("open file");
    try
    {
        yield return "line 1";
        yield return "line 2";
        yield return "line 3";
    }
    finally
    {
        Console.WriteLine("close file");
    }
}

foreach (var line in Lines())
{
    Console.WriteLine(line);
    if (line == "line 2") break;
}`, expect: 'Breaking out of <code>foreach</code> disposes the iterator, which runs its <code>finally</code>. Resources are released even if the caller does not read to the end.' },
      { t: 'Async streams: IAsyncEnumerable', id: 'iterators-ex4', code: String.raw`
static async IAsyncEnumerable<int> Pages()
{
    for (int page = 1; page <= 3; page++)
    {
        await Task.Delay(10);   // pretend to call an API
        yield return page;
    }
}

await foreach (var page in Pages())
    Console.WriteLine($"page {page}");` }
    ],
    warn: ['Argument checks in an iterator do not run until the first <code>MoveNext()</code>. If a bad argument should fail immediately, validate in a normal wrapper method and call a private iterator.'],
    tips: ['Return <code>IEnumerable&lt;T&gt;</code> from an iterator when callers may stop early; return a <code>List&lt;T&gt;</code> when they will always need everything and may look at it more than once.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'iterators-p1', code: String.raw`
static IEnumerable<int> Squares(int n)
{
    for (int i = 1; i <= n; i++) yield return i * i;
}

Console.WriteLine(string.Join(" ", Squares(5)));
Console.WriteLine(Squares(100).Skip(2).First());` },
      { lv: 'e', kind: 'write', q: 'Write an iterator <code>Countdown(int from)</code> that yields from down to 1. Print <code>3 2 1</code> for <code>Countdown(3)</code>.', id: 'iterators-p2', code: String.raw`
static IEnumerable<int> Countdown(int from)
{
    for (int i = from; i >= 1; i--) yield return i;
}

Console.WriteLine(string.Join(" ", Countdown(3)));` },
      { lv: 'i', kind: 'predict', q: 'Two foreach loops over the same iterator. What does this print?', id: 'iterators-p3', code: String.raw`
int runs = 0;
IEnumerable<int> Items()
{
    runs++;
    yield return 1;
    yield return 2;
}

var items = Items();
foreach (var x in items) { }
foreach (var x in items) { }
Console.WriteLine(runs);` },
      { lv: 'i', kind: 'write', q: 'Write <code>static IEnumerable&lt;T[]&gt; Pairs&lt;T&gt;(IEnumerable&lt;T&gt; source)</code> that yields neighbouring pairs. For <code>{ 1, 2, 3, 4 }</code> print <code>1-2 2-3 3-4</code>.', id: 'iterators-p4', code: String.raw`
static IEnumerable<T[]> Pairs<T>(IEnumerable<T> source)
{
    using var e = source.GetEnumerator();
    if (!e.MoveNext()) yield break;
    T previous = e.Current;
    while (e.MoveNext())
    {
        yield return new[] { previous, e.Current };
        previous = e.Current;
    }
}

Console.WriteLine(string.Join(" ", Pairs(new[] { 1, 2, 3, 4 }).Select(p => $"{p[0]}-{p[1]}")));` },
      { lv: 'a', kind: 'write', q: 'Write a lazy <code>Primes()</code> iterator (infinite) and print the first 8 primes: <code>2 3 5 7 11 13 17 19</code>.', id: 'iterators-p5', code: String.raw`
static IEnumerable<int> Primes()
{
    var found = new List<int>();
    for (int n = 2; ; n++)
    {
        if (found.All(p => n % p != 0))
        {
            found.Add(n);
            yield return n;
        }
    }
}

Console.WriteLine(string.Join(" ", Primes().Take(8)));` },
      { lv: 'h', kind: 'predict', q: 'Validation inside an iterator. What does this print?', id: 'iterators-p6', code: String.raw`
static IEnumerable<int> Repeat(int value, int times)
{
    if (times < 0) throw new ArgumentOutOfRangeException(nameof(times));
    for (int i = 0; i < times; i++) yield return value;
}

var seq = Repeat(7, -1);
Console.WriteLine("built");
try
{
    foreach (var x in seq) Console.WriteLine(x);
}
catch (ArgumentOutOfRangeException)
{
    Console.WriteLine("thrown while enumerating");
}` },
      { lv: 'h', kind: 'think', q: 'What does the compiler turn an iterator method into, and why can it not use <code>ref</code> locals or be <code>unsafe</code> freely?', answer: 'A hidden class implementing <code>IEnumerable&lt;T&gt;</code> and <code>IEnumerator&lt;T&gt;</code>, with a state field and a <code>MoveNext</code> method containing your code split at each <code>yield</code>. Locals become fields so they survive between calls. A <code>ref</code> local or a pointer to stack memory cannot be stored in a heap object across a pause, so such constructs are restricted across <code>yield</code> points.' }
    ] }
]},

{ name: 'Async and concurrency', topics: [
  { id: 'async-await', title: 'async and await',
    plain: '<code>await</code> pauses a method until a <b>Task</b> finishes, without blocking the thread. While it waits, the thread can do other work, such as serving another web request. A method marked <code>async</code> returns <code>Task</code> or <code>Task&lt;T&gt;</code>.',
    think: 'Ordering at a counter with a buzzer. You do not stand at the till blocking the queue; you take the buzzer, sit down, and come back when it buzzes.',
    syntax: String.raw`async Task<string> LoadAsync(string id)
{
    var json = await http.GetStringAsync($"/items/{id}");   // pause here, thread is free
    return json.Trim();                                      // resumes when the data arrives
}

var a = LoadAsync("1");          // starts both
var b = LoadAsync("2");
var both = await Task.WhenAll(a, b);   // wait for both together`,
    body: `<ul><li><b>Asynchronous is not parallel.</b> One thread can juggle many waits. Use async for waiting on I/O (network, disk, database); use <code>Task.Run</code> or <code>Parallel</code> for CPU work.</li>
<li>Exceptions inside an async method are stored in the Task and rethrown at the <code>await</code>.</li>
<li>Avoid <code>async void</code> except for event handlers: nobody can await it, and its exceptions crash the process.</li>
<li><code>ValueTask&lt;T&gt;</code> avoids an allocation when the result is often ready immediately (for example a cache hit).</li></ul>
<p>If you know C++: an async method is a coroutine; <code>await</code> is <code>co_await</code>, and the compiler builds the state machine for you.</p>`,
    examples: [
      { t: 'The order things happen', id: 'async-await-ex1', code: String.raw`
static async Task<int> SlowAddAsync(int a, int b)
{
    Console.WriteLine($"  adding {a} + {b}");
    await Task.Delay(50);                 // pretend to wait for a server
    Console.WriteLine($"  done {a} + {b}");
    return a + b;
}

Console.WriteLine("start");
Task<int> task = SlowAddAsync(2, 3);
Console.WriteLine("task started, doing other work");
int result = await task;
Console.WriteLine($"result {result}");`, expect: 'The method runs synchronously until its first <code>await</code>, then returns a Task to the caller, which carries on.' },
      { t: 'Running tasks together with WhenAll', id: 'async-await-ex2', code: String.raw`
static async Task<string> FetchAsync(string name, int ms)
{
    await Task.Delay(ms);
    return $"{name} ({ms} ms)";
}

var tasks = new[] { FetchAsync("users", 60), FetchAsync("orders", 30), FetchAsync("stock", 45) };
string[] results = await Task.WhenAll(tasks);
foreach (var r in results) Console.WriteLine(r);`, expect: 'The three waits overlap, so the whole thing takes about 60 ms, not 135 ms. Results come back in the order of the array, not the order they finished.' },
      { t: 'Exceptions surface at await', id: 'async-await-ex3', code: String.raw`
static async Task<int> ParseLaterAsync(string text)
{
    await Task.Delay(10);
    return int.Parse(text);
}

try
{
    int n = await ParseLaterAsync("abc");
    Console.WriteLine(n);
}
catch (FormatException)
{
    Console.WriteLine("caught FormatException at the await");
}

var both = Task.WhenAll(ParseLaterAsync("x"), ParseLaterAsync("y"));
try { await both; }
catch (FormatException) { Console.WriteLine($"await rethrows the first; the task holds {both.Exception!.InnerExceptions.Count}"); }` },
      { t: 'async void cannot be awaited', src: String.raw`// Don't: the caller cannot wait for it or catch its exceptions.
async void SaveAndForget()
{
    await Task.Delay(100);
    throw new InvalidOperationException("boom");   // crashes the process
}

// Do: return Task, and await it.
async Task SaveAsync()
{
    await Task.Delay(100);
    throw new InvalidOperationException("boom");   // caught by whoever awaits
}`, label: 'async void vs async Task' }
    ],
    warn: ['Calling <code>.Result</code> or <code>.Wait()</code> on a Task blocks the thread and, in apps with a synchronization context (old ASP.NET, WinForms, WPF), can deadlock. Use <code>await</code> all the way up.',
      'Forgetting to <code>await</code> a Task means its errors are silently lost and the work may still be running when you think it is done.'],
    tips: ['In library code, <code>await task.ConfigureAwait(false)</code> says "I do not need to come back to the original context". ASP.NET Core has no such context, so it matters mostly for UI apps and libraries they use.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print, in order?', id: 'async-await-p1', code: String.raw`
static async Task StepAsync(string name)
{
    Console.WriteLine($"{name} begins");
    await Task.Delay(10);
    Console.WriteLine($"{name} ends");
}

await StepAsync("A");
await StepAsync("B");
Console.WriteLine("all done");` },
      { lv: 'e', kind: 'write', q: 'Write <code>static async Task&lt;int&gt; DoubleAsync(int x)</code> that waits 10 ms and returns <code>x * 2</code>. Await it for 21 and print <code>42</code>.', id: 'async-await-p2', code: String.raw`
static async Task<int> DoubleAsync(int x)
{
    await Task.Delay(10);
    return x * 2;
}

Console.WriteLine(await DoubleAsync(21));` },
      { lv: 'i', kind: 'predict', q: 'Starting a task before awaiting it. What does this print?', id: 'async-await-p3', code: String.raw`
static async Task<string> WorkAsync(string name)
{
    Console.WriteLine($"start {name}");
    await Task.Delay(20);
    return name;
}

var first = WorkAsync("one");
var second = WorkAsync("two");
Console.WriteLine("both started");
Console.WriteLine(await second + " " + await first);` },
      { lv: 'i', kind: 'write', q: 'Write <code>GetPriceAsync(string item)</code> that waits 20 ms and returns a price from a dictionary { pen: 10, book: 250, lamp: 799 }. Fetch all three at once with <code>Task.WhenAll</code> and print the total: <code>1059</code>.', id: 'async-await-p4', code: String.raw`
var prices = new Dictionary<string, int> { ["pen"] = 10, ["book"] = 250, ["lamp"] = 799 };

async Task<int> GetPriceAsync(string item)
{
    await Task.Delay(20);
    return prices[item];
}

int[] all = await Task.WhenAll(GetPriceAsync("pen"), GetPriceAsync("book"), GetPriceAsync("lamp"));
Console.WriteLine(all.Sum());` },
      { lv: 'a', kind: 'write', q: 'Write <code>static ValueTask&lt;string&gt; GetAsync(int id)</code> backed by a cache: a hit returns <code>ValueTask.FromResult</code> synchronously, a miss awaits 10 ms, stores <code>"item" + id</code> and returns it. Request 1, 1, 2 and print each result followed by whether the call completed synchronously: <code>item1 False</code>, <code>item1 True</code>, <code>item2 False</code>.', hint: 'Check <code>vt.IsCompletedSuccessfully</code> before awaiting.', id: 'async-await-p5', code: String.raw`
var cache = new Dictionary<int, string>();

ValueTask<string> GetAsync(int id)
{
    if (cache.TryGetValue(id, out var hit)) return ValueTask.FromResult(hit);
    return new ValueTask<string>(LoadAsync(id));
}

async Task<string> LoadAsync(int id)
{
    await Task.Delay(10);
    return cache[id] = "item" + id;
}

foreach (var id in new[] { 1, 1, 2 })
{
    var vt = GetAsync(id);
    bool sync = vt.IsCompletedSuccessfully;
    Console.WriteLine($"{await vt} {sync}");
}` },
      { lv: 'h', kind: 'predict', q: 'A task that is never awaited. What does this print?', id: 'async-await-p6', code: String.raw`
static async Task FailAsync()
{
    await Task.Delay(10);
    throw new InvalidOperationException("lost");
}

var t = FailAsync();          // not awaited yet
await Task.Delay(50);
Console.WriteLine($"status: {t.Status}");
Console.WriteLine($"faulted: {t.IsFaulted}, message: {t.Exception!.InnerException!.Message}");` },
      { lv: 'h', kind: 'think', q: 'Why does async I/O let one web server handle thousands of requests with a few dozen threads?', answer: 'While a request waits for the database or network, its method is suspended as a small state machine object on the heap and no thread is held. The OS signals completion (I/O completion ports on Windows), and a thread-pool thread resumes the method. Threads are only busy while there is real CPU work, so a small pool serves many concurrent waits.' }
    ] },

  { id: 'tasks-cancellation', title: 'Cancellation and timeouts',
    plain: 'A <b>CancellationToken</b> lets the caller say "stop, I no longer need this". The callee must check it: pass it to async APIs, or call <code>ThrowIfCancellationRequested()</code> in loops. Cancelled work ends with an <code>OperationCanceledException</code>.',
    think: 'A cancellation token is a flag on a pole. The person who started the job can raise it; the worker glances at the pole between steps and stops cleanly when it is up.',
    syntax: String.raw`using var cts = new CancellationTokenSource();
cts.CancelAfter(TimeSpan.FromSeconds(5));          // a timeout
await DoWorkAsync(cts.Token);

async Task DoWorkAsync(CancellationToken ct)
{
    await Task.Delay(1000, ct);                     // APIs accept the token
    ct.ThrowIfCancellationRequested();              // check in your own loops
}`,
    body: `<p>Cancellation is <b>cooperative</b>: nothing is aborted from outside. In ASP.NET Core, <code>HttpContext.RequestAborted</code> (or a <code>CancellationToken</code> parameter on an endpoint) is cancelled when the client disconnects, so you can stop wasted database work.</p>
<div class="tbl-wrap"><table class="t"><tr><th>Task.Status</th><th>When</th></tr>
<tr><td><code>RanToCompletion</code></td><td>Finished normally</td></tr><tr><td><code>Faulted</code></td><td>Threw an exception</td></tr><tr><td><code>Canceled</code></td><td>Threw <code>OperationCanceledException</code> for its token</td></tr></table></div>`,
    examples: [
      { t: 'Cancelling a loop cooperatively', id: 'tasks-cancellation-ex1', code: String.raw`
using var cts = new CancellationTokenSource();

static async Task ProcessAsync(CancellationTokenSource source, CancellationToken ct)
{
    for (int i = 1; i <= 10; i++)
    {
        ct.ThrowIfCancellationRequested();
        Console.WriteLine($"item {i}");
        if (i == 3) source.Cancel();     // pretend the user pressed Stop
        await Task.Yield();
    }
}

var task = ProcessAsync(cts, cts.Token);
try { await task; }
catch (OperationCanceledException) { Console.WriteLine("stopped"); }
Console.WriteLine(task.Status);` },
      { t: 'A timeout with CancelAfter', id: 'tasks-cancellation-ex2', code: String.raw`
using var cts = new CancellationTokenSource();
cts.CancelAfter(TimeSpan.FromMilliseconds(50));
try
{
    await Task.Delay(TimeSpan.FromSeconds(10), cts.Token);   // a slow call
    Console.WriteLine("finished");
}
catch (TaskCanceledException)
{
    Console.WriteLine("timed out after 50 ms");
}` },
      { t: 'WaitAsync and linked tokens', id: 'tasks-cancellation-ex3', code: String.raw`
var slow = Task.Delay(TimeSpan.FromSeconds(10));
try
{
    await slow.WaitAsync(TimeSpan.FromMilliseconds(30));
}
catch (TimeoutException)
{
    Console.WriteLine("WaitAsync gave up (the underlying task keeps running)");
}

using var userCancel = new CancellationTokenSource();
using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(30));
using var linked = CancellationTokenSource.CreateLinkedTokenSource(userCancel.Token, timeout.Token);
userCancel.Cancel();
Console.WriteLine($"linked cancelled: {linked.IsCancellationRequested}");` }
    ],
    warn: ['Catch <code>OperationCanceledException</code> (the base class), not only <code>TaskCanceledException</code>: different APIs throw one or the other.',
      'Always dispose a <code>CancellationTokenSource</code> that uses <code>CancelAfter</code>; it holds a timer.'],
    tips: ['Make the token the <b>last</b> parameter and give it a default: <code>CancellationToken ct = default</code>. That is the convention across .NET.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'Cancelled before it starts. What does this print?', id: 'tasks-cancellation-p1', code: String.raw`
using var cts = new CancellationTokenSource();
cts.Cancel();
try
{
    await Task.Delay(1000, cts.Token);
    Console.WriteLine("delayed");
}
catch (OperationCanceledException)
{
    Console.WriteLine("cancelled");
}
Console.WriteLine(cts.IsCancellationRequested);` },
      { lv: 'e', kind: 'write', q: 'Write <code>static int SumUntilCancelled(int[] xs, CancellationToken ct)</code> that adds items and calls <code>ct.ThrowIfCancellationRequested()</code> before each. Call it with an already-cancelled token, catch the exception and print <code>cancelled</code>; then call it with <code>CancellationToken.None</code> on { 1, 2, 3 } and print <code>6</code>.', id: 'tasks-cancellation-p2', code: String.raw`
static int SumUntilCancelled(int[] xs, CancellationToken ct)
{
    int sum = 0;
    foreach (var x in xs)
    {
        ct.ThrowIfCancellationRequested();
        sum += x;
    }
    return sum;
}

using var cts = new CancellationTokenSource();
cts.Cancel();
try { SumUntilCancelled(new[] { 1, 2, 3 }, cts.Token); }
catch (OperationCanceledException) { Console.WriteLine("cancelled"); }
Console.WriteLine(SumUntilCancelled(new[] { 1, 2, 3 }, CancellationToken.None));` },
      { lv: 'i', kind: 'predict', q: 'Task status after cancellation and after an error. What does this print?', id: 'tasks-cancellation-p3', code: String.raw`
using var cts = new CancellationTokenSource();
cts.Cancel();
var cancelled = Task.Delay(100, cts.Token);
var failed = Task.Run(() => throw new InvalidOperationException());
var ok = Task.Run(() => 42);
try { await Task.WhenAll(cancelled, failed, ok); } catch { }
Console.WriteLine($"{cancelled.Status} {failed.Status} {ok.Status}");` },
      { lv: 'i', kind: 'write', q: 'Write <code>static async Task&lt;string&gt; WithTimeout(Task&lt;string&gt; work, int ms)</code> that returns the result, or <code>"timeout"</code> if it takes longer, using <code>Task.WhenAny</code> and <code>Task.Delay</code>. Print the result for a 10 ms job returning <code>"fast"</code> and a 5-second job, each with a 200 ms limit: <code>fast</code> then <code>timeout</code>.', id: 'tasks-cancellation-p4', code: String.raw`
static async Task<string> WithTimeout(Task<string> work, int ms)
{
    var winner = await Task.WhenAny(work, Task.Delay(ms));
    return winner == work ? await work : "timeout";
}

static async Task<string> Job(string name, int ms)
{
    await Task.Delay(ms);
    return name;
}

Console.WriteLine(await WithTimeout(Job("fast", 10), 200));
Console.WriteLine(await WithTimeout(Job("slow", 5000), 200));` },
      { lv: 'a', kind: 'write', q: 'Combine a user token and a 30-second timeout with <code>CreateLinkedTokenSource</code>. Pass the linked token to a loop that prints <code>step 1</code>, <code>step 2</code>, ... and calls the user cancel after step 2. Catch the cancellation and print which source fired: <code>cancelled by user</code>.', id: 'tasks-cancellation-p5', code: String.raw`
using var user = new CancellationTokenSource();
using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(30));
using var linked = CancellationTokenSource.CreateLinkedTokenSource(user.Token, timeout.Token);

try
{
    for (int step = 1; step <= 5; step++)
    {
        linked.Token.ThrowIfCancellationRequested();
        Console.WriteLine($"step {step}");
        if (step == 2) user.Cancel();
        await Task.Yield();
    }
}
catch (OperationCanceledException)
{
    Console.WriteLine(user.IsCancellationRequested ? "cancelled by user" : "timed out");
}` },
      { lv: 'h', kind: 'predict', q: 'A callback registered on a token. What does this print?', id: 'tasks-cancellation-p6', code: String.raw`
using var cts = new CancellationTokenSource();
cts.Token.Register(() => Console.WriteLine("callback 1"));
cts.Token.Register(() => Console.WriteLine("callback 2"));
Console.WriteLine("cancelling");
cts.Cancel();
cts.Token.Register(() => Console.WriteLine("late callback"));
Console.WriteLine("done");` },
      { lv: 'h', kind: 'think', q: 'Why does .NET use cooperative cancellation instead of letting you kill a running thread (like the old <code>Thread.Abort</code>)?', answer: 'Killing code at an arbitrary instruction can leave locks held, files half-written and shared data corrupted. Cooperative cancellation lets the code stop only at safe points it chooses, run its <code>finally</code> and <code>Dispose</code> logic, and leave state consistent. <code>Thread.Abort</code> is not supported at all on .NET Core.' }
    ] },

  { id: 'concurrency', title: 'Threads, locks and concurrent collections',
    plain: 'When several threads touch the same data, updates can be lost. Protect shared state with a <b>lock</b>, use <b>Interlocked</b> for single numbers, or use thread-safe types like <code>ConcurrentDictionary</code> and <b>Channels</b>.',
    think: 'A shared whiteboard in a busy office. A lock is the single marker pen: whoever holds it writes, everyone else waits their turn.',
    syntax: String.raw`private readonly Lock _gate = new();         // .NET 9+: a dedicated lock type
lock (_gate) { _balance += amount; }

Interlocked.Increment(ref _count);
counts.AddOrUpdate(word, 1, (_, old) => old + 1);
var channel = Channel.CreateBounded<int>(capacity: 10);`,
    body: `<p><code>count++</code> is three steps: read, add, write. Two threads can both read 5 and both write 6, losing an update. That is a <b>race condition</b>, and its result changes from run to run.</p>
<div class="tbl-wrap"><table class="t"><tr><th>Need</th><th>Tool</th></tr>
<tr><td>Bump a counter, swap a reference</td><td><code>Interlocked</code></td></tr>
<tr><td>Several fields that must change together</td><td><code>lock</code> (with <code>System.Threading.Lock</code> on .NET 9+)</td></tr>
<tr><td>Shared dictionary, many readers and writers</td><td><code>ConcurrentDictionary</code></td></tr>
<tr><td>Producers hand work to consumers</td><td><code>Channel&lt;T&gt;</code></td></tr>
<tr><td>Limit how many run at once (async)</td><td><code>SemaphoreSlim</code></td></tr></table></div>`,
    examples: [
      { t: 'A race, fixed with Interlocked', id: 'concurrency-ex1', code: String.raw`
int safe = 0;
Parallel.For(0, 100_000, _ => Interlocked.Increment(ref safe));
Console.WriteLine($"Interlocked: {safe}");

// The unsafe version (shown, not run): Parallel.For(0, 100_000, _ => unsafeCount++);
// prints a different number below 100000 on most runs.`, expect: 'With <code>Interlocked.Increment</code> the read-add-write happens as one indivisible step, so the total is always exactly 100000.' },
      { t: 'lock with the .NET 9 Lock type', id: 'concurrency-ex2', code: String.raw`
var account = new Account();
Parallel.For(0, 1000, i => { account.Deposit(10); account.Withdraw(5); });
Console.WriteLine($"balance {account.Balance}, operations {account.Operations}");

class Account
{
    private readonly Lock _gate = new();
    private decimal _balance;
    private int _operations;

    public void Deposit(decimal amount) { lock (_gate) { _balance += amount; _operations++; } }
    public void Withdraw(decimal amount) { lock (_gate) { _balance -= amount; _operations++; } }
    public decimal Balance { get { lock (_gate) return _balance; } }
    public int Operations { get { lock (_gate) return _operations; } }
}`, expect: 'Two fields change together, so a lock keeps them consistent. Locking a dedicated <code>Lock</code> object is faster than locking an <code>object</code> and impossible to confuse with other code.' },
      { t: 'ConcurrentDictionary word counts', id: 'concurrency-ex3', code: String.raw`
using System.Collections.Concurrent;

string[] words = "the cat and the dog and the bird".Split(' ');
var counts = new ConcurrentDictionary<string, int>();
Parallel.ForEach(words, w => counts.AddOrUpdate(w, 1, (_, old) => old + 1));
foreach (var (word, n) in counts.OrderByDescending(p => p.Value).ThenBy(p => p.Key))
    Console.WriteLine($"{word}: {n}");` },
      { t: 'Producer and consumer with a Channel', id: 'concurrency-ex4', code: String.raw`
using System.Threading.Channels;

var channel = Channel.CreateBounded<int>(capacity: 2);

var producer = Task.Run(async () =>
{
    for (int i = 1; i <= 5; i++) await channel.Writer.WriteAsync(i);
    channel.Writer.Complete();
});

int total = 0;
await foreach (var item in channel.Reader.ReadAllAsync())
{
    Console.WriteLine($"consumed {item}");
    total += item;
}
await producer;
Console.WriteLine($"total {total}");`, expect: 'With capacity 2, the producer waits whenever the consumer falls behind: natural back-pressure. One consumer sees items in order.' }
    ],
    warn: ['Never <code>await</code> inside a <code>lock</code> (the compiler forbids it) and never lock on <code>this</code>, a <code>Type</code> or a string: other code can lock the same object and deadlock you. Use <code>SemaphoreSlim</code> for async mutual exclusion.'],
    tips: ['The safest shared state is no shared state: give each task its own data and combine the results at the end (for example with <code>Parallel.For</code>\'s thread-local overload or by returning values from tasks).'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'concurrency-p1', code: String.raw`
long total = 0;
Parallel.For(1, 101, i => Interlocked.Add(ref total, i));
Console.WriteLine(total);` },
      { lv: 'e', kind: 'write', q: 'Start 4 tasks with <code>Task.Run</code>, each adding 250 to a shared counter one at a time with <code>Interlocked.Increment</code>. Await them all and print <code>1000</code>.', id: 'concurrency-p2', code: String.raw`
int counter = 0;
var tasks = Enumerable.Range(0, 4).Select(_ => Task.Run(() =>
{
    for (int i = 0; i < 250; i++) Interlocked.Increment(ref counter);
}));
await Task.WhenAll(tasks);
Console.WriteLine(counter);` },
      { lv: 'i', kind: 'predict', q: 'GetOrAdd with a factory. What does this print? (Single-threaded here, so it is deterministic.)', id: 'concurrency-p3', code: String.raw`
using System.Collections.Concurrent;

var cache = new ConcurrentDictionary<int, string>();
int built = 0;
string Make(int k) { built++; return $"value{k}"; }

Console.WriteLine(cache.GetOrAdd(1, Make));
Console.WriteLine(cache.GetOrAdd(1, Make));
Console.WriteLine(cache.GetOrAdd(2, Make));
Console.WriteLine($"built {built} times, {cache.Count} entries");` },
      { lv: 'i', kind: 'write', q: 'Use <code>SemaphoreSlim(2)</code> to let at most 2 of 6 async jobs run at once. Each job increments a "running" counter with Interlocked, records the maximum seen, waits 20 ms, then decrements. Print <code>max running: 2</code>.', id: 'concurrency-p4', code: String.raw`
var gate = new SemaphoreSlim(2);
int running = 0, max = 0;

async Task JobAsync()
{
    await gate.WaitAsync();
    try
    {
        int now = Interlocked.Increment(ref running);
        int seen;
        do { seen = max; } while (now > seen && Interlocked.CompareExchange(ref max, now, seen) != seen);
        await Task.Delay(20);
        Interlocked.Decrement(ref running);
    }
    finally { gate.Release(); }
}

await Task.WhenAll(Enumerable.Range(0, 6).Select(_ => JobAsync()));
Console.WriteLine($"max running: {max}");` },
      { lv: 'a', kind: 'write', q: 'Build a pipeline with two Channels: stage 1 writes numbers 1 to 5, stage 2 reads them, squares them and writes to a second channel, and the main code reads the results and prints <code>1 4 9 16 25</code>.', id: 'concurrency-p5', code: String.raw`
using System.Threading.Channels;

var numbers = Channel.CreateUnbounded<int>();
var squares = Channel.CreateUnbounded<int>();

var stage1 = Task.Run(async () =>
{
    for (int i = 1; i <= 5; i++) await numbers.Writer.WriteAsync(i);
    numbers.Writer.Complete();
});

var stage2 = Task.Run(async () =>
{
    await foreach (var n in numbers.Reader.ReadAllAsync()) await squares.Writer.WriteAsync(n * n);
    squares.Writer.Complete();
});

var results = new List<int>();
await foreach (var s in squares.Reader.ReadAllAsync()) results.Add(s);
await Task.WhenAll(stage1, stage2);
Console.WriteLine(string.Join(" ", results));` },
      { lv: 'h', kind: 'predict', q: 'Parallel.For with thread-local subtotals. What does this print?', id: 'concurrency-p6', code: String.raw`
long grandTotal = 0;
Parallel.For(1, 1001,
    () => 0L,                                  // each worker starts its own subtotal
    (i, state, subtotal) => subtotal + i,      // no locking in the hot loop
    subtotal => Interlocked.Add(ref grandTotal, subtotal));
Console.WriteLine(grandTotal);` },
      { lv: 'h', kind: 'think', q: 'Why does a <code>ConcurrentDictionary.GetOrAdd(key, factory)</code> sometimes run the factory twice for the same key, and how do you make an expensive factory run only once?', answer: 'GetOrAdd does not lock while calling your factory (that would hold a lock during arbitrary code). Two threads can both miss, both run the factory, and only one result is stored. Store <code>Lazy&lt;T&gt;</code> values instead: <code>dict.GetOrAdd(key, k =&gt; new Lazy&lt;T&gt;(() =&gt; Build(k))).Value</code>. Creating two Lazy wrappers is cheap and only the stored one runs.' }
    ] }
]},

{ name: 'Resources, collections and text', topics: [
  { id: 'disposable', title: 'IDisposable, using and cleanup',
    plain: 'The garbage collector frees <b>memory</b>, but not files, sockets, database connections or locks. Types that hold those implement <code>IDisposable</code>. A <code>using</code> statement or declaration calls <code>Dispose()</code> for you, even if an exception is thrown.',
    think: 'Dispose is returning the rental car. The car park (the GC) will eventually tow away abandoned cars, but you pay for every day until it does, and other people cannot use the space.',
    syntax: String.raw`using var file = File.OpenRead(path);            // disposed at the end of the scope
using (var conn = new SqlConnection(cs)) { ... }  // disposed at the closing brace
await using var stream = new AsyncResource();      // IAsyncDisposable`,
    body: `<p>If you know C++: <code>using</code> is the closest thing to RAII. C# objects do not have deterministic destructors, so cleanup is explicit, but <code>using</code> makes it scoped and exception-safe.</p>
<ul><li>Several <code>using</code> declarations are disposed in <b>reverse</b> order, like C++ destructors.</li>
<li>A <b>finalizer</b> (<code>~Type()</code>) is a last-resort safety net for unmanaged handles. It runs at an unknown time on the finalizer thread. Most classes never need one; wrap handles in <code>SafeHandle</code> instead.</li></ul>`,
    examples: [
      { t: 'Disposal order and exceptions', id: 'disposable-ex1', code: String.raw`
try
{
    using var a = new Resource("A");
    using var b = new Resource("B");
    Console.WriteLine("working");
    throw new InvalidOperationException("oops");
}
catch (InvalidOperationException e)
{
    Console.WriteLine($"caught: {e.Message}");
}

class Resource(string name) : IDisposable
{
    public void Dispose() => Console.WriteLine($"dispose {name}");
}`, expect: 'Both are disposed, in reverse order, before the <code>catch</code> runs.' },
      { t: 'What using compiles to', id: 'disposable-ex2', code: String.raw`
var r = new Resource("manual");
try
{
    Console.WriteLine("using it");
}
finally
{
    r.Dispose();      // this is exactly what "using" generates
}

class Resource(string name) : IDisposable
{
    public void Dispose() => Console.WriteLine($"dispose {name}");
}` },
      { t: 'IAsyncDisposable and await using', id: 'disposable-ex3', code: String.raw`
await using (var log = new BufferedLog())
{
    log.Write("first");
    log.Write("second");
}
Console.WriteLine("after the block");

class BufferedLog : IAsyncDisposable
{
    private readonly List<string> _pending = new();
    public void Write(string line) => _pending.Add(line);
    public async ValueTask DisposeAsync()
    {
        await Task.Delay(10);    // pretend to flush to disk
        Console.WriteLine($"flushed {_pending.Count} lines");
    }
}` },
      { t: 'The dispose pattern for a class with unmanaged state', id: 'disposable-ex4', code: String.raw`
using (var h = new NativeBuffer(16)) Console.WriteLine($"buffer of {h.Size} bytes");
Console.WriteLine("done");

class NativeBuffer : IDisposable
{
    private IntPtr _memory;
    private bool _disposed;
    public int Size { get; }

    public NativeBuffer(int size)
    {
        Size = size;
        _memory = System.Runtime.InteropServices.Marshal.AllocHGlobal(size);
    }

    public void Dispose()
    {
        Dispose(disposing: true);
        GC.SuppressFinalize(this);     // no need for the finalizer any more
    }

    protected virtual void Dispose(bool disposing)
    {
        if (_disposed) return;
        System.Runtime.InteropServices.Marshal.FreeHGlobal(_memory);
        _memory = IntPtr.Zero;
        _disposed = true;
        Console.WriteLine($"freed (from {(disposing ? "Dispose" : "finalizer")})");
    }

    ~NativeBuffer() => Dispose(disposing: false);
}` }
    ],
    warn: ['Forgetting to dispose <code>HttpClient</code> is fine (create one and reuse it), but forgetting to dispose a <code>DbConnection</code>, <code>FileStream</code> or <code>CancellationTokenSource</code> with a timer leaks the underlying resource until the GC happens to run.'],
    tips: ['Make <code>Dispose()</code> safe to call twice (a <code>_disposed</code> flag), and throw <code>ObjectDisposedException</code> from other methods after disposal: <code>ObjectDisposedException.ThrowIf(_disposed, this);</code>.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'disposable-p1', code: String.raw`
using (var outer = new Noisy("outer"))
{
    using (var inner = new Noisy("inner"))
    {
        Console.WriteLine("body");
    }
    Console.WriteLine("between");
}

class Noisy : IDisposable
{
    private readonly string _name;
    public Noisy(string name) { _name = name; Console.WriteLine($"open {name}"); }
    public void Dispose() => Console.WriteLine($"close {_name}");
}` },
      { lv: 'e', kind: 'write', q: 'Write a <code>Timer</code>-like class <code>Section : IDisposable</code> that prints <code>begin X</code> when created and <code>end X</code> when disposed. Use it with a using declaration around printing <code>work</code>.', id: 'disposable-p2', code: String.raw`
{
    using var s = new Section("report");
    Console.WriteLine("work");
}

class Section : IDisposable
{
    private readonly string _name;
    public Section(string name) { _name = name; Console.WriteLine($"begin {name}"); }
    public void Dispose() => Console.WriteLine($"end {_name}");
}` },
      { lv: 'i', kind: 'predict', q: 'Dispose called twice. What does this print?', id: 'disposable-p3', code: String.raw`
var c = new Connection();
c.Dispose();
c.Dispose();
try { c.Send("hi"); }
catch (ObjectDisposedException) { Console.WriteLine("cannot send after dispose"); }

class Connection : IDisposable
{
    private bool _disposed;
    public void Send(string msg)
    {
        ObjectDisposedException.ThrowIf(_disposed, this);
        Console.WriteLine($"sent {msg}");
    }
    public void Dispose()
    {
        if (_disposed) return;
        _disposed = true;
        Console.WriteLine("closed");
    }
}` },
      { lv: 'i', kind: 'write', q: 'Write a <code>Pool</code> class with <code>Rent()</code> that returns a <code>Lease : IDisposable</code>; disposing the lease returns it to the pool. Print the number of free slots after renting two (out of 3) and after both leases are disposed: <code>free 1</code> then <code>free 3</code>.', id: 'disposable-p4', code: String.raw`
var pool = new Pool(3);
using (var a = pool.Rent())
using (var b = pool.Rent())
{
    Console.WriteLine($"free {pool.Free}");
}
Console.WriteLine($"free {pool.Free}");

class Pool(int size)
{
    public int Free { get; private set; } = size;
    public Lease Rent() { Free--; return new Lease(this); }
    internal void Return() => Free++;
}

sealed class Lease(Pool owner) : IDisposable
{
    private bool _done;
    public void Dispose()
    {
        if (_done) return;
        _done = true;
        owner.Return();
    }
}` },
      { lv: 'a', kind: 'write', q: 'Implement <code>IAsyncDisposable</code> on a <code>Batch</code> class that collects items with <code>Add</code> and, on <code>DisposeAsync</code>, waits 10 ms and prints <code>saved N items</code>. Use <code>await using</code>, add 3 items, and print <code>done</code> after the block.', id: 'disposable-p5', code: String.raw`
await using (var batch = new Batch())
{
    batch.Add("a"); batch.Add("b"); batch.Add("c");
}
Console.WriteLine("done");

class Batch : IAsyncDisposable
{
    private readonly List<string> _items = new();
    public void Add(string item) => _items.Add(item);
    public async ValueTask DisposeAsync()
    {
        await Task.Delay(10);
        Console.WriteLine($"saved {_items.Count} items");
    }
}` },
      { lv: 'h', kind: 'predict', q: 'A using declaration and an early return. What does this print?', id: 'disposable-p6', code: String.raw`
Console.WriteLine(Find(5));
Console.WriteLine(Find(-1));

static string Find(int id)
{
    using var scope = new Scope(id);
    if (id < 0) return "invalid";
    return $"found {id}";
}

class Scope(int id) : IDisposable
{
    public void Dispose() => Console.WriteLine($"scope {id} closed");
}` },
      { lv: 'h', kind: 'think', q: 'Why should most classes NOT have a finalizer, even if they implement <code>IDisposable</code>?', answer: 'A finalizer makes every instance more expensive: it is registered on a finalization queue, survives at least one extra garbage collection, and runs on a single finalizer thread at an unknown time. Only types that directly own an unmanaged handle need one, and <code>SafeHandle</code> already does that job. A class that just holds other disposables should only implement <code>Dispose</code>.' }
    ] },

  { id: 'collections-deep', title: 'Collections under the hood',
    plain: '<code>List&lt;T&gt;</code> is a growable array. <code>Dictionary&lt;K,V&gt;</code> and <code>HashSet&lt;T&gt;</code> are hash tables: they find a key with <code>GetHashCode()</code> and confirm it with <code>Equals()</code>. Choosing the right collection, and giving keys correct equality, matters more than any micro-optimisation.',
    think: 'A dictionary is a cloakroom. Your ticket number (the hash) sends the attendant straight to one hook; they then check the coat really is yours (Equals).',
    syntax: String.raw`var ages = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
if (ages.TryGetValue("asha", out var age)) { ... }
var queue = new PriorityQueue<string, int>();   // element, priority (smallest first)
var list = new List<int>(capacity: 1000);       // avoid repeated growth`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Collection</th><th>Good at</th><th>Cost</th></tr>
<tr><td><code>List&lt;T&gt;</code></td><td>Index, append, iterate</td><td>Insert/remove in the middle O(n)</td></tr>
<tr><td><code>Dictionary&lt;K,V&gt;</code> / <code>HashSet&lt;T&gt;</code></td><td>Lookup by key O(1)</td><td>No order guarantee</td></tr>
<tr><td><code>SortedDictionary</code> / <code>SortedSet</code></td><td>Kept in key order</td><td>O(log n) (red-black tree)</td></tr>
<tr><td><code>Queue</code> / <code>Stack</code></td><td>FIFO / LIFO</td><td>O(1)</td></tr>
<tr><td><code>PriorityQueue&lt;T,P&gt;</code></td><td>Always get the smallest priority</td><td>O(log n) per operation</td></tr>
<tr><td><code>LinkedList&lt;T&gt;</code></td><td>Insert/remove at a known node</td><td>Poor cache locality, rarely the best choice</td></tr></table></div>
<p>A key's hash code must not change while it is in a dictionary, and two keys that are <code>Equals</code> must have the same hash code.</p>`,
    examples: [
      { t: 'Comparers and safe lookups', id: 'collections-deep-ex1', code: String.raw`
var stock = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase)
{
    ["Pen"] = 10, ["Book"] = 3
};
Console.WriteLine(stock["pen"]);
Console.WriteLine(stock.TryGetValue("LAMP", out var lamps) ? lamps : -1);
Console.WriteLine(stock.GetValueOrDefault("lamp", 0));
stock["BOOK"] += 2;
Console.WriteLine(stock["book"]);` },
      { t: 'Keys need equality: class versus record', id: 'collections-deep-ex2', code: String.raw`
var byClass = new HashSet<PointClass> { new(1, 2), new(1, 2) };
var byRecord = new HashSet<PointRecord> { new(1, 2), new(1, 2) };
Console.WriteLine($"class keys: {byClass.Count}, record keys: {byRecord.Count}");

class PointClass(int x, int y) { public int X = x; public int Y = y; }
record PointRecord(int X, int Y);`, expect: 'A plain class compares by reference, so two equal-looking points are two keys. Records (or overriding <code>Equals</code> and <code>GetHashCode</code>) compare by value.' },
      { t: 'Sorted, priority and linked collections', id: 'collections-deep-ex3', code: String.raw`
var sorted = new SortedDictionary<string, int> { ["pear"] = 3, ["apple"] = 5, ["fig"] = 1 };
Console.WriteLine(string.Join(" ", sorted.Keys));

var jobs = new PriorityQueue<string, int>();
jobs.Enqueue("write report", 3);
jobs.Enqueue("fix outage", 1);
jobs.Enqueue("lunch", 2);
while (jobs.TryDequeue(out var job, out var priority)) Console.WriteLine($"{priority}: {job}");

var line = new LinkedList<string>(new[] { "a", "c" });
line.AddAfter(line.First!, "b");
Console.WriteLine(string.Join("", line));` },
      { t: 'List growth and capacity', id: 'collections-deep-ex4', code: String.raw`
var list = new List<int>();
int lastCapacity = -1;
for (int i = 0; i < 20; i++)
{
    list.Add(i);
    if (list.Capacity != lastCapacity)
    {
        Console.WriteLine($"count {list.Count,2} -> capacity {list.Capacity}");
        lastCapacity = list.Capacity;
    }
}`, expect: 'Each time the array fills up, <code>List</code> allocates one twice as big and copies everything. Passing a capacity up front avoids those copies.' }
    ],
    warn: ['Changing a collection while a <code>foreach</code> is walking it throws <code>InvalidOperationException</code>. Collect the changes and apply them after the loop, or loop over a copy (<code>ToList()</code>).',
      'Do not rely on <code>Dictionary</code> enumeration order. It often looks like insertion order, until you remove something.'],
    tips: ['<code>CollectionsMarshal.GetValueRefOrAddDefault(dict, key, out bool exists)</code> updates a dictionary value with one lookup instead of two, useful in hot loops.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'collections-deep-p1', code: String.raw`
var seen = new HashSet<string>();
foreach (var w in new[] { "a", "b", "a", "c", "b" })
    Console.Write(seen.Add(w) ? "new " : "dup ");
Console.WriteLine();
Console.WriteLine(seen.Count);` },
      { lv: 'e', kind: 'write', q: 'Count word frequencies in <code>"to be or not to be"</code> with a <code>Dictionary&lt;string, int&gt;</code>, then print the words in alphabetical order as <code>be=2 not=1 or=1 to=2</code>.', id: 'collections-deep-p2', code: String.raw`
var counts = new Dictionary<string, int>();
foreach (var w in "to be or not to be".Split(' '))
    counts[w] = counts.GetValueOrDefault(w) + 1;
Console.WriteLine(string.Join(" ", counts.OrderBy(p => p.Key).Select(p => $"{p.Key}={p.Value}")));` },
      { lv: 'i', kind: 'predict', q: 'A mutable key changes after it is added. What does this print?', id: 'collections-deep-p3', code: String.raw`
var key = new Box { Value = 1 };
var set = new HashSet<Box> { key };
key.Value = 2;
Console.WriteLine(set.Contains(key));
Console.WriteLine(set.Count);

class Box
{
    public int Value;
    public override bool Equals(object? o) => o is Box b && b.Value == Value;
    public override int GetHashCode() => Value;
}` },
      { lv: 'i', kind: 'write', q: 'Use a <code>PriorityQueue&lt;string, int&gt;</code> to process tickets by severity (1 = most urgent): ("printer", 3), ("server down", 1), ("password", 2), ("coffee", 5). Print them in processing order separated by <code>, </code>.', id: 'collections-deep-p4', code: String.raw`
var queue = new PriorityQueue<string, int>();
queue.Enqueue("printer", 3);
queue.Enqueue("server down", 1);
queue.Enqueue("password", 2);
queue.Enqueue("coffee", 5);
var order = new List<string>();
while (queue.Count > 0) order.Add(queue.Dequeue());
Console.WriteLine(string.Join(", ", order));` },
      { lv: 'a', kind: 'write', q: 'Write an <code>IEqualityComparer&lt;string&gt;</code> that treats words as equal when they are anagrams (same letters). Use it in a <code>HashSet</code> and add "listen", "silent", "enlist", "google", "gogole", "cat". Print the count: <code>3</code>.', id: 'collections-deep-p5', code: String.raw`
var set = new HashSet<string>(new AnagramComparer());
foreach (var w in new[] { "listen", "silent", "enlist", "google", "gogole", "cat" }) set.Add(w);
Console.WriteLine(set.Count);

class AnagramComparer : IEqualityComparer<string>
{
    private static string Key(string s) => new string(s.OrderBy(c => c).ToArray());
    public bool Equals(string? a, string? b) => a is not null && b is not null && Key(a) == Key(b);
    public int GetHashCode(string s) => Key(s).GetHashCode();
}` },
      { lv: 'h', kind: 'predict', q: 'Removing while iterating, and the safe alternative. What does this print?', id: 'collections-deep-p6', code: String.raw`
var nums = new List<int> { 1, 2, 3, 4, 5, 6 };
try
{
    foreach (var n in nums) if (n % 2 == 0) nums.Remove(n);
}
catch (InvalidOperationException) { Console.WriteLine("modified during foreach"); }
Console.WriteLine(string.Join(" ", nums));
nums.RemoveAll(n => n % 2 == 0);
Console.WriteLine(string.Join(" ", nums));` },
      { lv: 'h', kind: 'think', q: 'What happens inside a <code>Dictionary</code> when many keys have the same hash code, and why does .NET randomise <code>string.GetHashCode()</code> per process?', answer: 'Keys with the same hash land in the same bucket and form a chain, so lookups degrade from O(1) towards O(n). An attacker who can predict hash codes could send thousands of colliding keys (for example in form fields) and make a server spend all its CPU on lookups. Randomising string hashing per process makes the collisions unpredictable. It also means you must never store or compare <code>GetHashCode()</code> values across runs.' }
    ] },

  { id: 'strings-performance', title: 'Strings, StringBuilder and spans',
    plain: 'A <code>string</code> never changes. Every <code>+</code> creates a new string, which is fine for a few pieces but slow in a loop. <code>StringBuilder</code> builds text in a growing buffer, and <code>ReadOnlySpan&lt;char&gt;</code> lets you look at part of a string without copying it.',
    think: 'Concatenating in a loop is rewriting the whole letter by hand every time you add a word. StringBuilder is a notepad you keep writing on, and you only make a clean copy at the end.',
    syntax: String.raw`var sb = new StringBuilder();
sb.Append("Total: ").Append(total).AppendLine();
string text = sb.ToString();

ReadOnlySpan<char> part = line.AsSpan(0, 5);     // no copy
int n = int.Parse(part);                          // parse straight from the span
bool same = string.Equals(a, b, StringComparison.OrdinalIgnoreCase);`,
    body: `<ul><li><b>Interning</b>: identical string <i>literals</i> share one object. Strings built at run time are separate objects even when equal; <code>==</code> compares content, <code>ReferenceEquals</code> compares identity.</li>
<li>Compare with an explicit <code>StringComparison</code>. <code>Ordinal</code> is fast and right for identifiers, keys and file names; culture-aware comparison is for text shown to people.</li>
<li><code>Span&lt;T&gt;</code> is a <code>ref struct</code>: it lives only on the stack, so it can point into strings, arrays or stack memory safely.</li></ul>`,
    examples: [
      { t: 'Immutable strings and StringBuilder', id: 'strings-performance-ex1', code: String.raw`
using System.Text;

string s = "a";
string t = s;
s += "b";
Console.WriteLine($"{s} {t}");      // t still points at the old string

var sb = new StringBuilder();
for (int i = 1; i <= 5; i++) sb.Append(i).Append(i < 5 ? "," : "");
Console.WriteLine(sb.ToString());
Console.WriteLine(string.Join(",", Enumerable.Range(1, 5)));   // often simplest of all` },
      { t: 'Interning: same text, same object?', id: 'strings-performance-ex2', code: String.raw`
string a = "hello";
string b = "hel" + "lo";                 // constants: joined at compile time
string part = "hel";
string c = part + "lo";                  // built at run time

Console.WriteLine(a == c);                        // content
Console.WriteLine(ReferenceEquals(a, b));         // same literal object
Console.WriteLine(ReferenceEquals(a, c));         // different object
Console.WriteLine(ReferenceEquals(a, string.Intern(c)));` },
      { t: 'Parsing without allocating: spans', id: 'strings-performance-ex3', code: String.raw`
static int SumCsv(ReadOnlySpan<char> text)
{
    int sum = 0;
    while (!text.IsEmpty)
    {
        int comma = text.IndexOf(',');
        var field = comma < 0 ? text : text[..comma];
        sum += int.Parse(field);
        text = comma < 0 ? ReadOnlySpan<char>.Empty : text[(comma + 1)..];
    }
    return sum;
}

Console.WriteLine(SumCsv("12,30,8,50"));`, expect: '<code>Split</code> would create an array and four new strings. The span version only moves a window over the original text.' },
      { t: 'Comparing strings correctly', id: 'strings-performance-ex4', code: String.raw`
Console.WriteLine("file.TXT".EndsWith(".txt"));
Console.WriteLine("file.TXT".EndsWith(".txt", StringComparison.OrdinalIgnoreCase));
Console.WriteLine(string.Equals("Admin", "ADMIN", StringComparison.OrdinalIgnoreCase));
Console.WriteLine(string.Compare("apple", "Banana", StringComparison.Ordinal) < 0);
Console.WriteLine(string.Compare("apple", "Banana", StringComparison.OrdinalIgnoreCase) < 0);` }
    ],
    warn: ['<code>ToLower()</code> before comparing allocates new strings and depends on culture (the Turkish dotless i is the classic trap). Use <code>StringComparison.OrdinalIgnoreCase</code> instead.'],
    tips: ['Interpolated strings (<code>$"..."</code>) are compiled into efficient handlers in modern .NET, and <code>sb.Append($"x={x}")</code> writes straight into the builder without an intermediate string.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'strings-performance-p1', code: String.raw`
string name = "dotnet";
string upper = name.ToUpper();
name.Replace("net", "NET");
Console.WriteLine(name);
Console.WriteLine(upper);
Console.WriteLine(name.Replace("net", "NET"));` },
      { lv: 'e', kind: 'write', q: 'Use a <code>StringBuilder</code> to build a 3-row multiplication table for 2: lines <code>2 x 1 = 2</code>, <code>2 x 2 = 4</code>, <code>2 x 3 = 6</code>, then print it with one <code>Console.Write</code>.', id: 'strings-performance-p2', code: String.raw`
using System.Text;

var sb = new StringBuilder();
for (int i = 1; i <= 3; i++) sb.AppendLine($"2 x {i} = {2 * i}");
Console.Write(sb.ToString());` },
      { lv: 'i', kind: 'predict', q: 'Spans see the original data. What does this print?', id: 'strings-performance-p3', code: String.raw`
int[] data = { 1, 2, 3, 4, 5 };
Span<int> middle = data.AsSpan(1, 3);
middle[0] = 20;
middle.Fill(9);
Console.WriteLine(string.Join(" ", data));
Console.WriteLine(middle.Length);` },
      { lv: 'i', kind: 'write', q: 'Write <code>static bool IsPalindrome(ReadOnlySpan&lt;char&gt; s)</code> that compares from both ends without creating strings. Print the results for "racecar" and "dotnet": <code>True False</code>.', id: 'strings-performance-p4', code: String.raw`
static bool IsPalindrome(ReadOnlySpan<char> s)
{
    for (int i = 0, j = s.Length - 1; i < j; i++, j--)
        if (s[i] != s[j]) return false;
    return true;
}

Console.WriteLine($"{IsPalindrome("racecar")} {IsPalindrome("dotnet")}");` },
      { lv: 'a', kind: 'write', q: 'Parse <code>"key1=10;key2=25;key3=7"</code> using spans only (no <code>Split</code>) and print the sum of the values: <code>42</code>.', id: 'strings-performance-p5', code: String.raw`
ReadOnlySpan<char> text = "key1=10;key2=25;key3=7";
int sum = 0;
while (!text.IsEmpty)
{
    int semi = text.IndexOf(';');
    var pair = semi < 0 ? text : text[..semi];
    sum += int.Parse(pair[(pair.IndexOf('=') + 1)..]);
    text = semi < 0 ? ReadOnlySpan<char>.Empty : text[(semi + 1)..];
}
Console.WriteLine(sum);` },
      { lv: 'h', kind: 'predict', q: 'string.Create writes into the new string directly. What does this print?', id: 'strings-performance-p6', code: String.raw`
string stars = string.Create(5, '*', (span, c) =>
{
    span.Fill(c);
    span[2] = '|';
});
Console.WriteLine(stars);
Console.WriteLine(new string('-', 3) + stars.Length);` },
      { lv: 'h', kind: 'think', q: 'Why can a <code>Span&lt;T&gt;</code> not be stored in a class field or used across an <code>await</code>, while <code>Memory&lt;T&gt;</code> can?', answer: '<code>Span&lt;T&gt;</code> is a <code>ref struct</code>: it may point at stack memory (<code>stackalloc</code>) or into the middle of an object, and the runtime can only track such references while they live on the stack. Storing it on the heap (a field, a boxed value, an async state machine) could leave it pointing at a dead stack frame. <code>Memory&lt;T&gt;</code> is a normal struct that refers to heap memory only, so it can be stored, and you call <code>.Span</code> when you need fast access.' }
    ] },

  { id: 'json', title: 'JSON with System.Text.Json',
    plain: '<code>JsonSerializer.Serialize</code> turns objects into JSON text and <code>Deserialize&lt;T&gt;</code> turns JSON back into objects. <b>Options</b> control naming (camelCase), indentation and case sensitivity; <b>attributes</b> rename or skip individual properties.',
    think: 'The serializer is a translator between your C# objects and the JSON "language" other systems speak. Options are the house style: formal or casual, abbreviations or not.',
    syntax: String.raw`var options = new JsonSerializerOptions(JsonSerializerDefaults.Web);  // camelCase, case-insensitive
string json = JsonSerializer.Serialize(order, options);
Order? back = JsonSerializer.Deserialize<Order>(json, options);

[JsonPropertyName("order_id")] public int Id { get; init; }
[JsonIgnore] public string Secret { get; init; } = "";`,
    body: `<p>ASP.NET Core uses System.Text.Json with the <b>web defaults</b>: camelCase names and case-insensitive reading. Plain <code>JsonSerializer</code> defaults are PascalCase and case-sensitive, a common source of "why is every property null?" bugs.</p>
<p>For speed and AOT, add a <code>JsonSerializerContext</code> with <code>[JsonSerializable(typeof(Order))]</code> and the source generator writes the serialization code at compile time.</p>`,
    examples: [
      { t: 'Serialize and deserialize', id: 'json-ex1', code: String.raw`
using System.Text.Json;

var order = new Order(42, "Asha", new[] { new Line("pen", 2), new Line("book", 1) });
var options = new JsonSerializerOptions(JsonSerializerDefaults.Web) { WriteIndented = true };
string json = JsonSerializer.Serialize(order, options);
Console.WriteLine(json);

var back = JsonSerializer.Deserialize<Order>(json, options)!;
Console.WriteLine($"{back.Customer} has {back.Lines.Length} lines");

record Line(string Item, int Qty);
record Order(int Id, string Customer, Line[] Lines);` },
      { t: 'Defaults versus web defaults', id: 'json-ex2', code: String.raw`
using System.Text.Json;

string json = """{"name":"Ravi","age":30}""";
var plain = JsonSerializer.Deserialize<Person>(json)!;
var web = JsonSerializer.Deserialize<Person>(json, JsonSerializerOptions.Web)!;
Console.WriteLine($"default: '{plain.Name}' {plain.Age}");
Console.WriteLine($"web:     '{web.Name}' {web.Age}");

class Person
{
    public string Name { get; set; } = "";
    public int Age { get; set; }
}`, expect: 'The JSON uses camelCase. The default options match property names exactly, so nothing is filled in. Web defaults read case-insensitively.' },
      { t: 'Attributes and enums as strings', id: 'json-ex3', code: String.raw`
using System.Text.Json;
using System.Text.Json.Serialization;

var u = new User { Id = 7, Name = "Meena", Password = "secret", Role = Role.Admin };
var options = new JsonSerializerOptions { Converters = { new JsonStringEnumConverter() } };
Console.WriteLine(JsonSerializer.Serialize(u, options));

enum Role { Reader, Admin }

class User
{
    [JsonPropertyName("user_id")] public int Id { get; set; }
    public string Name { get; set; } = "";
    [JsonIgnore] public string Password { get; set; } = "";
    public Role Role { get; set; }
}` },
      { t: 'Reading JSON without a class: JsonNode', id: 'json-ex4', code: String.raw`
using System.Text.Json.Nodes;

var node = JsonNode.Parse("""
{ "city": "Chennai", "temps": [31, 33, 29], "station": { "id": "MAA" } }
""")!;
Console.WriteLine(node["city"]);
Console.WriteLine(node["station"]!["id"]);
Console.WriteLine(node["temps"]!.AsArray().Sum(t => (int)t!));
node["checked"] = true;
Console.WriteLine(node.ToJsonString());` }
    ],
    warn: ['Deserializing into a type with a non-nullable property does not guarantee the JSON contained it; a missing value leaves the default (<code>""</code>, 0, or even null). Validate input, or mark properties <code>required</code>, which System.Text.Json enforces.'],
    tips: ['Reuse one <code>JsonSerializerOptions</code> instance. Creating options per call throws away the metadata cache and is a known performance trap.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'json-p1', code: String.raw`
using System.Text.Json;

var p = new Point(3, 4);
Console.WriteLine(JsonSerializer.Serialize(p));
Console.WriteLine(JsonSerializer.Serialize(p, JsonSerializerOptions.Web));
Console.WriteLine(JsonSerializer.Serialize(new[] { 1, 2, 3 }));

record Point(int X, int Y);` },
      { lv: 'e', kind: 'write', q: 'Deserialize <code>{"title":"Dune","year":1965}</code> into <code>record Book(string Title, int Year)</code> using web defaults and print <code>Dune (1965)</code>.', id: 'json-p2', code: String.raw`
using System.Text.Json;

var book = JsonSerializer.Deserialize<Book>("""{"title":"Dune","year":1965}""", JsonSerializerOptions.Web)!;
Console.WriteLine($"{book.Title} ({book.Year})");

record Book(string Title, int Year);` },
      { lv: 'i', kind: 'predict', q: 'Nulls and defaults. What does this print?', id: 'json-p3', code: String.raw`
using System.Text.Json;
using System.Text.Json.Serialization;

var options = new JsonSerializerOptions { DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull };
Console.WriteLine(JsonSerializer.Serialize(new Contact("Asha", null), options));
Console.WriteLine(JsonSerializer.Serialize(new Contact("Ravi", "ravi@co.com"), options));

record Contact(string Name, string? Email);` },
      { lv: 'i', kind: 'write', q: 'Serialize a <code>Dictionary&lt;string, int&gt;</code> { "apples": 3, "pears": 5 } to JSON, then read it back and print the total: first <code>{"apples":3,"pears":5}</code>, then <code>8</code>.', id: 'json-p4', code: String.raw`
using System.Text.Json;

var stock = new Dictionary<string, int> { ["apples"] = 3, ["pears"] = 5 };
string json = JsonSerializer.Serialize(stock);
Console.WriteLine(json);
var back = JsonSerializer.Deserialize<Dictionary<string, int>>(json)!;
Console.WriteLine(back.Values.Sum());` },
      { lv: 'a', kind: 'write', q: 'Use <code>JsonNode</code> to read <code>{"items":[{"price":10,"qty":2},{"price":5,"qty":4}]}</code>, add a <code>"total"</code> property with the sum of price × qty, and print the updated JSON: <code>{"items":[{"price":10,"qty":2},{"price":5,"qty":4}],"total":40}</code>.', id: 'json-p5', code: String.raw`
using System.Text.Json.Nodes;

var root = JsonNode.Parse("""{"items":[{"price":10,"qty":2},{"price":5,"qty":4}]}""")!;
int total = root["items"]!.AsArray().Sum(i => (int)i!["price"]! * (int)i!["qty"]!);
root["total"] = total;
Console.WriteLine(root.ToJsonString());` },
      { lv: 'h', kind: 'predict', q: 'required properties during deserialization. What does this print?', id: 'json-p6', code: String.raw`
using System.Text.Json;

try
{
    var a = JsonSerializer.Deserialize<Account>("""{"Id":1,"Owner":"Asha"}""")!;
    Console.WriteLine($"{a.Id} {a.Owner}");
    var b = JsonSerializer.Deserialize<Account>("""{"Id":2}""");
    Console.WriteLine("second parsed");
}
catch (JsonException)
{
    Console.WriteLine("missing required property");
}

class Account
{
    public int Id { get; init; }
    public required string Owner { get; init; }
}` },
      { lv: 'h', kind: 'think', q: 'What does the System.Text.Json source generator buy you, and when is it required?', answer: 'Without it, the serializer inspects your types with reflection at run time the first time it sees them, which costs startup time and needs metadata that trimming may remove. With a <code>JsonSerializerContext</code>, the code to read and write each type is generated at compile time: faster startup, less memory, and it works with trimming and Native AOT, where reflection-based serialization is not available.' }
    ] }
]},

{ name: 'Building applications', topics: [
  { id: 'dependency-injection', title: 'Dependency injection',
    plain: 'With <b>dependency injection</b> (DI), a class asks for what it needs in its constructor (<code>IEmailSender sender</code>) instead of creating it. A <b>container</b> (<code>IServiceProvider</code>) builds the objects and decides how long each lives: <b>singleton</b>, <b>scoped</b> or <b>transient</b>.',
    think: 'DI is a restaurant kitchen with a pantry manager. Chefs say "I need olive oil"; they do not drive to the shop. Swap the supplier and no recipe changes.',
    syntax: String.raw`var services = new ServiceCollection();
services.AddSingleton<IClock, SystemClock>();      // one for the whole app
services.AddScoped<IOrderService, OrderService>(); // one per scope (per web request)
services.AddTransient<IValidator, Validator>();    // a new one every time
using var provider = services.BuildServiceProvider();
var orders = provider.GetRequiredService<IOrderService>();`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Lifetime</th><th>Instances</th><th>Typical use</th></tr>
<tr><td>Singleton</td><td>One for the app</td><td>Caches, configuration, <code>HttpClient</code> factories, stateless helpers</td></tr>
<tr><td>Scoped</td><td>One per scope; in ASP.NET Core, one per request</td><td><code>DbContext</code>, unit of work, per-request user info</td></tr>
<tr><td>Transient</td><td>New on every resolve</td><td>Lightweight, stateless services</td></tr></table></div>
<p>The container disposes the <code>IDisposable</code> services it created when their scope (or the root provider) is disposed. Never let a singleton depend on a scoped service: it would keep one request's object alive forever (a <b>captive dependency</b>).</p>`,
    examples: [
      { t: 'Register and resolve', id: 'dependency-injection-ex1', code: String.raw`
var services = new ServiceCollection();
services.AddSingleton<IGreeter, PoliteGreeter>();
services.AddTransient<WelcomeService>();

using var provider = services.BuildServiceProvider();
var welcome = provider.GetRequiredService<WelcomeService>();
welcome.Welcome("Asha");

interface IGreeter { string Greet(string name); }
class PoliteGreeter : IGreeter { public string Greet(string name) => $"Good morning, {name}."; }

class WelcomeService(IGreeter greeter)        // the container passes the IGreeter in
{
    public void Welcome(string name) => Console.WriteLine(greeter.Greet(name));
}` },
      { t: 'Lifetimes side by side', id: 'dependency-injection-ex2', code: String.raw`
var services = new ServiceCollection();
services.AddSingleton<SingletonThing>();
services.AddScoped<ScopedThing>();
services.AddTransient<TransientThing>();
using var root = services.BuildServiceProvider();

for (int request = 1; request <= 2; request++)
{
    using var scope = root.CreateScope();
    var sp = scope.ServiceProvider;
    Console.WriteLine($"request {request}: singleton #{sp.GetRequiredService<SingletonThing>().Id}, " +
        $"scoped #{sp.GetRequiredService<ScopedThing>().Id} and #{sp.GetRequiredService<ScopedThing>().Id}, " +
        $"transient #{sp.GetRequiredService<TransientThing>().Id} and #{sp.GetRequiredService<TransientThing>().Id}");
}

abstract class Numbered { private static int _next; public int Id { get; } = ++_next; }
class SingletonThing : Numbered { }
class ScopedThing : Numbered { }
class TransientThing : Numbered { }`, expect: 'The singleton is the same everywhere; the scoped one is shared inside a request but new for the next; transients are new on every request for them.' },
      { t: 'The container disposes what it created', id: 'dependency-injection-ex3', code: String.raw`
var services = new ServiceCollection();
services.AddScoped<UnitOfWork>();
using var root = services.BuildServiceProvider();

using (var scope = root.CreateScope())
{
    scope.ServiceProvider.GetRequiredService<UnitOfWork>().Save();
    Console.WriteLine("end of request");
}
Console.WriteLine("after scope");

class UnitOfWork : IDisposable
{
    public void Save() => Console.WriteLine("saving");
    public void Dispose() => Console.WriteLine("unit of work disposed");
}` },
      { t: 'Catching a captive dependency', id: 'dependency-injection-ex4', code: String.raw`
var services = new ServiceCollection();
services.AddSingleton<ReportCache>();
services.AddScoped<RequestInfo>();
using var root = services.BuildServiceProvider(new ServiceProviderOptions { ValidateScopes = true, ValidateOnBuild = false });

try
{
    root.GetRequiredService<ReportCache>();
}
catch (InvalidOperationException e)
{
    Console.WriteLine(e.Message);
}

class RequestInfo { }
class ReportCache(RequestInfo info) { public RequestInfo Info { get; } = info; }`, expect: 'With scope validation on (ASP.NET Core turns it on in Development), resolving a singleton that needs a scoped service fails fast instead of silently capturing it.' }
    ],
    warn: ['Do not call <code>BuildServiceProvider()</code> more than once in an app. Each call creates a separate container with its own singletons, so "singletons" stop being single.'],
    tips: ['Keyed services (.NET 8+) register several implementations of one interface under names: <code>AddKeyedSingleton&lt;IStorage, S3Storage&gt;("s3")</code> and <code>[FromKeyedServices("s3")] IStorage storage</code>.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'dependency-injection-p1', code: String.raw`
var services = new ServiceCollection();
services.AddSingleton<Counter>();
using var sp = services.BuildServiceProvider();
sp.GetRequiredService<Counter>().Hits++;
sp.GetRequiredService<Counter>().Hits++;
Console.WriteLine(sp.GetRequiredService<Counter>().Hits);

class Counter { public int Hits { get; set; } }` },
      { lv: 'e', kind: 'write', q: 'Register <code>IMessageSender</code> with an implementation <code>ConsoleSender</code> that prints <code>sent: TEXT</code>, and a <code>Notifier</code> that takes the sender in its constructor. Resolve <code>Notifier</code> and call <code>Notify("build passed")</code>.', id: 'dependency-injection-p2', code: String.raw`
var services = new ServiceCollection();
services.AddSingleton<IMessageSender, ConsoleSender>();
services.AddTransient<Notifier>();
using var sp = services.BuildServiceProvider();
sp.GetRequiredService<Notifier>().Notify("build passed");

interface IMessageSender { void Send(string text); }
class ConsoleSender : IMessageSender { public void Send(string text) => Console.WriteLine($"sent: {text}"); }
class Notifier(IMessageSender sender) { public void Notify(string text) => sender.Send(text); }` },
      { lv: 'i', kind: 'predict', q: 'The last registration wins. What does this print?', id: 'dependency-injection-p3', code: String.raw`
var services = new ServiceCollection();
services.AddSingleton<IStore, MemoryStore>();
services.AddSingleton<IStore, FileStore>();
using var sp = services.BuildServiceProvider();
Console.WriteLine(sp.GetRequiredService<IStore>().Name);
Console.WriteLine(string.Join(", ", sp.GetServices<IStore>().Select(s => s.Name)));

interface IStore { string Name { get; } }
class MemoryStore : IStore { public string Name => "memory"; }
class FileStore : IStore { public string Name => "file"; }` },
      { lv: 'i', kind: 'write', q: 'Register two keyed implementations of <code>IPayment</code>: "card" and "upi". Resolve both by key and print <code>paid 100 by card</code> and <code>paid 50 by upi</code>.', id: 'dependency-injection-p4', code: String.raw`
var services = new ServiceCollection();
services.AddKeyedSingleton<IPayment, CardPayment>("card");
services.AddKeyedSingleton<IPayment, UpiPayment>("upi");
using var sp = services.BuildServiceProvider();
sp.GetRequiredKeyedService<IPayment>("card").Pay(100);
sp.GetRequiredKeyedService<IPayment>("upi").Pay(50);

interface IPayment { void Pay(decimal amount); }
class CardPayment : IPayment { public void Pay(decimal amount) => Console.WriteLine($"paid {amount} by card"); }
class UpiPayment : IPayment { public void Pay(decimal amount) => Console.WriteLine($"paid {amount} by upi"); }` },
      { lv: 'a', kind: 'write', q: 'Register a scoped <code>Cart</code> and create two scopes. In each, add one item twice through two separately resolved <code>Cart</code> references, then print the count in each scope: <code>scope 1: 2 items</code> and <code>scope 2: 2 items</code>.', id: 'dependency-injection-p5', code: String.raw`
var services = new ServiceCollection();
services.AddScoped<Cart>();
using var root = services.BuildServiceProvider();

for (int s = 1; s <= 2; s++)
{
    using var scope = root.CreateScope();
    scope.ServiceProvider.GetRequiredService<Cart>().Items.Add("pen");
    var cart = scope.ServiceProvider.GetRequiredService<Cart>();
    cart.Items.Add("book");
    Console.WriteLine($"scope {s}: {cart.Items.Count} items");
}

class Cart { public List<string> Items { get; } = new(); }` },
      { lv: 'h', kind: 'predict', q: 'A transient IDisposable resolved from the root provider. What does this print?', id: 'dependency-injection-p6', code: String.raw`
var services = new ServiceCollection();
services.AddTransient<Temp>();
var root = services.BuildServiceProvider();
root.GetRequiredService<Temp>();
root.GetRequiredService<Temp>();
Console.WriteLine("before dispose");
root.Dispose();
Console.WriteLine("after dispose");

class Temp : IDisposable
{
    private static int _n;
    private readonly int _id = ++_n;
    public void Dispose() => Console.WriteLine($"disposed temp {_id}");
}` },
      { lv: 'h', kind: 'think', q: 'The last example shows the root provider keeping every disposable transient until the app ends. Why is that a memory leak in a long-running service, and how do you avoid it?', answer: 'The container must remember every disposable it created so it can dispose it later; for objects resolved from the root, "later" is app shutdown. Resolving a disposable transient from the root in a loop therefore grows memory forever. Resolve such services from a scope (<code>CreateScope()</code>) that you dispose after each unit of work, or make the type non-disposable / a singleton.' }
    ] },

  { id: 'configuration-options', title: 'Configuration and the options pattern',
    plain: '<b>Configuration</b> merges settings from several sources (JSON files, environment variables, command line, in-memory) into one key/value view, with later sources overriding earlier ones. The <b>options pattern</b> binds a section to a typed class and injects it as <code>IOptions&lt;T&gt;</code>.',
    think: 'Configuration is a stack of transparent sheets: defaults at the bottom, then the environment file, then environment variables on top. You read through the stack and see the top-most value for each key.',
    syntax: String.raw`var config = new ConfigurationBuilder()
    .AddJsonFile("appsettings.json", optional: true)
    .AddEnvironmentVariables()
    .Build();
string? host = config["Database:Host"];             // sections use ':'
int port = config.GetValue<int>("Database:Port");
services.Configure<DatabaseOptions>(config.GetSection("Database"));`,
    body: `<p>Environment variables use <code>__</code> (double underscore) for the section separator: <code>Database__Host=db.prod</code> becomes <code>Database:Host</code>. That is how containers and cloud hosts override JSON settings.</p>
<div class="tbl-wrap"><table class="t"><tr><th>Interface</th><th>Reads</th><th>Lifetime</th></tr>
<tr><td><code>IOptions&lt;T&gt;</code></td><td>Once, at first use</td><td>Singleton</td></tr>
<tr><td><code>IOptionsSnapshot&lt;T&gt;</code></td><td>Fresh per scope (request)</td><td>Scoped</td></tr>
<tr><td><code>IOptionsMonitor&lt;T&gt;</code></td><td>Current value plus change notifications</td><td>Singleton</td></tr></table></div>`,
    examples: [
      { t: 'Reading keys and sections', id: 'configuration-options-ex1', code: String.raw`
var config = new ConfigurationBuilder()
    .AddInMemoryCollection(new Dictionary<string, string?>
    {
        ["App:Name"] = "Orders",
        ["Database:Host"] = "localhost",
        ["Database:Port"] = "5432",
        ["Features:0"] = "search",
        ["Features:1"] = "export"
    })
    .Build();

Console.WriteLine(config["App:Name"]);
Console.WriteLine(config.GetValue<int>("Database:Port") + 1);
Console.WriteLine(config.GetValue("Database:Timeout", 30));
Console.WriteLine(string.Join(", ", config.GetSection("Features").Get<string[]>()!));` },
      { t: 'Later sources override earlier ones', id: 'configuration-options-ex2', code: String.raw`
Environment.SetEnvironmentVariable("MYAPP_Database__Host", "db.production");

var config = new ConfigurationBuilder()
    .AddInMemoryCollection(new Dictionary<string, string?> { ["Database:Host"] = "localhost", ["Database:Port"] = "5432" })
    .AddEnvironmentVariables(prefix: "MYAPP_")
    .Build();

Console.WriteLine(config["Database:Host"]);
Console.WriteLine(config["Database:Port"]);`, expect: 'The environment variable wins for Host because it was added last. Port only exists in the first source, so it comes through unchanged.' },
      { t: 'The options pattern', id: 'configuration-options-ex3', code: String.raw`
using Microsoft.Extensions.Options;

var config = new ConfigurationBuilder()
    .AddInMemoryCollection(new Dictionary<string, string?> { ["Email:From"] = "noreply@co.com", ["Email:Retries"] = "3" })
    .Build();

var services = new ServiceCollection();
services.Configure<EmailOptions>(config.GetSection("Email"));
services.AddSingleton<Mailer>();
using var sp = services.BuildServiceProvider();
sp.GetRequiredService<Mailer>().Describe();

class EmailOptions
{
    public string From { get; set; } = "";
    public int Retries { get; set; } = 1;
}

class Mailer(IOptions<EmailOptions> options)
{
    public void Describe() => Console.WriteLine($"from {options.Value.From}, {options.Value.Retries} retries");
}` },
      { t: 'Validating options', id: 'configuration-options-ex4', code: String.raw`
using Microsoft.Extensions.Options;

var config = new ConfigurationBuilder()
    .AddInMemoryCollection(new Dictionary<string, string?> { ["Cache:Minutes"] = "-5" })
    .Build();

var services = new ServiceCollection();
services.AddOptions<CacheOptions>()
    .Bind(config.GetSection("Cache"))
    .Validate(o => o.Minutes > 0, "Cache:Minutes must be positive");
using var sp = services.BuildServiceProvider();

try
{
    Console.WriteLine(sp.GetRequiredService<IOptions<CacheOptions>>().Value.Minutes);
}
catch (OptionsValidationException e)
{
    Console.WriteLine(e.Message);
}

class CacheOptions { public int Minutes { get; set; } }`, expect: 'In a host, add <code>.ValidateOnStart()</code> so the app refuses to start with bad settings instead of failing on the first request.' }
    ],
    warn: ['Never put secrets in <code>appsettings.json</code> that is committed to source control. Use user secrets in development and environment variables or a vault (Azure Key Vault, AWS Secrets Manager) in production.'],
    tips: ['Bind to small, focused option classes (<code>EmailOptions</code>, <code>CacheOptions</code>) rather than one giant settings object, so each service only sees what it uses.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'configuration-options-p1', code: String.raw`
var config = new ConfigurationBuilder()
    .AddInMemoryCollection(new Dictionary<string, string?> { ["Site:Title"] = "Shop", ["Site:PageSize"] = "20" })
    .Build();
Console.WriteLine(config["Site:Title"]);
Console.WriteLine(config["site:title"]);
Console.WriteLine(config["Site:Missing"] ?? "(none)");
Console.WriteLine(config.GetValue<int>("Site:PageSize") * 2);` },
      { lv: 'e', kind: 'write', q: 'Build a configuration with <code>Logging:Level = "Warning"</code> and <code>Logging:File = "app.log"</code>, bind the <code>Logging</code> section to a class with <code>Level</code> and <code>File</code> properties using <code>Get&lt;T&gt;()</code>, and print <code>Warning -&gt; app.log</code>.', id: 'configuration-options-p2', code: String.raw`
var config = new ConfigurationBuilder()
    .AddInMemoryCollection(new Dictionary<string, string?> { ["Logging:Level"] = "Warning", ["Logging:File"] = "app.log" })
    .Build();
var settings = config.GetSection("Logging").Get<LogSettings>()!;
Console.WriteLine($"{settings.Level} -> {settings.File}");

class LogSettings
{
    public string Level { get; set; } = "";
    public string File { get; set; } = "";
}` },
      { lv: 'i', kind: 'predict', q: 'Three layers. What does this print?', id: 'configuration-options-p3', code: String.raw`
var config = new ConfigurationBuilder()
    .AddInMemoryCollection(new Dictionary<string, string?> { ["Mode"] = "default", ["Color"] = "blue", ["Size"] = "M" })
    .AddInMemoryCollection(new Dictionary<string, string?> { ["Mode"] = "staging", ["Size"] = "L" })
    .AddInMemoryCollection(new Dictionary<string, string?> { ["Mode"] = "production" })
    .Build();
Console.WriteLine($"{config["Mode"]} {config["Color"]} {config["Size"]}");` },
      { lv: 'i', kind: 'write', q: 'Register <code>PricingOptions { decimal TaxRate }</code> from a config section with TaxRate 0.18 using <code>services.Configure</code>. Write a <code>PriceCalculator(IOptions&lt;PricingOptions&gt;)</code> with <code>Total(decimal net)</code>, and print <code>Total(100)</code>: <code>118.00</code>.', id: 'configuration-options-p4', code: String.raw`
using Microsoft.Extensions.Options;

var config = new ConfigurationBuilder()
    .AddInMemoryCollection(new Dictionary<string, string?> { ["Pricing:TaxRate"] = "0.18" })
    .Build();
var services = new ServiceCollection();
services.Configure<PricingOptions>(config.GetSection("Pricing"));
services.AddSingleton<PriceCalculator>();
using var sp = services.BuildServiceProvider();
Console.WriteLine(sp.GetRequiredService<PriceCalculator>().Total(100).ToString("F2"));

class PricingOptions { public decimal TaxRate { get; set; } }
class PriceCalculator(IOptions<PricingOptions> options)
{
    public decimal Total(decimal net) => net * (1 + options.Value.TaxRate);
}` },
      { lv: 'a', kind: 'write', q: 'Use <code>AddOptions&lt;ApiOptions&gt;().Bind(...).Validate(...)</code> to require a non-empty <code>BaseUrl</code> that starts with <code>https://</code>. Try it with <code>"http://insecure"</code> and print the validation message: <code>BaseUrl must use https</code>.', id: 'configuration-options-p5', code: String.raw`
using Microsoft.Extensions.Options;

var config = new ConfigurationBuilder()
    .AddInMemoryCollection(new Dictionary<string, string?> { ["Api:BaseUrl"] = "http://insecure" })
    .Build();
var services = new ServiceCollection();
services.AddOptions<ApiOptions>()
    .Bind(config.GetSection("Api"))
    .Validate(o => o.BaseUrl.StartsWith("https://"), "BaseUrl must use https");
using var sp = services.BuildServiceProvider();
try { _ = sp.GetRequiredService<IOptions<ApiOptions>>().Value; }
catch (OptionsValidationException e) { Console.WriteLine(string.Join("; ", e.Failures)); }

class ApiOptions { public string BaseUrl { get; set; } = ""; }` },
      { lv: 'h', kind: 'predict', q: 'Environment variable names with a double underscore. What does this print?', id: 'configuration-options-p6', code: String.raw`
Environment.SetEnvironmentVariable("DEMO_Smtp__Port", "2525");
Environment.SetEnvironmentVariable("DEMO_Smtp_Host", "mail.local");

var config = new ConfigurationBuilder().AddEnvironmentVariables("DEMO_").Build();
Console.WriteLine(config["Smtp:Port"]);
Console.WriteLine(config["Smtp:Host"] ?? "(not found)");
Console.WriteLine(config["Smtp_Host"]);` },
      { lv: 'h', kind: 'think', q: 'A singleton service takes <code>IOptions&lt;FeatureFlags&gt;</code>, and someone edits <code>appsettings.json</code> while the app runs. Why does the service not see the change, and what should it use instead?', answer: '<code>IOptions&lt;T&gt;</code> computes the value once and caches it for the app\'s lifetime. Use <code>IOptionsMonitor&lt;T&gt;</code> in singletons (read <code>CurrentValue</code>, or subscribe with <code>OnChange</code>), or <code>IOptionsSnapshot&lt;T&gt;</code> in scoped services to get a fresh value per request. The JSON source must also be added with <code>reloadOnChange: true</code>, which ASP.NET Core does by default.' }
    ] },

  { id: 'logging', title: 'Logging with ILogger',
    plain: '<code>ILogger&lt;T&gt;</code> writes log messages with a <b>level</b> (Trace, Debug, Information, Warning, Error, Critical) and a <b>category</b> (usually the class name). Use <b>message templates</b> with named holes, like <code>"Order {OrderId} shipped"</code>, so logging systems can store the values as searchable fields.',
    think: 'A logger is a ship\'s logbook with sections. Every entry has a time, a severity and the officer who wrote it, and later you can search for "all warnings from the engine room".',
    syntax: String.raw`public class OrderService(ILogger<OrderService> logger)
{
    public void Ship(int orderId) =>
        logger.LogInformation("Order {OrderId} shipped", orderId);   // structured, not $"..."
}

builder.Logging.SetMinimumLevel(LogLevel.Warning);
builder.Logging.AddFilter("Microsoft", LogLevel.Warning);`,
    body: `<p>Logging is an abstraction: your code only talks to <code>ILogger</code>, and <b>providers</b> decide where entries go (console, debug output, files, Application Insights, Seq, OpenTelemetry). The examples below use a tiny custom provider so the output is the same on every run.</p>
<p>Use a template, not string interpolation: <code>LogInformation("User {UserId}", id)</code> keeps <code>UserId</code> as a field, and skips building the string at all if that level is disabled.</p>`,
    examples: [
      { t: 'Levels, categories and filtering', id: 'logging-ex1', code: String.raw`
using var factory = LoggerFactory.Create(b => b
    .AddProvider(new PlainProvider())
    .SetMinimumLevel(LogLevel.Information));

ILogger logger = factory.CreateLogger("Orders");
logger.LogDebug("not shown: below the minimum level");
logger.LogInformation("Order {OrderId} placed by {Customer}", 1001, "Asha");
logger.LogWarning("Stock low for {Item}: {Left} left", "pen", 2);
logger.LogError(new InvalidOperationException("card declined"), "Payment failed for {OrderId}", 1001);

class PlainProvider : ILoggerProvider
{
    public ILogger CreateLogger(string category) => new PlainLogger(category);
    public void Dispose() { }
}

class PlainLogger(string category) : ILogger
{
    public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
    public bool IsEnabled(LogLevel level) => true;
    public void Log<TState>(LogLevel level, EventId id, TState state, Exception? ex, Func<TState, Exception?, string> formatter)
        => Console.WriteLine($"[{level}] {category}: {formatter(state, ex)}{(ex is null ? "" : " | " + ex.Message)}");
}` },
      { t: 'Structured logging: the values are fields', id: 'logging-ex2', code: String.raw`
using var factory = LoggerFactory.Create(b => b.AddProvider(new FieldsProvider()));
var logger = factory.CreateLogger("Checkout");
logger.LogInformation("Order {OrderId} paid {Amount} by {Method}", 1002, 49.90m, "UPI");

class FieldsProvider : ILoggerProvider
{
    public ILogger CreateLogger(string category) => new FieldsLogger();
    public void Dispose() { }
}

class FieldsLogger : ILogger
{
    public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
    public bool IsEnabled(LogLevel level) => true;
    public void Log<TState>(LogLevel level, EventId id, TState state, Exception? ex, Func<TState, Exception?, string> formatter)
    {
        Console.WriteLine($"message: {formatter(state, ex)}");
        if (state is IEnumerable<KeyValuePair<string, object?>> fields)
            foreach (var (key, value) in fields) Console.WriteLine($"  {key} = {value}");
    }
}`, expect: 'A real provider (Seq, Application Insights, OpenTelemetry) stores <code>OrderId</code>, <code>Amount</code> and <code>Method</code> as separate fields you can query. <code>{OriginalFormat}</code> is the template itself.' },
      { t: 'Fast logging with LoggerMessage.Define', id: 'logging-ex3', code: String.raw`
using var factory = LoggerFactory.Create(b => b.AddProvider(new PlainProvider()).SetMinimumLevel(LogLevel.Information));
var logger = factory.CreateLogger("Cache");

for (int i = 1; i <= 2; i++) Log.CacheMiss(logger, $"user:{i}", null);

static class Log
{
    // parsed once; no boxing or params array per call
    public static readonly Action<ILogger, string, Exception?> CacheMiss =
        LoggerMessage.Define<string>(LogLevel.Information, new EventId(100, "CacheMiss"), "Cache miss for {Key}");
}

class PlainProvider : ILoggerProvider
{
    public ILogger CreateLogger(string category) => new PlainLogger(category);
    public void Dispose() { }
}

class PlainLogger(string category) : ILogger
{
    public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
    public bool IsEnabled(LogLevel level) => true;
    public void Log<TState>(LogLevel level, EventId id, TState state, Exception? ex, Func<TState, Exception?, string> formatter)
        => Console.WriteLine($"[{level}] {category} ({id.Id} {id.Name}): {formatter(state, ex)}");
}`, expect: 'In real projects the <code>[LoggerMessage]</code> source generator writes these methods for you from a <code>partial</code> method declaration.' }
    ],
    warn: ['<code>logger.LogInformation($"Order {id}")</code> builds the string every time, even when Information is turned off, and loses the structured field. Analyzer CA2254 flags it.',
      'Never log secrets, tokens, passwords or full card numbers. Logs are copied to many systems and kept for a long time.'],
    tips: ['Use scopes (<code>using (logger.BeginScope("Request {RequestId}", id))</code>) to attach a value to every log line written inside them, such as a request or correlation id.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'Which lines are written? What does this print?', id: 'logging-p1', code: String.raw`
using var factory = LoggerFactory.Create(b => b.AddProvider(new P()).SetMinimumLevel(LogLevel.Warning));
var log = factory.CreateLogger("App");
log.LogInformation("starting");
log.LogWarning("disk at {Percent}%", 91);
log.LogDebug("details");
log.LogCritical("out of disk");

class P : ILoggerProvider { public ILogger CreateLogger(string c) => new L(); public void Dispose() { } }
class L : ILogger
{
    public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
    public bool IsEnabled(LogLevel level) => true;
    public void Log<TState>(LogLevel level, EventId id, TState state, Exception? ex, Func<TState, Exception?, string> f)
        => Console.WriteLine($"{level}: {f(state, ex)}");
}` },
      { lv: 'e', kind: 'write', q: 'Write a provider whose logger prints <code>LEVEL | message</code> with the level in upper case. Log an Information <code>"Hello {Name}"</code> with "Asha" and an Error <code>"Failed"</code>; output: <code>INFORMATION | Hello Asha</code> and <code>ERROR | Failed</code>.', id: 'logging-p2', code: String.raw`
using var factory = LoggerFactory.Create(b => b.AddProvider(new UpperProvider()));
var log = factory.CreateLogger("Demo");
log.LogInformation("Hello {Name}", "Asha");
log.LogError("Failed");

class UpperProvider : ILoggerProvider { public ILogger CreateLogger(string c) => new UpperLogger(); public void Dispose() { } }
class UpperLogger : ILogger
{
    public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
    public bool IsEnabled(LogLevel level) => true;
    public void Log<TState>(LogLevel level, EventId id, TState state, Exception? ex, Func<TState, Exception?, string> f)
        => Console.WriteLine($"{level.ToString().ToUpper()} | {f(state, ex)}");
}` },
      { lv: 'i', kind: 'predict', q: 'Filters by category. What does this print?', id: 'logging-p3', code: String.raw`
using var factory = LoggerFactory.Create(b => b
    .AddProvider(new P())
    .SetMinimumLevel(LogLevel.Information)
    .AddFilter("Noisy", LogLevel.Error));
factory.CreateLogger("Noisy.Library").LogWarning("ignored warning");
factory.CreateLogger("Noisy.Library").LogError("library error");
factory.CreateLogger("MyApp").LogInformation("app info");

class P : ILoggerProvider { public ILogger CreateLogger(string c) => new L(c); public void Dispose() { } }
class L(string c) : ILogger
{
    public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
    public bool IsEnabled(LogLevel level) => true;
    public void Log<TState>(LogLevel level, EventId id, TState state, Exception? ex, Func<TState, Exception?, string> f)
        => Console.WriteLine($"{c} {level}: {f(state, ex)}");
}` },
      { lv: 'i', kind: 'write', q: 'Inject <code>ILogger&lt;Payments&gt;</code> into a <code>Payments</code> class through DI (<code>services.AddLogging(b =&gt; b.AddProvider(...))</code>). Its <code>Charge(decimal amount)</code> logs <code>"Charging {Amount}"</code>. The provider prints <code>category: message</code>; output: <code>Payments: Charging 99.5</code>.', id: 'logging-p4', code: String.raw`
var services = new ServiceCollection();
services.AddLogging(b => b.AddProvider(new P()));
services.AddTransient<Payments>();
using var sp = services.BuildServiceProvider();
sp.GetRequiredService<Payments>().Charge(99.5m);

class Payments(ILogger<Payments> logger)
{
    public void Charge(decimal amount) => logger.LogInformation("Charging {Amount}", amount);
}

class P : ILoggerProvider { public ILogger CreateLogger(string c) => new L(c); public void Dispose() { } }
class L(string c) : ILogger
{
    public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
    public bool IsEnabled(LogLevel level) => true;
    public void Log<TState>(LogLevel level, EventId id, TState state, Exception? ex, Func<TState, Exception?, string> f)
        => Console.WriteLine($"{c}: {f(state, ex)}");
}` },
      { lv: 'a', kind: 'write', q: 'Support scopes: make your logger keep a stack of active scope states and prefix each line with them. Log <code>"start"</code> outside any scope, then inside <code>BeginScope("Request 7")</code> log <code>"working"</code>. Output: <code>start</code> then <code>[Request 7] working</code>.', id: 'logging-p5', code: String.raw`
using var factory = LoggerFactory.Create(b => b.AddProvider(new ScopedProvider()));
var log = factory.CreateLogger("Api");
log.LogInformation("start");
using (log.BeginScope("Request 7"))
{
    log.LogInformation("working");
}

class ScopedProvider : ILoggerProvider { public ILogger CreateLogger(string c) => new ScopedLogger(); public void Dispose() { } }

class ScopedLogger : ILogger
{
    private readonly Stack<string> _scopes = new();
    public IDisposable? BeginScope<TState>(TState state) where TState : notnull
    {
        _scopes.Push(state.ToString() ?? "");
        return new Pop(_scopes);
    }
    public bool IsEnabled(LogLevel level) => true;
    public void Log<TState>(LogLevel level, EventId id, TState state, Exception? ex, Func<TState, Exception?, string> f)
    {
        string prefix = string.Concat(_scopes.Reverse().Select(s => $"[{s}] "));
        Console.WriteLine(prefix + f(state, ex));
    }
    private sealed class Pop(Stack<string> scopes) : IDisposable { public void Dispose() => scopes.Pop(); }
}` },
      { lv: 'h', kind: 'predict', q: 'Is the argument evaluated when the level is off? What does this print?', id: 'logging-p6', code: String.raw`
using var factory = LoggerFactory.Create(b => b.AddProvider(new P()).SetMinimumLevel(LogLevel.Warning));
var log = factory.CreateLogger("App");
int calls = 0;
string Expensive() { calls++; return "big report"; }

log.LogDebug("Report: {Report}", Expensive());
if (log.IsEnabled(LogLevel.Debug)) log.LogDebug("Report: {Report}", Expensive());
Console.WriteLine($"calls = {calls}");

class P : ILoggerProvider { public ILogger CreateLogger(string c) => new L(); public void Dispose() { } }
class L : ILogger
{
    public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
    public bool IsEnabled(LogLevel level) => true;
    public void Log<TState>(LogLevel level, EventId id, TState state, Exception? ex, Func<TState, Exception?, string> f)
        => Console.WriteLine(f(state, ex));
}` },
      { lv: 'h', kind: 'think', q: 'The last example\'s logger says <code>IsEnabled</code> is always true, yet the Debug message is not printed and <code>log.IsEnabled(LogLevel.Debug)</code> returned false. Where did the filtering happen?', answer: 'The <code>ILogger</code> you get from <code>LoggerFactory</code> is not your provider\'s logger; it is an aggregate logger that wraps every provider\'s logger and applies the configured rules (minimum level, category filters) first. <code>SetMinimumLevel(Warning)</code> makes the wrapper report Debug as disabled and drop the call before it reaches any provider. Arguments, though, were already evaluated by the caller, which is why guarding expensive arguments with <code>IsEnabled</code> still matters.' }
    ] }
]},

{ name: 'Review', topics: [
  { id: 'bugs-dotnet', title: 'Spot the bug: .NET edition',
    plain: 'These bugs compile, pass a quick test and then hurt in production. Each one comes from something in this track. Open each bug, find the problem, then read the answer.',
    think: 'Like a code review with a senior colleague: the code looks fine at a glance, so slow down and ask what really happens at run time.',
    bugs: [
      { t: 'The query runs twice', id: 'bugs-dotnet-bug1', code: String.raw`
int dbCalls = 0;
IEnumerable<int> LoadIds() { dbCalls++; return new[] { 1, 2, 3 }; }

var ids = new[] { "a" }.SelectMany(_ => LoadIds());   // pretend this hits the database
if (ids.Any())
    Console.WriteLine($"{ids.Count()} ids");
Console.WriteLine($"database called {dbCalls} times");`,
        a: '<code>ids</code> is a deferred query, so <code>Any()</code> and <code>Count()</code> each run it again. With a real database that is two round trips (and possibly different answers). Call <code>.ToList()</code> once and use the list.' },
      { t: 'Every handler prints the same number', id: 'bugs-dotnet-bug2', code: String.raw`
var buttons = new List<Action>();
for (int i = 1; i <= 3; i++)
    buttons.Add(() => Console.WriteLine($"button {i} clicked"));
buttons[0]();
buttons[2]();`,
        a: 'All lambdas capture the single loop variable <code>i</code>, which is 4 after the loop. Copy it inside the loop (<code>int n = i;</code>) or use <code>foreach</code> over a range.' },
      { t: 'Removing items in a foreach', id: 'bugs-dotnet-bug3', code: String.raw`
var cart = new List<string> { "pen", "expired milk", "book", "expired bread" };
try
{
    foreach (var item in cart)
        if (item.StartsWith("expired")) cart.Remove(item);
}
catch (InvalidOperationException e)
{
    Console.WriteLine(e.Message);
}`,
        a: 'A <code>List</code> refuses to be changed while it is being enumerated. Use <code>cart.RemoveAll(i =&gt; i.StartsWith("expired"))</code>, or loop backwards with an index.' },
      { t: 'async void swallows the call', src: String.raw`// In a console app or a background service:
async void SendWelcomeEmail(string to)
{
    await emailClient.SendAsync(to, "Welcome!");   // throws: SMTP server down
}

SendWelcomeEmail("asha@co.com");   // caller cannot await it
Console.WriteLine("Signed up!");    // prints, then the process crashes`, label: 'Program.cs',
        a: 'An exception in <code>async void</code> cannot be caught by the caller; it is rethrown on the thread pool and crashes the process. The caller also cannot know when it finished. Return <code>Task</code> and <code>await</code> it.' },
      { t: 'The app freezes on .Result', src: String.raw`// WinForms button click (or old ASP.NET with a SynchronizationContext)
private void LoadButton_Click(object sender, EventArgs e)
{
    var text = LoadAsync().Result;     // blocks the UI thread...
    label.Text = text;
}

private async Task<string> LoadAsync()
{
    await Task.Delay(100);             // ...which this continuation needs to resume on
    return "done";
}`, label: 'MainForm.cs',
        a: 'Deadlock. <code>.Result</code> blocks the UI thread while waiting; the <code>await</code> inside <code>LoadAsync</code> wants to continue on that same UI thread. Neither can proceed. Make the handler <code>async void</code> (event handlers are the one exception) and <code>await LoadAsync()</code>.' },
      { t: 'A singleton holds a request\'s data', id: 'bugs-dotnet-bug5', code: String.raw`
var services = new ServiceCollection();
services.AddScoped<CurrentUser>();
services.AddSingleton<AuditService>();
using var root = services.BuildServiceProvider();   // scope validation off (the default outside ASP.NET Development)

foreach (var name in new[] { "Asha", "Ravi" })
{
    using var request = root.CreateScope();
    request.ServiceProvider.GetRequiredService<CurrentUser>().Name = name;
    request.ServiceProvider.GetRequiredService<AuditService>().Record("viewed report");
}

class CurrentUser { public string Name { get; set; } = "?"; }
class AuditService(CurrentUser user)
{
    public void Record(string action) => Console.WriteLine($"{user.Name} {action}");
}`,
        a: 'A singleton captured the scoped <code>CurrentUser</code> from the first place it was resolved, so it never sees later requests (here it even got one from the root). This is a captive dependency. Make <code>AuditService</code> scoped, or have it take <code>IServiceScopeFactory</code>/<code>IHttpContextAccessor</code>; turn on <code>ValidateScopes</code> to catch it.' },
      { t: 'Case-sensitive role check', id: 'bugs-dotnet-bug6', code: String.raw`
string roleFromToken = "ADMIN";
bool isAdmin = roleFromToken == "admin";
Console.WriteLine(isAdmin ? "show admin page" : "access denied");`,
        a: '<code>==</code> on strings is ordinal and case-sensitive. Use <code>string.Equals(a, b, StringComparison.OrdinalIgnoreCase)</code>, and better, normalise role names once when you read them.' },
      { t: 'Changing a struct in a list', id: 'bugs-dotnet-bug7-cerr', code: String.raw`
var points = new List<Point> { new() { X = 1 }, new() { X = 2 } };
points[0].X = 10;
Console.WriteLine(points[0].X);

struct Point { public int X; }`,
        a: 'The list indexer returns a <b>copy</b> of the struct, so changing it would be lost; the compiler refuses (CS1612). Read, change and write back: <code>var p = points[0]; p.X = 10; points[0] = p;</code>, or use a class or an array (array elements are variables).' }
    ],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'bugs-dotnet-p1', code: String.raw`
var numbers = new List<int> { 1, 2, 3 };
var evens = numbers.Where(n => n % 2 == 0);
numbers.Add(4);
Console.WriteLine(evens.Count());` },
      { lv: 'e', kind: 'write', q: 'Fix the closure bug: build three actions in a <code>for</code> loop so that running them prints <code>0 1 2</code> on one line.', id: 'bugs-dotnet-p2', code: String.raw`
var actions = new List<Action>();
for (int i = 0; i < 3; i++)
{
    int copy = i;
    actions.Add(() => Console.Write(copy + " "));
}
foreach (var a in actions) a();
Console.WriteLine();` },
      { lv: 'i', kind: 'predict', q: 'Dictionary lookups with a missing key. What does this print?', id: 'bugs-dotnet-p3', code: String.raw`
var prices = new Dictionary<string, decimal> { ["pen"] = 10 };
Console.WriteLine(prices.GetValueOrDefault("lamp"));
try { Console.WriteLine(prices["lamp"]); }
catch (KeyNotFoundException) { Console.WriteLine("KeyNotFoundException"); }` },
      { lv: 'i', kind: 'write', q: 'This loop writes to the dictionary while enumerating its keys. .NET Core 3.0+ happens to allow overwriting values, but .NET Framework throws and adding or removing keys always throws. Rewrite it to enumerate a copy of the keys: start with { pen: 10, book: 250 } and print <code>pen=20 book=500</code>.', starter: String.raw`
var prices = new Dictionary<string, int> { ["pen"] = 10, ["book"] = 250 };
foreach (var key in prices.Keys) prices[key] *= 2;   // fragile: enumerating while writing
Console.WriteLine(string.Join(" ", prices.Select(p => $"{p.Key}={p.Value}")));`, id: 'bugs-dotnet-p4', code: String.raw`
var prices = new Dictionary<string, int> { ["pen"] = 10, ["book"] = 250 };
foreach (var key in prices.Keys.ToList()) prices[key] *= 2;
Console.WriteLine(string.Join(" ", prices.Select(p => $"{p.Key}={p.Value}")));` },
      { lv: 'a', kind: 'write', q: 'An async method should run three "uploads" (each <code>Task.Delay(20)</code> then return its name) and print them in order. The buggy version forgets to await. Write the correct version that prints <code>a.png b.png c.png</code>.', id: 'bugs-dotnet-p5', code: String.raw`
static async Task<string> UploadAsync(string name)
{
    await Task.Delay(20);
    return name;
}

var names = new[] { "a.png", "b.png", "c.png" };
string[] done = await Task.WhenAll(names.Select(UploadAsync));
Console.WriteLine(string.Join(" ", done));` },
      { lv: 'h', kind: 'predict', q: 'Equality surprises. What does this print?', id: 'bugs-dotnet-p6', code: String.raw`
object a = 5;
object b = 5;
Console.WriteLine(a == b);
Console.WriteLine(a.Equals(b));
Console.WriteLine(0.1 + 0.2 == 0.3);
Console.WriteLine(0.1m + 0.2m == 0.3m);` },
      { lv: 'h', kind: 'think', q: 'A web API is fine in testing but gets slower and slower under load until requests time out, while CPU stays low. Thread pool queue length keeps growing. What is the likely cause?', answer: 'Thread-pool starvation, usually from sync-over-async: code calls <code>.Result</code>, <code>.Wait()</code> or <code>GetAwaiter().GetResult()</code> on async work (or does blocking I/O) in request handlers. Each blocked request holds a pool thread while waiting, the pool grows slowly, and new work queues up. Make the call chain async all the way and remove blocking waits.' }
    ] },

  { id: 'cheat-dotnet', title: 'Cheat sheet: C# and .NET in depth',
    plain: 'The most-used patterns from this track on one page, plus a map from C++ to C# for when you switch between the two.',
    body: `<h2>LINQ at a glance</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Goal</th><th>Operator</th></tr>
<tr><td>Filter</td><td><code>Where</code>, <code>OfType&lt;T&gt;</code>, <code>Distinct</code>, <code>DistinctBy</code></td></tr>
<tr><td>Transform / flatten</td><td><code>Select</code>, <code>SelectMany</code>, <code>Zip</code></td></tr>
<tr><td>Sort</td><td><code>OrderBy</code>, <code>OrderByDescending</code>, <code>ThenBy</code>, <code>Order</code></td></tr>
<tr><td>Group / count</td><td><code>GroupBy</code>, <code>ToLookup</code>, <code>CountBy</code>, <code>AggregateBy</code></td></tr>
<tr><td>Combine</td><td><code>Join</code>, <code>GroupJoin</code>, <code>Concat</code>, <code>Union</code>, <code>Intersect</code>, <code>Except</code></td></tr>
<tr><td>Pick</td><td><code>First</code>, <code>Single</code>, <code>Last</code> (+<code>OrDefault</code>), <code>ElementAt</code>, <code>MaxBy</code>, <code>MinBy</code></td></tr>
<tr><td>Page</td><td><code>Skip</code>, <code>Take</code>, <code>Chunk</code>, <code>TakeWhile</code></td></tr>
<tr><td>Answer</td><td><code>Any</code>, <code>All</code>, <code>Count</code>, <code>Sum</code>, <code>Average</code>, <code>Aggregate</code>, <code>Contains</code></td></tr>
<tr><td>Run now</td><td><code>ToList</code>, <code>ToArray</code>, <code>ToDictionary</code>, <code>ToHashSet</code></td></tr></table></div>
<h2>Which collection?</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Need</th><th>Use</th></tr>
<tr><td>Ordered items, index access</td><td><code>List&lt;T&gt;</code> (or <code>T[]</code> if fixed size)</td></tr>
<tr><td>Look up by key</td><td><code>Dictionary&lt;K,V&gt;</code>; read-mostly: <code>FrozenDictionary</code></td></tr>
<tr><td>Unique items, membership test</td><td><code>HashSet&lt;T&gt;</code></td></tr>
<tr><td>Kept sorted</td><td><code>SortedDictionary</code>, <code>SortedSet</code></td></tr>
<tr><td>Smallest-first processing</td><td><code>PriorityQueue&lt;T,P&gt;</code></td></tr>
<tr><td>Shared between threads</td><td><code>ConcurrentDictionary</code>, <code>ConcurrentQueue</code>, <code>Channel&lt;T&gt;</code></td></tr>
<tr><td>Never changes / versioned</td><td><code>ImmutableList</code>, <code>ImmutableArray</code></td></tr></table></div>
<h2>DI lifetimes</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Lifetime</th><th>May depend on</th><th>Must not depend on</th></tr>
<tr><td>Singleton</td><td>Singletons</td><td>Scoped (captive dependency)</td></tr>
<tr><td>Scoped</td><td>Singletons, scoped, transient</td><td>-</td></tr>
<tr><td>Transient</td><td>Anything</td><td>-</td></tr></table></div>
<h2>C++ to C#</h2>
<div class="tbl-wrap"><table class="t"><tr><th>C++</th><th>C#</th><th>Note</th></tr>
<tr><td><code>std::vector&lt;T&gt;</code></td><td><code>List&lt;T&gt;</code></td><td>Both are growable arrays</td></tr>
<tr><td><code>std::unordered_map</code> / <code>std::map</code></td><td><code>Dictionary</code> / <code>SortedDictionary</code></td><td></td></tr>
<tr><td>RAII, destructors</td><td><code>IDisposable</code> + <code>using</code></td><td>No deterministic destructors in C#</td></tr>
<tr><td><code>std::unique_ptr</code> / <code>shared_ptr</code></td><td>Plain references</td><td>The GC tracks ownership</td></tr>
<tr><td>Templates</td><td>Generics</td><td>Checked once against constraints; no specialization</td></tr>
<tr><td>Concepts</td><td>Generic constraints, static abstract interface members</td><td></td></tr>
<tr><td><code>std::function</code>, lambdas</td><td><code>Func</code>/<code>Action</code>, lambdas</td><td>C# always captures variables by reference</td></tr>
<tr><td>Ranges / views</td><td>LINQ (deferred)</td><td></td></tr>
<tr><td><code>std::optional&lt;T&gt;</code></td><td><code>T?</code></td><td>Nullable value types and annotated references</td></tr>
<tr><td><code>std::variant</code> + <code>std::visit</code></td><td>Records + switch expression</td><td></td></tr>
<tr><td><code>std::span</code>, <code>string_view</code></td><td><code>Span&lt;T&gt;</code>, <code>ReadOnlySpan&lt;char&gt;</code></td><td></td></tr>
<tr><td><code>std::mutex</code> + <code>lock_guard</code></td><td><code>lock</code> with <code>System.Threading.Lock</code></td><td></td></tr>
<tr><td><code>std::atomic</code></td><td><code>Interlocked</code>, <code>Volatile</code></td><td></td></tr>
<tr><td>Coroutines</td><td><code>async</code>/<code>await</code>, <code>yield return</code></td><td></td></tr></table></div>`,
    examples: [
      { t: 'Everything at once: a small report', id: 'cheat-dotnet-ex1', code: String.raw`
var sales = new List<Sale>
{
    new("North", "pen", 120), new("South", "book", 300), new("North", "book", 250),
    new("East", "pen", 80), new("South", "lamp", 450)
};

var report = sales
    .GroupBy(s => s.Region)
    .Select(g => new { Region = g.Key, Total = g.Sum(s => s.Amount), Top = g.MaxBy(s => s.Amount)!.Item })
    .OrderByDescending(r => r.Total);

foreach (var r in report)
    Console.WriteLine($"{r.Region,-6} {r.Total,5:N0}  best seller: {r.Top}");

record Sale(string Region, string Item, decimal Amount);` }
    ],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'cheat-dotnet-p1', code: String.raw`
int[] xs = { 4, 8, 15, 16, 23, 42 };
Console.WriteLine(xs.Where(x => x % 2 == 0).Skip(1).Take(2).Sum());
Console.WriteLine(xs.Any(x => x > 40) && xs.All(x => x > 0));` },
      { lv: 'i', kind: 'write', q: 'Given words { "alpha", "beta", "gamma", "delta", "pi" }, print how many words have each length, shortest first, as <code>2:1 4:1 5:3</code>.', id: 'cheat-dotnet-p2', code: String.raw`
string[] words = { "alpha", "beta", "gamma", "delta", "pi" };
Console.WriteLine(string.Join(" ", words.CountBy(w => w.Length).OrderBy(p => p.Key).Select(p => $"{p.Key}:{p.Value}")));` },
      { lv: 'i', kind: 'think', q: 'Which C# feature replaces C++ RAII, and what is the key difference in when cleanup happens?', answer: '<code>IDisposable</code> with <code>using</code>. Cleanup happens when the <code>using</code> scope ends, which is deterministic, but only if you write the <code>using</code>: the language does not call it automatically when a variable goes out of scope, and memory itself is reclaimed later by the GC.' },
      { lv: 'a', kind: 'write', q: 'Write an async method that fetches three "pages" (each awaits <code>Task.Delay(10)</code> and returns <code>page * 10</code> items) concurrently with <code>Task.WhenAll</code>, stores the counts in a <code>ConcurrentDictionary&lt;int, int&gt;</code>, and prints the pages in order: <code>1:10 2:20 3:30</code>.', id: 'cheat-dotnet-p3', code: String.raw`
using System.Collections.Concurrent;

var counts = new ConcurrentDictionary<int, int>();

async Task FetchAsync(int page)
{
    await Task.Delay(10);
    counts[page] = page * 10;
}

await Task.WhenAll(Enumerable.Range(1, 3).Select(FetchAsync));
Console.WriteLine(string.Join(" ", counts.OrderBy(p => p.Key).Select(p => $"{p.Key}:{p.Value}")));` },
      { lv: 'h', kind: 'predict', q: 'Patterns, records and LINQ together. What does this print?', id: 'cheat-dotnet-p4', code: String.raw`
Shape[] shapes = { new Circle(1), new Square(2), new Circle(2), new Square(1) };
var summary = shapes
    .GroupBy(s => s switch { Circle => "circles", Square => "squares", _ => "other" })
    .Select(g => $"{g.Key}: {g.Count()}, biggest {g.Max(s => s.Size)}");
Console.WriteLine(string.Join(" | ", summary));

abstract record Shape(int Size);
record Circle(int Size) : Shape(Size);
record Square(int Size) : Shape(Size);` },
      { lv: 'h', kind: 'think', q: 'Name three things from this track that turn into a hidden state machine or hidden class generated by the compiler.', answer: '<code>async</code> methods (a struct state machine with an awaiter), iterator methods with <code>yield return</code> (an enumerator class), and lambdas that capture locals (a display class holding the captured variables). Records also get generated members (<code>Equals</code>, <code>GetHashCode</code>, <code>ToString</code>, <code>with</code> support), and primary constructors capture parameters into hidden fields.' }
    ] }
]}

]};
