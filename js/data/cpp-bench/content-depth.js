const TRACK_DEPTH = { id: 'depth', name: 'C++ in Depth', level: 'Advanced', parts: [
 { name: 'Objects and resources', topics: [
  { id: 'raii', title: 'RAII: constructors, destructors and scope',
    plain: "RAII (Resource Acquisition Is Initialization) means an object grabs a resource in its constructor and releases it in its destructor. Because C++ runs the destructor the moment the object goes out of scope, cleanup happens automatically, even when an exception is thrown.",
    think: "A hotel key card that stops working the moment you check out. You never have to remember to hand it back; leaving the room (the scope) does it for you.",
    syntax: String.raw`class Resource {
public:
    Resource()  { /* acquire: open, lock, allocate */ }
    ~Resource() { /* release: close, unlock, free  */ }
};

void f() {
    Resource r;      // acquired here
    // ... use r ...
}                    // released here, always`,
    body: `<p>In C# you write <code>using (var f = File.Open(...)) { }</code> or <code>using var f = ...;</code> to get deterministic cleanup, and you must remember to do it. In C++ every local object behaves like that by default. The destructor runs when the closing brace is reached, on <code>return</code>, and while an exception unwinds the stack.</p>
<ul><li>Objects in one scope are destroyed in <b>reverse order</b> of creation: last in, first out.</li>
<li>Class members are constructed in the order they are <b>declared</b> and destroyed in reverse.</li>
<li>The standard library is built on RAII: <code>std::string</code>, <code>std::vector</code>, <code>std::unique_ptr</code>, <code>std::lock_guard</code>, <code>std::ifstream</code> all clean up after themselves.</li>
<li>If a constructor throws, the destructor of that object does not run, but the members that were already built are destroyed.</li></ul>
<div class="tbl-wrap"><table class="t"><tr><th>C#</th><th>C++</th></tr>
<tr><td><code>IDisposable.Dispose()</code></td><td>Destructor <code>~T()</code></td></tr>
<tr><td><code>using var x = ...;</code></td><td>Any local object: <code>T x;</code></td></tr>
<tr><td>Finalizer, runs "some time later"</td><td>Destructor, runs at a known point</td></tr>
<tr><td><code>lock (obj) { }</code></td><td><code>std::lock_guard g(mutex);</code></td></tr></table></div>`,
    examples: [
      { t: 'Watch objects open and close', id: 'raii-ex1', code: String.raw`
#include <iostream>
#include <string>

struct Tracer {
    std::string name;
    explicit Tracer(std::string n) : name(std::move(n)) { std::cout << "open " << name << "\n"; }
    ~Tracer() { std::cout << "close " << name << "\n"; }
};

int main() {
    Tracer a("a");
    {
        Tracer b("b");
        Tracer c("c");
        std::cout << "inside block\n";
    }
    std::cout << "after block\n";
}`, expect: 'c closes before b: last created, first destroyed. <code>a</code> closes when <code>main</code> ends.' },
      { t: 'Cleanup still happens when an exception is thrown', id: 'raii-ex2', code: String.raw`
#include <iostream>
#include <stdexcept>

class Lock {
public:
    Lock()  { std::cout << "lock\n"; }
    ~Lock() { std::cout << "unlock\n"; }
    Lock(const Lock&) = delete;
    Lock& operator=(const Lock&) = delete;
};

void work(bool fail) {
    Lock l;
    if (fail) throw std::runtime_error("boom");
    std::cout << "work done\n";
}

int main() {
    work(false);
    try {
        work(true);
    } catch (const std::exception& e) {
        std::cout << "caught " << e.what() << "\n";
    }
}`, expect: 'The second call never prints "work done", but "unlock" still appears before "caught". No try/finally needed.' },
      { t: 'Members: built in declaration order, destroyed in reverse', id: 'raii-ex3', code: String.raw`
#include <iostream>
#include <string>

struct Part {
    std::string n;
    explicit Part(std::string s) : n(std::move(s)) { std::cout << "make " << n << "\n"; }
    ~Part() { std::cout << "destroy " << n << "\n"; }
};

struct Car {
    Part engine{"engine"};
    Part wheels{"wheels"};
    Car()  { std::cout << "car ready\n"; }
    ~Car() { std::cout << "car gone\n"; }
};

int main() {
    Car c;
}`, expect: 'Members exist before the constructor body runs, and outlive the destructor body.' }
    ],
    warn: ["Never let an exception escape a destructor. Destructors are <code>noexcept</code> by default, so a throw inside one calls <code>std::terminate</code> and ends the program.",
      "Copying an RAII object that owns a raw handle gives you two owners and a double release. Delete the copy operations (as <code>Lock</code> does) or give the type proper copy or move semantics."],
    tips: ["If you find yourself writing <code>close()</code> or <code>delete</code> by hand at the end of a function, wrap the resource in a small class (or a <code>std::unique_ptr</code> with a custom deleter) instead."],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'raii-p1', code: String.raw`
#include <iostream>

struct T {
    int n;
    explicit T(int v) : n(v) { std::cout << "+" << n << "\n"; }
    ~T() { std::cout << "-" << n << "\n"; }
};

int main() {
    T x(1);
    T y(2);
    std::cout << "main\n";
}` },
      { lv: 'e', kind: 'write', q: 'Write a class <code>Greeter</code> whose constructor prints <code>hello</code> and whose destructor prints <code>bye</code>. In <code>main</code>, create a Greeter inside a block, print <code>middle</code> inside the block, close the block, then print <code>end</code>. Output: <code>hello</code>, <code>middle</code>, <code>bye</code>, <code>end</code> on four lines.', id: 'raii-p2', code: String.raw`
#include <iostream>

struct Greeter {
    Greeter()  { std::cout << "hello\n"; }
    ~Greeter() { std::cout << "bye\n"; }
};

int main() {
    {
        Greeter g;
        std::cout << "middle\n";
    }
    std::cout << "end\n";
}` },
      { lv: 'i', kind: 'predict', q: 'A destructor runs on every pass through a loop body. What does this print?', id: 'raii-p3', code: String.raw`
#include <iostream>

struct T {
    int n;
    explicit T(int v) : n(v) { std::cout << "open " << n << "\n"; }
    ~T() { std::cout << "close " << n << "\n"; }
};

int main() {
    for (int i = 1; i <= 3; ++i) {
        T t(i);
        if (i == 2) continue;
        std::cout << "use " << i << "\n";
    }
}` },
      { lv: 'i', kind: 'write', q: 'Write a class <code>ScopeLog</code> that takes a name and prints <code>enter NAME</code> on construction and <code>leave NAME</code> on destruction. Function <code>inner()</code> creates <code>ScopeLog l("inner")</code>; function <code>outer()</code> creates <code>ScopeLog l("outer")</code> and then calls <code>inner()</code>. Call <code>outer()</code> from main. Output: <code>enter outer</code>, <code>enter inner</code>, <code>leave inner</code>, <code>leave outer</code>.', id: 'raii-p4', code: String.raw`
#include <iostream>
#include <string>

class ScopeLog {
    std::string name_;
public:
    explicit ScopeLog(std::string name) : name_(std::move(name)) { std::cout << "enter " << name_ << "\n"; }
    ~ScopeLog() { std::cout << "leave " << name_ << "\n"; }
};

void inner() { ScopeLog l("inner"); }

void outer() {
    ScopeLog l("outer");
    inner();
}

int main() {
    outer();
}` },
      { lv: 'a', kind: 'write', q: 'Write a class <code>Counted</code> with a <code>static int live</code> that goes up in the constructor and down in the destructor. In main: create <code>a</code>, then in a block create <code>b</code> and <code>c</code> and print <code>live: 3</code>; after the block print <code>live: 1</code>.', hint: 'Use <code>inline static int live = 0;</code> inside the class so you do not need a definition outside it.', id: 'raii-p5', code: String.raw`
#include <iostream>

struct Counted {
    inline static int live = 0;
    Counted()  { ++live; }
    ~Counted() { --live; }
};

int main() {
    Counted a;
    {
        Counted b, c;
        std::cout << "live: " << Counted::live << "\n";
    }
    std::cout << "live: " << Counted::live << "\n";
}` },
      { lv: 'a', kind: 'think', q: 'Why is it a bad idea for a destructor to throw an exception?', answer: 'Destructors run while the stack unwinds because of another exception. Two exceptions in flight at once cannot be handled, so C++ calls <code>std::terminate</code>. Destructors are also implicitly <code>noexcept</code>, so even a lone throw ends the program. Report failures another way: log them, or offer an explicit <code>close()</code> that can throw before the destructor runs.' },
      { lv: 'h', kind: 'predict', q: 'The constructor of <code>W</code> throws. Which destructors run?', id: 'raii-p7', code: String.raw`
#include <iostream>

struct M {
    M()  { std::cout << "M+\n"; }
    ~M() { std::cout << "M-\n"; }
};

struct W {
    M m;
    W()  { std::cout << "W body\n"; throw 1; }
    ~W() { std::cout << "W-\n"; }
};

int main() {
    try {
        W w;
    } catch (int) {
        std::cout << "caught\n";
    }
}` },
      { lv: 'h', kind: 'write', q: 'Write a <code>ScopeGuard</code> that stores a <code>std::function&lt;void()&gt;</code> and calls it in its destructor unless <code>dismiss()</code> was called. In <code>transfer(bool ok)</code>: print <code>debit</code>, create a guard that prints <code>rollback</code>, then if <code>ok</code> print <code>credit</code> and dismiss the guard. Call <code>transfer(true)</code> then <code>transfer(false)</code>. Output: <code>debit</code>, <code>credit</code>, <code>debit</code>, <code>rollback</code>.', id: 'raii-p8', code: String.raw`
#include <functional>
#include <iostream>

class ScopeGuard {
    std::function<void()> f_;
    bool active_ = true;
public:
    explicit ScopeGuard(std::function<void()> f) : f_(std::move(f)) {}
    ~ScopeGuard() { if (active_) f_(); }
    void dismiss() { active_ = false; }
    ScopeGuard(const ScopeGuard&) = delete;
    ScopeGuard& operator=(const ScopeGuard&) = delete;
};

void transfer(bool ok) {
    std::cout << "debit\n";
    ScopeGuard undo([] { std::cout << "rollback\n"; });
    if (ok) {
        std::cout << "credit\n";
        undo.dismiss();
    }
}

int main() {
    transfer(true);
    transfer(false);
}` }
    ] },

  { id: 'copy-move', title: 'Copying and moving objects',
    plain: "Copying makes a second, independent object. Moving transfers the insides (the heap memory, the handle) from one object to another and leaves the source empty but valid. Moving is usually far cheaper than copying.",
    think: "Copying is photocopying a folder: you now have two folders. Moving is handing the folder to a colleague: they have it, your desk is clear, and nothing was duplicated.",
    syntax: String.raw`class T {
public:
    T(const T& other);                 // copy constructor
    T& operator=(const T& other);      // copy assignment
    T(T&& other) noexcept;             // move constructor
    T& operator=(T&& other) noexcept;  // move assignment
    ~T();                              // destructor
};

T b = a;              // copy
T c = std::move(a);   // move: a is now "moved-from"`,
    body: `<p>In C#, assigning a class variable copies a <b>reference</b>; both names point at one object. In C++, assigning an object copies the <b>whole value</b>, like a C# <code>struct</code>. That is safe but can be expensive for big objects, which is why C++11 added move semantics.</p>
<ul><li><code>T&amp;&amp;</code> is an <b>rvalue reference</b>: it binds to temporaries and to things you have marked with <code>std::move</code>.</li>
<li><code>std::move(x)</code> moves nothing by itself. It is a cast that says "you may steal from x". The move constructor does the stealing.</li>
<li>After a move, the source is in a <b>valid but unspecified</b> state. You may assign to it or destroy it; do not rely on its value.</li></ul>
<h2>Rule of zero, three and five</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Rule</th><th>When</th><th>What to write</th></tr>
<tr><td>Rule of zero</td><td>Members are all well-behaved types (string, vector, unique_ptr)</td><td>Nothing. The compiler-generated members are correct.</td></tr>
<tr><td>Rule of three</td><td>You wrote a destructor that frees something (pre-C++11 thinking)</td><td>Destructor, copy constructor, copy assignment</td></tr>
<tr><td>Rule of five</td><td>Same, in modern C++</td><td>The three above plus move constructor and move assignment</td></tr></table></div>
<p>Aim for the rule of zero. Hold resources in members that already manage themselves, and let the compiler do the rest.</p>`,
    examples: [
      { t: 'See which special member runs', id: 'copy-move-ex1', code: String.raw`
#include <iostream>
#include <string>
#include <utility>

struct Noisy {
    std::string s;
    explicit Noisy(std::string v) : s(std::move(v)) {}
    Noisy(const Noisy& o) : s(o.s) { std::cout << "copy " << s << "\n"; }
    Noisy(Noisy&& o) noexcept : s(std::move(o.s)) { std::cout << "move " << s << "\n"; }
    Noisy& operator=(const Noisy& o) { s = o.s; std::cout << "copy-assign " << s << "\n"; return *this; }
    Noisy& operator=(Noisy&& o) noexcept { s = std::move(o.s); std::cout << "move-assign " << s << "\n"; return *this; }
};

int main() {
    Noisy a("alpha");
    Noisy b = a;              // new object from an lvalue: copy
    Noisy c = std::move(a);   // new object from an rvalue: move
    Noisy d("delta");
    d = b;                    // existing object, lvalue: copy-assign
    d = std::move(c);         // existing object, rvalue: move-assign
}`, expect: 'Construction of a new object uses a constructor; assigning to an existing object uses <code>operator=</code>.' },
      { t: 'Rule of five: a class that owns raw memory', id: 'copy-move-ex2', code: String.raw`
#include <algorithm>
#include <cstddef>
#include <iostream>
#include <utility>

class IntArray {
    std::size_t n_;
    int* data_;
public:
    explicit IntArray(std::size_t n) : n_(n), data_(new int[n]{}) {}
    ~IntArray() { delete[] data_; }

    IntArray(const IntArray& o) : n_(o.n_), data_(new int[o.n_]) {
        std::copy(o.data_, o.data_ + n_, data_);              // deep copy
    }
    IntArray(IntArray&& o) noexcept
        : n_(std::exchange(o.n_, 0)), data_(std::exchange(o.data_, nullptr)) {}

    // One assignment operator for both copy and move: "copy and swap"
    IntArray& operator=(IntArray o) noexcept { swap(o); return *this; }

    void swap(IntArray& o) noexcept { std::swap(n_, o.n_); std::swap(data_, o.data_); }
    int& operator[](std::size_t i) { return data_[i]; }
    std::size_t size() const { return n_; }
};

int main() {
    IntArray a(3);
    a[0] = 1;
    IntArray b(1);
    b = a;          // deep copy
    b[0] = 99;
    std::cout << "a[0]=" << a[0] << " b[0]=" << b[0] << "\n";

    IntArray c = std::move(a);
    std::cout << "a.size()=" << a.size() << " c.size()=" << c.size() << "\n";
}`, expect: 'Changing <code>b</code> does not change <code>a</code>. After the move, <code>a</code> owns nothing (this class sets its size to 0 on purpose).' },
      { t: 'Rule of zero: let the members do the work', id: 'copy-move-ex3', code: String.raw`
#include <iostream>
#include <string>
#include <vector>

struct Order {
    std::string customer;
    std::vector<int> items;
    // No destructor, no copy or move members: the defaults are correct.
};

int main() {
    Order a{"Asha", {1, 2, 3}};
    Order b = a;                  // copies the string and the vector
    b.items.push_back(4);
    Order c = std::move(a);       // moves the string and the vector

    std::cout << b.customer << " has " << b.items.size() << " items\n";
    std::cout << c.customer << " has " << c.items.size() << " items\n";
}` },
      { t: 'Moving into a container', id: 'copy-move-ex4', code: String.raw`
#include <iostream>
#include <string>
#include <utility>
#include <vector>

struct Noisy {
    std::string s;
    explicit Noisy(std::string v) : s(std::move(v)) {}
    Noisy(const Noisy& o) : s(o.s) { std::cout << "copy " << s << "\n"; }
    Noisy(Noisy&& o) noexcept : s(std::move(o.s)) { std::cout << "move " << s << "\n"; }
};

int main() {
    std::vector<Noisy> v;
    v.reserve(3);                // no reallocation, so no extra moves
    v.push_back(Noisy("x"));     // temporary: moved in
    Noisy y("y");
    v.push_back(y);              // named object: copied
    v.push_back(std::move(y));   // named object you are done with: moved
    std::cout << "size " << v.size() << "\n";
}` }
    ],
    warn: ["Using an object after <code>std::move</code> is a classic bug. The code compiles, but the value is unspecified. Only assign a new value to it or let it be destroyed.",
      "<code>std::move</code> on a <code>const</code> object silently copies, because a <code>const T&amp;&amp;</code> cannot bind to the move constructor's <code>T&amp;&amp;</code>."],
    tips: ["Mark move constructors and move assignment <code>noexcept</code>. <code>std::vector</code> only moves elements during reallocation if the move cannot throw; otherwise it copies them to keep its strong exception guarantee."],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'copy-move-p1', code: String.raw`
#include <iostream>

struct T {
    T() { std::cout << "make\n"; }
    T(const T&) { std::cout << "copy\n"; }
    T& operator=(const T&) { std::cout << "assign\n"; return *this; }
};

int main() {
    T a;
    T b = a;
    T c(a);
    T d;
    d = a;
}` },
      { lv: 'e', kind: 'write', q: 'Create <code>struct Point { int x; int y; };</code>. Make <code>p{1, 2}</code>, copy it into <code>q</code>, set <code>q.x = 5</code>, then print <code>p.x=1 q.x=5</code>.', id: 'copy-move-p2', code: String.raw`
#include <iostream>

struct Point { int x; int y; };

int main() {
    Point p{1, 2};
    Point q = p;
    q.x = 5;
    std::cout << "p.x=" << p.x << " q.x=" << q.x << "\n";
}` },
      { lv: 'i', kind: 'predict', q: 'A function takes its parameter by value. What does this print?', id: 'copy-move-p3', code: String.raw`
#include <iostream>
#include <utility>

struct T {
    T() {}
    T(const T&) { std::cout << "copy\n"; }
    T(T&&) noexcept { std::cout << "move\n"; }
};

void take(T) { std::cout << "took\n"; }

int main() {
    T a;
    take(a);
    take(std::move(a));
    take(T{});
}`, },
      { lv: 'i', kind: 'write', q: 'Write a class <code>Handle</code> that holds a <code>std::unique_ptr&lt;int&gt;</code>, is movable but not copyable. Construct <code>Handle a(42)</code>, move it into <code>b</code>, and print <code>value 42</code> using <code>b</code>.', hint: 'Because <code>unique_ptr</code> is move-only, the compiler already makes your class move-only. You can say so explicitly with <code>= delete</code> and <code>= default</code>.', id: 'copy-move-p4', code: String.raw`
#include <iostream>
#include <memory>
#include <utility>

class Handle {
    std::unique_ptr<int> p_;
public:
    explicit Handle(int v) : p_(std::make_unique<int>(v)) {}
    Handle(const Handle&) = delete;
    Handle& operator=(const Handle&) = delete;
    Handle(Handle&&) noexcept = default;
    Handle& operator=(Handle&&) noexcept = default;
    int value() const { return *p_; }
};

int main() {
    Handle a(42);
    Handle b = std::move(a);
    std::cout << "value " << b.value() << "\n";
}` },
      { lv: 'i', kind: 'think', q: 'After <code>std::string t = std::move(s);</code>, what can you safely do with <code>s</code>?', answer: 'You can destroy it, assign a new value to it (<code>s = "new";</code>), or call functions with no preconditions such as <code>clear()</code> or <code>size()</code>. You must not rely on its contents: they are valid but unspecified. In practice MSVC leaves a moved-from string empty, but the standard does not promise it.' },
      { lv: 'a', kind: 'write', q: 'Write <code>class Text</code> that owns a heap <code>char*</code> buffer (rule of five). The copy constructor prints <code>deep copy</code>, the move constructor prints <code>steal</code>. In main: <code>Text a("hi"); Text b = a; Text c = std::move(b);</code> then print <code>c: hi</code> and <code>a: hi</code>.', hint: 'Use <code>std::strlen</code> and <code>std::memcpy</code> from &lt;cstring&gt;, and <code>std::exchange</code> to null out the source in the move constructor.', id: 'copy-move-p5', code: String.raw`
#include <cstring>
#include <iostream>
#include <utility>

class Text {
    char* buf_;
public:
    explicit Text(const char* s) : buf_(new char[std::strlen(s) + 1]) {
        std::memcpy(buf_, s, std::strlen(s) + 1);
    }
    ~Text() { delete[] buf_; }
    Text(const Text& o) : buf_(new char[std::strlen(o.buf_) + 1]) {
        std::memcpy(buf_, o.buf_, std::strlen(o.buf_) + 1);
        std::cout << "deep copy\n";
    }
    Text(Text&& o) noexcept : buf_(std::exchange(o.buf_, nullptr)) {
        std::cout << "steal\n";
    }
    Text& operator=(Text o) noexcept { std::swap(buf_, o.buf_); return *this; }
    const char* c_str() const { return buf_; }
};

int main() {
    Text a("hi");
    Text b = a;
    Text c = std::move(b);
    std::cout << "c: " << c.c_str() << "\n";
    std::cout << "a: " << a.c_str() << "\n";
}` },
      { lv: 'a', kind: 'think', q: 'Why should a move constructor be marked <code>noexcept</code>?', answer: 'When a <code>std::vector</code> grows, it must move or copy every element into new storage. If a move could throw halfway, the vector could not restore its old state, so it only moves when the move constructor is <code>noexcept</code> and copies otherwise. Without <code>noexcept</code> you silently lose the speed of moving.' },
      { lv: 'h', kind: 'predict', q: 'A by-value parameter is returned. Which constructors run?', id: 'copy-move-p8', code: String.raw`
#include <iostream>

struct S {
    S() { std::cout << "ctor\n"; }
    S(const S&) { std::cout << "copy\n"; }
    S(S&&) noexcept { std::cout << "move\n"; }
};

S pass(S s) { return s; }

int main() {
    S a;
    S b = pass(a);
}` },
      { lv: 'h', kind: 'predict', q: 'Guaranteed copy elision: how many lines does this print?', id: 'copy-move-p9', code: String.raw`
#include <iostream>

struct S {
    S() { std::cout << "ctor\n"; }
    S(const S&) { std::cout << "copy\n"; }
    S(S&&) noexcept { std::cout << "move\n"; }
};

S make() { return S{}; }

int main() {
    S a = make();
    S b = S(S(S()));
    std::cout << "done\n";
}` }
    ] },

  { id: 'smart-pointers', title: 'Smart pointers: unique_ptr, shared_ptr, weak_ptr',
    plain: "Smart pointers are RAII objects that own heap memory and delete it for you. <code>unique_ptr</code> has exactly one owner. <code>shared_ptr</code> has many owners and deletes when the last one goes. <code>weak_ptr</code> watches a shared object without keeping it alive.",
    think: "A <code>unique_ptr</code> is a car with one set of keys: hand the keys over and you no longer drive it. A <code>shared_ptr</code> is a shared office: the lights go off when the last person leaves. A <code>weak_ptr</code> is a visitor who checks whether anyone is still there before walking in.",
    syntax: String.raw`#include <memory>

auto u = std::make_unique<Widget>(args...);   // sole owner
auto u2 = std::move(u);                       // ownership moves, u is empty

auto s = std::make_shared<Widget>(args...);   // shared owner
auto s2 = s;                                  // use_count() == 2

std::weak_ptr<Widget> w = s;                  // does not own
if (auto locked = w.lock()) { /* still alive */ }`,
    body: `<p>Modern C++ code almost never calls <code>new</code> and <code>delete</code> directly. Ask "who owns this object?" and pick the type that says so.</p>
<div class="tbl-wrap"><table class="t"><tr><th>Need</th><th>Use</th><th>C# feel</th></tr>
<tr><td>One clear owner (the default)</td><td><code>std::unique_ptr&lt;T&gt;</code></td><td>An object only one class holds, disposed with it</td></tr>
<tr><td>Several owners, lifetime ends with the last</td><td><code>std::shared_ptr&lt;T&gt;</code></td><td>Closest to a normal C# reference, but counted, not garbage-collected</td></tr>
<tr><td>Observe without owning, break cycles</td><td><code>std::weak_ptr&lt;T&gt;</code></td><td><code>WeakReference&lt;T&gt;</code></td></tr>
<tr><td>Just use it for a while, someone else owns it</td><td><code>T&amp;</code> or <code>T*</code></td><td>Passing a reference into a method</td></tr></table></div>
<ul><li>Prefer <code>std::make_unique</code> and <code>std::make_shared</code> over <code>new</code>: shorter, exception-safe, and <code>make_shared</code> does one allocation instead of two.</li>
<li>A <code>unique_ptr</code> is the same size as a raw pointer and costs nothing extra. A <code>shared_ptr</code> carries an atomic reference count.</li>
<li>Functions that only <i>use</i> an object should take <code>T&amp;</code> or <code>const T&amp;</code>, not a smart pointer.</li></ul>`,
    examples: [
      { t: 'unique_ptr: one owner, ownership can move', id: 'smart-pointers-ex1', code: String.raw`
#include <iostream>
#include <memory>

struct Widget {
    int id;
    explicit Widget(int i) : id(i) { std::cout << "Widget " << id << " created\n"; }
    ~Widget() { std::cout << "Widget " << id << " destroyed\n"; }
};

int main() {
    auto w = std::make_unique<Widget>(1);
    std::cout << "id " << w->id << "\n";

    std::unique_ptr<Widget> other = std::move(w);   // transfer ownership
    std::cout << "w is " << (w ? "set" : "empty") << "\n";

    other.reset();                                  // destroy now
    std::cout << "end of main\n";
}` },
      { t: 'shared_ptr: counting owners', id: 'smart-pointers-ex2', code: String.raw`
#include <iostream>
#include <memory>
#include <string>

int main() {
    auto a = std::make_shared<std::string>("report");
    std::cout << "owners: " << a.use_count() << "\n";
    {
        auto b = a;
        auto c = a;
        std::cout << "owners: " << a.use_count() << "\n";
    }
    std::cout << "owners: " << a.use_count() << "\n";
    std::cout << *a << "\n";
}` },
      { t: 'weak_ptr: a back-link that does not keep the parent alive', id: 'smart-pointers-ex3', code: String.raw`
#include <iostream>
#include <memory>
#include <string>

struct Parent;

struct Child {
    std::weak_ptr<Parent> parent;      // weak: no ownership cycle
    ~Child() { std::cout << "child destroyed\n"; }
};

struct Parent {
    std::string name = "Asha";
    std::shared_ptr<Child> child;
    ~Parent() { std::cout << "parent destroyed\n"; }
};

int main() {
    auto p = std::make_shared<Parent>();
    p->child = std::make_shared<Child>();
    p->child->parent = p;

    if (auto locked = p->child->parent.lock())
        std::cout << "child sees " << locked->name << "\n";

    std::weak_ptr<Child> watch = p->child;
    p.reset();
    std::cout << "child expired: " << std::boolalpha << watch.expired() << "\n";
}`, expect: 'Both destructors run. If <code>Child::parent</code> were a <code>shared_ptr</code>, the two objects would keep each other alive forever.' },
      { t: 'Factory returns ownership, users borrow', id: 'smart-pointers-ex4', code: String.raw`
#include <iostream>
#include <memory>
#include <string>

struct Connection {
    std::string host;
    explicit Connection(std::string h) : host(std::move(h)) {}
    ~Connection() { std::cout << "closed " << host << "\n"; }
};

std::unique_ptr<Connection> connect(const std::string& host) {
    return std::make_unique<Connection>(host);    // caller becomes the owner
}

void ping(const Connection& c) {                  // borrows, does not own
    std::cout << "ping " << c.host << "\n";
}

int main() {
    auto conn = connect("db01");
    ping(*conn);
    ping(*conn);
}` }
    ],
    warn: ["Two <code>shared_ptr</code>s that point at each other never reach a count of zero. Both objects leak and their destructors never run. Make one direction a <code>weak_ptr</code>.",
      "Never create two smart pointers from the same raw pointer (<code>std::shared_ptr&lt;T&gt; a(p), b(p);</code>). Each thinks it is the only owner, and the object is deleted twice."],
    tips: ["Default to <code>unique_ptr</code>. You can always turn it into a <code>shared_ptr</code> later (<code>std::shared_ptr&lt;T&gt; s = std::move(u);</code>), but not the other way round."],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'smart-pointers-p1', code: String.raw`
#include <iostream>
#include <memory>

int main() {
    auto a = std::make_shared<int>(5);
    auto b = a;
    std::cout << a.use_count() << "\n";
    b.reset();
    std::cout << a.use_count() << "\n";
    std::cout << *a << "\n";
}` },
      { lv: 'e', kind: 'write', q: 'Create <code>auto p = std::make_unique&lt;int&gt;(7);</code>, print the value, double it through the pointer, and print it again. Output: <code>7</code> then <code>14</code>.', id: 'smart-pointers-p2', code: String.raw`
#include <iostream>
#include <memory>

int main() {
    auto p = std::make_unique<int>(7);
    std::cout << *p << "\n";
    *p *= 2;
    std::cout << *p << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Using a <code>Widget</code> that prints <code>destroyed N</code> in its destructor, fill a <code>std::vector&lt;std::unique_ptr&lt;Widget&gt;&gt;</code> with ids 1, 2, 3, print <code>ids: 1 2 3</code>, then call <code>clear()</code> and print <code>cleared</code>. Output: <code>ids: 1 2 3</code>, <code>destroyed 1</code>, <code>destroyed 2</code>, <code>destroyed 3</code>, <code>cleared</code>.', id: 'smart-pointers-p3', code: String.raw`
#include <iostream>
#include <memory>
#include <vector>

struct Widget {
    int id;
    explicit Widget(int i) : id(i) {}
    ~Widget() { std::cout << "destroyed " << id << "\n"; }
};

int main() {
    std::vector<std::unique_ptr<Widget>> v;
    for (int i = 1; i <= 3; ++i) v.push_back(std::make_unique<Widget>(i));
    std::cout << "ids:";
    for (const auto& w : v) std::cout << " " << w->id;
    std::cout << "\n";
    v.clear();
    std::cout << "cleared\n";
}` },
      { lv: 'i', kind: 'predict', q: 'Ownership moves between unique_ptrs. What does this print?', id: 'smart-pointers-p4', code: String.raw`
#include <iostream>
#include <memory>

struct R {
    char c;
    explicit R(char x) : c(x) {}
    ~R() { std::cout << "free " << c << "\n"; }
};

int main() {
    auto a = std::make_unique<R>('a');
    auto b = std::make_unique<R>('b');
    b = std::move(a);
    std::cout << "a " << (a ? "full" : "empty") << "\n";
    std::cout << "b holds " << b->c << "\n";
}` },
      { lv: 'i', kind: 'think', q: 'A function only needs to read an object. Should it take <code>std::shared_ptr&lt;T&gt;</code>, <code>const std::shared_ptr&lt;T&gt;&amp;</code> or <code>const T&amp;</code>?', answer: '<code>const T&amp;</code>. Ownership is not part of what the function does, so it should not appear in the signature. Taking a <code>shared_ptr</code> by value also costs an atomic increment and decrement on every call, and forces callers to have a shared_ptr at all.' },
      { lv: 'a', kind: 'write', q: 'Create a <code>std::shared_ptr&lt;int&gt;</code> and a <code>std::weak_ptr&lt;int&gt;</code> watching it. Print <code>alive</code> if <code>lock()</code> succeeds. Reset the shared_ptr, then print <code>expired</code> if the weak_ptr has expired.', id: 'smart-pointers-p5', code: String.raw`
#include <iostream>
#include <memory>

int main() {
    auto s = std::make_shared<int>(1);
    std::weak_ptr<int> w = s;
    if (auto p = w.lock()) std::cout << "alive\n";
    s.reset();
    if (w.expired()) std::cout << "expired\n";
}` },
      { lv: 'h', kind: 'predict', q: 'Two objects hold <code>shared_ptr</code>s to each other. What does this print?', id: 'smart-pointers-p6', code: String.raw`
#include <iostream>
#include <memory>

struct Node {
    std::shared_ptr<Node> other;
    ~Node() { std::cout << "node freed\n"; }
};

int main() {
    {
        auto a = std::make_shared<Node>();
        auto b = std::make_shared<Node>();
        a->other = b;
        b->other = a;
        std::cout << "count " << a.use_count() << "\n";
    }
    std::cout << "end\n";
}` },
      { lv: 'h', kind: 'write', q: 'A C-style API has <code>int* open_handle()</code> (prints <code>open</code>, returns <code>new int(3)</code>) and <code>void close_handle(int* h)</code> (prints <code>close 3</code>, deletes it). Wrap the handle in a <code>std::unique_ptr</code> with a custom deleter so it closes automatically. In main, open it, print <code>using 3</code>, and let it go out of scope. Output: <code>open</code>, <code>using 3</code>, <code>close 3</code>.', hint: 'A deleter can be a struct with <code>void operator()(int* h) const</code>, used as <code>std::unique_ptr&lt;int, Closer&gt;</code>.', id: 'smart-pointers-p8', code: String.raw`
#include <iostream>
#include <memory>

int* open_handle() { std::cout << "open\n"; return new int(3); }
void close_handle(int* h) { std::cout << "close " << *h << "\n"; delete h; }

struct Closer {
    void operator()(int* h) const { close_handle(h); }
};

int main() {
    std::unique_ptr<int, Closer> h(open_handle());
    std::cout << "using " << *h << "\n";
}` }
    ] },

  { id: 'inheritance', title: 'Inheritance and virtual functions',
    plain: "A derived class extends a base class. Marking a function <code>virtual</code> lets a call through a base reference or pointer run the derived version at run time. Unlike C#, functions are <b>not</b> virtual unless you say so.",
    think: "A base class is a job description (\"must be able to <i>pay()</i>\"). Each employee type fills it in differently. Calling <code>pay()</code> on \"an employee\" gets the right behaviour for whoever is actually there.",
    syntax: String.raw`class Shape {
public:
    virtual ~Shape() = default;          // always, if deleted through a base pointer
    virtual double area() const = 0;     // pure virtual: Shape is abstract
    virtual std::string name() const { return "shape"; }
};

class Circle final : public Shape {    // final: no further derivation
public:
    double area() const override;      // override: compiler checks the signature
};`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>C#</th><th>C++</th></tr>
<tr><td><code>class Dog : Animal</code></td><td><code>class Dog : public Animal</code></td></tr>
<tr><td><code>abstract</code> method</td><td>pure virtual: <code>virtual void f() = 0;</code></td></tr>
<tr><td><code>virtual</code> / <code>override</code></td><td><code>virtual</code> / <code>override</code> (same idea)</td></tr>
<tr><td><code>sealed</code></td><td><code>final</code></td></tr>
<tr><td><code>interface IShape</code></td><td>A class with only pure virtual functions</td></tr>
<tr><td><code>base.Method()</code></td><td><code>Base::method()</code></td></tr></table></div>
<ul><li>Polymorphism only works through <b>references or pointers</b>. Copying a derived object into a base <i>value</i> slices off the derived part.</li>
<li>If objects are deleted through a base pointer (for example a <code>std::unique_ptr&lt;Base&gt;</code>), the base destructor must be <code>virtual</code>.</li>
<li>Always write <code>override</code>. Without it, a typo in the signature creates a new function instead of overriding, and nothing warns you.</li>
<li>Inside a constructor or destructor, virtual calls go to the class being built, not to the derived class.</li></ul>`,
    examples: [
      { t: 'Virtual dispatch through a base pointer', id: 'inheritance-ex1', code: String.raw`
#include <format>
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Shape {
public:
    virtual ~Shape() = default;
    virtual double area() const = 0;
    virtual std::string name() const = 0;
};

class Circle : public Shape {
    double r_;
public:
    explicit Circle(double r) : r_(r) {}
    double area() const override { return 3.14159265 * r_ * r_; }
    std::string name() const override { return "circle"; }
};

class Rect : public Shape {
    double w_, h_;
public:
    Rect(double w, double h) : w_(w), h_(h) {}
    double area() const override { return w_ * h_; }
    std::string name() const override { return "rect"; }
};

int main() {
    std::vector<std::unique_ptr<Shape>> shapes;
    shapes.push_back(std::make_unique<Circle>(1.0));
    shapes.push_back(std::make_unique<Rect>(2.0, 3.5));
    for (const auto& s : shapes)
        std::cout << std::format("{:<7}{:>8.2f}\n", s->name(), s->area());
}` },
      { t: 'Construction and destruction order', id: 'inheritance-ex2', code: String.raw`
#include <iostream>
#include <memory>

struct Base {
    Base() { std::cout << "Base ctor\n"; }
    virtual ~Base() { std::cout << "Base dtor\n"; }
};

struct Derived : Base {
    Derived() { std::cout << "Derived ctor\n"; }
    ~Derived() override { std::cout << "Derived dtor\n"; }
};

int main() {
    std::unique_ptr<Base> p = std::make_unique<Derived>();
    std::cout << "using it\n";
}`, expect: 'Base is built first and destroyed last. Because <code>~Base</code> is virtual, deleting through <code>unique_ptr&lt;Base&gt;</code> still runs <code>~Derived</code>.' },
      { t: 'Object slicing: polymorphism needs a reference', id: 'inheritance-ex3', code: String.raw`
#include <iostream>
#include <string>

struct Animal {
    virtual ~Animal() = default;
    virtual std::string sound() const { return "..."; }
};

struct Dog : Animal {
    std::string sound() const override { return "Woof"; }
};

void byValue(Animal a)            { std::cout << "by value: " << a.sound() << "\n"; }
void byReference(const Animal& a) { std::cout << "by reference: " << a.sound() << "\n"; }

int main() {
    Dog d;
    byValue(d);
    byReference(d);
}`, expect: '<code>byValue</code> copies only the Animal part of the Dog, so the Dog behaviour is gone.' },
      { t: 'override catches signature mistakes', id: 'inheritance-ex4-cerr', code: String.raw`
struct Base {
    virtual ~Base() = default;
    virtual void draw(int scale) const {}
};

struct Button : Base {
    void draw(int scale) override {}   // forgot const: this is a different function
};

int main() {
    Button b;
}`, expect: 'Without <code>override</code> this would compile and silently never be called through a Base reference.' }
    ],
    warn: ["Deleting a derived object through a base pointer whose destructor is not virtual is undefined behaviour. Typically the derived destructor never runs and its members leak.",
      "Storing derived objects by value in <code>std::vector&lt;Base&gt;</code> slices them. Store <code>std::unique_ptr&lt;Base&gt;</code> instead."],
    tips: ["Prefer composition and small interfaces over deep hierarchies. If a class does not need to be overridden, mark it <code>final</code>; the compiler can then also skip virtual dispatch."],
    practice: [
      { lv: 'e', kind: 'predict', q: 'In what order do the constructors run?', id: 'inheritance-p1', code: String.raw`
#include <iostream>

struct A { A() { std::cout << "A\n"; } };
struct B : A { B() { std::cout << "B\n"; } };
struct C : B { C() { std::cout << "C\n"; } };

int main() {
    C c;
}` },
      { lv: 'e', kind: 'write', q: 'Write a base class <code>Animal</code> with a pure virtual <code>std::string speak() const</code>, and classes <code>Dog</code> (returns <code>Woof</code>) and <code>Cat</code> (returns <code>Meow</code>). Put one of each in a <code>std::vector&lt;std::unique_ptr&lt;Animal&gt;&gt;</code> and print each sound on its own line: <code>Woof</code>, <code>Meow</code>.', id: 'inheritance-p2', code: String.raw`
#include <iostream>
#include <memory>
#include <string>
#include <vector>

struct Animal {
    virtual ~Animal() = default;
    virtual std::string speak() const = 0;
};
struct Dog : Animal { std::string speak() const override { return "Woof"; } };
struct Cat : Animal { std::string speak() const override { return "Meow"; } };

int main() {
    std::vector<std::unique_ptr<Animal>> zoo;
    zoo.push_back(std::make_unique<Dog>());
    zoo.push_back(std::make_unique<Cat>());
    for (const auto& a : zoo) std::cout << a->speak() << "\n";
}` },
      { lv: 'i', kind: 'predict', q: 'One function is virtual and one is not. What does this print?', id: 'inheritance-p3', code: String.raw`
#include <iostream>

struct Base {
    virtual ~Base() = default;
    void plain() const { std::cout << "Base::plain\n"; }
    virtual void virt() const { std::cout << "Base::virt\n"; }
};

struct Derived : Base {
    void plain() const { std::cout << "Derived::plain\n"; }
    void virt() const override { std::cout << "Derived::virt\n"; }
};

int main() {
    Derived d;
    const Base& b = d;
    b.plain();
    b.virt();
    d.plain();
}` },
      { lv: 'i', kind: 'write', q: 'Write an abstract class <code>Account</code> with a <code>double balance</code> member and a pure virtual <code>double fee() const</code>. <code>Savings</code> charges 1.0, <code>Checking</code> charges 2.5. Add a non-virtual <code>void charge()</code> in Account that subtracts <code>fee()</code>. Start both at 100, charge each once, and print <code>Savings: 99.00</code> and <code>Checking: 97.50</code>.', id: 'inheritance-p4', code: String.raw`
#include <format>
#include <iostream>

class Account {
public:
    double balance = 100.0;
    virtual ~Account() = default;
    virtual double fee() const = 0;
    void charge() { balance -= fee(); }
};

class Savings : public Account {
public:
    double fee() const override { return 1.0; }
};

class Checking : public Account {
public:
    double fee() const override { return 2.5; }
};

int main() {
    Savings s;
    Checking c;
    s.charge();
    c.charge();
    std::cout << std::format("Savings: {:.2f}\n", s.balance);
    std::cout << std::format("Checking: {:.2f}\n", c.balance);
}` },
      { lv: 'a', kind: 'think', q: 'When does a base class need a virtual destructor?', answer: 'Whenever an object of a derived class may be deleted through a pointer to the base, which includes every <code>std::unique_ptr&lt;Base&gt;</code> or <code>shared_ptr&lt;Base&gt;</code> created from a derived object (except that <code>make_shared</code> happens to remember the right deleter). Without it, the behaviour is undefined. Rule of thumb: if a class has any virtual function, give it a virtual destructor.' },
      { lv: 'a', kind: 'predict', q: 'A Dog is stored in a vector of Animal values. What does this print?', id: 'inheritance-p6', code: String.raw`
#include <iostream>
#include <string>
#include <vector>

struct Animal {
    virtual ~Animal() = default;
    virtual std::string sound() const { return "generic"; }
};
struct Dog : Animal {
    std::string sound() const override { return "Woof"; }
};

int main() {
    Dog d;
    std::vector<Animal> v;
    v.push_back(d);
    const Animal& r = d;
    std::cout << v[0].sound() << "\n";
    std::cout << r.sound() << "\n";
}` },
      { lv: 'h', kind: 'predict', q: 'A constructor calls a virtual function. Which version runs?', id: 'inheritance-p7', code: String.raw`
#include <iostream>

struct Base {
    Base() { hello(); }
    virtual ~Base() = default;
    virtual void hello() const { std::cout << "hello from Base\n"; }
    void later() const { hello(); }
};

struct Derived : Base {
    void hello() const override { std::cout << "hello from Derived\n"; }
};

int main() {
    Derived d;
    d.later();
}` },
      { lv: 'h', kind: 'write', q: 'Use the non-virtual interface pattern. Base class <code>Report</code> has a public non-virtual <code>void print() const</code> that prints <code>--- start</code>, calls a private pure virtual <code>body()</code>, and prints <code>--- end</code>. Class <code>Sales</code> implements <code>body()</code> to print <code>sales: 42</code>. Call <code>print()</code> through a <code>const Report&amp;</code>.', hint: 'A derived class may override a private virtual function. Callers can only reach it through the public <code>print()</code>.', id: 'inheritance-p8', code: String.raw`
#include <iostream>

class Report {
public:
    virtual ~Report() = default;
    void print() const {
        std::cout << "--- start\n";
        body();
        std::cout << "--- end\n";
    }
private:
    virtual void body() const = 0;
};

class Sales final : public Report {
    void body() const override { std::cout << "sales: 42\n"; }
};

int main() {
    Sales s;
    const Report& r = s;
    r.print();
}` }
    ] },

  { id: 'operators-overload', title: 'Operator overloading',
    plain: "You can define what <code>+</code>, <code>==</code>, <code>&lt;</code>, <code>[]</code>, <code>&lt;&lt;</code> and other operators mean for your own types, so they read like built-in types. C++20's <code>&lt;=&gt;</code> (spaceship) operator can generate all comparisons at once.",
    think: "Teaching your own type the house rules. Once <code>Money</code> knows what <code>+</code> means, <code>price + tax</code> reads exactly like it does for plain numbers.",
    syntax: String.raw`struct Vec2 {
    double x, y;
    Vec2& operator+=(const Vec2& o) { x += o.x; y += o.y; return *this; }
    friend Vec2 operator+(Vec2 a, const Vec2& b) { return a += b; }
    bool operator==(const Vec2&) const = default;     // C++20
    auto operator<=>(const Vec2&) const = default;    // C++20: < <= > >=
};

std::ostream& operator<<(std::ostream& os, const Vec2& v);`,
    body: `<ul><li>Write <code>+=</code> as a member that returns <code>*this</code>, then write <code>+</code> in terms of it. Two operators, one piece of logic.</li>
<li>Symmetric binary operators (<code>+</code>, <code>==</code>) are usually non-members or <code>friend</code>s, so conversions work on both sides.</li>
<li><code>operator&lt;&lt;</code> for printing must be a non-member, because the left operand is the stream.</li>
<li><code>= default</code> on <code>==</code> and <code>&lt;=&gt;</code> compares members in declaration order. This is the C++ version of C# records' generated equality.</li>
<li>Provide a <code>const</code> and a non-<code>const</code> <code>operator[]</code> when your type is a container.</li></ul>
<div class="tbl-wrap"><table class="t"><tr><th>C#</th><th>C++</th></tr>
<tr><td><code>public static Money operator +(Money a, Money b)</code></td><td><code>friend Money operator+(Money a, const Money&amp; b)</code></td></tr>
<tr><td><code>IComparable&lt;T&gt;.CompareTo</code></td><td><code>operator&lt;=&gt;</code></td></tr>
<tr><td><code>ToString()</code> override</td><td><code>operator&lt;&lt;(std::ostream&amp;, const T&amp;)</code></td></tr>
<tr><td>Indexer <code>this[int i]</code></td><td><code>operator[](std::size_t i)</code></td></tr></table></div>`,
    examples: [
      { t: 'A small vector type with +, * and printing', id: 'operators-overload-ex1', code: String.raw`
#include <iostream>

struct Vec2 {
    double x = 0, y = 0;

    Vec2& operator+=(const Vec2& o) { x += o.x; y += o.y; return *this; }
    friend Vec2 operator+(Vec2 a, const Vec2& b) { return a += b; }
    friend Vec2 operator*(Vec2 v, double k) { return {v.x * k, v.y * k}; }
    friend Vec2 operator*(double k, Vec2 v) { return v * k; }
    bool operator==(const Vec2&) const = default;
};

std::ostream& operator<<(std::ostream& os, const Vec2& v) {
    return os << "(" << v.x << ", " << v.y << ")";
}

int main() {
    Vec2 a{1, 2}, b{3, 4};
    std::cout << a + b << "\n";
    std::cout << a * 3 << " " << 2 * b << "\n";
    a += b;
    std::cout << a << " equal to (4, 6)? " << std::boolalpha << (a == Vec2{4, 6}) << "\n";
}` },
      { t: 'Spaceship operator: all comparisons and sorting for free', id: 'operators-overload-ex2', code: String.raw`
#include <algorithm>
#include <compare>
#include <iostream>
#include <string>
#include <vector>

struct Version {
    int major, minor, patch;
    auto operator<=>(const Version&) const = default;   // compares major, then minor, then patch
};

int main() {
    std::vector<Version> v{{1, 10, 0}, {1, 2, 3}, {0, 9, 9}, {1, 2, 0}};
    std::sort(v.begin(), v.end());
    for (const auto& x : v) std::cout << x.major << "." << x.minor << "." << x.patch << "\n";
    std::cout << std::boolalpha << (Version{2, 0, 0} > Version{1, 99, 99}) << "\n";
}`, expect: 'Members are compared in declaration order, like comparing tuples.' },
      { t: 'operator[] with const and non-const versions', id: 'operators-overload-ex3', code: String.raw`
#include <cstddef>
#include <iostream>
#include <vector>

class Grid {
    std::size_t w_;
    std::vector<int> cells_;
public:
    Grid(std::size_t w, std::size_t h) : w_(w), cells_(w * h, 0) {}
    // C++20 has no multi-argument [], so use () for 2-D access
    int& operator()(std::size_t r, std::size_t c) { return cells_[r * w_ + c]; }
    int operator()(std::size_t r, std::size_t c) const { return cells_[r * w_ + c]; }
    int& operator[](std::size_t i) { return cells_[i]; }
    const int& operator[](std::size_t i) const { return cells_[i]; }
};

int main() {
    Grid g(3, 2);
    g(1, 2) = 7;
    g[0] = 5;
    const Grid& cg = g;
    std::cout << cg(1, 2) << " " << cg[0] << " " << cg[5] << "\n";
}` },
      { t: 'operator(): objects you can call', id: 'operators-overload-ex4', code: String.raw`
#include <iostream>

class Multiplier {
    int factor_;
public:
    explicit Multiplier(int f) : factor_(f) {}
    int operator()(int x) const { return x * factor_; }
};

int main() {
    Multiplier triple(3);
    std::cout << triple(5) << " " << triple(10) << "\n";
}`, expect: 'A type with <code>operator()</code> is a function object. Lambdas are compiled into exactly this.' }
    ],
    warn: ["Do not overload <code>&amp;&amp;</code>, <code>||</code> or the comma operator. The overloaded versions lose short-circuit evaluation and surprise every reader.",
      "Keep the meaning obvious. <code>+</code> that writes to a database or <code>==</code> that is not symmetric makes code that looks right and is wrong."],
    tips: ["If your type has a natural ordering, <code>auto operator&lt;=&gt;(const T&amp;) const = default;</code> is one line and gives you <code>&lt; &lt;= &gt; &gt;=</code>; add <code>bool operator==(const T&amp;) const = default;</code> if you also wrote a custom <code>&lt;=&gt;</code>."],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'operators-overload-p1', code: String.raw`
#include <iostream>

struct Money {
    int cents;
    friend Money operator+(Money a, Money b) { return {a.cents + b.cents}; }
};

std::ostream& operator<<(std::ostream& os, Money m) {
    return os << m.cents / 100 << "." << (m.cents % 100 < 10 ? "0" : "") << m.cents % 100;
}

int main() {
    Money price{1999}, tax{205};
    std::cout << price + tax << "\n";
}` },
      { lv: 'e', kind: 'write', q: 'Write <code>struct Point { int x, y; }</code> with an <code>operator&lt;&lt;</code> that prints <code>(x, y)</code> and a defaulted <code>operator==</code>. Print <code>(1, 2)</code>, then print <code>true</code> for <code>Point{1,2} == Point{1,2}</code> using <code>std::boolalpha</code>.', id: 'operators-overload-p2', code: String.raw`
#include <iostream>

struct Point {
    int x, y;
    bool operator==(const Point&) const = default;
};

std::ostream& operator<<(std::ostream& os, const Point& p) {
    return os << "(" << p.x << ", " << p.y << ")";
}

int main() {
    std::cout << Point{1, 2} << "\n";
    std::cout << std::boolalpha << (Point{1, 2} == Point{1, 2}) << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Write a <code>Fraction</code> with numerator and denominator, reduced in the constructor using <code>std::gcd</code> from &lt;numeric&gt;. Add <code>operator*</code>, <code>operator==</code> and <code>operator&lt;&lt;</code> (prints <code>n/d</code>). Print <code>Fraction(1,2) * Fraction(2,3)</code> (gives <code>1/3</code>) and then <code>true</code> for <code>Fraction(2,4) == Fraction(1,2)</code>.', id: 'operators-overload-p3', code: String.raw`
#include <iostream>
#include <numeric>

class Fraction {
    int n_, d_;
public:
    Fraction(int n, int d) {
        int g = std::gcd(n, d);
        n_ = n / g;
        d_ = d / g;
    }
    friend Fraction operator*(const Fraction& a, const Fraction& b) {
        return Fraction(a.n_ * b.n_, a.d_ * b.d_);
    }
    bool operator==(const Fraction&) const = default;
    friend std::ostream& operator<<(std::ostream& os, const Fraction& f) {
        return os << f.n_ << "/" << f.d_;
    }
};

int main() {
    std::cout << Fraction(1, 2) * Fraction(2, 3) << "\n";
    std::cout << std::boolalpha << (Fraction(2, 4) == Fraction(1, 2)) << "\n";
}` },
      { lv: 'i', kind: 'predict', q: 'Defaulted <code>&lt;=&gt;</code> compares members in order. What does this print?', id: 'operators-overload-p4', code: String.raw`
#include <compare>
#include <iostream>
#include <string>

struct Person {
    std::string last;
    std::string first;
    auto operator<=>(const Person&) const = default;
};

int main() {
    Person a{"Rao", "Zara"}, b{"Rao", "Anil"}, c{"Iyer", "Zoe"};
    std::cout << std::boolalpha;
    std::cout << (a < b) << "\n";
    std::cout << (c < b) << "\n";
    std::cout << (a == Person{"Rao", "Zara"}) << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Write <code>class Duration</code> holding seconds. Implement <code>operator+=</code> as a member and <code>operator+</code> as a non-member built from it, plus <code>operator&lt;&lt;</code> printing <code>Mm Ss</code>. Print <code>Duration(75) + Duration(50)</code>: <code>2m 5s</code>.', id: 'operators-overload-p5', code: String.raw`
#include <iostream>

class Duration {
    int s_;
public:
    explicit Duration(int s) : s_(s) {}
    Duration& operator+=(const Duration& o) { s_ += o.s_; return *this; }
    int seconds() const { return s_; }
};

Duration operator+(Duration a, const Duration& b) { return a += b; }

std::ostream& operator<<(std::ostream& os, const Duration& d) {
    return os << d.seconds() / 60 << "m " << d.seconds() % 60 << "s";
}

int main() {
    std::cout << Duration(75) + Duration(50) << "\n";
}` },
      { lv: 'a', kind: 'think', q: 'Why is <code>operator&lt;&lt;</code> for printing written as a non-member function?', answer: 'For a member operator, the left operand is <code>*this</code>. In <code>std::cout &lt;&lt; x</code> the left operand is the stream, which you cannot add members to. So it must be a free function (often a <code>friend</code> so it can see private members) taking <code>std::ostream&amp;</code> first and returning it so calls can chain.' },
      { lv: 'h', kind: 'write', q: 'Write <code>class Counter</code> with both prefix and postfix <code>++</code>. Prefix returns a reference to the updated object; postfix returns a copy of the old value. Starting at 5: print <code>c++</code> (shows 5), then <code>++c</code> (shows 7), then <code>c</code> (shows 7), each on its own line.', hint: 'Postfix has a dummy <code>int</code> parameter: <code>Counter operator++(int)</code>.', id: 'operators-overload-p7', code: String.raw`
#include <iostream>

class Counter {
    int v_;
public:
    explicit Counter(int v) : v_(v) {}
    Counter& operator++() { ++v_; return *this; }
    Counter operator++(int) { Counter old = *this; ++v_; return old; }
    int value() const { return v_; }
};

int main() {
    Counter c(5);
    std::cout << (c++).value() << "\n";
    std::cout << (++c).value() << "\n";
    std::cout << c.value() << "\n";
}` },
      { lv: 'h', kind: 'predict', q: 'A non-member <code>operator+</code> allows implicit conversion on either side. What does this print?', id: 'operators-overload-p8', code: String.raw`
#include <iostream>

struct Meters {
    double v;
    Meters(double d) : v(d) {}          // implicit on purpose
    friend Meters operator+(Meters a, Meters b) { return a.v + b.v; }
};

int main() {
    Meters m = 2.5;
    Meters a = m + 1;
    Meters b = 1 + m;
    std::cout << a.v << " " << b.v << "\n";
}` }
    ] }
 ]},
 { name: 'Generic code and the standard library', topics: [
  { id: 'templates', title: 'Templates: functions and classes for any type',
    plain: "A template is a recipe the compiler uses to stamp out a separate function or class for each type you use it with. You write <code>max</code> once; the compiler generates <code>max&lt;int&gt;</code>, <code>max&lt;double&gt;</code> and so on.",
    think: "A cookie cutter. The cutter (template) is written once; each batch of dough (type) gets its own cookies (code), generated at compile time.",
    syntax: String.raw`template <typename T>
T biggest(T a, T b) { return a < b ? b : a; }

template <typename T, std::size_t N>
class FixedStack {
    T items_[N];
    std::size_t size_ = 0;
public:
    void push(const T& v);
    T pop();
};

biggest(3, 7);              // T deduced as int
biggest<double>(3, 7.5);    // T given explicitly
FixedStack<int, 8> s;`,
    body: `<p>Templates look like C# generics but work differently:</p>
<div class="tbl-wrap"><table class="t"><tr><th>C# generics</th><th>C++ templates</th></tr>
<tr><td>One compiled method, types checked against <code>where</code> constraints</td><td>A new copy of the code is generated for each type at compile time</td></tr>
<tr><td>Can only call members the constraint promises</td><td>Can call anything; errors appear only if a used type lacks it (C++20 concepts add constraints)</td></tr>
<tr><td>Type parameters only</td><td>Also values: <code>template &lt;int N&gt;</code>, sizes, flags</td></tr>
<tr><td>Code lives in a DLL</td><td>Code must be visible where it is used, so templates live in headers</td></tr></table></div>
<ul><li><b>Deduction:</b> the compiler works out <code>T</code> from the arguments. Mixed types (<code>biggest(3, 7.5)</code>) fail to deduce; give the type explicitly.</li>
<li><b>Class template argument deduction (CTAD):</b> <code>std::vector v{1, 2, 3};</code> deduces <code>std::vector&lt;int&gt;</code>.</li>
<li><b>Specialization</b> gives a custom version for one specific type.</li>
<li><code>if constexpr</code> picks a branch at compile time, so the other branch does not even need to compile for that type.</li></ul>`,
    examples: [
      { t: 'A function template', id: 'templates-ex1', code: String.raw`
#include <iostream>
#include <string>

template <typename T>
T biggest(T a, T b) {
    return a < b ? b : a;
}

int main() {
    std::cout << biggest(3, 7) << "\n";
    std::cout << biggest(2.5, 1.5) << "\n";
    std::cout << biggest(std::string("pear"), std::string("apple")) << "\n";
    std::cout << biggest<double>(3, 7.5) << "\n";   // mixed types: say which T
}` },
      { t: 'A class template with a value parameter', id: 'templates-ex2', code: String.raw`
#include <cstddef>
#include <iostream>
#include <stdexcept>
#include <string>

template <typename T, std::size_t N>
class FixedStack {
    T items_[N]{};
    std::size_t size_ = 0;
public:
    void push(const T& v) {
        if (size_ == N) throw std::length_error("stack full");
        items_[size_++] = v;
    }
    T pop() { return items_[--size_]; }
    bool empty() const { return size_ == 0; }
    static constexpr std::size_t capacity() { return N; }
};

int main() {
    FixedStack<std::string, 3> s;
    s.push("a");
    s.push("b");
    s.push("c");
    std::cout << "capacity " << s.capacity() << "\n";
    while (!s.empty()) std::cout << s.pop() << " ";
    std::cout << "\n";
    try { s.push("x"); s.push("y"); s.push("z"); s.push("overflow"); }
    catch (const std::length_error& e) { std::cout << e.what() << "\n"; }
}` },
      { t: 'Full specialization and if constexpr', id: 'templates-ex3', code: String.raw`
#include <iostream>
#include <string>
#include <type_traits>

template <typename T>
std::string describe(const T&) { return "something"; }

template <>
std::string describe<bool>(const bool& b) { return b ? "yes" : "no"; }   // specialization

template <typename T>
std::string kind(const T& v) {
    if constexpr (std::is_integral_v<T>)
        return "integer " + std::to_string(v);
    else if constexpr (std::is_floating_point_v<T>)
        return "floating " + std::to_string(v);
    else
        return "other";
}

int main() {
    std::cout << describe(42) << " / " << describe(true) << "\n";
    std::cout << kind(7) << "\n" << kind(2.5) << "\n" << kind(std::string("x")) << "\n";
}`, expect: 'In <code>kind(std::string)</code>, <code>std::to_string(v)</code> would not compile, but that branch is discarded at compile time.' },
      { t: 'A variadic template: any number of arguments', id: 'templates-ex4', code: String.raw`
#include <iostream>

template <typename... Args>
auto sum(Args... args) {
    return (args + ... + 0);          // fold expression
}

template <typename... Args>
void printAll(const Args&... args) {
    ((std::cout << args << ' '), ...);
    std::cout << "\n";
}

int main() {
    std::cout << sum(1, 2, 3, 4) << "\n";
    std::cout << sum() << "\n";
    printAll("id", 7, 2.5, 'x');
}` }
    ],
    warn: ["Template errors are reported where the template is used, deep inside its code, often as pages of text. Read the first error and the line in <i>your</i> code that started it. C++20 concepts make these messages much shorter.",
      "Putting a template's body in a .cpp file and only its declaration in the header leads to linker errors (unresolved external symbol). The compiler needs the full body where the template is used."],
    tips: ["Before writing a template, check the standard library: <code>std::max</code>, <code>std::clamp</code>, <code>std::swap</code>, <code>std::accumulate</code> and the containers already cover most needs."],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'templates-p1', code: String.raw`
#include <iostream>

template <typename T>
T twice(T x) { return x + x; }

int main() {
    std::cout << twice(4) << "\n";
    std::cout << twice(1.25) << "\n";
    std::cout << twice<double>(3) << "\n";
}` },
      { lv: 'e', kind: 'write', q: 'Write a function template <code>swapValues(T&amp; a, T&amp; b)</code> that swaps two values. Use it on two ints (3 and 9) and on two strings ("left" and "right"), then print <code>9 3</code> and <code>right left</code>.', id: 'templates-p2', code: String.raw`
#include <iostream>
#include <string>
#include <utility>

template <typename T>
void swapValues(T& a, T& b) {
    T tmp = std::move(a);
    a = std::move(b);
    b = std::move(tmp);
}

int main() {
    int x = 3, y = 9;
    std::string l = "left", r = "right";
    swapValues(x, y);
    swapValues(l, r);
    std::cout << x << " " << y << "\n";
    std::cout << l << " " << r << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Write a class template <code>Pair&lt;A, B&gt;</code> with members <code>first</code> and <code>second</code> and a method <code>swapped()</code> that returns a <code>Pair&lt;B, A&gt;</code>. Create <code>Pair&lt;int, std::string&gt; p{1, "one"}</code> and print <code>one 1</code> using <code>p.swapped()</code>.', id: 'templates-p3', code: String.raw`
#include <iostream>
#include <string>

template <typename A, typename B>
struct Pair {
    A first;
    B second;
    Pair<B, A> swapped() const { return {second, first}; }
};

int main() {
    Pair<int, std::string> p{1, "one"};
    auto s = p.swapped();
    std::cout << s.first << " " << s.second << "\n";
}` },
      { lv: 'i', kind: 'predict', q: 'A general template and a specialization. What does this print?', id: 'templates-p4', code: String.raw`
#include <iostream>

template <typename T>
struct Name { static const char* get() { return "unknown"; } };

template <>
struct Name<int> { static const char* get() { return "int"; } };

template <>
struct Name<double> { static const char* get() { return "double"; } };

int main() {
    std::cout << Name<int>::get() << "\n";
    std::cout << Name<char>::get() << "\n";
    std::cout << Name<double>::get() << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Write a variadic function template <code>count_if_positive(args...)</code> that returns how many of its arguments are greater than zero, using a fold expression. Print the result for <code>(3, -1, 4.5, 0, 7)</code>: <code>3</code>.', hint: '<code>((args &gt; 0 ? 1 : 0) + ... + 0)</code>', id: 'templates-p5', code: String.raw`
#include <iostream>

template <typename... Ts>
int count_if_positive(Ts... args) {
    return ((args > 0 ? 1 : 0) + ... + 0);
}

int main() {
    std::cout << count_if_positive(3, -1, 4.5, 0, 7) << "\n";
}` },
      { lv: 'a', kind: 'think', q: 'Why do template definitions usually live entirely in header files?', answer: 'The compiler generates code for a template only when it sees it used with concrete types, and it needs the full definition at that point. Each .cpp file is compiled separately, so if the body sits in another .cpp file, nobody generates the needed version and the linker reports an unresolved symbol.' },
      { lv: 'h', kind: 'write', q: 'Write <code>template &lt;typename T&gt; std::string show(const T&amp; v)</code> using <code>if constexpr</code>: for arithmetic types return <code>std::to_string(v)</code>, for <code>std::string</code> return the text in double quotes, and for anything else return <code>?</code>. Print <code>show(5)</code>, <code>show(std::string("hi"))</code> and <code>show(&apos;c&apos;)</code> on separate lines. Output: <code>5</code>, <code>"hi"</code>, <code>99</code> (a char is arithmetic).', id: 'templates-p6', code: String.raw`
#include <iostream>
#include <string>
#include <type_traits>

template <typename T>
std::string show(const T& v) {
    if constexpr (std::is_arithmetic_v<T>)
        return std::to_string(v);
    else if constexpr (std::is_same_v<T, std::string>)
        return "\"" + v + "\"";
    else
        return "?";
}

int main() {
    std::cout << show(5) << "\n";
    std::cout << show(std::string("hi")) << "\n";
    std::cout << show('c') << "\n";
}` },
      { lv: 'h', kind: 'predict', q: 'Each instantiation of a class template has its own static member. What does this print?', id: 'templates-p7', code: String.raw`
#include <iostream>

template <typename T>
struct Tally {
    inline static int count = 0;
    Tally() { ++count; }
};

int main() {
    Tally<int> a, b, c;
    Tally<double> d;
    Tally<int> e;
    std::cout << Tally<int>::count << " " << Tally<double>::count << " " << Tally<char>::count << "\n";
}` }
    ] },

  { id: 'concepts', title: 'Concepts: putting rules on templates',
    plain: "A concept is a named, compile-time requirement on a type, such as \"is an integer\" or \"can be added\". Constraining a template with a concept documents what it needs and turns long, confusing template errors into one clear message.",
    think: "A job ad that lists \"must hold a driving licence\". Applicants without one are turned away at the door with a clear reason, instead of failing confusingly on their first delivery.",
    syntax: String.raw`#include <concepts>

template <std::integral T>          // constrained parameter
T gcd(T a, T b);

void log(std::floating_point auto x);   // abbreviated template

template <typename T>
concept Shape = requires(const T& s) {  // your own concept
    { s.area() } -> std::convertible_to<double>;
};

template <typename T>
    requires Shape<T>                   // requires clause
double total(const std::vector<T>& v);`,
    body: `<p>Concepts are C++'s answer to C# <code>where T : IComparable&lt;T&gt;</code>, with one big difference: a type does not have to declare that it satisfies a concept. If it has the required operations, it qualifies (structural, like duck typing checked at compile time).</p>
<div class="tbl-wrap"><table class="t"><tr><th>Concept (&lt;concepts&gt;)</th><th>Means</th></tr>
<tr><td><code>std::integral</code></td><td>int, long, char, bool...</td></tr>
<tr><td><code>std::floating_point</code></td><td>float, double, long double</td></tr>
<tr><td><code>std::same_as&lt;U&gt;</code></td><td>exactly the type U</td></tr>
<tr><td><code>std::convertible_to&lt;U&gt;</code></td><td>converts implicitly to U</td></tr>
<tr><td><code>std::equality_comparable</code></td><td>supports <code>==</code> and <code>!=</code></td></tr>
<tr><td><code>std::totally_ordered</code></td><td>supports <code>&lt; &gt; &lt;= &gt;=</code></td></tr>
<tr><td><code>std::invocable&lt;Args...&gt;</code></td><td>can be called with those arguments</td></tr>
<tr><td><code>std::ranges::range</code></td><td>has <code>begin()</code> and <code>end()</code></td></tr></table></div>
<p>A <code>requires</code> expression lists operations that must compile: <code>requires(T a, T b) { a + b; }</code>. Concepts can also choose between overloads: the most specific satisfied one wins.</p>`,
    examples: [
      { t: 'Constrain a function with a standard concept', id: 'concepts-ex1', code: String.raw`
#include <concepts>
#include <iostream>

template <std::integral T>
T gcd(T a, T b) {
    while (b != 0) { T t = a % b; a = b; b = t; }
    return a;
}

double average(std::floating_point auto a, std::floating_point auto b) {
    return (a + b) / 2;
}

int main() {
    std::cout << gcd(84, 36) << "\n";
    std::cout << gcd(17L, 5L) << "\n";
    std::cout << average(1.5, 2.5f) << "\n";
}` },
      { t: 'Write your own concept with requires', id: 'concepts-ex2', code: String.raw`
#include <concepts>
#include <iostream>
#include <vector>

template <typename T>
concept Shape = requires(const T& s) {
    { s.area() } -> std::convertible_to<double>;
};

struct Square { double side; double area() const { return side * side; } };
struct Circle { double r; double area() const { return 3.0 * r * r; } };   // rough pi on purpose

template <Shape T>
double total(const std::vector<T>& shapes) {
    double sum = 0;
    for (const auto& s : shapes) sum += s.area();
    return sum;
}

int main() {
    std::cout << total(std::vector<Square>{{1}, {2}, {3}}) << "\n";
    std::cout << total(std::vector<Circle>{{1}, {2}}) << "\n";
}`, expect: '<code>Square</code> and <code>Circle</code> never mention <code>Shape</code>. Having <code>area()</code> is enough.' },
      { t: 'Overloads chosen by concept', id: 'concepts-ex3', code: String.raw`
#include <concepts>
#include <iostream>
#include <string>

void describe(std::integral auto x)       { std::cout << x << " is an integer\n"; }
void describe(std::floating_point auto x) { std::cout << x << " is floating point\n"; }
void describe(const std::string& s)       { std::cout << "\"" << s << "\" is text\n"; }

int main() {
    describe(42);
    describe(3.5);
    describe(std::string("hello"));
}` },
      { t: 'The error you get when a type does not qualify', id: 'concepts-ex4-cerr', code: String.raw`
#include <concepts>
#include <string>

template <std::integral T>
T half(T x) { return x / 2; }

int main() {
    half(std::string("ten"));
}`, expect: 'The message names the unmet concept (<code>std::integral</code>) at the call site, instead of failing somewhere inside the template body.' }
    ],
    warn: ["A concept only checks that the operations <i>compile</i>. It cannot check that they mean the right thing (that <code>area()</code> returns a positive number, for example)."],
    tips: ["Start with the standard concepts in &lt;concepts&gt; and &lt;iterator&gt; before writing your own. Write a custom concept when the same requirement appears on several templates."],
    practice: [
      { lv: 'e', kind: 'predict', q: 'Which overload is chosen each time? What does this print?', id: 'concepts-p1', code: String.raw`
#include <concepts>
#include <iostream>

void f(std::integral auto)       { std::cout << "int-like\n"; }
void f(std::floating_point auto) { std::cout << "float-like\n"; }

int main() {
    f(1);
    f(1.0);
    f('a');
    f(2.0f);
}` },
      { lv: 'e', kind: 'write', q: 'Write <code>template &lt;std::integral T&gt; bool isEven(T x)</code>. Print <code>true</code> for 10 and <code>false</code> for 7 (use <code>std::boolalpha</code>), one per line.', id: 'concepts-p2', code: String.raw`
#include <concepts>
#include <iostream>

template <std::integral T>
bool isEven(T x) { return x % 2 == 0; }

int main() {
    std::cout << std::boolalpha << isEven(10) << "\n" << isEven(7) << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Define a concept <code>Addable</code> satisfied when <code>a + b</code> compiles for two values of type T. Write <code>template &lt;Addable T&gt; T addAll(const std::vector&lt;T&gt;&amp; v)</code> that sums from <code>T{}</code>. Print the sum of <code>{1, 2, 3}</code> and the concatenation of strings <code>{"ab", "cd"}</code>: <code>6</code> and <code>abcd</code>.', id: 'concepts-p3', code: String.raw`
#include <iostream>
#include <string>
#include <vector>

template <typename T>
concept Addable = requires(T a, T b) { a + b; };

template <Addable T>
T addAll(const std::vector<T>& v) {
    T sum{};
    for (const auto& x : v) sum = sum + x;
    return sum;
}

int main() {
    std::cout << addAll(std::vector<int>{1, 2, 3}) << "\n";
    std::cout << addAll(std::vector<std::string>{"ab", "cd"}) << "\n";
}` },
      { lv: 'i', kind: 'predict', q: '<code>requires</code> can be checked as a true/false value. What does this print?', id: 'concepts-p4', code: String.raw`
#include <iostream>
#include <string>
#include <vector>

template <typename T>
concept HasSize = requires(const T& t) { t.size(); };

int main() {
    std::cout << std::boolalpha;
    std::cout << HasSize<std::string> << "\n";
    std::cout << HasSize<int> << "\n";
    std::cout << HasSize<std::vector<double>> << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Write a concept <code>Named</code>: the type has a member function <code>name()</code> whose result converts to <code>std::string</code>. Write <code>void greet(const Named auto&amp; x)</code> that prints <code>Hello, NAME</code>. Make <code>struct User { std::string n; std::string name() const { return n; } };</code> and greet <code>User{"Meena"}</code>.', id: 'concepts-p5', code: String.raw`
#include <concepts>
#include <iostream>
#include <string>

template <typename T>
concept Named = requires(const T& t) {
    { t.name() } -> std::convertible_to<std::string>;
};

void greet(const Named auto& x) {
    std::cout << "Hello, " << x.name() << "\n";
}

struct User {
    std::string n;
    std::string name() const { return n; }
};

int main() {
    greet(User{"Meena"});
}` },
      { lv: 'a', kind: 'think', q: 'How do C++ concepts differ from a C# generic constraint like <code>where T : IShape</code>?', answer: 'C# constraints are nominal: the type must declare that it implements <code>IShape</code>. C++ concepts are structural: any type that supports the required expressions satisfies the concept, with no declaration. Concepts can also require free functions and operators, and they are checked entirely at compile time with no runtime cost or boxing.' },
      { lv: 'h', kind: 'write', q: 'Write two overloads of <code>printAll</code>: one for any <code>std::ranges::range</code> that prints each element separated by spaces, and a more constrained one for ranges whose elements are <code>std::floating_point</code> that prints each with two decimals using <code>std::format("{:.2f}")</code>. Call it with <code>std::vector&lt;int&gt;{1,2,3}</code> and <code>std::vector&lt;double&gt;{1.5, 2.25}</code>. Output: <code>1 2 3</code> and <code>1.50 2.25</code>.', hint: 'Constrain the second with <code>requires std::floating_point&lt;std::ranges::range_value_t&lt;R&gt;&gt;</code> as well as <code>std::ranges::range&lt;R&gt;</code>; the more constrained overload wins.', id: 'concepts-p6', code: String.raw`
#include <concepts>
#include <format>
#include <iostream>
#include <ranges>
#include <vector>

template <std::ranges::range R>
void printAll(const R& r) {
    bool first = true;
    for (const auto& x : r) { std::cout << (first ? "" : " ") << x; first = false; }
    std::cout << "\n";
}

template <std::ranges::range R>
    requires std::floating_point<std::ranges::range_value_t<R>>
void printAll(const R& r) {
    bool first = true;
    for (const auto& x : r) { std::cout << (first ? "" : " ") << std::format("{:.2f}", x); first = false; }
    std::cout << "\n";
}

int main() {
    printAll(std::vector<int>{1, 2, 3});
    printAll(std::vector<double>{1.5, 2.25});
}` },
      { lv: 'h', kind: 'predict', q: 'Concepts with <code>&amp;&amp;</code> and a <code>requires</code> clause. What does this print?', id: 'concepts-p7', code: String.raw`
#include <concepts>
#include <iostream>

template <typename T>
concept SmallInt = std::integral<T> && (sizeof(T) <= 2);

template <typename T>
void pick(T) { std::cout << "general\n"; }

template <typename T>
    requires SmallInt<T>
void pick(T) { std::cout << "small integer\n"; }

int main() {
    pick(short{1});
    pick(1);
    pick('x');
    pick(1.0);
}` }
    ] },

  { id: 'containers', title: 'Containers: map, unordered_map, set and friends',
    plain: "The standard library gives you ready-made data structures: <code>vector</code> for lists, <code>map</code> and <code>unordered_map</code> for key-value lookups, <code>set</code> for unique values, <code>deque</code> for fast inserts at both ends. Picking the right one is mostly about how you look things up.",
    think: "A <code>vector</code> is a numbered row of lockers. A <code>map</code> is a dictionary on a shelf, always in alphabetical order. An <code>unordered_map</code> is a coat check: hand over the ticket and you get your coat back instantly, but the coats are in no particular order.",
    syntax: String.raw`std::vector<int> v{3, 1, 2};
std::map<std::string, int> sorted;          // ordered by key (a tree)
std::unordered_map<std::string, int> fast;  // hashed, no order
std::set<int> unique{3, 1, 3};              // {1, 3}
std::deque<int> d;                          // push_front and push_back

fast["apple"] += 1;             // [] inserts a default value if missing
if (auto it = fast.find("pear"); it != fast.end()) { /* found */ }
if (fast.contains("pear")) {}   // C++20`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>C++</th><th>C# equivalent</th><th>Lookup</th><th>Order</th></tr>
<tr><td><code>std::vector&lt;T&gt;</code></td><td><code>List&lt;T&gt;</code></td><td>By index O(1), search O(n)</td><td>Insertion</td></tr>
<tr><td><code>std::unordered_map&lt;K,V&gt;</code></td><td><code>Dictionary&lt;K,V&gt;</code></td><td>O(1) average</td><td>None</td></tr>
<tr><td><code>std::map&lt;K,V&gt;</code></td><td><code>SortedDictionary&lt;K,V&gt;</code></td><td>O(log n)</td><td>Sorted by key</td></tr>
<tr><td><code>std::unordered_set&lt;T&gt;</code></td><td><code>HashSet&lt;T&gt;</code></td><td>O(1) average</td><td>None</td></tr>
<tr><td><code>std::set&lt;T&gt;</code></td><td><code>SortedSet&lt;T&gt;</code></td><td>O(log n)</td><td>Sorted</td></tr>
<tr><td><code>std::deque&lt;T&gt;</code></td><td>(no direct match)</td><td>By index O(1)</td><td>Insertion, fast at both ends</td></tr>
<tr><td><code>std::list&lt;T&gt;</code></td><td><code>LinkedList&lt;T&gt;</code></td><td>O(n)</td><td>Insertion</td></tr>
<tr><td><code>std::array&lt;T,N&gt;</code></td><td>fixed-size array</td><td>By index O(1)</td><td>Fixed</td></tr></table></div>
<ul><li>Iterating a map gives <code>std::pair&lt;const K, V&gt;</code>. Use structured bindings: <code>for (const auto&amp; [key, value] : m)</code>.</li>
<li><code>m[key]</code> <b>inserts</b> a default value when the key is missing. To look up without inserting, use <code>find</code>, <code>contains</code> or <code>at</code> (which throws if missing).</li>
<li>When in doubt, use <code>vector</code>. Its contiguous memory makes it the fastest container for most sizes you will meet.</li></ul>`,
    examples: [
      { t: 'Count words with an unordered_map, print them sorted with a map', id: 'containers-ex1', code: String.raw`
#include <iostream>
#include <map>
#include <sstream>
#include <string>
#include <unordered_map>

int main() {
    std::string text = "the cat and the hat and the bat";
    std::unordered_map<std::string, int> counts;
    std::istringstream in(text);
    for (std::string w; in >> w; ) ++counts[w];     // [] starts missing keys at 0

    std::map<std::string, int> sorted(counts.begin(), counts.end());
    for (const auto& [word, n] : sorted)
        std::cout << word << ": " << n << "\n";
}` },
      { t: 'Looking up without inserting', id: 'containers-ex2', code: String.raw`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> stock{{"pen", 10}, {"book", 2}};

    if (auto it = stock.find("pen"); it != stock.end())
        std::cout << "pen: " << it->second << "\n";

    std::cout << "has bag? " << std::boolalpha << stock.contains("bag") << "\n";
    std::cout << "size before []: " << stock.size() << "\n";
    int bags = stock["bag"];                           // inserts "bag" -> 0
    std::cout << "bags " << bags << ", size after []: " << stock.size() << "\n";

    try { std::cout << stock.at("lamp"); }
    catch (const std::out_of_range&) { std::cout << "at(\"lamp\") threw out_of_range\n"; }
}` },
      { t: 'set removes duplicates and keeps order', id: 'containers-ex3', code: String.raw`
#include <iostream>
#include <set>
#include <vector>

int main() {
    std::vector<int> ids{5, 3, 9, 3, 5, 1};
    std::set<int> unique(ids.begin(), ids.end());
    for (int x : unique) std::cout << x << " ";
    std::cout << "\n";

    auto [it, inserted] = unique.insert(3);
    std::cout << "insert 3 again: " << std::boolalpha << inserted << "\n";
    std::cout << "first >= 4: " << *unique.lower_bound(4) << "\n";
}` },
      { t: 'deque as a queue, and std::queue on top of it', id: 'containers-ex4', code: String.raw`
#include <deque>
#include <iostream>
#include <queue>
#include <string>

int main() {
    std::deque<int> d{2, 3};
    d.push_front(1);
    d.push_back(4);
    for (int x : d) std::cout << x << " ";
    std::cout << "\n";

    std::queue<std::string> jobs;          // first in, first out
    jobs.push("build");
    jobs.push("test");
    jobs.push("deploy");
    while (!jobs.empty()) {
        std::cout << "run " << jobs.front() << "\n";
        jobs.pop();
    }
}` }
    ],
    warn: ["Reading a missing key with <code>m[key]</code> silently adds it. On a <code>const</code> map it does not even compile. Use <code>find</code>, <code>contains</code> or <code>at</code> for lookups.",
      "Iteration order of <code>unordered_map</code> and <code>unordered_set</code> is unspecified and can change between compilers and runs. Never depend on it in output or tests."],
    tips: ["To use your own type as a key: <code>std::map</code> needs <code>&lt;</code> (a defaulted <code>&lt;=&gt;</code> is enough); <code>std::unordered_map</code> needs <code>==</code> and a <code>std::hash</code> specialization."],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'containers-p1', code: String.raw`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> age{{"Ravi", 30}, {"Asha", 41}, {"John", 25}};
    age["Meena"] = 35;
    for (const auto& [name, a] : age) std::cout << name << " " << a << "\n";
}` },
      { lv: 'e', kind: 'write', q: 'Put the numbers <code>4 1 4 2 1 4</code> into a <code>std::set&lt;int&gt;</code> and print the unique values in order, separated by spaces: <code>1 2 4</code>.', id: 'containers-p2', code: String.raw`
#include <iostream>
#include <set>

int main() {
    std::set<int> s{4, 1, 4, 2, 1, 4};
    bool first = true;
    for (int x : s) { std::cout << (first ? "" : " ") << x; first = false; }
    std::cout << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Read lines of <code>name score</code> from standard input (the input is <code>asha 10 ravi 7 asha 5 john 3 ravi 8</code>). Total the scores per name and print them in alphabetical order as <code>name: total</code>. Output: <code>asha: 15</code>, <code>john: 3</code>, <code>ravi: 15</code>.', id: 'containers-p3', stdin: 'asha 10\nravi 7\nasha 5\njohn 3\nravi 8', code: String.raw`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> totals;
    std::string name;
    int score;
    while (std::cin >> name >> score) totals[name] += score;
    for (const auto& [n, t] : totals) std::cout << n << ": " << t << "\n";
}` },
      { lv: 'i', kind: 'predict', q: 'Watch the size of the map. What does this print?', id: 'containers-p4', code: String.raw`
#include <iostream>
#include <map>

int main() {
    std::map<int, int> m;
    m[1] = 10;
    std::cout << m.size() << "\n";
    if (m[2] == 0) std::cout << "two is zero\n";
    std::cout << m.size() << "\n";
    std::cout << m.count(3) << " " << m.size() << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Group words by their first letter: from <code>{"apple", "bean", "avocado", "corn", "banana"}</code>, build a <code>std::map&lt;char, std::vector&lt;std::string&gt;&gt;</code> and print each letter followed by its words in original order. Output: <code>a: apple avocado</code>, <code>b: bean banana</code>, <code>c: corn</code>.', id: 'containers-p5', code: String.raw`
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> words{"apple", "bean", "avocado", "corn", "banana"};
    std::map<char, std::vector<std::string>> groups;
    for (const auto& w : words) groups[w[0]].push_back(w);
    for (const auto& [letter, list] : groups) {
        std::cout << letter << ":";
        for (const auto& w : list) std::cout << " " << w;
        std::cout << "\n";
    }
}` },
      { lv: 'a', kind: 'think', q: 'When would you choose <code>std::map</code> over <code>std::unordered_map</code>?', answer: 'When you need the keys in sorted order (printing a report, range queries with <code>lower_bound</code>/<code>upper_bound</code>, finding the nearest key), when your key type has <code>&lt;</code> but no hash, or when you need predictable worst-case O(log n) rather than average O(1). Otherwise <code>unordered_map</code> is usually faster for pure lookups.' },
      { lv: 'h', kind: 'write', q: 'Make <code>struct Point { int x, y; }</code> usable as a key in <code>std::unordered_set</code> by giving it a defaulted <code>==</code> and specializing <code>std::hash&lt;Point&gt;</code>. Insert (1,2), (3,4), (1,2) and print <code>size 2</code>, then <code>has (3,4): true</code>.', hint: 'Inside <code>namespace std</code>: <code>template &lt;&gt; struct hash&lt;Point&gt; { std::size_t operator()(const Point&amp; p) const noexcept { ... } };</code>. Combine the two int hashes, e.g. <code>h1 ^ (h2 &lt;&lt; 1)</code>.', id: 'containers-p6', code: String.raw`
#include <cstddef>
#include <functional>
#include <iostream>
#include <unordered_set>

struct Point {
    int x, y;
    bool operator==(const Point&) const = default;
};

template <>
struct std::hash<Point> {
    std::size_t operator()(const Point& p) const noexcept {
        std::size_t h1 = std::hash<int>{}(p.x);
        std::size_t h2 = std::hash<int>{}(p.y);
        return h1 ^ (h2 << 1);
    }
};

int main() {
    std::unordered_set<Point> s;
    s.insert({1, 2});
    s.insert({3, 4});
    s.insert({1, 2});
    std::cout << "size " << s.size() << "\n";
    std::cout << "has (3,4): " << std::boolalpha << s.contains({3, 4}) << "\n";
}` },
      { lv: 'h', kind: 'predict', q: '<code>std::multimap</code> allows duplicate keys. What does this print?', id: 'containers-p7', code: String.raw`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::multimap<int, std::string> byDept{{20, "Asha"}, {10, "Meena"}, {20, "Ravi"}, {10, "John"}};
    std::cout << byDept.count(20) << "\n";
    auto [first, last] = byDept.equal_range(10);
    for (auto it = first; it != last; ++it) std::cout << it->second << "\n";
}` }
    ] },

  { id: 'algorithms', title: 'Iterators and standard algorithms',
    plain: "An iterator is a position in a container. Standard algorithms such as <code>sort</code>, <code>find_if</code>, <code>count_if</code>, <code>transform</code> and <code>accumulate</code> work on any range of iterators, so you rarely need to write raw loops for common tasks.",
    think: "Iterators are a bookmark you can move through any book. Algorithms are skilled readers: hand them two bookmarks (start and end) and they will sort, search or count everything between them.",
    syntax: String.raw`#include <algorithm>
#include <numeric>

std::sort(v.begin(), v.end());
auto it = std::find_if(v.begin(), v.end(), [](int x) { return x > 10; });
int n = std::count_if(v.begin(), v.end(), pred);
int total = std::accumulate(v.begin(), v.end(), 0);
std::transform(v.begin(), v.end(), out.begin(), f);
std::erase_if(v, pred);                    // C++20

std::ranges::sort(v);                      // C++20: pass the whole container`,
    body: `<p>If you know LINQ, most of it has an algorithm counterpart. The big difference: classic algorithms are <b>eager</b> and many work in place, while LINQ is lazy. For lazy pipelines see the ranges topic.</p>
<div class="tbl-wrap"><table class="t"><tr><th>LINQ</th><th>&lt;algorithm&gt; / &lt;numeric&gt;</th></tr>
<tr><td><code>OrderBy</code></td><td><code>std::sort</code>, <code>std::stable_sort</code></td></tr>
<tr><td><code>FirstOrDefault(pred)</code></td><td><code>std::find_if</code> (returns <code>end()</code> if not found)</td></tr>
<tr><td><code>Count(pred)</code></td><td><code>std::count_if</code></td></tr>
<tr><td><code>Any</code> / <code>All</code></td><td><code>std::any_of</code> / <code>std::all_of</code> / <code>std::none_of</code></td></tr>
<tr><td><code>Select</code></td><td><code>std::transform</code></td></tr>
<tr><td><code>Sum</code> / <code>Aggregate</code></td><td><code>std::accumulate</code>, <code>std::reduce</code></td></tr>
<tr><td><code>Max</code> / <code>Min</code></td><td><code>std::max_element</code> / <code>std::min_element</code></td></tr>
<tr><td><code>Reverse</code></td><td><code>std::reverse</code></td></tr>
<tr><td><code>Distinct</code> (on sorted data)</td><td><code>std::unique</code> + <code>erase</code></td></tr>
<tr><td><code>RemoveAll(pred)</code></td><td><code>std::erase_if</code> (C++20)</td></tr></table></div>
<p>Ranges are half-open: <code>[begin, end)</code>. <code>end()</code> points one past the last element and must never be dereferenced.</p>`,
    examples: [
      { t: 'Sort, search, count and sum', id: 'algorithms-ex1', code: String.raw`
#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<int> v{42, 7, 19, 3, 25, 11};

    std::sort(v.begin(), v.end());
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";

    auto it = std::find_if(v.begin(), v.end(), [](int x) { return x > 15; });
    if (it != v.end()) std::cout << "first > 15: " << *it << " at index " << (it - v.begin()) << "\n";

    std::cout << "odd count: " << std::count_if(v.begin(), v.end(), [](int x) { return x % 2 != 0; }) << "\n";
    std::cout << "sum: " << std::accumulate(v.begin(), v.end(), 0) << "\n";
    std::cout << "max: " << *std::max_element(v.begin(), v.end()) << "\n";
}` },
      { t: 'Sort records by a field, then by another', id: 'algorithms-ex2', code: String.raw`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

struct Emp { std::string name; int dept; int salary; };

int main() {
    std::vector<Emp> staff{{"Asha", 20, 120}, {"Ravi", 20, 85}, {"Meena", 10, 70}, {"John", 10, 55}, {"Priya", 20, 85}};

    std::sort(staff.begin(), staff.end(), [](const Emp& a, const Emp& b) {
        if (a.dept != b.dept) return a.dept < b.dept;   // dept ascending
        return a.salary > b.salary;                      // then salary descending
    });
    for (const auto& e : staff) std::cout << e.dept << " " << e.name << " " << e.salary << "\n";

    // C++20 ranges version with a projection: sort by name only
    std::ranges::sort(staff, {}, &Emp::name);
    std::cout << "by name: ";
    for (const auto& e : staff) std::cout << e.name << " ";
    std::cout << "\n";
}`, expect: '<code>std::sort</code> is not stable: Ravi and Priya tie on dept and salary, so use <code>std::stable_sort</code> if their original order must be kept.' },
      { t: 'transform, erase_if and unique', id: 'algorithms-ex3', code: String.raw`
#include <algorithm>
#include <cctype>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::string s = "Hello World";
    std::transform(s.begin(), s.end(), s.begin(), [](unsigned char c) { return static_cast<char>(std::toupper(c)); });
    std::cout << s << "\n";

    std::vector<int> v{1, 2, 3, 4, 5, 6, 7, 8};
    auto removed = std::erase_if(v, [](int x) { return x % 3 == 0; });
    std::cout << "removed " << removed << ":";
    for (int x : v) std::cout << " " << x;
    std::cout << "\n";

    std::vector<int> d{1, 1, 2, 2, 2, 3, 1};
    d.erase(std::unique(d.begin(), d.end()), d.end());   // removes adjacent repeats only
    for (int x : d) std::cout << x << " ";
    std::cout << "\n";
}` },
      { t: 'Binary search on sorted data', id: 'algorithms-ex4', code: String.raw`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{10, 20, 20, 20, 30, 40};
    std::cout << std::boolalpha << std::binary_search(v.begin(), v.end(), 30) << "\n";
    auto lo = std::lower_bound(v.begin(), v.end(), 20);
    auto hi = std::upper_bound(v.begin(), v.end(), 20);
    std::cout << "20 appears " << (hi - lo) << " times, starting at index " << (lo - v.begin()) << "\n";
    auto pos = std::lower_bound(v.begin(), v.end(), 25);
    std::cout << "25 would go before " << *pos << "\n";
}` }
    ],
    warn: ["<code>std::remove</code> and <code>std::unique</code> do not shrink the container; they shuffle kept elements to the front and return the new logical end. Follow them with <code>erase</code>, or use C++20 <code>std::erase_if</code>.",
      "Passing iterators from two different containers (<code>std::sort(a.begin(), b.end())</code>) compiles and is undefined behaviour. The ranges versions (<code>std::ranges::sort(a)</code>) make this mistake impossible."],
    tips: ["Prefer an algorithm with a good name over a raw loop: <code>std::any_of(...)</code> says what you mean in one line and cannot have an off-by-one error."],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'algorithms-p1', code: String.raw`
#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<int> v{5, 2, 8, 1};
    std::sort(v.begin(), v.end());
    std::cout << v.front() << " " << v.back() << "\n";
    std::cout << std::accumulate(v.begin(), v.end(), 100) << "\n";
    std::reverse(v.begin(), v.end());
    std::cout << v[0] << v[1] << v[2] << v[3] << "\n";
}` },
      { lv: 'e', kind: 'write', q: 'Given <code>{3, 8, 12, 5, 20}</code>, use <code>std::count_if</code> to count values greater than 6 and <code>std::any_of</code> to check for a value over 15. Print <code>3</code> and <code>true</code> on two lines.', id: 'algorithms-p2', code: String.raw`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{3, 8, 12, 5, 20};
    std::cout << std::count_if(v.begin(), v.end(), [](int x) { return x > 6; }) << "\n";
    std::cout << std::boolalpha << std::any_of(v.begin(), v.end(), [](int x) { return x > 15; }) << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Sort the strings <code>{"kiwi", "fig", "banana", "apple", "date"}</code> by length, and alphabetically when lengths are equal. Print them on one line separated by spaces: <code>fig date kiwi apple banana</code>.', id: 'algorithms-p3', code: String.raw`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> v{"kiwi", "fig", "banana", "apple", "date"};
    std::sort(v.begin(), v.end(), [](const std::string& a, const std::string& b) {
        if (a.size() != b.size()) return a.size() < b.size();
        return a < b;
    });
    for (std::size_t i = 0; i < v.size(); ++i) std::cout << (i ? " " : "") << v[i];
    std::cout << "\n";
}` },
      { lv: 'i', kind: 'predict', q: '<code>std::remove</code> without <code>erase</code>. What does this print?', id: 'algorithms-p4', code: String.raw`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{1, 0, 2, 0, 3};
    auto newEnd = std::remove(v.begin(), v.end(), 0);
    std::cout << "size " << v.size() << "\n";
    std::cout << "kept " << (newEnd - v.begin()) << "\n";
    v.erase(newEnd, v.end());
    for (int x : v) std::cout << x;
    std::cout << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Given prices <code>{19.99, 5.25, 100.0, 42.5}</code>, use <code>std::transform</code> to build a new vector with 10% added, then <code>std::accumulate</code> to total it. Print the total with two decimals: <code>184.51</code>.', hint: 'Use <code>std::back_inserter(out)</code> as the output iterator, and start <code>accumulate</code> at <code>0.0</code> (not <code>0</code>, which would sum as int).', id: 'algorithms-p5', code: String.raw`
#include <algorithm>
#include <format>
#include <iostream>
#include <iterator>
#include <numeric>
#include <vector>

int main() {
    std::vector<double> prices{19.99, 5.25, 100.0, 42.5};
    std::vector<double> withTax;
    std::transform(prices.begin(), prices.end(), std::back_inserter(withTax), [](double p) { return p * 1.1; });
    double total = std::accumulate(withTax.begin(), withTax.end(), 0.0);
    std::cout << std::format("{:.2f}\n", total);
}` },
      { lv: 'a', kind: 'predict', q: 'A classic accumulate trap. What does this print?', id: 'algorithms-p6', code: String.raw`
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<int> v{1, 2};
    int n = static_cast<int>(v.size());
    double a = std::accumulate(v.begin(), v.end(), 0) / n;
    double b = std::accumulate(v.begin(), v.end(), 0.0) / n;
    std::cout << a << " " << b << "\n";
}` },
      { lv: 'h', kind: 'write', q: 'Find the top 3 scores without fully sorting: use <code>std::partial_sort</code> with <code>std::greater&lt;&gt;()</code> on <code>{55, 90, 72, 88, 61, 99, 70}</code> and print the first three: <code>99 90 88</code>.', id: 'algorithms-p7', code: String.raw`
#include <algorithm>
#include <functional>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{55, 90, 72, 88, 61, 99, 70};
    std::partial_sort(v.begin(), v.begin() + 3, v.end(), std::greater<>());
    std::cout << v[0] << " " << v[1] << " " << v[2] << "\n";
}` },
      { lv: 'h', kind: 'think', q: 'Why does <code>std::sort</code> need random-access iterators, so it cannot sort a <code>std::list</code>?', answer: '<code>std::sort</code> (an introsort) jumps to arbitrary positions, for example to pick a pivot in the middle, which needs O(1) <code>it + n</code>. A <code>std::list</code> only has bidirectional iterators, where reaching the middle takes O(n) steps. That is why <code>std::list</code> has its own <code>list.sort()</code> member, a merge sort that relinks nodes.' }
    ] },

  { id: 'lambdas', title: 'Lambdas and captures',
    plain: "A lambda is an unnamed function you write inline, usually to pass to an algorithm. The capture list in <code>[ ]</code> says which outside variables the lambda can use, and whether it gets its own copy or a reference.",
    think: "A lambda is a sticky note with instructions you hand to someone. The capture list is what you clip to the note: a photocopy of a value (<code>[x]</code>) or a pointer to the original on your desk (<code>[&amp;x]</code>).",
    syntax: String.raw`[capture](parameters) -> return_type { body }

[]        // captures nothing
[x]       // copy of x
[&x]      // reference to x
[=]       // copy everything used
[&]       // reference everything used
[this]    // the current object (members by reference)
[y = x * 2]          // init capture: a new variable
[p = std::move(p)]   // move something into the lambda

auto add = [](int a, int b) { return a + b; };
auto print = [](const auto& x) { std::cout << x; };   // generic lambda`,
    body: `<p>C# lambdas capture variables by reference automatically, and the compiler extends their lifetime. C++ makes you choose, and does <b>not</b> extend lifetimes: a lambda that captures a local by reference and outlives that local holds a dangling reference.</p>
<ul><li>Captured copies are <code>const</code> inside the lambda unless you add <code>mutable</code>.</li>
<li>Each lambda has its own unique type. Store it in <code>auto</code>, pass it to a template, or wrap it in <code>std::function&lt;R(Args...)&gt;</code> when you need one type for many lambdas (at some cost).</li>
<li>A lambda with no captures converts to a plain function pointer.</li>
<li>Prefer listing captures explicitly (<code>[&amp;total]</code>, <code>[limit]</code>) over <code>[&amp;]</code> and <code>[=]</code>, so readers can see what flows in.</li></ul>
<div class="tbl-wrap"><table class="t"><tr><th>C#</th><th>C++</th></tr>
<tr><td><code>Func&lt;int, int&gt;</code></td><td><code>std::function&lt;int(int)&gt;</code></td></tr>
<tr><td><code>Action</code></td><td><code>std::function&lt;void()&gt;</code></td></tr>
<tr><td><code>x =&gt; x * 2</code></td><td><code>[](int x) { return x * 2; }</code></td></tr></table></div>`,
    examples: [
      { t: 'Capture by value versus by reference', id: 'lambdas-ex1', code: String.raw`
#include <iostream>

int main() {
    int counter = 10;
    auto byValue = [counter] { return counter; };
    auto byRef   = [&counter] { return counter; };
    counter = 99;
    std::cout << "by value: " << byValue() << "\n";
    std::cout << "by reference: " << byRef() << "\n";
}`, expect: 'The copy was taken when the lambda was created, so it still sees 10.' },
      { t: 'Lambdas with algorithms, and a running total', id: 'lambdas-ex2', code: String.raw`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{4, 9, 16, 25, 36};
    int limit = 20;
    int total = 0;

    std::for_each(v.begin(), v.end(), [&total](int x) { total += x; });
    auto big = std::count_if(v.begin(), v.end(), [limit](int x) { return x > limit; });

    std::cout << "total " << total << ", above " << limit << ": " << big << "\n";
}` },
      { t: 'mutable, init capture and generic lambdas', id: 'lambdas-ex3', code: String.raw`
#include <iostream>
#include <memory>
#include <string>

int main() {
    auto nextId = [id = 100]() mutable { return id++; };   // the lambda owns its own counter
    std::cout << nextId() << " " << nextId() << " " << nextId() << "\n";

    auto data = std::make_unique<std::string>("owned text");
    auto show = [p = std::move(data)] { std::cout << *p << "\n"; };   // move-only capture
    show();
    std::cout << "data is " << (data ? "set" : "empty") << "\n";

    auto twice = [](const auto& x) { return x + x; };       // works for any type with +
    std::cout << twice(21) << " " << twice(std::string("ab")) << "\n";
}` },
      { t: 'std::function: one type for any callable', id: 'lambdas-ex4', code: String.raw`
#include <functional>
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, std::function<double(double, double)>> ops{
        {"add", [](double a, double b) { return a + b; }},
        {"mul", [](double a, double b) { return a * b; }},
        {"pow2", [](double a, double) { return a * a; }},
    };
    for (const auto& [name, f] : ops) std::cout << name << " -> " << f(3, 4) << "\n";
}` }
    ],
    warn: ["Capturing a local by reference in a lambda that is stored and called later (a callback, a thread, a returned function) leaves it pointing at a dead variable. Capture by value when the lambda outlives the scope.",
      "<code>[=]</code> inside a member function captures <code>this</code>, not copies of the members. If the object dies first, the lambda reads freed memory. Capture what you need explicitly, or <code>[*this]</code> for a copy of the object."],
    tips: ["Immediately invoked lambdas are handy for initializing a <code>const</code> variable with complex logic: <code>const auto mode = [&amp;] { if (...) return 1; return 2; }();</code>"],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'lambdas-p1', code: String.raw`
#include <iostream>

int main() {
    int x = 1;
    auto a = [x] { return x * 10; };
    auto b = [&x] { return x * 10; };
    x = 5;
    std::cout << a() << " " << b() << "\n";
}` },
      { lv: 'e', kind: 'write', q: 'Write a lambda <code>square</code> that returns its int argument squared, and use it to print <code>9 16 25</code> for 3, 4 and 5.', id: 'lambdas-p2', code: String.raw`
#include <iostream>

int main() {
    auto square = [](int x) { return x * x; };
    std::cout << square(3) << " " << square(4) << " " << square(5) << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Write <code>makeMultiplier(int k)</code> that returns a lambda multiplying its argument by <code>k</code>. Create <code>times3</code> and <code>times10</code> and print <code>times3(7)</code> and <code>times10(7)</code>: <code>21 70</code>.', hint: 'Return type <code>auto</code>. Capture <code>k</code> by value: by reference it would dangle once the function returns.', id: 'lambdas-p3', code: String.raw`
#include <iostream>

auto makeMultiplier(int k) {
    return [k](int x) { return x * k; };
}

int main() {
    auto times3 = makeMultiplier(3);
    auto times10 = makeMultiplier(10);
    std::cout << times3(7) << " " << times10(7) << "\n";
}` },
      { lv: 'i', kind: 'predict', q: 'A <code>mutable</code> lambda keeps its own copy. What does this print?', id: 'lambdas-p4', code: String.raw`
#include <iostream>

int main() {
    int n = 0;
    auto inc = [n]() mutable { return ++n; };
    std::cout << inc() << " " << inc() << " " << inc() << "\n";
    std::cout << n << "\n";
    auto copy = inc;
    std::cout << copy() << " " << inc() << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Store three callbacks in a <code>std::vector&lt;std::function&lt;void()&gt;&gt;</code>, created in a loop over <code>i = 1..3</code>, each printing <code>task i</code>. Call them all afterwards. Output: <code>task 1</code>, <code>task 2</code>, <code>task 3</code>.', hint: 'Capture <code>i</code> by value. Capturing the loop variable by reference would leave every callback pointing at a variable that no longer exists.', id: 'lambdas-p5', code: String.raw`
#include <functional>
#include <iostream>
#include <vector>

int main() {
    std::vector<std::function<void()>> tasks;
    for (int i = 1; i <= 3; ++i)
        tasks.push_back([i] { std::cout << "task " << i << "\n"; });
    for (const auto& t : tasks) t();
}` },
      { lv: 'a', kind: 'think', q: 'Why might you choose <code>auto</code> or a template parameter over <code>std::function</code> to hold a lambda?', answer: 'Each lambda has a unique type that the compiler knows exactly, so calls through <code>auto</code> or a template can be inlined. <code>std::function</code> erases the type: it may allocate on the heap for large captures and calls through an indirection, which blocks inlining. Use <code>std::function</code> when you need to store different callables in one variable or container.' },
      { lv: 'h', kind: 'write', q: 'Write a generic lambda <code>compose</code> that takes two functions <code>f</code> and <code>g</code> and returns a lambda computing <code>f(g(x))</code>. Use it with <code>addOne</code> and <code>doubleIt</code> to print <code>compose(addOne, doubleIt)(5)</code> and <code>compose(doubleIt, addOne)(5)</code>: <code>11 12</code>.', id: 'lambdas-p6', code: String.raw`
#include <iostream>

int main() {
    auto compose = [](auto f, auto g) {
        return [f, g](auto x) { return f(g(x)); };
    };
    auto addOne = [](int x) { return x + 1; };
    auto doubleIt = [](int x) { return x * 2; };
    std::cout << compose(addOne, doubleIt)(5) << " " << compose(doubleIt, addOne)(5) << "\n";
}` },
      { lv: 'h', kind: 'predict', q: 'A lambda that calls itself through <code>std::function</code>. What does this print?', id: 'lambdas-p7', code: String.raw`
#include <functional>
#include <iostream>

int main() {
    std::function<long long(int)> fact = [&fact](int n) -> long long {
        return n <= 1 ? 1 : n * fact(n - 1);
    };
    std::cout << fact(5) << " " << fact(10) << "\n";
}` }
    ] },

  { id: 'ranges', title: 'Ranges and views: lazy pipelines',
    plain: "C++20 ranges let you chain steps like filter, transform and take with the <code>|</code> operator. Views are lazy: nothing is computed until you loop over the result, and no temporary containers are created.",
    think: "An assembly line. Each station (filter, transform, take) handles one item at a time as it passes. Items that get rejected early never reach the later stations, and the line stops as soon as enough items are done.",
    syntax: String.raw`#include <ranges>
namespace views = std::views;

auto result = numbers
    | views::filter([](int x) { return x % 2 == 0; })
    | views::transform([](int x) { return x * x; })
    | views::take(3);

for (int x : result) { ... }        // work happens here

std::ranges::sort(v);               // range algorithms take the container
auto it = std::ranges::find(v, 42);`,
    body: `<p>This is the closest thing C++ has to LINQ method chains. The mapping is direct:</p>
<div class="tbl-wrap"><table class="t"><tr><th>LINQ</th><th>std::views</th></tr>
<tr><td><code>Where</code></td><td><code>views::filter</code></td></tr>
<tr><td><code>Select</code></td><td><code>views::transform</code></td></tr>
<tr><td><code>Take</code> / <code>Skip</code></td><td><code>views::take</code> / <code>views::drop</code></td></tr>
<tr><td><code>TakeWhile</code> / <code>SkipWhile</code></td><td><code>views::take_while</code> / <code>views::drop_while</code></td></tr>
<tr><td><code>Reverse</code></td><td><code>views::reverse</code></td></tr>
<tr><td><code>Enumerable.Range(1, 10)</code></td><td><code>views::iota(1, 11)</code></td></tr>
<tr><td><code>dictionary.Keys</code></td><td><code>views::keys</code> / <code>views::values</code></td></tr>
<tr><td><code>ToList()</code></td><td>construct a vector from the view (C++23 adds <code>std::ranges::to</code>)</td></tr></table></div>
<ul><li>A view refers to the original data; it does not copy it. Keep the source alive while you use the view.</li>
<li>Range algorithms (<code>std::ranges::sort</code>, <code>find</code>, <code>count_if</code>, <code>max</code>) take a whole container and support <b>projections</b>: <code>std::ranges::sort(people, {}, &amp;Person::age)</code>.</li></ul>`,
    examples: [
      { t: 'A filter, transform, take pipeline', id: 'ranges-ex1', code: String.raw`
#include <iostream>
#include <ranges>
#include <vector>

int main() {
    std::vector<int> numbers{1, 2, 3, 4, 5, 6, 7, 8, 9, 10};

    auto evensSquared = numbers
        | std::views::filter([](int x) { return x % 2 == 0; })
        | std::views::transform([](int x) { return x * x; })
        | std::views::take(3);

    for (int x : evensSquared) std::cout << x << " ";
    std::cout << "\n";
}` },
      { t: 'Laziness: see when each step runs', id: 'ranges-ex2', code: String.raw`
#include <iostream>
#include <ranges>
#include <vector>

int main() {
    std::vector<int> v{1, 2, 3, 4, 5, 6};
    auto pipeline = v
        | std::views::filter([](int x) { std::cout << "  check " << x << "\n"; return x % 2 == 0; })
        | std::views::take(2);

    std::cout << "pipeline built, nothing checked yet\n";
    for (int x : pipeline) std::cout << "got " << x << "\n";
}`, expect: 'Elements 5 and 6 are never checked: <code>take(2)</code> stops the loop once it has two results.' },
      { t: 'iota, reverse, keys and range algorithms', id: 'ranges-ex3', code: String.raw`
#include <algorithm>
#include <iostream>
#include <map>
#include <ranges>
#include <string>
#include <vector>

int main() {
    for (int i : std::views::iota(1, 6) | std::views::reverse) std::cout << i << " ";
    std::cout << "\n";

    std::map<std::string, int> stock{{"pen", 10}, {"book", 2}, {"lamp", 0}};
    for (const auto& name : stock | std::views::keys) std::cout << name << " ";
    std::cout << "\n";

    std::vector<int> v{7, 3, 9, 1};
    std::ranges::sort(v);
    std::cout << "sorted front " << v.front() << ", has 9: " << std::boolalpha
              << (std::ranges::find(v, 9) != v.end()) << "\n";
}` },
      { t: 'Turning a view back into a vector', id: 'ranges-ex4', code: String.raw`
#include <iostream>
#include <ranges>
#include <string>
#include <vector>

struct Person { std::string name; int age; };

int main() {
    std::vector<Person> people{{"Asha", 41}, {"Ravi", 17}, {"Meena", 35}, {"John", 15}};

    auto adults = people
        | std::views::filter([](const Person& p) { return p.age >= 18; })
        | std::views::transform(&Person::name);          // a member pointer works as a function

    std::vector<std::string> names(adults.begin(), adults.end());   // C++20 way to materialize
    std::cout << names.size() << " adults:";
    for (const auto& n : names) std::cout << " " << n;
    std::cout << "\n";
}` }
    ],
    warn: ["A view built on a temporary container dangles: <code>auto v = getVector() | views::filter(f);</code> refers to a vector that is destroyed at the end of the line. Store the container in a variable first.",
      "Do not modify the underlying container (add or remove elements) while a view over it is being used."],
    tips: ["Range algorithms are also safer than the iterator-pair versions: <code>std::ranges::sort(v)</code> cannot be given iterators from two different containers."],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'ranges-p1', code: String.raw`
#include <iostream>
#include <ranges>

int main() {
    for (int x : std::views::iota(1, 10) | std::views::filter([](int x) { return x % 3 == 0; }))
        std::cout << x << "\n";
}` },
      { lv: 'e', kind: 'write', q: 'Using <code>std::views::iota</code> and <code>std::views::transform</code>, print the cubes of 1 to 5 separated by spaces: <code>1 8 27 64 125</code>.', id: 'ranges-p2', code: String.raw`
#include <iostream>
#include <ranges>

int main() {
    bool first = true;
    for (int c : std::views::iota(1, 6) | std::views::transform([](int x) { return x * x * x; })) {
        std::cout << (first ? "" : " ") << c;
        first = false;
    }
    std::cout << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'From the words <code>{"apple", "kiwi", "banana", "fig", "cherry", "plum"}</code>, use a pipeline to skip the first word, keep words longer than 3 letters, and take two. Print them on one line: <code>kiwi banana</code>.', id: 'ranges-p3', code: String.raw`
#include <iostream>
#include <ranges>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> words{"apple", "kiwi", "banana", "fig", "cherry", "plum"};
    auto r = words
        | std::views::drop(1)
        | std::views::filter([](const std::string& w) { return w.size() > 3; })
        | std::views::take(2);
    bool first = true;
    for (const auto& w : r) { std::cout << (first ? "" : " ") << w; first = false; }
    std::cout << "\n";
}` },
      { lv: 'i', kind: 'predict', q: '<code>take_while</code> stops at the first failure. What does this print?', id: 'ranges-p4', code: String.raw`
#include <iostream>
#include <ranges>
#include <vector>

int main() {
    std::vector<int> v{2, 4, 6, 7, 8, 10};
    for (int x : v | std::views::take_while([](int x) { return x % 2 == 0; })) std::cout << x << " ";
    std::cout << "| ";
    for (int x : v | std::views::drop_while([](int x) { return x % 2 == 0; })) std::cout << x << " ";
    std::cout << "end\n";
}` },
      { lv: 'a', kind: 'write', q: 'Given <code>struct Item { std::string name; double price; };</code> and the items pen 1.5, bag 24.0, book 12.0, lamp 30.0, use <code>std::ranges::sort</code> with a projection on <code>&amp;Item::price</code> (descending, using <code>std::ranges::greater{}</code>) and print the names: <code>lamp bag book pen</code>.', id: 'ranges-p5', code: String.raw`
#include <algorithm>
#include <functional>
#include <iostream>
#include <string>
#include <vector>

struct Item { std::string name; double price; };

int main() {
    std::vector<Item> items{{"pen", 1.5}, {"bag", 24.0}, {"book", 12.0}, {"lamp", 30.0}};
    std::ranges::sort(items, std::ranges::greater{}, &Item::price);
    for (std::size_t i = 0; i < items.size(); ++i) std::cout << (i ? " " : "") << items[i].name;
    std::cout << "\n";
}` },
      { lv: 'a', kind: 'think', q: 'Why is <code>auto r = makeVector() | std::views::filter(pred);</code> dangerous, and how do you fix it?', answer: 'A view does not own its data; it refers to the source. <code>makeVector()</code> returns a temporary that is destroyed at the end of the full expression, so <code>r</code> would refer to freed memory. Store the vector in a named variable first (<code>auto v = makeVector(); auto r = v | ...;</code>). In many such cases the library makes it a compile error instead (a "borrowed range" check), but not all.' },
      { lv: 'h', kind: 'predict', q: 'Count how many times the transform runs. What does this print?', id: 'ranges-p7', code: String.raw`
#include <iostream>
#include <ranges>
#include <vector>

int main() {
    int calls = 0;
    std::vector<int> v{1, 2, 3, 4, 5, 6, 7, 8};
    auto r = v
        | std::views::transform([&calls](int x) { ++calls; return x * 10; })
        | std::views::filter([](int x) { return x > 25; })
        | std::views::take(2);
    for (int x : r) std::cout << x << " ";
    std::cout << "| calls " << calls << "\n";
}` },
      { lv: 'h', kind: 'write', q: 'Use <code>std::views::iota</code> to find the first 5 numbers from 1 upward that are divisible by both 3 and 4, then sum them with a range-for. Print the numbers and then <code>sum 180</code>. Output: <code>12 24 36 48 60</code> then <code>sum 180</code>.', hint: '<code>std::views::iota(1)</code> with one argument is infinite; <code>take(5)</code> makes it finite.', id: 'ranges-p8', code: String.raw`
#include <iostream>
#include <ranges>

int main() {
    auto r = std::views::iota(1)
        | std::views::filter([](int x) { return x % 3 == 0 && x % 4 == 0; })
        | std::views::take(5);
    int sum = 0;
    bool first = true;
    for (int x : r) { std::cout << (first ? "" : " ") << x; first = false; sum += x; }
    std::cout << "\nsum " << sum << "\n";
}` }
    ] }
 ]},
 { name: 'Modern vocabulary types', topics: [
  { id: 'optional-variant', title: 'optional, variant and any',
    plain: "<code>std::optional&lt;T&gt;</code> holds either a T or nothing, so a function can say \"maybe no result\" without magic values like -1. <code>std::variant&lt;A, B, C&gt;</code> holds exactly one of several types, and <code>std::visit</code> runs the right code for whichever it holds.",
    think: "An <code>optional</code> is a parcel locker that is either empty or has your parcel. A <code>variant</code> is a box that holds exactly one of a few allowed things, with a label saying which one is inside.",
    syntax: String.raw`#include <optional>
#include <variant>

std::optional<int> findId(const std::string& name);
if (auto id = findId("Asha")) use(*id);      // test, then *id
int x = findId("Zed").value_or(-1);

std::variant<int, double, std::string> v = 3.5;
std::visit([](const auto& x) { std::cout << x; }, v);
if (auto p = std::get_if<std::string>(&v)) { /* it is a string */ }`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>C#</th><th>C++</th></tr>
<tr><td><code>int?</code> / <code>Nullable&lt;int&gt;</code></td><td><code>std::optional&lt;int&gt;</code></td></tr>
<tr><td><code>x ?? -1</code></td><td><code>x.value_or(-1)</code></td></tr>
<tr><td><code>x.HasValue</code> / <code>x.Value</code></td><td><code>x.has_value()</code> or <code>if (x)</code> / <code>*x</code> or <code>x.value()</code></td></tr>
<tr><td><code>null</code></td><td><code>std::nullopt</code></td></tr>
<tr><td>Discriminated union via class hierarchy + <code>switch</code> pattern matching</td><td><code>std::variant</code> + <code>std::visit</code></td></tr>
<tr><td><code>object</code></td><td><code>std::any</code> (rarely the right choice)</td></tr></table></div>
<ul><li><code>optional</code> stores the value inline: no heap allocation, unlike a pointer used as "maybe".</li>
<li><code>*opt</code> on an empty optional is undefined behaviour; <code>opt.value()</code> throws <code>std::bad_optional_access</code> instead.</li>
<li>A <code>variant</code> is a closed set of types known at compile time. <code>std::visit</code> with a generic lambda or an "overloaded" set of lambdas handles every case, and the compiler complains if one is missing.</li>
<li><code>std::get&lt;T&gt;(v)</code> throws <code>std::bad_variant_access</code> if the variant holds something else; <code>std::get_if</code> returns a null pointer instead.</li></ul>`,
    examples: [
      { t: 'optional for a lookup that may fail', id: 'optional-variant-ex1', code: String.raw`
#include <iostream>
#include <map>
#include <optional>
#include <string>

std::optional<int> findSalary(const std::map<std::string, int>& db, const std::string& name) {
    if (auto it = db.find(name); it != db.end()) return it->second;
    return std::nullopt;
}

int main() {
    std::map<std::string, int> db{{"Asha", 120000}, {"Ravi", 85000}};

    if (auto s = findSalary(db, "Asha")) std::cout << "Asha earns " << *s << "\n";
    std::cout << "Zed earns " << findSalary(db, "Zed").value_or(0) << "\n";

    try { std::cout << findSalary(db, "Zed").value(); }
    catch (const std::bad_optional_access&) { std::cout << "value() on empty optional throws\n"; }
}` },
      { t: 'variant and visit: one value, several possible types', id: 'optional-variant-ex2', code: String.raw`
#include <iostream>
#include <string>
#include <variant>
#include <vector>

using Cell = std::variant<int, double, std::string>;

int main() {
    std::vector<Cell> row{42, 3.75, std::string("Asha")};
    for (const auto& c : row) {
        std::visit([](const auto& x) { std::cout << "[" << x << "] "; }, c);
    }
    std::cout << "\n";

    Cell c = std::string("text");
    std::cout << "holds index " << c.index() << "\n";
    if (const auto* s = std::get_if<std::string>(&c)) std::cout << "it is the string " << *s << "\n";
    c = 7;
    std::cout << "now holds int? " << std::boolalpha << std::holds_alternative<int>(c) << "\n";
}` },
      { t: 'The overloaded-lambdas pattern: a type-safe switch', id: 'optional-variant-ex3', code: String.raw`
#include <format>
#include <iostream>
#include <string>
#include <variant>
#include <vector>

template <class... Fs> struct overloaded : Fs... { using Fs::operator()...; };

struct Circle { double r; };
struct Rect   { double w, h; };
struct Tri    { double b, h; };
using Shape = std::variant<Circle, Rect, Tri>;

double area(const Shape& s) {
    return std::visit(overloaded{
        [](const Circle& c) { return 3.14159 * c.r * c.r; },
        [](const Rect& r)   { return r.w * r.h; },
        [](const Tri& t)    { return 0.5 * t.b * t.h; },
    }, s);
}

int main() {
    std::vector<Shape> shapes{Circle{1}, Rect{2, 3}, Tri{4, 5}};
    for (const auto& s : shapes) std::cout << std::format("{:.2f}\n", area(s));
}`, expect: 'If you add a new shape to the variant and forget its lambda, the code no longer compiles. That is the point.' }
    ],
    warn: ["<code>*opt</code> on an empty optional does not throw; it is undefined behaviour. Check first, or use <code>value()</code> / <code>value_or()</code>.",
      "<code>std::optional&lt;bool&gt;</code> is confusing: <code>if (opt)</code> tests whether it has a value, not whether the value is true."],
    tips: ["Return <code>std::optional</code> instead of using output parameters plus a bool, or sentinel values like -1 and empty strings."],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'optional-variant-p1', code: String.raw`
#include <iostream>
#include <optional>

std::optional<int> half(int x) {
    if (x % 2 != 0) return std::nullopt;
    return x / 2;
}

int main() {
    std::cout << half(10).value_or(-1) << "\n";
    std::cout << half(7).value_or(-1) << "\n";
    std::cout << std::boolalpha << half(4).has_value() << "\n";
}` },
      { lv: 'e', kind: 'write', q: 'Write <code>std::optional&lt;double&gt; safeDivide(double a, double b)</code> that returns nothing when <code>b</code> is 0. Print the result of <code>safeDivide(10, 4)</code> and, for <code>safeDivide(1, 0)</code>, print <code>cannot divide</code>. Output: <code>2.5</code>, <code>cannot divide</code>.', id: 'optional-variant-p2', code: String.raw`
#include <iostream>
#include <optional>

std::optional<double> safeDivide(double a, double b) {
    if (b == 0) return std::nullopt;
    return a / b;
}

int main() {
    for (auto [a, b] : {std::pair{10.0, 4.0}, std::pair{1.0, 0.0}}) {
        if (auto r = safeDivide(a, b)) std::cout << *r << "\n";
        else std::cout << "cannot divide\n";
    }
}` },
      { lv: 'i', kind: 'write', q: 'Write <code>std::optional&lt;int&gt; parseInt(const std::string&amp; s)</code> using <code>std::from_chars</code> (from &lt;charconv&gt;) that succeeds only if the whole string is a number. Print results for <code>"42"</code>, <code>"4x2"</code> and <code>""</code>: <code>42</code>, <code>invalid</code>, <code>invalid</code>.', hint: '<code>auto [ptr, ec] = std::from_chars(s.data(), s.data() + s.size(), value);</code> succeeds when <code>ec == std::errc{}</code> and <code>ptr</code> reached the end.', id: 'optional-variant-p3', code: String.raw`
#include <charconv>
#include <iostream>
#include <optional>
#include <string>

std::optional<int> parseInt(const std::string& s) {
    int value = 0;
    auto [ptr, ec] = std::from_chars(s.data(), s.data() + s.size(), value);
    if (ec != std::errc{} || ptr != s.data() + s.size()) return std::nullopt;
    return value;
}

int main() {
    for (std::string s : {"42", "4x2", ""}) {
        if (auto v = parseInt(s)) std::cout << *v << "\n";
        else std::cout << "invalid\n";
    }
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'optional-variant-p4', code: String.raw`
#include <iostream>
#include <string>
#include <variant>

int main() {
    std::variant<int, std::string> v = 5;
    std::cout << v.index() << "\n";
    v = "hello";
    std::cout << v.index() << " " << std::get<std::string>(v) << "\n";
    std::cout << std::boolalpha << std::holds_alternative<int>(v) << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Model a payment as <code>std::variant&lt;Cash, Card, Upi&gt;</code> with <code>struct Cash { double amount; }</code>, <code>struct Card { std::string last4; double amount; }</code>, <code>struct Upi { std::string id; double amount; }</code>. Use <code>std::visit</code> with overloaded lambdas to print one line per payment for a vector holding Cash 50, Card "4242" 120.5, Upi "asha@bank" 75. Output: <code>cash 50.00</code>, <code>card ****4242 120.50</code>, <code>upi asha@bank 75.00</code>.', id: 'optional-variant-p5', code: String.raw`
#include <format>
#include <iostream>
#include <string>
#include <variant>
#include <vector>

template <class... Fs> struct overloaded : Fs... { using Fs::operator()...; };

struct Cash { double amount; };
struct Card { std::string last4; double amount; };
struct Upi  { std::string id; double amount; };
using Payment = std::variant<Cash, Card, Upi>;

int main() {
    std::vector<Payment> ps{Cash{50}, Card{"4242", 120.5}, Upi{"asha@bank", 75}};
    for (const auto& p : ps) {
        std::visit(overloaded{
            [](const Cash& c) { std::cout << std::format("cash {:.2f}\n", c.amount); },
            [](const Card& c) { std::cout << std::format("card ****{} {:.2f}\n", c.last4, c.amount); },
            [](const Upi& u)  { std::cout << std::format("upi {} {:.2f}\n", u.id, u.amount); },
        }, p);
    }
}` },
      { lv: 'a', kind: 'think', q: 'When is a <code>std::variant</code> a better choice than a base class with virtual functions?', answer: 'When the set of types is closed and known up front, and the set of operations keeps growing. Variants need no heap allocation or pointers, are copyable values, and <code>std::visit</code> makes the compiler check that every case is handled. A virtual hierarchy is better when new types are added often (plugins, extensions) and the operations are fixed.' },
      { lv: 'h', kind: 'predict', q: 'Visit with a generic lambda and <code>if constexpr</code>. What does this print?', id: 'optional-variant-p7', code: String.raw`
#include <iostream>
#include <string>
#include <type_traits>
#include <variant>
#include <vector>

int main() {
    std::vector<std::variant<int, double, std::string>> vals{1, 2.5, std::string("x"), 4};
    double total = 0;
    int skipped = 0;
    for (const auto& v : vals) {
        std::visit([&](const auto& x) {
            using T = std::decay_t<decltype(x)>;
            if constexpr (std::is_arithmetic_v<T>) total += x;
            else ++skipped;
        }, v);
    }
    std::cout << total << " " << skipped << "\n";
}` }
    ] },

  { id: 'string-view-span', title: 'string_view and span: borrowing without copying',
    plain: "<code>std::string_view</code> is a read-only window onto characters owned by someone else. <code>std::span&lt;T&gt;</code> is the same idea for a run of elements in an array or vector. Both let a function accept many kinds of input cheaply, but neither owns its data.",
    think: "A <code>string_view</code> is a magnifying glass over a page in someone else's book. It is light and fast to move around, but if they close the book and take it away, you are looking at nothing.",
    syntax: String.raw`#include <string_view>
#include <span>

void log(std::string_view msg);          // accepts "literal", std::string, substrings
log("hello");
log(someString);
std::string_view word = sv.substr(0, 5); // no allocation

void scale(std::span<double> values);     // accepts vector, array, C array
void print(std::span<const int> values);  // read-only`,
    body: `<ul><li>Taking <code>const std::string&amp;</code> forces callers that have a <code>const char*</code> to build a temporary <code>std::string</code> (an allocation). <code>std::string_view</code> accepts both for free.</li>
<li><code>string_view::substr</code> creates a new view, not a new string. Parsing with views can avoid almost all allocations.</li>
<li>A <code>string_view</code> is not guaranteed to be null-terminated. Do not pass <code>sv.data()</code> to C functions that expect a C string.</li>
<li><code>std::span&lt;T&gt;</code> replaces the old <code>(T* ptr, size_t count)</code> pair. In C# terms it is very close to <code>Span&lt;T&gt;</code> and <code>ReadOnlySpan&lt;T&gt;</code>, but without the compiler's ref-struct lifetime checks.</li></ul>
<h2>The one rule</h2><p>Use views as <b>function parameters</b> and short-lived locals. Be very careful storing them in members or returning them: whatever they point at must outlive them.</p>`,
    examples: [
      { t: 'One function, many kinds of string', id: 'string-view-span-ex1', code: String.raw`
#include <iostream>
#include <string>
#include <string_view>

std::size_t countVowels(std::string_view s) {
    std::size_t n = 0;
    for (char c : s)
        if (std::string_view("aeiouAEIOU").find(c) != std::string_view::npos) ++n;
    return n;
}

int main() {
    std::string owned = "Engineering";
    std::cout << countVowels("hello world") << "\n";     // literal: no std::string created
    std::cout << countVowels(owned) << "\n";             // std::string
    std::cout << countVowels(std::string_view(owned).substr(0, 5)) << "\n";   // "Engin", no copy
}` },
      { t: 'Splitting text into views', id: 'string-view-span-ex2', code: String.raw`
#include <iostream>
#include <string_view>
#include <vector>

std::vector<std::string_view> split(std::string_view text, char sep) {
    std::vector<std::string_view> parts;
    while (true) {
        auto pos = text.find(sep);
        parts.push_back(text.substr(0, pos));
        if (pos == std::string_view::npos) break;
        text.remove_prefix(pos + 1);
    }
    return parts;
}

int main() {
    const char* line = "id,name,dept,salary";   // lives for the whole program
    for (auto field : split(line, ',')) std::cout << "[" << field << "]\n";
}`, expect: 'The returned views point into <code>line</code>. That is safe here because the literal lives forever.' },
      { t: 'span: one function for vector, array and C array', id: 'string-view-span-ex3', code: String.raw`
#include <array>
#include <iostream>
#include <span>
#include <vector>

double average(std::span<const double> values) {
    double sum = 0;
    for (double v : values) sum += v;
    return values.empty() ? 0 : sum / values.size();
}

void doubleAll(std::span<double> values) {
    for (double& v : values) v *= 2;
}

int main() {
    std::vector<double> v{1, 2, 3, 4};
    std::array<double, 3> a{10, 20, 30};
    double c[] = {5, 7};

    std::cout << average(v) << " " << average(a) << " " << average(c) << "\n";
    doubleAll(std::span(v).subspan(2));       // only the last two elements
    for (double x : v) std::cout << x << " ";
    std::cout << "\n";
}` },
      { t: 'The dangling view (do not run this)', src: String.raw`std::string_view firstWord() {
    std::string s = "hello world";
    return std::string_view(s).substr(0, 5);   // s is destroyed when the function returns
}

std::string_view bad = std::string("temp");   // the temporary dies at the semicolon
std::cout << bad;                              // undefined behaviour: reads freed memory`, label: 'Dangling views' }
    ],
    warn: ["Never return a <code>string_view</code> or <code>span</code> into a local variable, and never initialize one from a temporary <code>std::string</code>. The code compiles and reads freed memory.",
      "Adding to a vector can reallocate it, which invalidates any <code>span</code> (and pointer or iterator) into it."],
    tips: ["A good default for read-only string parameters is <code>std::string_view</code>. If the function needs to keep a copy, take <code>std::string</code> by value and move it into place."],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'string-view-span-p1', code: String.raw`
#include <iostream>
#include <string_view>

int main() {
    std::string_view s = "performance";
    std::cout << s.size() << "\n";
    std::cout << s.substr(0, 7) << "\n";
    std::cout << s.substr(7) << "\n";
    std::cout << (s.starts_with("perf") ? "yes" : "no") << "\n";
}` },
      { lv: 'e', kind: 'write', q: 'Write <code>bool isPalindrome(std::string_view s)</code> and print <code>true</code> for <code>"level"</code> and <code>false</code> for <code>"levels"</code> on two lines.', id: 'string-view-span-p2', code: String.raw`
#include <iostream>
#include <string_view>

bool isPalindrome(std::string_view s) {
    for (std::size_t i = 0, j = s.size(); i < j; ++i) {
        --j;
        if (s[i] != s[j]) return false;
    }
    return true;
}

int main() {
    std::cout << std::boolalpha << isPalindrome("level") << "\n" << isPalindrome("levels") << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Write <code>int sum(std::span&lt;const int&gt; v)</code>. Call it with a <code>std::vector&lt;int&gt;{1,2,3}</code>, a <code>std::array&lt;int,2&gt;{10,20}</code> and the first two elements of <code>int raw[] = {5, 6, 7}</code>. Output: <code>6</code>, <code>30</code>, <code>11</code>.', id: 'string-view-span-p3', code: String.raw`
#include <array>
#include <iostream>
#include <span>
#include <vector>

int sum(std::span<const int> v) {
    int s = 0;
    for (int x : v) s += x;
    return s;
}

int main() {
    std::vector<int> a{1, 2, 3};
    std::array<int, 2> b{10, 20};
    int raw[] = {5, 6, 7};
    std::cout << sum(a) << "\n" << sum(b) << "\n" << sum(std::span(raw).first(2)) << "\n";
}` },
      { lv: 'i', kind: 'predict', q: '<code>remove_prefix</code> and <code>remove_suffix</code> shrink the view, not the string. What does this print?', id: 'string-view-span-p4', code: String.raw`
#include <iostream>
#include <string>
#include <string_view>

int main() {
    std::string s = "[[config]]";
    std::string_view v = s;
    v.remove_prefix(2);
    v.remove_suffix(2);
    std::cout << v << "\n";
    std::cout << s << "\n";
    std::cout << v.size() << " " << s.size() << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Write <code>std::string_view trim(std::string_view s)</code> that removes leading and trailing spaces. Print <code>[</code>, the trimmed text, <code>]</code> for <code>"   total: 42  "</code>: <code>[total: 42]</code>.', hint: 'Use <code>find_first_not_of(\' \')</code> and <code>find_last_not_of(\' \')</code>; handle a string of only spaces.', id: 'string-view-span-p5', code: String.raw`
#include <iostream>
#include <string_view>

std::string_view trim(std::string_view s) {
    auto b = s.find_first_not_of(' ');
    if (b == std::string_view::npos) return {};
    auto e = s.find_last_not_of(' ');
    return s.substr(b, e - b + 1);
}

int main() {
    std::cout << "[" << trim("   total: 42  ") << "]\n";
}` },
      { lv: 'a', kind: 'think', q: 'A class stores a <code>std::string_view name_</code> member set from its constructor argument. What can go wrong?', answer: 'The class does not own the characters. If the caller passed a temporary <code>std::string</code> or a string that is later changed or destroyed, <code>name_</code> dangles and reading it is undefined behaviour. Store a <code>std::string</code> member for data the object must keep; use <code>string_view</code> only when the lifetime of the source is guaranteed to be longer (for example string literals).' },
      { lv: 'h', kind: 'write', q: 'Parse <code>key=value</code> pairs separated by <code>;</code> from the text <code>"host=db01;port=5432;user=asha"</code> using only <code>string_view</code> operations (no <code>std::string</code> copies), and print each as <code>key -&gt; value</code>. Output: <code>host -&gt; db01</code>, <code>port -&gt; 5432</code>, <code>user -&gt; asha</code>.', id: 'string-view-span-p6', code: String.raw`
#include <iostream>
#include <string_view>

int main() {
    std::string_view text = "host=db01;port=5432;user=asha";
    while (!text.empty()) {
        auto end = text.find(';');
        std::string_view pair = text.substr(0, end);
        auto eq = pair.find('=');
        std::cout << pair.substr(0, eq) << " -> " << pair.substr(eq + 1) << "\n";
        if (end == std::string_view::npos) break;
        text.remove_prefix(end + 1);
    }
}` },
      { lv: 'h', kind: 'predict', q: 'A span is a view: writes go to the original. What does this print?', id: 'string-view-span-p7', code: String.raw`
#include <iostream>
#include <span>
#include <vector>

void zeroMiddle(std::span<int> s) {
    for (int& x : s.subspan(1, s.size() - 2)) x = 0;
}

int main() {
    std::vector<int> v{9, 8, 7, 6, 5};
    zeroMiddle(v);
    for (int x : v) std::cout << x;
    std::cout << "\n";
    std::span<int> last = std::span(v).last(2);
    last[0] = 4;
    std::cout << v[3] << "\n";
}` }
    ] },

  { id: 'constexpr', title: 'constexpr: work done at compile time',
    plain: "<code>constexpr</code> marks variables and functions that can be evaluated while the program is being compiled. The result is baked into the executable, so it costs nothing at run time. <code>static_assert</code> checks a condition at compile time and stops the build if it is false.",
    think: "Precomputing a times table before the exam instead of multiplying during it. The answers are printed on the sheet you bring in.",
    syntax: String.raw`constexpr int square(int x) { return x * x; }   // may run at compile time
consteval int must(int x) { return x * 2; }       // must run at compile time
constinit int counter = 0;                        // initialized at compile time

constexpr int kSize = square(8);                  // computed by the compiler
std::array<int, kSize> table{};                   // usable as a size
static_assert(kSize == 64, "unexpected size");`,
    body: `<ul><li>A <code>constexpr</code> <b>variable</b> must be computed at compile time. A <code>constexpr</code> <b>function</b> can run at compile time when its arguments are constants, and at run time otherwise.</li>
<li><code>consteval</code> (C++20) functions are always run by the compiler. Calling one with a run-time value is an error.</li>
<li>Since C++20, <code>constexpr</code> functions may use loops, local variables, <code>std::vector</code> and <code>std::string</code> internally, as long as nothing allocated escapes to run time.</li>
<li><code>if constexpr</code> chooses a branch at compile time (see the templates topic).</li></ul>
<div class="tbl-wrap"><table class="t"><tr><th>C#</th><th>C++</th></tr>
<tr><td><code>const int X = 5;</code></td><td><code>constexpr int X = 5;</code></td></tr>
<tr><td><code>static readonly</code> computed once at startup</td><td><code>constexpr</code> computed by the compiler, or <code>const</code> at run time</td></tr>
<tr><td><code>Debug.Assert</code> (run time)</td><td><code>static_assert</code> (compile time) / <code>assert</code> (run time)</td></tr></table></div>`,
    examples: [
      { t: 'A constexpr function used at compile time and at run time', id: 'constexpr-ex1', stdin: '15', code: String.raw`
#include <array>
#include <iostream>

constexpr long long factorial(int n) {
    long long r = 1;
    for (int i = 2; i <= n; ++i) r *= i;
    return r;
}

int main() {
    constexpr long long f10 = factorial(10);          // computed by the compiler
    static_assert(f10 == 3628800);
    std::array<int, factorial(4)> slots{};             // 24, a compile-time size
    std::cout << f10 << " " << slots.size() << "\n";

    int n = 0;
    std::cin >> n;
    std::cout << factorial(n) << "\n";                 // same function, at run time
}`, expect: 'The program reads <code>15</code> from input, so the last line is computed at run time.' },
      { t: 'A lookup table built by the compiler', id: 'constexpr-ex2', code: String.raw`
#include <array>
#include <iostream>

constexpr std::array<int, 10> makeSquares() {
    std::array<int, 10> t{};
    for (int i = 0; i < 10; ++i) t[i] = i * i;
    return t;
}

constexpr auto kSquares = makeSquares();
static_assert(kSquares[9] == 81);

int main() {
    for (int s : kSquares) std::cout << s << " ";
    std::cout << "\n";
}` },
      { t: 'static_assert stops a bad build', id: 'constexpr-ex3-cerr', code: String.raw`
#include <cstdint>

struct Header {
    std::uint32_t magic;
    std::uint16_t version;
    std::uint16_t flags;
    std::uint64_t length;
};

static_assert(sizeof(Header) == 12, "Header must be 12 bytes to match the file format");

int main() {}`, expect: 'The struct is really 16 bytes. The build fails with your message instead of writing corrupt files at run time.' }
    ],
    warn: ["<code>constexpr</code> on a function is permission, not a promise: if you call it with run-time values it just runs at run time. Use <code>consteval</code> or assign the result to a <code>constexpr</code> variable when you need a guarantee."],
    tips: ["Use <code>static_assert</code> to lock down assumptions your code relies on: struct sizes for binary formats, enum counts that must match a table, or that a template parameter is not zero."],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'constexpr-p1', code: String.raw`
#include <iostream>

constexpr int cube(int x) { return x * x * x; }
constexpr int kLimit = cube(3) + 1;

int main() {
    int arr[kLimit] = {};
    std::cout << kLimit << " " << sizeof(arr) / sizeof(arr[0]) << "\n";
}` },
      { lv: 'e', kind: 'write', q: 'Write <code>constexpr int fib(int n)</code> using a loop. Store <code>fib(20)</code> in a <code>constexpr</code> variable, check it with <code>static_assert(f == 6765)</code>, and print it: <code>6765</code>.', id: 'constexpr-p2', code: String.raw`
#include <iostream>

constexpr int fib(int n) {
    int a = 0, b = 1;
    for (int i = 0; i < n; ++i) { int t = a + b; a = b; b = t; }
    return a;
}

int main() {
    constexpr int f = fib(20);
    static_assert(f == 6765);
    std::cout << f << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Write a <code>constexpr bool isPrime(int n)</code>. Use <code>static_assert</code> to check that 97 is prime and 91 is not, then print all primes below 30 on one line: <code>2 3 5 7 11 13 17 19 23 29</code>.', id: 'constexpr-p3', code: String.raw`
#include <iostream>

constexpr bool isPrime(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; ++d)
        if (n % d == 0) return false;
    return true;
}

static_assert(isPrime(97));
static_assert(!isPrime(91));

int main() {
    bool first = true;
    for (int i = 2; i < 30; ++i)
        if (isPrime(i)) { std::cout << (first ? "" : " ") << i; first = false; }
    std::cout << "\n";
}` },
      { lv: 'i', kind: 'think', q: 'What is the difference between <code>const</code> and <code>constexpr</code> for a variable?', answer: '<code>const</code> means "cannot be changed after initialization"; the value may come from run time (<code>const int n = readInput();</code>). <code>constexpr</code> means the value must be known at compile time, so it can be used as an array size, template argument or in <code>static_assert</code>. Every <code>constexpr</code> variable is also <code>const</code>.' },
      { lv: 'a', kind: 'write', q: 'Build a <code>constexpr std::array&lt;char, 26&gt;</code> holding the alphabet rotated by 3 (a Caesar cipher table: index 0 maps to <code>d</code>) using a constexpr function. Use it to encode the word <code>hello</code> and print <code>khoor</code>.', id: 'constexpr-p4', code: String.raw`
#include <array>
#include <iostream>
#include <string>

constexpr std::array<char, 26> makeShift(int k) {
    std::array<char, 26> t{};
    for (int i = 0; i < 26; ++i) t[i] = static_cast<char>('a' + (i + k) % 26);
    return t;
}

constexpr auto kTable = makeShift(3);
static_assert(kTable[0] == 'd');

int main() {
    std::string word = "hello";
    for (char& c : word) c = kTable[c - 'a'];
    std::cout << word << "\n";
}` },
      { lv: 'a', kind: 'predict', q: 'One function, used in both worlds. What does this print with input <code>5</code>?', id: 'constexpr-p5', stdin: '5', code: String.raw`
#include <iostream>

constexpr int sumTo(int n) {
    int s = 0;
    for (int i = 1; i <= n; ++i) s += i;
    return s;
}

int main() {
    constexpr int atCompile = sumTo(100);
    int n;
    std::cin >> n;
    int atRun = sumTo(n);
    std::cout << atCompile << " " << atRun << "\n";
}` },
      { lv: 'h', kind: 'write', q: 'Write a <code>consteval</code> function <code>hashName(std::string_view s)</code> computing a simple FNV-1a style hash: start with <code>2166136261u</code>, and for each char do <code>h ^= c; h *= 16777619u;</code> (all <code>std::uint32_t</code>). Use the results as <code>case</code> labels in a <code>switch</code> over <code>runtimeHash(cmd)</code> (the same algorithm as a normal function) to print <code>starting</code> for <code>"start"</code> and <code>stopping</code> for <code>"stop"</code>, given the two commands in that order.', hint: 'Case labels must be constant expressions; a <code>consteval</code> call is one.', id: 'constexpr-p6', code: String.raw`
#include <cstdint>
#include <iostream>
#include <string_view>

constexpr std::uint32_t fnv(std::string_view s) {
    std::uint32_t h = 2166136261u;
    for (char c : s) { h ^= static_cast<std::uint8_t>(c); h *= 16777619u; }
    return h;
}

consteval std::uint32_t hashName(std::string_view s) { return fnv(s); }
std::uint32_t runtimeHash(std::string_view s) { return fnv(s); }

int main() {
    for (std::string_view cmd : {"start", "stop"}) {
        switch (runtimeHash(cmd)) {
            case hashName("start"): std::cout << "starting\n"; break;
            case hashName("stop"):  std::cout << "stopping\n"; break;
            default:                std::cout << "unknown\n";
        }
    }
}` },
      { lv: 'h', kind: 'predict', q: 'A C++20 constexpr function may use a <code>std::vector</code> internally. What does this print?', id: 'constexpr-p7', code: String.raw`
#include <iostream>
#include <numeric>
#include <vector>

constexpr int sumOfEvens(int n) {
    std::vector<int> v;
    for (int i = 1; i <= n; ++i)
        if (i % 2 == 0) v.push_back(i);
    return std::accumulate(v.begin(), v.end(), 0);
}

int main() {
    constexpr int r = sumOfEvens(10);
    static_assert(r == 30);
    std::cout << r << " " << sumOfEvens(4) << "\n";
}` }
    ] }
 ]},
 { name: 'Robustness and performance', topics: [
  { id: 'exceptions', title: 'Exceptions and error handling',
    plain: "<code>throw</code> reports an error, <code>try</code>/<code>catch</code> handles it further up the call stack. On the way up, every local object is destroyed properly (RAII). <code>noexcept</code> promises a function will not throw.",
    think: "A fire alarm. Whoever notices the fire pulls the alarm (<code>throw</code>); everyone leaves the rooms in order, closing doors behind them (destructors); the fire team at the exit deals with it (<code>catch</code>).",
    syntax: String.raw`#include <stdexcept>

void withdraw(double amount) {
    if (amount <= 0) throw std::invalid_argument("amount must be positive");
}

try {
    withdraw(-5);
} catch (const std::invalid_argument& e) {   // catch by const reference
    std::cerr << e.what();
} catch (const std::exception& e) {          // more general handlers last
} catch (...) {                              // anything at all
}

void swap(Foo& a, Foo& b) noexcept;          // promises not to throw`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>C#</th><th>C++</th></tr>
<tr><td><code>throw new ArgumentException("...")</code></td><td><code>throw std::invalid_argument("...")</code> (no <code>new</code>)</td></tr>
<tr><td><code>catch (Exception e)</code></td><td><code>catch (const std::exception&amp; e)</code></td></tr>
<tr><td><code>e.Message</code></td><td><code>e.what()</code></td></tr>
<tr><td><code>throw;</code> to rethrow</td><td><code>throw;</code> to rethrow (same)</td></tr>
<tr><td><code>finally</code></td><td>No <code>finally</code>: destructors (RAII) do the cleanup</td></tr>
<tr><td>Every method may throw</td><td>Same, unless marked <code>noexcept</code></td></tr></table></div>
<h2>The standard exception family</h2>
<ul><li><code>std::exception</code>: the base. <code>std::logic_error</code>: bugs that could have been checked (<code>invalid_argument</code>, <code>out_of_range</code>, <code>length_error</code>). <code>std::runtime_error</code>: things that go wrong at run time (<code>range_error</code>, <code>overflow_error</code>, <code>system_error</code>).</li>
<li>Derive your own from <code>std::runtime_error</code> to carry extra data.</li></ul>
<h2>Exception-safety guarantees</h2>
<ul><li><b>No-throw:</b> the operation cannot fail (<code>noexcept</code>): destructors, swaps, moves.</li>
<li><b>Strong:</b> if it throws, nothing changed (commit or roll back). <code>vector::push_back</code> gives this.</li>
<li><b>Basic:</b> if it throws, no leaks and objects are still valid, but state may have changed.</li></ul>`,
    examples: [
      { t: 'Throw, catch, and the order of handlers', id: 'exceptions-ex1', code: String.raw`
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

double withdraw(double balance, double amount) {
    if (amount <= 0) throw std::invalid_argument("amount must be positive");
    if (amount > balance) throw std::runtime_error("insufficient funds");
    return balance - amount;
}

int main() {
    for (double amt : {50.0, -5.0, 500.0}) {
        try {
            double left = withdraw(100, amt);
            std::cout << "ok, left " << left << "\n";
        } catch (const std::invalid_argument& e) {
            std::cout << "bad input: " << e.what() << "\n";
        } catch (const std::exception& e) {
            std::cout << "failed: " << e.what() << "\n";
        }
    }

    std::vector<int> v{1, 2, 3};
    try { std::cout << v.at(10); }
    catch (const std::out_of_range&) { std::cout << "at(10) is out of range\n"; }
}` },
      { t: 'Your own exception type with extra data', id: 'exceptions-ex2', code: String.raw`
#include <iostream>
#include <stdexcept>
#include <string>

class ParseError : public std::runtime_error {
public:
    ParseError(const std::string& msg, int line)
        : std::runtime_error(msg + " at line " + std::to_string(line)), line_(line) {}
    int line() const noexcept { return line_; }
private:
    int line_;
};

void parse() { throw ParseError("unexpected '}'", 42); }

int main() {
    try {
        parse();
    } catch (const ParseError& e) {
        std::cout << e.what() << " (line field = " << e.line() << ")\n";
    }
}` },
      { t: 'Stack unwinding runs destructors; rethrow with throw;', id: 'exceptions-ex3', code: String.raw`
#include <iostream>
#include <stdexcept>
#include <string>

struct Step {
    std::string name;
    explicit Step(std::string n) : name(std::move(n)) { std::cout << "begin " << name << "\n"; }
    ~Step() { std::cout << "end " << name << "\n"; }
};

void load()    { Step s("load");    throw std::runtime_error("disk error"); }
void process() { Step s("process"); load(); }

void run() {
    try {
        process();
    } catch (const std::exception& e) {
        std::cout << "run logs: " << e.what() << "\n";
        throw;                          // pass the same exception on
    }
}

int main() {
    try { run(); }
    catch (const std::exception& e) { std::cout << "main handles: " << e.what() << "\n"; }
}` },
      { t: 'Strong guarantee with copy and swap', id: 'exceptions-ex4', code: String.raw`
#include <iostream>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

class Roster {
    std::vector<std::string> names_;
public:
    // Either all names are added, or none are.
    void addAll(const std::vector<std::string>& extra) {
        auto copy = names_;
        for (const auto& n : extra) {
            if (n.empty()) throw std::invalid_argument("empty name");
            copy.push_back(n);
        }
        names_.swap(copy);              // cannot throw: commit
    }
    std::size_t size() const { return names_.size(); }
};

int main() {
    Roster r;
    r.addAll({"Asha", "Ravi"});
    try { r.addAll({"Meena", "", "John"}); }
    catch (const std::exception& e) { std::cout << "rejected: " << e.what() << "\n"; }
    std::cout << "size " << r.size() << "\n";
}`, expect: 'The failed call left the roster unchanged at 2, not 3.' }
    ],
    warn: ["Catch by <code>const&amp;</code>. Catching by value copies the exception and slices a derived exception down to the base type, losing its details.",
      "If an exception escapes a <code>noexcept</code> function (including every destructor), the program calls <code>std::terminate</code> immediately."],
    tips: ["Exceptions are for exceptional failures. For expected outcomes (\"user not found\", \"parse failed\"), returning <code>std::optional</code> or an error value is often clearer and cheaper."],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'exceptions-p1', code: String.raw`
#include <iostream>
#include <stdexcept>

int check(int x) {
    if (x < 0) throw std::invalid_argument("negative");
    return x * 2;
}

int main() {
    try {
        std::cout << check(4) << "\n";
        std::cout << check(-1) << "\n";
        std::cout << check(5) << "\n";
    } catch (const std::exception& e) {
        std::cout << "error: " << e.what() << "\n";
    }
    std::cout << "after\n";
}` },
      { lv: 'e', kind: 'write', q: 'Write <code>int toAge(int years)</code> that throws <code>std::out_of_range("age out of range")</code> if <code>years</code> is below 0 or above 150, otherwise returns it. In main, try 30 and then 200, printing either the age or <code>error: </code> plus the message. Output: <code>30</code>, <code>error: age out of range</code>.', id: 'exceptions-p2', code: String.raw`
#include <iostream>
#include <stdexcept>

int toAge(int years) {
    if (years < 0 || years > 150) throw std::out_of_range("age out of range");
    return years;
}

int main() {
    for (int y : {30, 200}) {
        try {
            std::cout << toAge(y) << "\n";
        } catch (const std::out_of_range& e) {
            std::cout << "error: " << e.what() << "\n";
        }
    }
}` },
      { lv: 'i', kind: 'predict', q: 'Which handler catches it? What does this print?', id: 'exceptions-p3', code: String.raw`
#include <iostream>
#include <stdexcept>

int main() {
    try {
        throw std::out_of_range("index 9");
    } catch (const std::runtime_error&) {
        std::cout << "runtime_error\n";
    } catch (const std::logic_error& e) {
        std::cout << "logic_error: " << e.what() << "\n";
    } catch (...) {
        std::cout << "something\n";
    }
}` },
      { lv: 'i', kind: 'write', q: 'Create <code>class InsufficientFunds : public std::runtime_error</code> that stores the shortfall as a double. <code>withdraw(100, 130)</code> should throw it. Catch it and print <code>short by 30</code>.', id: 'exceptions-p4', code: String.raw`
#include <iostream>
#include <stdexcept>

class InsufficientFunds : public std::runtime_error {
    double shortBy_;
public:
    explicit InsufficientFunds(double s) : std::runtime_error("insufficient funds"), shortBy_(s) {}
    double shortBy() const noexcept { return shortBy_; }
};

double withdraw(double balance, double amount) {
    if (amount > balance) throw InsufficientFunds(amount - balance);
    return balance - amount;
}

int main() {
    try {
        withdraw(100, 130);
    } catch (const InsufficientFunds& e) {
        std::cout << "short by " << e.shortBy() << "\n";
    }
}` },
      { lv: 'a', kind: 'predict', q: 'Catching by value slices the exception. What does this print?', id: 'exceptions-p5', code: String.raw`
#include <iostream>
#include <stdexcept>

struct Base { virtual ~Base() = default; virtual const char* kind() const { return "Base"; } };
struct Derived : Base { const char* kind() const override { return "Derived"; } };

int main() {
    try { throw Derived(); }
    catch (Base b) { std::cout << "by value: " << b.kind() << "\n"; }

    try { throw Derived(); }
    catch (const Base& b) { std::cout << "by reference: " << b.kind() << "\n"; }
}` },
      { lv: 'a', kind: 'think', q: 'C++ has no <code>finally</code>. How do you make sure cleanup happens when an exception is thrown?', answer: 'Put the resource in an object whose destructor does the cleanup (RAII): <code>std::unique_ptr</code>, <code>std::lock_guard</code>, <code>std::ifstream</code>, or a small guard class of your own. Destructors of all fully-constructed local objects run during stack unwinding, so cleanup happens on every path out of the scope, not only the exceptional one.' },
      { lv: 'h', kind: 'write', q: 'Write <code>void transferAll(std::vector&lt;int&gt;&amp; from, std::vector&lt;int&gt;&amp; to)</code> with the strong guarantee: copy every value into a temporary, throwing <code>std::invalid_argument("negative")</code> if any value is negative; only if all are fine, append them to <code>to</code> and clear <code>from</code>. With <code>from = {1, -2, 3}</code> and <code>to = {9}</code>, catch the error and print <code>from 3 to 1</code> (sizes unchanged).', id: 'exceptions-p6', code: String.raw`
#include <iostream>
#include <stdexcept>
#include <vector>

void transferAll(std::vector<int>& from, std::vector<int>& to) {
    std::vector<int> combined = to;
    for (int v : from) {
        if (v < 0) throw std::invalid_argument("negative");
        combined.push_back(v);
    }
    to.swap(combined);
    from.clear();
}

int main() {
    std::vector<int> from{1, -2, 3}, to{9};
    try { transferAll(from, to); }
    catch (const std::invalid_argument&) {}
    std::cout << "from " << from.size() << " to " << to.size() << "\n";
}` },
      { lv: 'h', kind: 'predict', q: '<code>std::nested_exception</code> keeps the original cause. What does this print?', id: 'exceptions-p7', code: String.raw`
#include <exception>
#include <iostream>
#include <stdexcept>
#include <string>

void readConfig() { throw std::runtime_error("file missing"); }

void start() {
    try { readConfig(); }
    catch (...) { std::throw_with_nested(std::runtime_error("startup failed")); }
}

void report(const std::exception& e, int depth = 0) {
    std::cout << std::string(depth * 2, ' ') << e.what() << "\n";
    try { std::rethrow_if_nested(e); }
    catch (const std::exception& inner) { report(inner, depth + 1); }
}

int main() {
    try { start(); }
    catch (const std::exception& e) { report(e); }
}` }
    ] },

  { id: 'undefined-behavior', title: 'Undefined behaviour and how to catch it',
    plain: "Undefined behaviour (UB) is code the C++ standard places no requirements on: reading past an array, using freed memory, overflowing a signed int, data races. The program may crash, print garbage, or seem to work today and break with the next compiler. The optimizer is allowed to assume UB never happens.",
    think: "Crossing a road without looking. Most days nothing happens, which is exactly what makes it dangerous: \"it worked when I tried it\" proves nothing.",
    body: `<p>In C#, the runtime checks array bounds, null references and freed memory for you, and throws an exception. C++ does not check by default, for speed. The result of a mistake is not an exception but UB. This topic has no runnable examples on purpose: every snippet below is wrong.</p>
<div class="tbl-wrap"><table class="t"><tr><th>Source of UB</th><th>Example</th><th>Safer habit</th></tr>
<tr><td>Out-of-bounds access</td><td><code>v[v.size()]</code></td><td>Range-for, <code>at()</code> while learning, <code>std::span</code></td></tr>
<tr><td>Use after free / dangling</td><td>Returning a reference to a local</td><td>Return by value; smart pointers</td></tr>
<tr><td>Uninitialized variables</td><td><code>int x; std::cout &lt;&lt; x;</code></td><td>Always initialize: <code>int x = 0;</code></td></tr>
<tr><td>Signed integer overflow</td><td><code>INT_MAX + 1</code></td><td>Wider types, check before adding</td></tr>
<tr><td>Null dereference</td><td><code>*ptr</code> when ptr is null</td><td>References; <code>optional</code>; check</td></tr>
<tr><td>Iterator invalidation</td><td><code>push_back</code> while iterating</td><td>Index loops, or erase-remove</td></tr>
<tr><td>Data race</td><td>Two threads write one int</td><td><code>std::mutex</code>, <code>std::atomic</code></td></tr>
<tr><td>Wrong delete</td><td><code>delete</code> on <code>new[]</code> memory</td><td>No raw new/delete</td></tr></table></div>
<h2>Tools that find it for you (MSVC and Visual Studio)</h2>
<ul><li><b>AddressSanitizer</b>: compile with <code>/fsanitize=address</code> (Project Properties, C/C++, General, Enable Address Sanitizer). Catches out-of-bounds, use-after-free and more, with a stack trace.</li>
<li><b>Debug builds</b>: MSVC's checked iterators assert on bad <code>vector</code> indexing and invalid iterators in Debug configuration.</li>
<li><b>Warnings</b>: build with <code>/W4</code> (and treat warnings as errors in CI with <code>/WX</code>). Many uninitialized-variable and conversion bugs show up here.</li>
<li><b>Static analysis</b>: <code>/analyze</code> or Analyze, Run Code Analysis; the C++ Core Guidelines checker.</li></ul>`,
    examples: [
      { t: 'Out of bounds and uninitialized reads', src: String.raw`std::vector<int> v{1, 2, 3};
for (std::size_t i = 0; i <= v.size(); ++i)   // <= reads v[3]: UB
    std::cout << v[i];

int total;                                     // never initialized
total += 5;                                    // UB: reads garbage`, label: 'UB: do not run' },
      { t: 'Dangling references and use after free', src: String.raw`const std::string& name() {
    std::string s = "Asha";
    return s;                       // reference to a destroyed local
}

int* p = new int(5);
delete p;
std::cout << *p;                    // use after free

std::vector<int> v{1, 2, 3};
int& first = v[0];
v.push_back(4);                     // may reallocate: first now dangles
first = 10;                         // UB`, label: 'UB: do not run' },
      { t: 'Signed overflow lets the optimizer surprise you', src: String.raw`// The compiler may assume x + 1 > x is always true for signed int,
// because overflow "cannot happen". This check can be deleted entirely:
bool willOverflow(int x) { return x + 1 < x; }

// Correct: test before doing the operation
bool willOverflowSafe(int x) { return x == std::numeric_limits<int>::max(); }`, label: 'UB: do not run' },
      { t: 'A safe version you can run: checked access', id: 'undefined-behavior-ex4', code: String.raw`
#include <iostream>
#include <limits>
#include <stdexcept>
#include <vector>

int main() {
    std::vector<int> v{1, 2, 3};
    try {
        std::cout << v.at(3) << "\n";      // at() checks and throws instead of UB
    } catch (const std::out_of_range&) {
        std::cout << "index 3 is out of range\n";
    }

    int big = std::numeric_limits<int>::max();
    if (big > std::numeric_limits<int>::max() - 1) std::cout << "adding 1 would overflow\n";
    long long wider = static_cast<long long>(big) + 1;   // do the maths in a wider type
    std::cout << wider << "\n";
}` }
    ],
    warn: ["\"It works on my machine\" is not evidence of correct code when UB is involved. Changing optimization level, compiler version or a nearby line can change the behaviour completely.",
      "Release builds remove the debug iterator checks. A bug that asserts in Debug may silently corrupt memory in Release."],
    tips: ["Run your tests at least once with <code>/fsanitize=address</code>. It is the single most effective tool for finding memory bugs on Windows."],
    practice: [
      { lv: 'e', kind: 'think', q: 'Why does <code>v[10]</code> on a 3-element vector not throw an exception like C# would?', answer: '<code>operator[]</code> does not check bounds, so it costs nothing in tight loops. Reading outside the vector is undefined behaviour, not an error the library reports. If you want a check, use <code>v.at(10)</code>, which throws <code>std::out_of_range</code>, or turn on Debug iterator checks or AddressSanitizer.' },
      { lv: 'e', kind: 'predict', q: 'This version uses <code>at()</code> instead of <code>[]</code>. What does it print?', id: 'undefined-behavior-p2', code: String.raw`
#include <iostream>
#include <stdexcept>
#include <vector>

int main() {
    std::vector<int> v{10, 20, 30};
    int sum = 0;
    try {
        for (std::size_t i = 0; i <= v.size(); ++i) sum += v.at(i);
    } catch (const std::out_of_range&) {
        std::cout << "stopped at the bad index\n";
    }
    std::cout << sum << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Write <code>bool addWouldOverflow(int a, int b)</code> that returns true if <code>a + b</code> would overflow an <code>int</code>, <b>without</b> performing the overflowing addition. Print results for <code>(2147483000, 1000)</code>, <code>(100, 200)</code> and <code>(-2147483000, -1000)</code>: <code>true</code>, <code>false</code>, <code>true</code>.', hint: 'If <code>b &gt; 0</code>, overflow happens when <code>a &gt; INT_MAX - b</code>. If <code>b &lt; 0</code>, when <code>a &lt; INT_MIN - b</code>.', id: 'undefined-behavior-p3', code: String.raw`
#include <iostream>
#include <limits>

bool addWouldOverflow(int a, int b) {
    if (b > 0) return a > std::numeric_limits<int>::max() - b;
    if (b < 0) return a < std::numeric_limits<int>::min() - b;
    return false;
}

int main() {
    std::cout << std::boolalpha;
    std::cout << addWouldOverflow(2147483000, 1000) << "\n";
    std::cout << addWouldOverflow(100, 200) << "\n";
    std::cout << addWouldOverflow(-2147483000, -1000) << "\n";
}` },
      { lv: 'i', kind: 'think', q: 'What is wrong with this function? <code>int&amp; biggest(std::vector&lt;int&gt; v) { return *std::max_element(v.begin(), v.end()); }</code>', answer: 'The vector is taken <b>by value</b>, so it is a local copy destroyed when the function returns. The returned reference points into freed memory: any use of it is undefined behaviour. Take the parameter by reference (<code>std::vector&lt;int&gt;&amp; v</code>) or return the value (<code>int</code>) instead.' },
      { lv: 'a', kind: 'write', q: 'This loop removes even numbers while iterating, which invalidates iterators: <code>for (auto it = v.begin(); it != v.end(); ++it) if (*it % 2 == 0) v.erase(it);</code>. Rewrite it correctly for <code>{1, 2, 4, 5, 6, 7}</code> and print the result: <code>1 5 7</code>.', hint: 'Either use <code>it = v.erase(it)</code> and only increment when you did not erase, or simply <code>std::erase_if</code>.', id: 'undefined-behavior-p5', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{1, 2, 4, 5, 6, 7};
    for (auto it = v.begin(); it != v.end(); ) {
        if (*it % 2 == 0) it = v.erase(it);
        else ++it;
    }
    for (std::size_t i = 0; i < v.size(); ++i) std::cout << (i ? " " : "") << v[i];
    std::cout << "\n";
}` },
      { lv: 'a', kind: 'think', q: 'A program with an out-of-bounds write works in Debug but crashes in Release. Why, and what tool would you use?', answer: 'In Debug, MSVC adds padding, fills memory with patterns and checks iterators, so the stray write may land somewhere harmless or be caught. Release builds remove the checks and the optimizer rearranges memory and code, so the same write corrupts something important. Build with <code>/fsanitize=address</code>: AddressSanitizer reports the exact bad write and its stack trace.' },
      { lv: 'h', kind: 'write', q: 'Write <code>std::optional&lt;int&gt; safeAt(const std::vector&lt;int&gt;&amp; v, long long i)</code> that returns the element or <code>std::nullopt</code> for any bad index, including negative ones, with no UB. Print results for indexes 1, -1 and 3 on <code>{7, 8, 9}</code>: <code>8</code>, <code>none</code>, <code>none</code>.', id: 'undefined-behavior-p7', code: String.raw`
#include <iostream>
#include <optional>
#include <vector>

std::optional<int> safeAt(const std::vector<int>& v, long long i) {
    if (i < 0 || static_cast<unsigned long long>(i) >= v.size()) return std::nullopt;
    return v[static_cast<std::size_t>(i)];
}

int main() {
    std::vector<int> v{7, 8, 9};
    for (long long i : {1LL, -1LL, 3LL}) {
        if (auto x = safeAt(v, i)) std::cout << *x << "\n";
        else std::cout << "none\n";
    }
}` },
      { lv: 'h', kind: 'predict', q: 'Unsigned arithmetic wraps around (it is defined, unlike signed overflow). What does this print?', id: 'undefined-behavior-p8', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> empty;
    std::size_t n = empty.size() - 1;
    std::cout << (n > 1000 ? "huge" : "small") << "\n";
    unsigned int u = 0;
    --u;
    std::cout << u << "\n";
}` }
    ] },

  { id: 'concurrency', title: 'Threads, mutexes and atomics',
    plain: "<code>std::thread</code> and <code>std::jthread</code> run functions in parallel. When threads share data, protect it with a <code>std::mutex</code> (one thread at a time) or use <code>std::atomic</code> for simple counters. <code>std::async</code> runs a task and gives you a <code>std::future</code> for its result.",
    think: "Several cooks in one kitchen. They work in parallel, but only one may use the single knife (the mutex) at a time. Someone who orders a dish gets a ticket (a future) to collect it when it is ready.",
    syntax: String.raw`#include <thread>
#include <mutex>
#include <atomic>
#include <future>

std::jthread t([] { work(); });       // joins automatically when destroyed

std::mutex m;
{
    std::lock_guard lock(m);          // locked until the end of the scope
    shared.push_back(x);
}

std::atomic<int> hits{0};
++hits;                               // safe from any thread

auto f = std::async(std::launch::async, compute, 42);
int result = f.get();                 // waits for the result`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>C#</th><th>C++</th></tr>
<tr><td><code>new Thread(...).Start()</code>, <code>Join()</code></td><td><code>std::thread t(f); t.join();</code> or <code>std::jthread</code></td></tr>
<tr><td><code>lock (obj) { }</code></td><td><code>std::lock_guard lock(mutex);</code></td></tr>
<tr><td><code>Interlocked.Increment</code></td><td><code>std::atomic&lt;int&gt;</code>, <code>++x</code> or <code>fetch_add</code></td></tr>
<tr><td><code>Task.Run(...)</code> / <code>await</code></td><td><code>std::async</code> / <code>future.get()</code> (blocking; no built-in async/await)</td></tr>
<tr><td><code>CancellationToken</code></td><td><code>std::stop_token</code> with <code>std::jthread</code></td></tr></table></div>
<ul><li>A <code>std::thread</code> that is still joinable when destroyed calls <code>std::terminate</code>. Always <code>join()</code> it, or use <code>std::jthread</code>, which joins in its destructor.</li>
<li>Two threads accessing the same variable, at least one writing, without synchronization, is a <b>data race</b>: undefined behaviour.</li>
<li>Lock in a consistent order, or use <code>std::scoped_lock(m1, m2)</code> to lock several mutexes without deadlock.</li>
<li>The order in which threads run is not predictable. The examples here only print from <code>main</code> after the threads have finished, so their output is always the same.</li></ul>`,
    examples: [
      { t: 'jthread and join: wait for workers to finish', id: 'concurrency-ex1', code: String.raw`
#include <iostream>
#include <thread>
#include <vector>

int main() {
    std::vector<long long> partial(4, 0);
    {
        std::vector<std::jthread> workers;
        for (int w = 0; w < 4; ++w) {
            workers.emplace_back([w, &partial] {
                for (long long i = w * 250000 + 1; i <= (w + 1) * 250000; ++i) partial[w] += i;
            });                                   // each thread writes only its own slot
        }
    }                                             // jthreads join here
    long long total = 0;
    for (long long p : partial) total += p;
    std::cout << "sum 1..1000000 = " << total << "\n";
}` },
      { t: 'A mutex protects shared data', id: 'concurrency-ex2', code: String.raw`
#include <iostream>
#include <mutex>
#include <thread>
#include <vector>

int main() {
    std::vector<int> results;
    std::mutex m;
    {
        std::vector<std::jthread> ts;
        for (int t = 0; t < 4; ++t) {
            ts.emplace_back([&, t] {
                for (int i = 0; i < 1000; ++i) {
                    std::lock_guard lock(m);      // only one thread inside at a time
                    results.push_back(t);
                }
            });
        }
    }
    std::cout << "items: " << results.size() << "\n";
}`, expect: 'Always 4000. Without the lock, concurrent <code>push_back</code> calls would corrupt the vector.' },
      { t: 'atomic counter versus plain int', id: 'concurrency-ex3', code: String.raw`
#include <atomic>
#include <iostream>
#include <thread>
#include <vector>

int main() {
    std::atomic<int> hits{0};
    {
        std::vector<std::jthread> ts;
        for (int t = 0; t < 8; ++t)
            ts.emplace_back([&hits] { for (int i = 0; i < 100000; ++i) ++hits; });
    }
    std::cout << "hits: " << hits.load() << "\n";
}`, expect: 'With a plain <code>int</code>, the increments would race and the total would usually be lower, and different every run.' },
      { t: 'async and future: run tasks and collect results', id: 'concurrency-ex4', code: String.raw`
#include <future>
#include <iostream>
#include <vector>

long long sumRange(long long from, long long to) {
    long long s = 0;
    for (long long i = from; i <= to; ++i) s += i;
    return s;
}

int main() {
    std::vector<std::future<long long>> parts;
    for (int k = 0; k < 4; ++k)
        parts.push_back(std::async(std::launch::async, sumRange, k * 1000 + 1, (k + 1) * 1000));

    long long total = 0;
    for (auto& f : parts) total += f.get();      // get() waits for each task
    std::cout << total << "\n";
}` }
    ],
    warn: ["Printing from several threads at once interleaves output unpredictably. Collect results and print from one thread, or guard <code>std::cout</code> with a mutex.",
      "Capturing locals by reference in a thread lambda is only safe if the thread finishes before those locals go out of scope. <code>jthread</code> inside the same scope guarantees that; a detached thread does not."],
    tips: ["Prefer higher-level tools: <code>std::async</code>, or splitting work so each thread owns its own data and results are combined at the end. Shared mutable state is where most concurrency bugs live."],
    practice: [
      { lv: 'e', kind: 'predict', q: 'The thread is joined before printing. What does this print?', id: 'concurrency-p1', code: String.raw`
#include <iostream>
#include <thread>

int main() {
    int result = 0;
    std::thread t([&result] { result = 6 * 7; });
    t.join();
    std::cout << "result " << result << "\n";
}` },
      { lv: 'e', kind: 'write', q: 'Use <code>std::async</code> to compute the square of 12 on another thread, then print <code>144</code> using <code>future.get()</code>.', id: 'concurrency-p2', code: String.raw`
#include <future>
#include <iostream>

int main() {
    auto f = std::async(std::launch::async, [] { return 12 * 12; });
    std::cout << f.get() << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Start 5 <code>std::jthread</code>s that each add their number (1 to 5) to a shared <code>int total</code> protected by a <code>std::mutex</code>. After they finish, print <code>total 15</code>.', id: 'concurrency-p3', code: String.raw`
#include <iostream>
#include <mutex>
#include <thread>
#include <vector>

int main() {
    int total = 0;
    std::mutex m;
    {
        std::vector<std::jthread> ts;
        for (int i = 1; i <= 5; ++i)
            ts.emplace_back([i, &total, &m] {
                std::lock_guard lock(m);
                total += i;
            });
    }
    std::cout << "total " << total << "\n";
}` },
      { lv: 'i', kind: 'think', q: 'What happens if a <code>std::thread</code> object is destroyed without calling <code>join()</code> or <code>detach()</code>?', answer: 'Its destructor calls <code>std::terminate</code> and the program ends. This is deliberate: silently waiting or silently abandoning the thread would both hide bugs. <code>std::jthread</code> (C++20) joins automatically in its destructor and supports cooperative cancellation through a <code>std::stop_token</code>.' },
      { lv: 'a', kind: 'write', q: 'Use <code>std::jthread</code> and its <code>std::stop_token</code>: the worker loops <code>while (!token.stop_requested())</code>, incrementing an <code>std::atomic&lt;int&gt;</code> and stopping on its own once the count reaches 1000 (it must not exceed 1000). Main waits for the thread and prints <code>count 1000</code>.', hint: 'The jthread lambda can take <code>std::stop_token token</code> as its first parameter. Inside, <code>if (++count == 1000) break;</code>. Joining (end of scope) makes the final value safe to read.', id: 'concurrency-p5', code: String.raw`
#include <atomic>
#include <iostream>
#include <stop_token>
#include <thread>

int main() {
    std::atomic<int> count{0};
    {
        std::jthread worker([&count](std::stop_token token) {
            while (!token.stop_requested()) {
                if (++count == 1000) break;
            }
        });
    }
    std::cout << "count " << count.load() << "\n";
}` },
      { lv: 'a', kind: 'predict', q: 'Three futures, collected in order. What does this print?', id: 'concurrency-p6', code: String.raw`
#include <future>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::future<std::string>> fs;
    for (std::string name : {"alpha", "beta", "gamma"})
        fs.push_back(std::async(std::launch::async, [name] { return name + ":" + std::to_string(name.size()); }));
    for (auto& f : fs) std::cout << f.get() << "\n";
}` },
      { lv: 'h', kind: 'think', q: 'Thread A locks mutex <code>m1</code> then <code>m2</code>; thread B locks <code>m2</code> then <code>m1</code>. What can happen, and how do you prevent it?', answer: 'A deadlock: A holds m1 and waits for m2 while B holds m2 and waits for m1, so both wait forever. Prevent it by always locking in the same order everywhere, or by locking both at once with <code>std::scoped_lock lock(m1, m2);</code>, which uses a deadlock-avoidance algorithm.' },
      { lv: 'h', kind: 'write', q: 'Implement a tiny producer/consumer: one producer jthread pushes 1 to 5 into a <code>std::queue&lt;int&gt;</code> guarded by a mutex and signals a <code>std::condition_variable</code>, then pushes -1 as "done". One consumer jthread waits on the condition variable, pops values, and adds them to a sum until it sees -1. Main prints <code>sum 15</code> after both finish.', hint: 'Consumer: <code>std::unique_lock lk(m); cv.wait(lk, [&amp;] { return !q.empty(); });</code> then pop. Producer: lock, push, unlock, <code>cv.notify_one()</code>.', id: 'concurrency-p8', code: String.raw`
#include <condition_variable>
#include <iostream>
#include <mutex>
#include <queue>
#include <thread>

int main() {
    std::queue<int> q;
    std::mutex m;
    std::condition_variable cv;
    int sum = 0;
    {
        std::jthread consumer([&] {
            while (true) {
                std::unique_lock lk(m);
                cv.wait(lk, [&] { return !q.empty(); });
                int v = q.front();
                q.pop();
                lk.unlock();
                if (v == -1) break;
                sum += v;
            }
        });
        std::jthread producer([&] {
            for (int v : {1, 2, 3, 4, 5, -1}) {
                {
                    std::lock_guard lk(m);
                    q.push(v);
                }
                cv.notify_one();
            }
        });
    }
    std::cout << "sum " << sum << "\n";
}` }
    ] },

  { id: 'performance', title: 'Writing fast C++: avoiding needless copies',
    plain: "Most C++ performance wins come from not doing unnecessary work: pass large objects by <code>const&amp;</code>, reserve vector capacity when you know the size, move instead of copying, construct in place with <code>emplace_back</code>, and keep data contiguous in memory.",
    think: "Moving house. Carrying boxes once (move) beats photocopying every document (copy). Booking a big enough van up front (reserve) beats renting a bigger one each time it fills up.",
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Habit</th><th>Why it helps</th></tr>
<tr><td>Take <code>const T&amp;</code> for big read-only parameters</td><td>No copy of strings, vectors or structs on each call</td></tr>
<tr><td>Take <code>std::string_view</code> / <code>std::span</code></td><td>Accepts many sources with no allocation</td></tr>
<tr><td><code>v.reserve(n)</code> before a loop of <code>push_back</code></td><td>One allocation instead of many reallocations and element moves</td></tr>
<tr><td><code>emplace_back(args...)</code></td><td>Builds the element in place instead of building a temporary and moving it</td></tr>
<tr><td><code>std::move</code> into containers and members</td><td>Steals buffers instead of copying them</td></tr>
<tr><td><code>for (const auto&amp; x : v)</code></td><td>No per-element copy (<code>auto x</code> copies each one)</td></tr>
<tr><td>Prefer <code>vector</code> to <code>list</code></td><td>Contiguous memory is cache-friendly; a linked list chases pointers</td></tr>
<tr><td>Return by value</td><td>Copy elision and moves make it free; output parameters are rarely faster</td></tr></table></div>
<p>Measure before optimizing. Build in <b>Release</b> (<code>/O2</code>); Debug builds can be 10 to 100 times slower and are useless for timing. Visual Studio's profiler (Debug, Performance Profiler, CPU Usage) shows where time actually goes.</p>`,
    examples: [
      { t: 'Counting copies: by value versus const reference', id: 'performance-ex1', code: String.raw`
#include <iostream>
#include <string>
#include <vector>

struct Big {
    std::vector<int> data = std::vector<int>(1000, 1);
    inline static int copies = 0;
    Big() = default;
    Big(const Big& o) : data(o.data) { ++copies; }
};

int sumByValue(Big b)          { int s = 0; for (int x : b.data) s += x; return s; }
int sumByRef(const Big& b)     { int s = 0; for (int x : b.data) s += x; return s; }

int main() {
    Big b;
    for (int i = 0; i < 100; ++i) sumByValue(b);
    std::cout << "by value: " << Big::copies << " copies\n";
    Big::copies = 0;
    for (int i = 0; i < 100; ++i) sumByRef(b);
    std::cout << "by const&: " << Big::copies << " copies\n";

    std::vector<Big> items(10);
    Big::copies = 0;
    for (auto x : items) (void)x;            // copies every element
    std::cout << "for (auto x): " << Big::copies << " copies\n";
    Big::copies = 0;
    for (const auto& x : items) (void)x;     // no copies
    std::cout << "for (const auto& x): " << Big::copies << " copies\n";
}` },
      { t: 'reserve: watch the vector reallocate', id: 'performance-ex2', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> a;
    int reallocations = 0;
    auto cap = a.capacity();
    for (int i = 0; i < 1000; ++i) {
        a.push_back(i);
        if (a.capacity() != cap) { ++reallocations; cap = a.capacity(); }
    }
    std::cout << "without reserve: " << reallocations << " reallocations\n";

    std::vector<int> b;
    b.reserve(1000);
    reallocations = 0;
    cap = b.capacity();
    for (int i = 0; i < 1000; ++i) {
        b.push_back(i);
        if (b.capacity() != cap) { ++reallocations; cap = b.capacity(); }
    }
    std::cout << "with reserve: " << reallocations << " reallocations\n";
}`, expect: 'The exact count without <code>reserve</code> depends on the library\'s growth factor (MSVC grows by 1.5x). With <code>reserve</code> it is always zero.' },
      { t: 'emplace_back and moving into containers', id: 'performance-ex3', code: String.raw`
#include <iostream>
#include <string>
#include <utility>
#include <vector>

struct Employee {
    std::string name;
    int id;
    Employee(std::string n, int i) : name(std::move(n)), id(i) { std::cout << "construct " << name << "\n"; }
    Employee(const Employee& o) : name(o.name), id(o.id) { std::cout << "copy " << name << "\n"; }
    Employee(Employee&& o) noexcept : name(std::move(o.name)), id(o.id) { std::cout << "move " << name << "\n"; }
};

int main() {
    std::vector<Employee> staff;
    staff.reserve(3);
    staff.push_back(Employee("Asha", 1));     // construct a temporary, then move it
    staff.emplace_back("Ravi", 2);            // construct directly inside the vector
    Employee m("Meena", 3);
    staff.push_back(std::move(m));            // move a named object you no longer need
}` }
    ],
    warn: ["Do not write <code>return std::move(local);</code>. It blocks copy elision and can make the return slower. Plain <code>return local;</code> already moves when it cannot elide.",
      "Never judge performance from a Debug build. Debug iterators, no inlining and extra checks distort the numbers completely."],
    tips: ["Read the <b>shape</b> of your loops before micro-optimizing: an O(n&sup2;) search inside a loop costs far more than any copy. Swapping a vector search for an <code>unordered_set</code> lookup often beats every other trick combined."],
    practice: [
      { lv: 'e', kind: 'predict', q: 'Count the copies. What does this print?', id: 'performance-p1', code: String.raw`
#include <iostream>
#include <vector>

struct C {
    inline static int copies = 0;
    C() = default;
    C(const C&) { ++copies; }
};

void a(C) {}
void b(const C&) {}

int main() {
    C c;
    a(c); a(c); b(c); b(c); b(c);
    std::cout << C::copies << "\n";
}` },
      { lv: 'e', kind: 'write', q: 'Build a vector of the squares of 1 to 100. Call <code>reserve(100)</code> first, fill it, and print its size and whether its capacity is still exactly 100: <code>100 true</code>.', id: 'performance-p2', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    v.reserve(100);
    for (int i = 1; i <= 100; ++i) v.push_back(i * i);
    std::cout << v.size() << " " << std::boolalpha << (v.capacity() == 100) << "\n";
}` },
      { lv: 'i', kind: 'predict', q: '<code>push_back</code> versus <code>emplace_back</code>. What does this print?', id: 'performance-p3', code: String.raw`
#include <iostream>
#include <string>
#include <vector>

struct P {
    std::string n;
    explicit P(std::string s) : n(std::move(s)) { std::cout << "make\n"; }
    P(P&& o) noexcept : n(std::move(o.n)) { std::cout << "move\n"; }
    P(const P& o) : n(o.n) { std::cout << "copy\n"; }
};

int main() {
    std::vector<P> v;
    v.reserve(2);
    v.push_back(P("a"));
    v.emplace_back("b");
}` },
      { lv: 'i', kind: 'write', q: 'Write <code>std::string joinWords(const std::vector&lt;std::string&gt;&amp; words, std::string_view sep)</code> that first computes the total length, calls <code>reserve</code> on the result once, then appends. Print <code>joinWords({"red", "green", "blue"}, ", ")</code>: <code>red, green, blue</code>.', id: 'performance-p4', code: String.raw`
#include <iostream>
#include <string>
#include <string_view>
#include <vector>

std::string joinWords(const std::vector<std::string>& words, std::string_view sep) {
    std::size_t total = 0;
    for (const auto& w : words) total += w.size();
    if (!words.empty()) total += sep.size() * (words.size() - 1);
    std::string out;
    out.reserve(total);
    for (std::size_t i = 0; i < words.size(); ++i) {
        if (i) out += sep;
        out += words[i];
    }
    return out;
}

int main() {
    std::cout << joinWords({"red", "green", "blue"}, ", ") << "\n";
}` },
      { lv: 'a', kind: 'think', q: 'Why is a <code>std::vector</code> usually faster to iterate than a <code>std::list</code>, even though both visit every element once?', answer: 'A vector stores elements next to each other, so the CPU loads several at a time into its cache and prefetches the next ones. A list stores each element in a separate heap node; every step follows a pointer to an unpredictable address, which often misses the cache and stalls for main memory. Same O(n), very different constant.' },
      { lv: 'a', kind: 'write', q: 'The function <code>bool hasDuplicate(const std::vector&lt;int&gt;&amp; v)</code> was written with two nested loops (O(n&sup2;)). Rewrite it in O(n) with a <code>std::unordered_set</code>: insert each value and return true as soon as an insert fails. Print results for <code>{3, 1, 4, 1, 5}</code> and <code>{2, 7, 1, 8}</code>: <code>true</code>, <code>false</code>.', id: 'performance-p6', code: String.raw`
#include <iostream>
#include <unordered_set>
#include <vector>

bool hasDuplicate(const std::vector<int>& v) {
    std::unordered_set<int> seen;
    seen.reserve(v.size());
    for (int x : v)
        if (!seen.insert(x).second) return true;
    return false;
}

int main() {
    std::cout << std::boolalpha << hasDuplicate({3, 1, 4, 1, 5}) << "\n" << hasDuplicate({2, 7, 1, 8}) << "\n";
}` },
      { lv: 'h', kind: 'predict', q: 'A setter that takes by value and moves. Count the copies and moves. What does this print?', id: 'performance-p7', code: String.raw`
#include <iostream>
#include <string>
#include <utility>

struct S {
    std::string v;
    S(const char* s) : v(s) {}
    S(const S& o) : v(o.v) { std::cout << "copy\n"; }
    S(S&& o) noexcept : v(std::move(o.v)) { std::cout << "move\n"; }
    S& operator=(S&& o) noexcept { v = std::move(o.v); std::cout << "move-assign\n"; return *this; }
};

struct Holder {
    S value{"init"};
    void set(S s) { value = std::move(s); }
};

int main() {
    Holder h;
    S name("Asha");
    h.set(name);
    std::cout << "--\n";
    h.set(std::move(name));
    std::cout << "--\n";
    h.set("Ravi");
}` },
      { lv: 'h', kind: 'write', q: 'Given a vector of 100,000 <code>struct Particle { float x, y, vx, vy; bool alive; };</code> where every third particle is dead, compact it so only the live ones remain, in order, without allocating a second vector, using <code>std::erase_if</code>. Initialize particle i with <code>x = i</code>, <code>alive = (i % 3 != 0)</code>. Print the new size and the <code>x</code> of the first two survivors: <code>66666 1 2</code>.', id: 'performance-p8', code: String.raw`
#include <iostream>
#include <vector>

struct Particle { float x, y, vx, vy; bool alive; };

int main() {
    std::vector<Particle> ps;
    ps.reserve(100000);
    for (int i = 0; i < 100000; ++i)
        ps.push_back({static_cast<float>(i), 0.f, 0.f, 0.f, i % 3 != 0});
    std::erase_if(ps, [](const Particle& p) { return !p.alive; });
    std::cout << ps.size() << " " << ps[0].x << " " << ps[1].x << "\n";
}` }
    ] }
 ]},
 { name: 'Review', topics: [
  { id: 'bugs-adv', title: 'Spot the bug: advanced edition',
    plain: "Each program below compiles, and most of them even seem to work. Find the bug before you open the answer. The runnable ones show the real (wrong) output; the others are undefined behaviour, so they are shown but not run.",
    body: `<p>These are the mistakes that most often get past code review in real C++ projects. Nearly all of them come from three questions: <b>who owns this object</b>, <b>how long does it live</b>, and <b>is this a copy or the original</b>?</p>`,
    bugs: [
      { t: 'The derived destructor never runs', src: String.raw`struct Shape {
    virtual double area() const = 0;
    ~Shape() {}                        // not virtual
};
struct Mesh : Shape {
    std::vector<float> vertices = std::vector<float>(1'000'000);
    double area() const override { return 0; }
};

std::unique_ptr<Shape> s = std::make_unique<Mesh>();
// When s is destroyed: undefined behaviour, the vertices are typically leaked`, a: 'Deleting a <code>Mesh</code> through a <code>Shape*</code> needs a virtual destructor. Write <code>virtual ~Shape() = default;</code>. Any class with virtual functions should have one.' },
      { t: 'Adding while iterating', src: String.raw`std::vector<int> v{1, 2, 3};
for (int x : v) {
    if (x == 2) v.push_back(20);   // may reallocate: the loop's hidden iterators now dangle
}`, a: '<code>push_back</code> can reallocate the vector, which invalidates every iterator, pointer and reference into it, including the ones the range-for uses internally. Collect the new items in a separate vector and append them after the loop, or loop by index up to the original size.' },
      { t: 'Where did the name go?', id: 'bugs-adv-bug3', code: String.raw`
#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::vector<std::string> names;
    std::string n = "Asha";
    names.push_back(std::move(n));
    std::cout << "added '" << n << "'\n";
    std::cout << "list has '" << names[0] << "'\n";
}`, a: '<code>n</code> was moved from, so its value is unspecified (MSVC leaves it empty). Use the value before moving, or print <code>names.back()</code>. Treat a moved-from object as having no useful value until you assign a new one.' },
      { t: 'Nobody is ever destroyed', id: 'bugs-adv-bug4', code: String.raw`
#include <iostream>
#include <memory>
#include <string>

struct Team;
struct Member {
    std::string name;
    std::shared_ptr<Team> team;
    ~Member() { std::cout << "member gone\n"; }
};
struct Team {
    std::shared_ptr<Member> lead;
    ~Team() { std::cout << "team gone\n"; }
};

int main() {
    {
        auto t = std::make_shared<Team>();
        t->lead = std::make_shared<Member>();
        t->lead->name = "Asha";
        t->lead->team = t;
    }
    std::cout << "end of main\n";
}`, a: 'Team owns Member and Member owns Team, so each keeps the other\'s count above zero: a reference cycle. Neither destructor runs and both leak. Make the back-link non-owning: <code>std::weak_ptr&lt;Team&gt; team;</code>.' },
      { t: 'The callback that reads a dead variable', src: String.raw`std::function<void()> makeLogger() {
    std::string prefix = "[app] ";
    return [&prefix] { std::cout << prefix << "started\n"; };   // captures a local by reference
}

auto log = makeLogger();
log();   // prefix was destroyed when makeLogger returned: undefined behaviour`, a: 'The lambda outlives <code>prefix</code>. Capture by value: <code>[prefix]</code>, or move it in: <code>[prefix = std::move(prefix)]</code>. Rule: a lambda that is stored, returned or given to a thread should not capture locals by reference.' },
      { t: 'Every animal says the same thing', id: 'bugs-adv-bug6', code: String.raw`
#include <iostream>
#include <string>
#include <vector>

struct Animal {
    virtual ~Animal() = default;
    virtual std::string sound() const { return "..."; }
};
struct Dog : Animal { std::string sound() const override { return "Woof"; } };
struct Cat : Animal { std::string sound() const override { return "Meow"; } };

int main() {
    std::vector<Animal> zoo{Dog{}, Cat{}};
    for (const auto& a : zoo) std::cout << a.sound() << "\n";
}`, a: 'Object slicing: <code>std::vector&lt;Animal&gt;</code> stores plain Animals, so only the Animal part of each Dog and Cat is copied in. Store <code>std::unique_ptr&lt;Animal&gt;</code> instead.' },
      { t: 'A move that copies', id: 'bugs-adv-bug7', code: String.raw`
#include <iostream>
#include <utility>

struct Buffer {
    Buffer() = default;
    Buffer(const Buffer&) { std::cout << "copied (slow)\n"; }
    Buffer(Buffer&&) noexcept { std::cout << "moved (fast)\n"; }
};

int main() {
    const Buffer config;
    Buffer b = std::move(config);
}`, a: '<code>std::move</code> on a <code>const</code> object produces a <code>const Buffer&amp;&amp;</code>, which cannot bind to the move constructor\'s <code>Buffer&amp;&amp;</code>, so the copy constructor is chosen silently. Do not make objects <code>const</code> if you intend to move from them.' },
      { t: 'The lock that protects nothing', src: String.raw`std::mutex m;
int counter = 0;

void add() {
    std::lock_guard<std::mutex>{m};   // a temporary: unlocked again at the semicolon
    ++counter;                        // not protected: data race
}`, a: 'The lock guard has no name, so it is a temporary destroyed at the end of the statement. Give it a name so it lives to the end of the scope: <code>std::lock_guard lock(m);</code>.' },
      { t: 'The lookup that grows the map', id: 'bugs-adv-bug9', code: String.raw`
#include <iostream>
#include <map>
#include <string>

int priceOf(std::map<std::string, int>& prices, const std::string& item) {
    return prices[item];
}

int main() {
    std::map<std::string, int> prices{{"pen", 15}, {"book", 250}};
    for (std::string item : {"pen", "lamp", "desk", "chair"}) priceOf(prices, item);
    std::cout << "items in catalogue: " << prices.size() << "\n";
}`, a: '<code>operator[]</code> inserts a default value (0) for every missing key, so three bogus items were added. Use <code>find</code> or <code>contains</code>, and take the map by <code>const&amp;</code>, which would have turned this mistake into a compile error.' }
    ],
    practice: [
      { lv: 'e', kind: 'think', q: 'A class has virtual functions but its destructor is not virtual. When does this become a bug?', answer: 'As soon as an object of a derived class is deleted through a pointer to the base: <code>delete basePtr;</code> or a <code>std::unique_ptr&lt;Base&gt;</code> holding a derived object. That is undefined behaviour; typically only the base destructor runs. Add <code>virtual ~Base() = default;</code>.' },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'bugs-adv-p2', code: String.raw`
#include <iostream>
#include <memory>

struct A {
    std::weak_ptr<A> peer;
    ~A() { std::cout << "A freed\n"; }
};

int main() {
    {
        auto x = std::make_shared<A>();
        auto y = std::make_shared<A>();
        x->peer = y;
        y->peer = x;
    }
    std::cout << "done\n";
}` },
      { lv: 'i', kind: 'write', q: 'Fix the slicing bug: store a <code>Dog</code> and a <code>Cat</code> in a container so that looping over it prints <code>Woof</code> then <code>Meow</code>.', starter: String.raw`
#include <iostream>
#include <string>
#include <vector>

struct Animal {
    virtual ~Animal() = default;
    virtual std::string sound() const { return "..."; }
};
struct Dog : Animal { std::string sound() const override { return "Woof"; } };
struct Cat : Animal { std::string sound() const override { return "Meow"; } };

int main() {
    std::vector<Animal> zoo{Dog{}, Cat{}};
    for (const auto& a : zoo) std::cout << a.sound() << "\n";
}`, id: 'bugs-adv-p3', code: String.raw`
#include <iostream>
#include <memory>
#include <string>
#include <vector>

struct Animal {
    virtual ~Animal() = default;
    virtual std::string sound() const { return "..."; }
};
struct Dog : Animal { std::string sound() const override { return "Woof"; } };
struct Cat : Animal { std::string sound() const override { return "Meow"; } };

int main() {
    std::vector<std::unique_ptr<Animal>> zoo;
    zoo.push_back(std::make_unique<Dog>());
    zoo.push_back(std::make_unique<Cat>());
    for (const auto& a : zoo) std::cout << a->sound() << "\n";
}` },
      { lv: 'i', kind: 'write', q: 'Fix the reference cycle so both destructors run. Expected output: <code>team gone</code>, <code>member gone</code>, <code>end of main</code>.', starter: String.raw`
#include <iostream>
#include <memory>

struct Team;
struct Member {
    std::shared_ptr<Team> team;
    ~Member() { std::cout << "member gone\n"; }
};
struct Team {
    std::shared_ptr<Member> lead;
    ~Team() { std::cout << "team gone\n"; }
};

int main() {
    {
        auto t = std::make_shared<Team>();
        t->lead = std::make_shared<Member>();
        t->lead->team = t;
    }
    std::cout << "end of main\n";
}`, id: 'bugs-adv-p4', code: String.raw`
#include <iostream>
#include <memory>

struct Team;
struct Member {
    std::weak_ptr<Team> team;
    ~Member() { std::cout << "member gone\n"; }
};
struct Team {
    std::shared_ptr<Member> lead;
    ~Team() { std::cout << "team gone\n"; }
};

int main() {
    {
        auto t = std::make_shared<Team>();
        t->lead = std::make_shared<Member>();
        t->lead->team = t;
    }
    std::cout << "end of main\n";
}` },
      { lv: 'a', kind: 'write', q: 'This function returns callbacks that capture a loop counter by reference, which dangles. Fix it so calling the three returned callbacks prints <code>job 0</code>, <code>job 1</code>, <code>job 2</code>.', starter: String.raw`
#include <functional>
#include <iostream>
#include <vector>

std::vector<std::function<void()>> makeJobs() {
    std::vector<std::function<void()>> jobs;
    for (int i = 0; i < 3; ++i)
        jobs.push_back([&i] { std::cout << "job " << i << "\n"; });
    return jobs;
}

int main() {
    for (auto& j : makeJobs()) j();
}`, id: 'bugs-adv-p5', code: String.raw`
#include <functional>
#include <iostream>
#include <vector>

std::vector<std::function<void()>> makeJobs() {
    std::vector<std::function<void()>> jobs;
    for (int i = 0; i < 3; ++i)
        jobs.push_back([i] { std::cout << "job " << i << "\n"; });
    return jobs;
}

int main() {
    for (auto& j : makeJobs()) j();
}` },
      { lv: 'a', kind: 'predict', q: 'Is this a move or a copy? What does this print?', id: 'bugs-adv-p6', code: String.raw`
#include <iostream>
#include <utility>
#include <vector>

struct T {
    T() = default;
    T(const T&) { std::cout << "copy\n"; }
    T(T&&) noexcept { std::cout << "move\n"; }
};

T pick(const T& t) { return std::move(t); }

int main() {
    T a;
    T b = pick(a);
    T c = std::move(b);
}` },
      { lv: 'h', kind: 'write', q: 'This code doubles every value and appends the doubled values to the same vector while iterating, which is undefined behaviour. Rewrite it safely so that <code>{1, 2, 3}</code> becomes <code>1 2 3 2 4 6</code>, and print it.', starter: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{1, 2, 3};
    for (int x : v) v.push_back(x * 2);   // UB: invalidates the loop's iterators
    for (int x : v) std::cout << x << " ";
}`, hint: 'Remember the original size, reserve space, then loop by index.', id: 'bugs-adv-p7', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v{1, 2, 3};
    const std::size_t n = v.size();
    v.reserve(n * 2);
    for (std::size_t i = 0; i < n; ++i) v.push_back(v[i] * 2);
    for (std::size_t i = 0; i < v.size(); ++i) std::cout << (i ? " " : "") << v[i];
    std::cout << "\n";
}` },
      { lv: 'h', kind: 'think', q: 'Code review: <code>class Cache { std::string_view key_; public: Cache(const std::string&amp; k) : key_(k) {} };</code>. What is the bug and the fix?', answer: 'The member is a non-owning view into the caller\'s string. If the caller passes a temporary (<code>Cache c(std::string("x"));</code>) or later destroys or changes its string, <code>key_</code> dangles. Store an owning <code>std::string key_;</code>, take the parameter by value and move it in: <code>Cache(std::string k) : key_(std::move(k)) {}</code>.' }
    ] },

  { id: 'cheat-adv', title: 'Cheat sheet: modern C++ for C# developers',
    plain: "One page to keep open while you work: how C# ideas map to C++, which container and which smart pointer to choose, and how to pass parameters.",
    body: `<h2>C# to C++</h2>
<div class="tbl-wrap"><table class="t"><tr><th>C#</th><th>C++</th></tr>
<tr><td><code>class</code> (reference type)</td><td><code>class</code> is a value type; use <code>std::unique_ptr</code> / <code>std::shared_ptr</code> for reference-like ownership</td></tr>
<tr><td><code>IDisposable</code> + <code>using</code></td><td>Destructor (RAII); every local is automatically "using"</td></tr>
<tr><td><code>List&lt;T&gt;</code>, <code>Dictionary&lt;K,V&gt;</code>, <code>HashSet&lt;T&gt;</code></td><td><code>std::vector</code>, <code>std::unordered_map</code>, <code>std::unordered_set</code></td></tr>
<tr><td>LINQ</td><td><code>&lt;algorithm&gt;</code> and <code>std::views</code> pipelines</td></tr>
<tr><td><code>Func&lt;T,R&gt;</code>, lambdas</td><td><code>std::function&lt;R(T)&gt;</code>, lambdas with explicit captures</td></tr>
<tr><td>Generics + <code>where</code></td><td>Templates + concepts</td></tr>
<tr><td><code>int?</code></td><td><code>std::optional&lt;int&gt;</code></td></tr>
<tr><td><code>string</code> (immutable)</td><td><code>std::string</code> (mutable value), <code>std::string_view</code> for read-only parameters</td></tr>
<tr><td><code>Span&lt;T&gt;</code></td><td><code>std::span&lt;T&gt;</code></td></tr>
<tr><td><code>Task</code> / <code>await</code></td><td><code>std::async</code> / <code>std::future</code> (blocking), threads</td></tr>
<tr><td><code>lock</code></td><td><code>std::lock_guard</code> / <code>std::scoped_lock</code></td></tr>
<tr><td><code>sealed</code>, <code>abstract</code></td><td><code>final</code>, pure virtual <code>= 0</code></td></tr>
<tr><td><code>record</code> equality</td><td><code>bool operator==(const T&amp;) const = default;</code></td></tr>
<tr><td><code>const</code></td><td><code>constexpr</code></td></tr>
<tr><td><code>readonly</code> field</td><td><code>const</code> member (or just don't expose a setter)</td></tr></table></div>
<h2>Choosing a container</h2>
<div class="tbl-wrap"><table class="t"><tr><th>You need</th><th>Use</th></tr>
<tr><td>A list of things (default choice)</td><td><code>std::vector</code></td></tr>
<tr><td>Fixed size known at compile time</td><td><code>std::array</code></td></tr>
<tr><td>Look up by key, order irrelevant</td><td><code>std::unordered_map</code></td></tr>
<tr><td>Look up by key, sorted iteration or range queries</td><td><code>std::map</code></td></tr>
<tr><td>Unique values</td><td><code>std::unordered_set</code> / <code>std::set</code></td></tr>
<tr><td>Fast add or remove at both ends</td><td><code>std::deque</code></td></tr>
<tr><td>FIFO / LIFO / priority</td><td><code>std::queue</code> / <code>std::stack</code> / <code>std::priority_queue</code></td></tr></table></div>
<h2>Ownership and parameter passing</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Situation</th><th>Write</th></tr>
<tr><td>Cheap type (int, double, small struct), read only</td><td><code>f(int x)</code></td></tr>
<tr><td>Expensive type, read only</td><td><code>f(const Big&amp; x)</code>; strings: <code>std::string_view</code>; arrays: <code>std::span&lt;const T&gt;</code></td></tr>
<tr><td>Modify the caller's object</td><td><code>f(Big&amp; x)</code></td></tr>
<tr><td>Keep a copy inside (constructor, setter)</td><td><code>f(Big x)</code>, then <code>member = std::move(x)</code></td></tr>
<tr><td>Take ownership of a heap object</td><td><code>f(std::unique_ptr&lt;T&gt; p)</code></td></tr>
<tr><td>Share ownership</td><td><code>f(std::shared_ptr&lt;T&gt; p)</code></td></tr>
<tr><td>Maybe-absent object you do not own</td><td><code>f(T* p)</code> (may be null)</td></tr>
<tr><td>Return a result</td><td>Return by value; <code>std::optional</code> if it may be missing</td></tr></table></div>
<h2>Special member functions</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Member</th><th>Runs when</th></tr>
<tr><td><code>T(const T&amp;)</code></td><td>A new object is made from an existing lvalue: <code>T b = a;</code></td></tr>
<tr><td><code>T(T&amp;&amp;)</code></td><td>A new object is made from an rvalue: <code>T b = std::move(a);</code>, temporaries</td></tr>
<tr><td><code>operator=(const T&amp;)</code></td><td>An existing object is assigned from an lvalue: <code>b = a;</code></td></tr>
<tr><td><code>operator=(T&amp;&amp;)</code></td><td>An existing object is assigned from an rvalue</td></tr>
<tr><td><code>~T()</code></td><td>End of scope, <code>delete</code>, owning container or smart pointer releases it</td></tr></table></div>
<p>Rule of zero: if every member manages itself, write none of these.</p>`,
    examples: [
      { t: 'Modern C++ in one screen', id: 'cheat-adv-ex1', code: String.raw`
#include <algorithm>
#include <format>
#include <iostream>
#include <map>
#include <memory>
#include <optional>
#include <ranges>
#include <string>
#include <vector>

struct Employee {
    std::string name;
    int dept;
    double salary;
    auto operator<=>(const Employee&) const = default;
};

std::optional<Employee> find(const std::vector<Employee>& all, std::string_view name) {
    auto it = std::ranges::find(all, name, &Employee::name);
    if (it == all.end()) return std::nullopt;
    return *it;
}

int main() {
    std::vector<Employee> staff{{"Asha", 20, 120000}, {"Ravi", 20, 85000}, {"Meena", 10, 70000}, {"John", 10, 55000}};

    std::map<int, double> payroll;
    for (const auto& [name, dept, salary] : staff) payroll[dept] += salary;
    for (const auto& [dept, total] : payroll) std::cout << std::format("dept {}: {:>9.2f}\n", dept, total);

    auto highEarners = staff | std::views::filter([](const Employee& e) { return e.salary > 80000; })
                             | std::views::transform(&Employee::name);
    for (const auto& n : highEarners) std::cout << n << " ";
    std::cout << "\n";

    if (auto e = find(staff, "Meena")) std::cout << e->name << " is in dept " << e->dept << "\n";
    auto owner = std::make_unique<Employee>(staff.front());
    std::cout << "owned: " << owner->name << "\n";
}` }
    ],
    practice: [
      { lv: 'e', kind: 'think', q: 'Which container would you use for a phone book you want to print alphabetically, and which for a cache keyed by user id where order does not matter?', answer: 'Alphabetical printing: <code>std::map&lt;std::string, std::string&gt;</code>, which keeps keys sorted. The cache: <code>std::unordered_map&lt;int, User&gt;</code>, which has average O(1) lookup and no ordering cost.' },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'cheat-adv-p2', code: String.raw`
#include <iostream>
#include <memory>
#include <optional>
#include <string>

int main() {
    std::optional<std::string> nick;
    auto p = std::make_shared<int>(10);
    auto q = p;
    std::cout << nick.value_or("none") << " " << p.use_count() << " " << *q << "\n";
}` },
      { lv: 'i', kind: 'think', q: 'A constructor needs to store a <code>std::string</code> it receives. How should it take the parameter, and why?', answer: 'By value, then move it into the member: <code>Person(std::string name) : name_(std::move(name)) {}</code>. A caller passing a temporary or <code>std::move(x)</code> pays only moves; a caller passing an lvalue pays one copy, which was needed anyway. One overload handles both cases efficiently.' },
      { lv: 'i', kind: 'write', q: 'Write a C++ version of this C# snippet and print the same output: <code>var words = new List&lt;string&gt; {"delta", "alpha", "charlie", "bravo"}; foreach (var w in words.Where(w =&gt; w.Length &gt; 5).OrderBy(w =&gt; w)) Console.WriteLine(w);</code> (prints <code>charlie</code>).', id: 'cheat-adv-p4', code: String.raw`
#include <algorithm>
#include <iostream>
#include <iterator>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> words{"delta", "alpha", "charlie", "bravo"};
    std::vector<std::string> result;
    std::copy_if(words.begin(), words.end(), std::back_inserter(result),
                 [](const std::string& w) { return w.size() > 5; });
    std::ranges::sort(result);
    for (const auto& w : result) std::cout << w << "\n";
}` },
      { lv: 'a', kind: 'write', q: 'Translate this C# into C++: <code>class Logger : IDisposable { public Logger() { Console.WriteLine("open log"); } public void Write(string m) { Console.WriteLine("log: " + m); } public void Dispose() { Console.WriteLine("close log"); } }</code> used as <code>using (var l = new Logger()) { l.Write("hi"); } Console.WriteLine("after");</code>. Output: <code>open log</code>, <code>log: hi</code>, <code>close log</code>, <code>after</code>.', id: 'cheat-adv-p5', code: String.raw`
#include <iostream>
#include <string_view>

class Logger {
public:
    Logger()  { std::cout << "open log\n"; }
    ~Logger() { std::cout << "close log\n"; }
    void write(std::string_view m) { std::cout << "log: " << m << "\n"; }
    Logger(const Logger&) = delete;
    Logger& operator=(const Logger&) = delete;
};

int main() {
    {
        Logger l;
        l.write("hi");
    }
    std::cout << "after\n";
}` },
      { lv: 'h', kind: 'predict', q: 'Everything from this track in one program. What does this print?', id: 'cheat-adv-p6', code: String.raw`
#include <iostream>
#include <memory>
#include <ranges>
#include <variant>
#include <vector>

struct Node {
    int v;
    explicit Node(int x) : v(x) {}
    ~Node() { std::cout << "~" << v << " "; }
};

int main() {
    {
        std::vector<std::unique_ptr<Node>> nodes;
        for (int i : std::views::iota(1, 4)) nodes.push_back(std::make_unique<Node>(i * 10));
        std::variant<int, double> x = 2.5;
        std::cout << (std::holds_alternative<double>(x) ? "double " : "int ");
        auto taken = std::move(nodes[1]);
        std::cout << (nodes[1] ? "full " : "empty ") << taken->v << "\n";
        for (auto& n : nodes) n.reset();
    }
    std::cout << "end\n";
}` }
    ] }
 ]}
]};
