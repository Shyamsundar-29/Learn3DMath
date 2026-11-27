const TRACK_EXPERT = { id: 'expert', name: 'C++ Expert', level: 'Expert', parts: [
 { name: 'Memory and objects', topics: [
  { id: 'memory-layout', title: 'Memory layout: size, alignment and padding',
    plain: `Every type has a <b>size</b> and an <b>alignment</b>. The compiler inserts invisible padding bytes so each member sits at an address that is a multiple of its alignment. Field order changes how much padding you pay for.`,
    think: `Packing a suitcase where some items must sit against a wall marked every 4 or 8 centimetres. Put the big rigid items first and the small ones fill the gaps; put them in a random order and you waste space.`,
    syntax: String.raw`sizeof(T)            // bytes one T occupies, padding included
alignof(T)           // required address multiple for T
offsetof(S, member)  // byte offset of a member (standard-layout types)
alignas(64) T x;     // ask for a stricter alignment`,
    body: `<p>On MSVC x64, <code>char</code> is 1 byte, <code>short</code> 2, <code>int</code> 4, <code>double</code> and pointers 8, and each type's alignment equals its size. A struct's alignment is the largest alignment of its members, and its size is rounded up to a multiple of that alignment so arrays of it stay aligned.</p>
<h2>Why seniors care</h2>
<ul><li>Hot structs that are smaller fit more items per cache line, which is often the cheapest speed-up you can get.</li>
<li>Binary file formats and network packets need exact layouts; padding silently breaks them.</li>
<li>The rule of thumb: order members from largest alignment to smallest.</li></ul>
<div class="tbl-wrap"><table class="t"><tr><th>Type (MSVC x64)</th><th>sizeof</th><th>alignof</th></tr>
<tr><td><code>char</code>, <code>bool</code></td><td>1</td><td>1</td></tr><tr><td><code>short</code></td><td>2</td><td>2</td></tr>
<tr><td><code>int</code>, <code>float</code></td><td>4</td><td>4</td></tr><tr><td><code>long</code></td><td>4</td><td>4</td></tr>
<tr><td><code>long long</code>, <code>double</code>, <code>T*</code></td><td>8</td><td>8</td></tr></table></div>
<p>If you know C#: this is what <code>[StructLayout(LayoutKind.Sequential)]</code> gives you by default, and <code>Pack = 1</code> is MSVC's <code>#pragma pack(1)</code>.</p>`,
    examples: [
      { t: 'Same fields, different order', id: 'memory-layout-ex1', code: String.raw`
#include <iostream>

struct Bad  { char a; double b; char c; };   // 1 + 7 pad + 8 + 1 + 7 pad
struct Good { double b; char a; char c; };   // 8 + 1 + 1 + 6 pad

int main() {
    std::cout << "Bad:  " << sizeof(Bad)  << " bytes\n";
    std::cout << "Good: " << sizeof(Good) << " bytes\n";
}`, expect: `Reordering saves 8 bytes per object. In an array of a million, that is 8 MB less memory traffic.` },
      { t: 'See where each member lives', id: 'memory-layout-ex2', code: String.raw`
#include <cstddef>
#include <iostream>

struct Packet {
    char kind;
    int length;
    short flags;
    double stamp;
};

int main() {
    std::cout << "kind   at " << offsetof(Packet, kind) << "\n";
    std::cout << "length at " << offsetof(Packet, length) << "\n";
    std::cout << "flags  at " << offsetof(Packet, flags) << "\n";
    std::cout << "stamp  at " << offsetof(Packet, stamp) << "\n";
    std::cout << "size " << sizeof(Packet) << ", align " << alignof(Packet) << "\n";
}`, expect: `There are 3 padding bytes after <code>kind</code> and 6 after <code>flags</code>.` },
      { t: 'Asking for more alignment', id: 'memory-layout-ex3', code: String.raw`
#include <iostream>

struct alignas(64) CacheLine {
    int value;
};

int main() {
    std::cout << sizeof(CacheLine) << " " << alignof(CacheLine) << "\n";
    CacheLine lines[4];
    std::cout << sizeof(lines) << "\n";
}`, expect: `<code>alignas(64)</code> makes every element start on its own 64-byte cache line.` }
    ],
    warn: [`Never <code>memcpy</code> a struct into a file or socket and expect another compiler or platform to read it back. Padding, alignment and byte order can all differ. Serialize field by field.`],
    tips: [`<code>static_assert(sizeof(Header) == 12);</code> turns an accidental layout change into a compile error.`],
    practice: [
      { lv: 'e', kind: 'predict', q: `What does this print on MSVC x64?`, id: 'memory-layout-p1', code: String.raw`
#include <iostream>
struct A { int x; char c; };
int main() { std::cout << sizeof(A) << "\n"; }` },
      { lv: 'e', kind: 'think', q: `Why is a struct's size rounded up to a multiple of its alignment, even after the last member?`, answer: `So that in an array, the next element also starts at a correctly aligned address. Without the tail padding, element 1 of <code>A[2]</code> would be misaligned.` },
      { lv: 'i', kind: 'predict', q: `What does this print on MSVC x64?`, id: 'memory-layout-p2', code: String.raw`
#include <iostream>
struct B { char a; short b; char c; int d; };
int main() { std::cout << sizeof(B) << " " << alignof(B) << "\n"; }` },
      { lv: 'i', kind: 'write', q: `Reorder the members of <code>struct Node { bool used; double weight; int id; char tag; };</code> so its size is as small as possible, and print <code>size 16</code>.`, hint: `Largest alignment first: double, then int, then the 1-byte members.`, id: 'memory-layout-p3', code: String.raw`
#include <iostream>
struct Node { double weight; int id; bool used; char tag; };
int main() { std::cout << "size " << sizeof(Node) << "\n"; }` },
      { lv: 'a', kind: 'write', q: `Use <code>offsetof</code> to print the offset of every member of <code>struct Rec { char a; double b; int c; };</code>, one per line as <code>a 0</code>, <code>b 8</code>, <code>c 16</code>, then <code>size 24</code>.`, id: 'memory-layout-p4', code: String.raw`
#include <cstddef>
#include <iostream>
struct Rec { char a; double b; int c; };
int main() {
    std::cout << "a " << offsetof(Rec, a) << "\n";
    std::cout << "b " << offsetof(Rec, b) << "\n";
    std::cout << "c " << offsetof(Rec, c) << "\n";
    std::cout << "size " << sizeof(Rec) << "\n";
}` },
      { lv: 'a', kind: 'write', q: `A file header must be exactly 8 bytes: a 4-byte <code>magic</code>, a 2-byte <code>version</code> and a 2-byte <code>count</code>. Declare it with fixed-width types, add a <code>static_assert</code> on its size, and print <code>8</code>.`, id: 'memory-layout-p5', code: String.raw`
#include <cstdint>
#include <iostream>
struct Header {
    std::uint32_t magic;
    std::uint16_t version;
    std::uint16_t count;
};
static_assert(sizeof(Header) == 8, "Header must be 8 bytes");
int main() { std::cout << sizeof(Header) << "\n"; }` },
      { lv: 'h', kind: 'predict', q: `An empty struct and inheritance. What does this print on MSVC x64?`, id: 'memory-layout-p6', code: String.raw`
#include <iostream>
struct Empty {};
struct Holder { Empty e; int x; };
struct Derived : Empty { int x; };
int main() { std::cout << sizeof(Empty) << " " << sizeof(Holder) << " " << sizeof(Derived) << "\n"; }` },
      { lv: 'h', kind: 'write', q: `C++20 adds <code>[[no_unique_address]]</code> so an empty member can take no space. On MSVC you spell it <code>[[msvc::no_unique_address]]</code>. Give <code>struct Map { [[msvc::no_unique_address]] Empty cmp; int size; };</code> and print <code>sizeof(Map)</code>, which is <code>4</code>.`, hint: `MSVC accepts the standard spelling but ignores it for ABI reasons; the msvc:: one is what takes effect.`, id: 'memory-layout-p7', code: String.raw`
#include <iostream>
struct Empty {};
struct Map {
    [[msvc::no_unique_address]] Empty cmp;
    int size;
};
int main() { std::cout << sizeof(Map) << "\n"; }` }
    ] },
  { id: 'object-lifetime', title: 'Object lifetime: storage, placement new and destruction',
    plain: `Memory (storage) and an object living in it are two different things. You can get raw storage first, start an object's lifetime in it with <b>placement new</b>, end it with an explicit destructor call, and reuse the same bytes for another object.`,
    think: `A hotel room is storage. A guest checking in starts a lifetime; checking out ends it. The room still exists between guests, and you must not talk to a guest who has checked out.`,
    syntax: String.raw`alignas(T) std::byte buf[sizeof(T)];
T* p = new (buf) T(args);   // start a lifetime in existing storage
p->~T();                    // end it; the storage stays
std::construct_at(p, args); // C++20 spelling of placement new
std::destroy_at(p);         // C++17 spelling of p->~T()`,
    body: `<p>This is how <code>std::vector</code>, <code>std::optional</code> and every pool allocator work: they reserve raw bytes, then construct and destroy elements inside them as needed. <code>vector::reserve</code> gets storage without creating any objects.</p>
<ul><li>Placement new does not allocate. It only runs the constructor at the address you give.</li>
<li>Objects created with placement new are never freed with <code>delete</code>. You call the destructor yourself, then release the storage the way you got it.</li>
<li>After a lifetime ends, old pointers to it are not usable for the new object in every case. <code>std::launder</code> exists for the rare cases (const members, different types) where the compiler could otherwise assume the old value.</li></ul>
<p>If you know C#: there is no equivalent. The GC owns both storage and lifetime; C++ lets you separate them.</p>`,
    examples: [
      { t: 'Construct and destroy in a buffer', id: 'object-lifetime-ex1', code: String.raw`
#include <iostream>
#include <new>
#include <string>

struct Widget {
    std::string name;
    explicit Widget(std::string n) : name(std::move(n)) { std::cout << "construct " << name << "\n"; }
    ~Widget() { std::cout << "destroy " << name << "\n"; }
};

int main() {
    alignas(Widget) unsigned char storage[sizeof(Widget)];
    Widget* w = new (storage) Widget("first");
    w->~Widget();
    w = new (storage) Widget("second");   // same bytes, new object
    std::cout << "using " << w->name << "\n";
    w->~Widget();
}`, expect: `The storage outlives both objects. Each destructor runs exactly once because we call it.` },
      { t: 'reserve gives storage, not objects', id: 'object-lifetime-ex2', code: String.raw`
#include <iostream>
#include <vector>

struct Noisy {
    int id;
    explicit Noisy(int i) : id(i) { std::cout << "make " << id << "\n"; }
};

int main() {
    std::vector<Noisy> v;
    v.reserve(3);
    std::cout << "size " << v.size() << ", capacity " << v.capacity() << "\n";
    v.emplace_back(1);
    v.emplace_back(2);
    std::cout << "size " << v.size() << "\n";
}`, expect: `No constructor runs during <code>reserve</code>. <code>emplace_back</code> uses placement new into the reserved space.` },
      { t: 'The C++20 spellings', id: 'object-lifetime-ex3', code: String.raw`
#include <iostream>
#include <memory>

struct Point { int x, y; Point(int a, int b) : x(a), y(b) {} };

int main() {
    alignas(Point) unsigned char raw[sizeof(Point)];
    Point* p = std::construct_at(reinterpret_cast<Point*>(raw), 3, 4);
    std::cout << p->x + p->y << "\n";
    std::destroy_at(p);
}` }
    ],
    warn: [`Calling <code>delete</code> on an object made with placement new frees memory that <code>new</code> never allocated. That crashes or corrupts the heap. Call the destructor only.`,
      `Using an object after its destructor ran is undefined behaviour, even though the bytes are still there and often still look right.`],
    tips: [`Always give a raw buffer <code>alignas(T)</code>. A plain <code>char buf[sizeof(T)]</code> may be misaligned for <code>T</code>.`],
    practice: [
      { lv: 'e', kind: 'think', q: `What is the difference between ending an object's lifetime and freeing its memory?`, answer: `Ending the lifetime runs the destructor; the bytes still belong to whoever owns the storage. Freeing gives the bytes back to the allocator. <code>delete p</code> does both in one step; with placement new you do them separately.` },
      { lv: 'e', kind: 'predict', q: `What does this print?`, id: 'object-lifetime-p1', code: String.raw`
#include <iostream>
#include <new>
struct T { T() { std::cout << "T "; } ~T() { std::cout << "~T "; } };
int main() {
    alignas(T) unsigned char buf[sizeof(T)];
    T* t = new (buf) T;
    t->~T();
    std::cout << "end\n";
}` },
      { lv: 'i', kind: 'predict', q: `How many times does "make" print, and what is the capacity?`, id: 'object-lifetime-p2', code: String.raw`
#include <iostream>
#include <vector>
struct M { M() { std::cout << "make\n"; } };
int main() {
    std::vector<M> v;
    v.reserve(5);
    v.resize(2);
    std::cout << v.capacity() << "\n";
}` },
      { lv: 'i', kind: 'write', q: `Create a <code>std::string</code> with placement new inside an aligned buffer, set it to <code>"hello"</code>, print it, then destroy it. Output: <code>hello</code>.`, id: 'object-lifetime-p3', code: String.raw`
#include <iostream>
#include <new>
#include <string>
int main() {
    alignas(std::string) unsigned char buf[sizeof(std::string)];
    std::string* s = new (buf) std::string("hello");
    std::cout << *s << "\n";
    s->~basic_string();
}` },
      { lv: 'a', kind: 'write', q: `Write a tiny <code>Slot&lt;T&gt;</code> that holds raw storage for one T, with <code>emplace(args...)</code>, <code>get()</code> and <code>reset()</code> (destroys if full). Use it with an <code>int</code>: emplace 7, print it, reset, then print <code>empty</code>. Output: <code>7</code> then <code>empty</code>.`, hint: `Keep a <code>bool full</code>. Use <code>std::construct_at</code> and <code>std::destroy_at</code>.`, id: 'object-lifetime-p4', code: String.raw`
#include <iostream>
#include <memory>
#include <utility>
template <typename T>
class Slot {
    alignas(T) unsigned char buf_[sizeof(T)];
    bool full_ = false;
public:
    template <typename... A> void emplace(A&&... a) { reset(); std::construct_at(ptr(), std::forward<A>(a)...); full_ = true; }
    T& get() { return *ptr(); }
    bool full() const { return full_; }
    void reset() { if (full_) { std::destroy_at(ptr()); full_ = false; } }
    ~Slot() { reset(); }
private:
    T* ptr() { return reinterpret_cast<T*>(buf_); }
};
int main() {
    Slot<int> s;
    s.emplace(7);
    std::cout << s.get() << "\n";
    s.reset();
    std::cout << (s.full() ? "full" : "empty") << "\n";
}` },
      { lv: 'a', kind: 'predict', q: `What does this print?`, id: 'object-lifetime-p5', code: String.raw`
#include <iostream>
#include <memory>
struct L { int n; explicit L(int v) : n(v) { std::cout << "+" << n; } ~L() { std::cout << "-" << n; } };
int main() {
    alignas(L) unsigned char b[sizeof(L) * 2];
    L* p = reinterpret_cast<L*>(b);
    std::construct_at(p, 1);
    std::construct_at(p + 1, 2);
    std::destroy(p, p + 2);
    std::cout << "\n";
}` },
      { lv: 'h', kind: 'think', q: `Why does <code>std::vector::push_back</code> need to construct the new element before destroying the old buffer when it grows, and what does that mean for exception safety?`, answer: `It allocates a bigger buffer, copies or moves elements into it, and only then destroys the old ones. If constructing the new element or moving throws, the old buffer is still intact, so the vector is unchanged (the strong guarantee). That is also why vector only moves elements whose move constructor is <code>noexcept</code>; otherwise it copies.` },
      { lv: 'h', kind: 'write', q: `Show the strong guarantee: make a type whose move constructor is <b>not</b> noexcept and print <code>copy</code> or <code>move</code> from its constructors. Push two temporaries into a <code>std::vector</code> with no reserve, then print a newline. The second push grows the buffer, and because the move might throw, the old element is <b>copied</b> into the new buffer. Output: <code>move move copy</code>.`, hint: `push_back(T{}) moves the temporary in. On growth the old element is copied because the move might throw.`, id: 'object-lifetime-p6', code: String.raw`
#include <iostream>
#include <vector>
struct T {
    T() {}
    T(const T&) { std::cout << "copy "; }
    T(T&&) { std::cout << "move "; }   // not noexcept
};
int main() {
    std::vector<T> v;
    v.push_back(T{});
    v.push_back(T{});
    std::cout << "\n";
}` }
    ] },
  { id: 'allocators-arenas', title: 'Allocators: arenas, pools and pmr',
    plain: `General-purpose <code>new</code> is flexible but slow and fragments memory. Systems code often grabs one big block and hands out pieces of it itself: an <b>arena</b> (bump pointer, free everything at once) or a <b>pool</b> (fixed-size blocks on a free list).`,
    think: `Buying paper one sheet at a time from a shop versus buying a ream and tearing sheets off yourself. When the job is done you throw away the whole ream.`,
    syntax: String.raw`#include <memory_resource>
std::byte buffer[1024];
std::pmr::monotonic_buffer_resource arena(buffer, sizeof(buffer));
std::pmr::vector<int> v(&arena);   // allocates from the buffer`,
    body: `<h2>Arena (bump) allocator</h2><p>Keep an offset into a block. To allocate, round the offset up to the alignment, return that address and move the offset forward. Freeing one item is not possible; you reset the whole arena. Perfect for per-frame or per-request data.</p>
<h2>Pool allocator</h2><p>All blocks are the same size. Free blocks are linked through their own memory (the free list). Allocate and free are both a couple of pointer moves.</p>
<h2>std::pmr</h2><p>C++17 polymorphic memory resources let standard containers take an allocator at run time. <code>monotonic_buffer_resource</code> is an arena; <code>unsynchronized_pool_resource</code> is a set of pools.</p>
<p>If you know C#: <code>ArrayPool&lt;T&gt;.Shared</code> and <code>stackalloc</code> serve the same goal of avoiding GC allocations in hot paths.</p>`,
    examples: [
      { t: 'A bump allocator', id: 'allocators-arenas-ex1', code: String.raw`
#include <cstddef>
#include <iostream>

class Arena {
    alignas(16) unsigned char buf_[256];
    std::size_t used_ = 0;
public:
    void* alloc(std::size_t size, std::size_t align) {
        std::size_t start = (used_ + align - 1) / align * align;   // round up
        if (start + size > sizeof(buf_)) return nullptr;
        used_ = start + size;
        return buf_ + start;
    }
    std::size_t used() const { return used_; }
    void reset() { used_ = 0; }
};

int main() {
    Arena a;
    a.alloc(1, 1);                 // offset 0..1
    a.alloc(8, 8);                 // rounds up to 8, now 16
    a.alloc(4, 4);                 // 16..20
    std::cout << "used " << a.used() << "\n";
    a.reset();
    std::cout << "after reset " << a.used() << "\n";
}`, expect: `The 1-byte allocation costs 8 bytes because the next one needs 8-byte alignment.` },
      { t: 'A pool with a free list', id: 'allocators-arenas-ex2', code: String.raw`
#include <iostream>

class Pool {
    union Block { Block* next; double payload; };
    Block blocks_[4];
    Block* free_;
public:
    Pool() {
        for (int i = 0; i < 3; ++i) blocks_[i].next = &blocks_[i + 1];
        blocks_[3].next = nullptr;
        free_ = &blocks_[0];
    }
    void* alloc() { if (!free_) return nullptr; Block* b = free_; free_ = b->next; return b; }
    void release(void* p) { Block* b = static_cast<Block*>(p); b->next = free_; free_ = b; }
    int index(void* p) const { return static_cast<int>(static_cast<Block*>(p) - blocks_); }
};

int main() {
    Pool pool;
    void* a = pool.alloc();
    void* b = pool.alloc();
    std::cout << pool.index(a) << " " << pool.index(b) << "\n";
    pool.release(a);
    void* c = pool.alloc();       // reuses block 0
    std::cout << pool.index(c) << "\n";
}`, expect: `Freed blocks go to the front of the list, so the next allocation reuses the most recently freed (and probably still cached) block.` },
      { t: 'Standard containers on an arena', id: 'allocators-arenas-ex3', code: String.raw`
#include <iostream>
#include <memory_resource>
#include <vector>

int main() {
    unsigned char buffer[1024];
    std::pmr::monotonic_buffer_resource arena(buffer, sizeof(buffer));
    std::pmr::vector<int> v(&arena);
    for (int i = 1; i <= 5; ++i) v.push_back(i * i);
    int sum = 0;
    for (int x : v) sum += x;
    std::cout << "sum " << sum << "\n";
}`, expect: `Every growth of the vector came from <code>buffer</code> on the stack, with no heap call.` }
    ],
    warn: [`Objects in an arena must not outlive it. Resetting the arena while something still points into it gives you dangling pointers that look valid.`],
    tips: [`Measure first. Modern <code>malloc</code> is fast for small sizes; arenas pay off when you make many short-lived allocations together, such as per frame or per request.`],
    practice: [
      { lv: 'e', kind: 'think', q: `Why can a bump allocator not free a single allocation?`, answer: `It only tracks one offset. Freeing something in the middle would leave a hole it has no way to record. It frees everything at once by resetting the offset.` },
      { lv: 'e', kind: 'predict', q: `Using the rounding rule <code>start = (used + align - 1) / align * align</code>, what does this print?`, id: 'allocators-arenas-p1', code: String.raw`
#include <iostream>
int main() {
    unsigned used = 0;
    auto take = [&](unsigned size, unsigned align) { used = (used + align - 1) / align * align; used += size; };
    take(3, 1);
    take(4, 4);
    take(2, 2);
    std::cout << used << "\n";
}` },
      { lv: 'i', kind: 'write', q: `Write <code>alignUp(n, a)</code> for a power-of-two <code>a</code> using bit operations instead of division, and print <code>alignUp(13, 8)</code> and <code>alignUp(16, 8)</code> as <code>16 16</code>.`, hint: `<code>(n + a - 1) &amp; ~(a - 1)</code>`, id: 'allocators-arenas-p2', code: String.raw`
#include <cstddef>
#include <iostream>
std::size_t alignUp(std::size_t n, std::size_t a) { return (n + a - 1) & ~(a - 1); }
int main() { std::cout << alignUp(13, 8) << " " << alignUp(16, 8) << "\n"; }` },
      { lv: 'i', kind: 'predict', q: `What does this pool print?`, id: 'allocators-arenas-p3', code: String.raw`
#include <iostream>
int main() {
    int next[4] = {1, 2, 3, -1};   // free list by index
    int head = 0;
    auto take = [&]() { int b = head; head = next[b]; return b; };
    auto give = [&](int b) { next[b] = head; head = b; };
    int a = take(), b = take();
    give(a);
    int c = take(), d = take();
    std::cout << a << b << c << d << "\n";
}` },
      { lv: 'a', kind: 'write', q: `Give the <code>Arena</code> from the first example a <code>template &lt;typename T&gt; T* make(args...)</code> that allocates <code>sizeof(T)</code> with <code>alignof(T)</code> and constructs the object there. Make an <code>int</code> 5 and a <code>double</code> 2.5, print them as <code>5 2.5</code>, then <code>used 16</code>.`, id: 'allocators-arenas-p4', code: String.raw`
#include <cstddef>
#include <iostream>
#include <new>
#include <utility>
class Arena {
    alignas(16) unsigned char buf_[256];
    std::size_t used_ = 0;
public:
    void* alloc(std::size_t size, std::size_t align) {
        std::size_t start = (used_ + align - 1) / align * align;
        if (start + size > sizeof(buf_)) return nullptr;
        used_ = start + size;
        return buf_ + start;
    }
    template <typename T, typename... A> T* make(A&&... a) { return new (alloc(sizeof(T), alignof(T))) T(std::forward<A>(a)...); }
    std::size_t used() const { return used_; }
};
int main() {
    Arena arena;
    int* i = arena.make<int>(5);
    double* d = arena.make<double>(2.5);
    std::cout << *i << " " << *d << "\n";
    std::cout << "used " << arena.used() << "\n";
}` },
      { lv: 'a', kind: 'write', q: `Use <code>std::pmr::monotonic_buffer_resource</code> over a 512-byte stack buffer to back a <code>std::pmr::string</code>. Append <code>"arena"</code> and <code>"-backed"</code> and print the result: <code>arena-backed</code>.`, id: 'allocators-arenas-p5', code: String.raw`
#include <iostream>
#include <memory_resource>
#include <string>
int main() {
    unsigned char buf[512];
    std::pmr::monotonic_buffer_resource res(buf, sizeof(buf));
    std::pmr::string s(&res);
    s += "arena";
    s += "-backed";
    std::cout << s << "\n";
}` },
      { lv: 'h', kind: 'write', q: `Write a fixed-capacity <code>ObjectPool&lt;T, N&gt;</code> with <code>create(args...)</code> returning <code>T*</code> (or nullptr when full) and <code>destroy(T*)</code> that runs the destructor and returns the block to the free list. With N = 2 and a <code>Node</code> that prints <code>+id </code> when constructed and <code>-id </code> when destroyed: create 1 and 2, try to create 3 (print <code>full </code> when it fails), destroy 1, create 4, then destroy 2 and 4. Output on one line: <code>+1 +2 full -1 +4 -2 -4</code>.`, hint: `Store <code>alignas(T) unsigned char storage[N][sizeof(T)]</code> and an array of next indexes.`, id: 'allocators-arenas-p6', code: String.raw`
#include <iostream>
#include <new>
#include <utility>
template <typename T, int N>
class ObjectPool {
    alignas(T) unsigned char storage_[N][sizeof(T)];
    int next_[N];
    int head_ = 0;
public:
    ObjectPool() { for (int i = 0; i < N; ++i) next_[i] = i + 1 < N ? i + 1 : -1; }
    template <typename... A> T* create(A&&... a) {
        if (head_ < 0) return nullptr;
        int b = head_; head_ = next_[b];
        return new (storage_[b]) T(std::forward<A>(a)...);
    }
    void destroy(T* p) {
        int b = static_cast<int>(reinterpret_cast<unsigned char*>(p) - storage_[0]) / static_cast<int>(sizeof(T));
        p->~T();
        next_[b] = head_; head_ = b;
    }
};
struct Node { int id; explicit Node(int i) : id(i) { std::cout << "+" << id << " "; } ~Node() { std::cout << "-" << id << " "; } };
int main() {
    ObjectPool<Node, 2> pool;
    Node* a = pool.create(1);
    Node* b = pool.create(2);
    if (!pool.create(3)) std::cout << "full ";
    pool.destroy(a);
    Node* d = pool.create(4);
    pool.destroy(b);
    pool.destroy(d);
    std::cout << "\n";
}` },
      { lv: 'h', kind: 'think', q: `A game allocates thousands of particles per frame and frees them all at the end of the frame. Which allocator fits, and what bug class does it rule out and introduce?`, answer: `An arena reset once per frame: allocation is a pointer bump and freeing is free. It removes leaks and fragmentation for that data. It introduces dangling pointers if anything keeps a particle pointer past the reset, so per-frame data must never be stored in long-lived objects.` }
    ] },
  { id: 'small-buffer', title: 'Small buffer optimisation (SSO)',
    plain: `Short strings and small callables are stored <b>inside</b> the object instead of on the heap. <code>std::string</code> on MSVC keeps up to 15 characters in its own 32 bytes; longer strings move to a heap buffer.`,
    think: `A wallet with a coin pocket. Small change goes in the pocket; only when you have too much do you go and get a bag.`,
    syntax: String.raw`sizeof(std::string)       // 32 on MSVC x64
std::string s = "short";  // no heap allocation
s.capacity()              // 15 while in the internal buffer`,
    body: `<p>The object reserves a few bytes that hold either the characters themselves or a pointer to heap storage, plus the size and capacity. A flag (or the capacity value) tells which mode it is in. The same trick appears in <code>std::function</code>, <code>std::any</code> and many third-party vectors such as <code>small_vector</code>.</p>
<ul><li>Copying a short string copies 32 bytes and no allocation happens.</li>
<li>Moving a short string still copies its characters, so "moves are free" is not true for SSO types.</li>
<li>The exact limits are implementation details: MSVC 15 chars, libstdc++ 15, libc++ 22.</li></ul>`,
    examples: [
      { t: 'When does std::string leave its buffer?', id: 'small-buffer-ex1', code: String.raw`
#include <iostream>
#include <string>

int main() {
    std::cout << "sizeof(string) = " << sizeof(std::string) << "\n";
    std::string s;
    std::cout << "empty capacity " << s.capacity() << "\n";
    s = "123456789012345";            // 15 chars
    std::cout << "15 chars capacity " << s.capacity() << "\n";
    s += "6";                          // 16 chars: heap
    std::cout << "16 chars capacity " << s.capacity() << "\n";
}`, expect: `The capacity jumps from 15 to 31 the moment the 16th character arrives: that is the switch to a heap buffer.` },
      { t: 'Your own small-buffer vector', id: 'small-buffer-ex2', code: String.raw`
#include <iostream>
#include <memory>

class SmallInts {
    int local_[4];
    std::unique_ptr<int[]> heap_;
    int size_ = 0, cap_ = 4;
    int* data() { return heap_ ? heap_.get() : local_; }
public:
    void push(int v) {
        if (size_ == cap_) {
            auto bigger = std::make_unique<int[]>(cap_ * 2);
            for (int i = 0; i < size_; ++i) bigger[i] = data()[i];
            heap_ = std::move(bigger);
            cap_ *= 2;
            std::cout << "(moved to heap, capacity " << cap_ << ")\n";
        }
        data()[size_++] = v;
    }
    int size() const { return size_; }
};

int main() {
    SmallInts v;
    for (int i = 0; i < 6; ++i) v.push(i);
    std::cout << "size " << v.size() << "\n";
}`, expect: `The first four pushes use the inline array; the fifth triggers the only heap allocation.` }
    ],
    warn: [`Do not keep a pointer to <code>s.data()</code> across operations that might grow the string. Leaving the small buffer moves the characters to a new address.`],
    tips: [`When you pass short strings around a lot, <code>std::string_view</code> avoids even the 32-byte copy.`],
    practice: [
      { lv: 'e', kind: 'predict', q: `What does this print on MSVC x64?`, id: 'small-buffer-p1', code: String.raw`
#include <iostream>
#include <string>
int main() { std::string a = "hi"; std::cout << sizeof(a) << " " << a.capacity() << "\n"; }` },
      { lv: 'e', kind: 'think', q: `Why is moving a short <code>std::string</code> not cheaper than copying it?`, answer: `Its characters live inside the object, not behind a pointer, so a move has to copy them just like a copy does. Moving only wins when there is a heap buffer whose pointer can be stolen.` },
      { lv: 'i', kind: 'predict', q: `Does <code>t</code> keep its old capacity after the move? What does this print on MSVC x64?`, id: 'small-buffer-p2', code: String.raw`
#include <iostream>
#include <string>
int main() {
    std::string t(40, 'x');
    std::string u = std::move(t);
    std::cout << u.size() << " " << t.size() << " " << t.capacity() << "\n";
}` },
      { lv: 'i', kind: 'write', q: `Print the capacity of an empty <code>std::string</code>, then append characters one at a time and print the length at which the capacity first changes. Output: <code>15</code> then <code>16</code>.`, id: 'small-buffer-p3', code: String.raw`
#include <iostream>
#include <string>
int main() {
    std::string s;
    std::size_t cap = s.capacity();
    std::cout << cap << "\n";
    while (s.capacity() == cap) s.push_back('a');
    std::cout << s.size() << "\n";
}` },
      { lv: 'a', kind: 'write', q: `Extend <code>SmallInts</code> with an <code>onHeap()</code> query. Push 4 values and print <code>inline</code>, push one more and print <code>heap</code>.`, id: 'small-buffer-p4', code: String.raw`
#include <iostream>
#include <memory>
class SmallInts {
    int local_[4];
    std::unique_ptr<int[]> heap_;
    int size_ = 0, cap_ = 4;
    int* data() { return heap_ ? heap_.get() : local_; }
public:
    void push(int v) {
        if (size_ == cap_) {
            auto bigger = std::make_unique<int[]>(cap_ * 2);
            for (int i = 0; i < size_; ++i) bigger[i] = data()[i];
            heap_ = std::move(bigger);
            cap_ *= 2;
        }
        data()[size_++] = v;
    }
    bool onHeap() const { return heap_ != nullptr; }
};
int main() {
    SmallInts v;
    for (int i = 0; i < 4; ++i) v.push(i);
    std::cout << (v.onHeap() ? "heap" : "inline") << "\n";
    v.push(4);
    std::cout << (v.onHeap() ? "heap" : "inline") << "\n";
}` },
      { lv: 'a', kind: 'predict', q: `On MSVC x64, how big is a <code>std::function</code> and a <code>std::any</code>? (Both reserve room for a small object inside.)`, id: 'small-buffer-p5', code: String.raw`
#include <any>
#include <functional>
#include <iostream>
int main() { std::cout << sizeof(std::function<void()>) << " " << sizeof(std::any) << "\n"; }` },
      { lv: 'h', kind: 'write', q: `Count heap allocations by replacing global <code>operator new</code> with a version that increments a counter and calls <code>std::malloc</code> (and an <code>operator delete</code> that calls <code>std::free</code>). Create a 10-char string, then a 30-char string, printing the counter after each: <code>0</code> then <code>1</code>.`, hint: `Reset the counter right before each string; the iostream setup may allocate on its own.`, id: 'small-buffer-p6', code: String.raw`
#include <cstdlib>
#include <iostream>
#include <new>
#include <string>
static int g_allocs = 0;
void* operator new(std::size_t n) { ++g_allocs; if (void* p = std::malloc(n)) return p; throw std::bad_alloc(); }
void operator delete(void* p) noexcept { std::free(p); }
void operator delete(void* p, std::size_t) noexcept { std::free(p); }
int main() {
    g_allocs = 0;
    std::string a(10, 'a');
    int afterShort = g_allocs;
    std::string b(30, 'b');
    int afterLong = g_allocs;
    std::cout << afterShort << "\n" << afterLong << "\n";
}` },
      { lv: 'h', kind: 'think', q: `Why does <code>std::vector</code> not use a small buffer, even though it would avoid allocations for tiny vectors?`, answer: `The standard requires that <code>swap</code> and move of a vector do not invalidate iterators and pointers to its elements, and that moves are O(1) without touching elements. With inline storage, moving would have to move the elements themselves to a new address, breaking those guarantees. Strings have no such guarantee, so they can use SSO.` }
    ] }
 ]},
 { name: 'Performance engineering', topics: [
  { id: 'cache-locality', title: 'Cache locality: how memory is really read',
    plain: `The CPU never reads one byte from RAM. It reads a whole <b>cache line</b> (64 bytes on x64) into a small fast cache. Code that walks memory in order uses every byte of each line; code that jumps around pays for a full line to use a few bytes.`,
    think: `A librarian brings you a whole shelf, not one book. If you read the books on that shelf in order you rarely wait. If every book you want is on a different shelf, you wait for every one.`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Where data is</th><th>Rough cost</th></tr>
<tr><td>Register</td><td>0 cycles</td></tr><tr><td>L1 cache (32-48 KB)</td><td>~4 cycles</td></tr><tr><td>L2 cache (~1 MB)</td><td>~12 cycles</td></tr>
<tr><td>L3 cache (shared, MBs)</td><td>~40 cycles</td></tr><tr><td>Main memory</td><td>~200+ cycles</td></tr></table></div>
<h2>What follows from this</h2>
<ul><li><b>Contiguous beats linked.</b> <code>std::vector</code> usually wins over <code>std::list</code> and <code>std::map</code> even when the big-O says otherwise, because the hardware prefetcher can stream it.</li>
<li><b>Row-major order.</b> A C++ 2D array <code>a[r][c]</code> stores each row contiguously. Loop over rows outside and columns inside.</li>
<li><b>Array of structs (AoS) vs struct of arrays (SoA).</b> If a hot loop reads only one field, SoA puts all those fields next to each other so every line is full of useful data.</li></ul>
<p>The examples below count how many distinct cache lines a loop touches instead of printing timings, so the result is the same on every machine.</p>`,
    examples: [
      { t: 'Row order vs column order', id: 'cache-locality-ex1', code: String.raw`
#include <iostream>
#include <set>

// Count distinct 64-byte lines touched by the first 32 accesses of each loop order.
int main() {
    const int N = 1024;              // a 1024 x 1024 int matrix
    std::set<long long> rowLines, colLines;
    int seen = 0;
    for (int r = 0; r < N && seen < 32; ++r)
        for (int c = 0; c < N && seen < 32; ++c, ++seen)
            rowLines.insert((static_cast<long long>(r) * N + c) * 4 / 64);
    seen = 0;
    for (int c = 0; c < N && seen < 32; ++c)
        for (int r = 0; r < N && seen < 32; ++r, ++seen)
            colLines.insert((static_cast<long long>(r) * N + c) * 4 / 64);
    std::cout << "row-major: 32 reads from " << rowLines.size() << " lines\n";
    std::cout << "col-major: 32 reads from " << colLines.size() << " lines\n";
}`, expect: `Row order fits 16 ints per line, so 32 reads need 2 lines. Column order jumps 4 KB each time and needs a new line for every read.` },
      { t: 'AoS vs SoA', id: 'cache-locality-ex2', code: String.raw`
#include <iostream>
#include <vector>

struct ParticleAoS { float x, y, z, vx, vy, vz, mass, life; };   // 32 bytes

struct ParticlesSoA {
    std::vector<float> x, y, z, vx, vy, vz, mass, life;
};

int main() {
    const std::size_t n = 1000;
    // Summing only mass: bytes that must be loaded
    std::cout << "AoS loads " << n * sizeof(ParticleAoS) << " bytes\n";
    std::cout << "SoA loads " << n * sizeof(float) << " bytes\n";
}`, expect: `When the loop needs one field out of eight, SoA moves an eighth of the memory.` },
      { t: 'Walking a list vs a vector', id: 'cache-locality-ex3', code: String.raw`
#include <iostream>
#include <list>
#include <numeric>
#include <vector>

int main() {
    std::vector<int> v(8);
    std::iota(v.begin(), v.end(), 1);
    std::list<int> l(v.begin(), v.end());
    std::cout << "vector: " << sizeof(int) << " bytes per element, all in one block\n";
    std::cout << "list: every node is its own allocation with 2 extra pointers\n";
    std::cout << std::accumulate(v.begin(), v.end(), 0) << " " << std::accumulate(l.begin(), l.end(), 0) << "\n";
}`, expect: `Same answer, very different memory traffic: every list step may be a cache miss.` }
    ],
    warn: [`Do not optimize from intuition alone. Use a profiler (Visual Studio's CPU Usage tool, VTune, perf) to find the hot loop before restructuring data.`],
    tips: [`When choosing a container, start with <code>std::vector</code> and switch only when measurements say so. A sorted vector with binary search often beats <code>std::map</code> for read-heavy data.`],
    practice: [
      { lv: 'e', kind: 'think', q: `Why does reading <code>a[0]</code> make reading <code>a[1]</code> almost free?`, answer: `Reading <code>a[0]</code> loads the whole 64-byte cache line that contains it, which usually also holds <code>a[1]</code> and the next elements.` },
      { lv: 'e', kind: 'predict', q: `How many <code>int</code>s fit in one 64-byte cache line, and how many lines does an array of 100 ints starting on a line boundary span?`, id: 'cache-locality-p1', code: String.raw`
#include <iostream>
int main() {
    int perLine = 64 / static_cast<int>(sizeof(int));
    int lines = (100 + perLine - 1) / perLine;
    std::cout << perLine << " " << lines << "\n";
}` },
      { lv: 'i', kind: 'write', q: `Sum a 4 x 3 matrix stored as <code>int m[4][3]</code> holding 1 to 12 in row order, using the loop order that reads memory sequentially. Print <code>78</code>.`, id: 'cache-locality-p2', code: String.raw`
#include <iostream>
int main() {
    int m[4][3];
    int v = 1;
    for (int r = 0; r < 4; ++r) for (int c = 0; c < 3; ++c) m[r][c] = v++;
    int sum = 0;
    for (int r = 0; r < 4; ++r)
        for (int c = 0; c < 3; ++c) sum += m[r][c];
    std::cout << sum << "\n";
}` },
      { lv: 'i', kind: 'predict', q: `For a 2D array <code>int a[8][8]</code>, what are the byte offsets of <code>a[0][1]</code>, <code>a[1][0]</code> and <code>a[2][3]</code> from <code>a[0][0]</code>?`, id: 'cache-locality-p3', code: String.raw`
#include <iostream>
int main() {
    int a[8][8] = {};
    auto offset = [&](int r, int c) { return static_cast<int>(reinterpret_cast<char*>(&a[r][c]) - reinterpret_cast<char*>(&a[0][0])); };
    std::cout << offset(0, 1) << " " << offset(1, 0) << " " << offset(2, 3) << "\n";
}` },
      { lv: 'a', kind: 'write', q: `Convert <code>struct P { float x, y, mass; };</code> stored as <code>std::vector&lt;P&gt;</code> with masses 1, 2, 3 into SoA form (three vectors) and sum only the masses from the SoA version. Print <code>6</code>.`, id: 'cache-locality-p4', code: String.raw`
#include <iostream>
#include <vector>
struct P { float x, y, mass; };
struct PSoA { std::vector<float> x, y, mass; };
int main() {
    std::vector<P> aos = {{0, 0, 1}, {1, 1, 2}, {2, 2, 3}};
    PSoA soa;
    for (const P& p : aos) { soa.x.push_back(p.x); soa.y.push_back(p.y); soa.mass.push_back(p.mass); }
    float total = 0;
    for (float m : soa.mass) total += m;
    std::cout << total << "\n";
}` },
      { lv: 'a', kind: 'predict', q: `Lines touched with a stride. Each read is 4 bytes, lines are 64 bytes, 16 reads per stride. What does this print?`, id: 'cache-locality-p5', code: String.raw`
#include <iostream>
#include <set>
int main() {
    for (int stride : {1, 4, 16}) {
        std::set<int> lines;
        for (int i = 0; i < 16; ++i) lines.insert(i * stride * 4 / 64);
        std::cout << "stride " << stride << ": " << lines.size() << "\n";
    }
}` },
      { lv: 'h', kind: 'write', q: `Matrix multiply touches <code>B[k][j]</code> down a column in the naive i-j-k order. Rewrite it in i-k-j order (so the inner loop walks rows of B and C) for 2 x 2 matrices A = {{1,2},{3,4}} and B = {{5,6},{7,8}}, and print the result rows: <code>19 22</code> and <code>43 50</code>.`, hint: `For each i and k, take <code>a = A[i][k]</code> and do <code>C[i][j] += a * B[k][j]</code> for every j.`, id: 'cache-locality-p6', code: String.raw`
#include <iostream>
int main() {
    int A[2][2] = {{1, 2}, {3, 4}}, B[2][2] = {{5, 6}, {7, 8}}, C[2][2] = {};
    for (int i = 0; i < 2; ++i)
        for (int k = 0; k < 2; ++k) {
            int a = A[i][k];
            for (int j = 0; j < 2; ++j) C[i][j] += a * B[k][j];
        }
    for (int i = 0; i < 2; ++i) std::cout << C[i][0] << " " << C[i][1] << "\n";
}` },
      { lv: 'h', kind: 'think', q: `Big-O says a linked list inserts in the middle in O(1) and a vector in O(n). Why does a vector still win for a few thousand elements in practice?`, answer: `Finding the middle of the list is O(n) pointer chasing with a likely cache miss per node, while the vector's O(n) shift is one <code>memmove</code> over contiguous memory that the CPU streams at full bandwidth. Constant factors from the memory hierarchy dominate at these sizes.` }
    ] },
  { id: 'false-sharing', title: 'False sharing',
    plain: `Two threads that write to <b>different</b> variables can still slow each other down if those variables sit on the same cache line. Each write forces the other core to throw away its copy of the line. Padding hot per-thread data to its own line fixes it.`,
    think: `Two people editing different paragraphs of one shared page. Every time one writes, the other has to fetch the whole page again before writing, even though their paragraphs never overlap.`,
    syntax: String.raw`#include <new>
struct alignas(std::hardware_destructive_interference_size) Counter {
    std::atomic<long> value{0};
};`,
    body: `<p>Cache coherence works per line. When core A writes to a line, every other core's copy of that line is invalidated. If core B is writing a neighbouring variable on the same line, the line ping-pongs between cores and both run far slower than they should. Nothing is wrong logically, which is why it is hard to spot.</p>
<ul><li><code>std::hardware_destructive_interference_size</code> is the minimum distance that avoids false sharing (64 on MSVC x64).</li>
<li>Per-thread counters, work-queue heads and tails, and spin locks are the usual victims.</li>
<li>The fix costs memory: each padded item takes a whole line.</li></ul>`,
    examples: [
      { t: 'Packed vs padded counters', id: 'false-sharing-ex1', code: String.raw`
#include <atomic>
#include <iostream>
#include <new>

struct Packed { std::atomic<int> a{0}; std::atomic<int> b{0}; };

struct alignas(64) Slot { std::atomic<int> value{0}; };
struct Padded { Slot a; Slot b; };

int main() {
    std::cout << "line size hint " << std::hardware_destructive_interference_size << "\n";
    std::cout << "Packed: " << sizeof(Packed) << " bytes, both counters on one line\n";
    std::cout << "Padded: " << sizeof(Padded) << " bytes, each counter on its own line\n";
}`, expect: `With <code>Packed</code>, two threads incrementing <code>a</code> and <code>b</code> fight over one line.` },
      { t: 'Per-thread counters done right', id: 'false-sharing-ex2', code: String.raw`
#include <atomic>
#include <iostream>
#include <thread>
#include <vector>

struct alignas(64) Counter { std::atomic<long> n{0}; };

int main() {
    std::vector<Counter> counters(4);
    std::vector<std::thread> threads;
    for (int t = 0; t < 4; ++t)
        threads.emplace_back([&counters, t] {
            for (int i = 0; i < 100000; ++i) counters[t].n.fetch_add(1, std::memory_order_relaxed);
        });
    for (auto& th : threads) th.join();
    long total = 0;
    for (auto& c : counters) total += c.n.load();
    std::cout << "total " << total << ", counter stride " << sizeof(Counter) << " bytes\n";
}`, expect: `Each thread writes only its own line. The total is exact because every thread is joined before reading.` }
    ],
    warn: [`Padding everything wastes cache, which can make single-threaded code slower. Pad only data that different threads write often.`],
    tips: [`If profiling shows a hot atomic but no contention in your logic, look at its neighbours in memory. False sharing hides behind innocent-looking structs.`],
    practice: [
      { lv: 'e', kind: 'think', q: `Thread A only writes <code>x</code> and thread B only writes <code>y</code>. There is no data race. Why can they still be slow?`, answer: `If <code>x</code> and <code>y</code> are on the same cache line, each write invalidates the other core's copy of that line, so the line bounces between cores (false sharing).` },
      { lv: 'e', kind: 'predict', q: `What does this print on MSVC x64?`, id: 'false-sharing-p1', code: String.raw`
#include <iostream>
struct alignas(64) S { int v; };
int main() { S arr[3]; std::cout << sizeof(S) << " " << sizeof(arr) << "\n"; }` },
      { lv: 'i', kind: 'predict', q: `Four 8-byte counters are packed in an array that starts at a line boundary. This prints the cache line index of each. What does it print?`, id: 'false-sharing-p2', code: String.raw`
#include <iostream>
int main() {
    for (int i = 0; i < 4; ++i) std::cout << (i * 8) / 64 << " ";
    std::cout << "\n";
}` },
      { lv: 'i', kind: 'write', q: `Declare a struct <code>Padded</code> that holds one <code>long</code> and is aligned to <code>std::hardware_destructive_interference_size</code>. Print its size: <code>64</code>.`, id: 'false-sharing-p3', code: String.raw`
#include <iostream>
#include <new>
struct alignas(std::hardware_destructive_interference_size) Padded { long v; };
int main() { std::cout << sizeof(Padded) << "\n"; }` },
      { lv: 'a', kind: 'write', q: `Run 2 threads that each add 1 to their own padded atomic counter 50,000 times, join them, and print the sum: <code>100000</code>.`, id: 'false-sharing-p4', code: String.raw`
#include <atomic>
#include <iostream>
#include <thread>
struct alignas(64) C { std::atomic<int> n{0}; };
int main() {
    C c[2];
    std::thread a([&] { for (int i = 0; i < 50000; ++i) c[0].n.fetch_add(1, std::memory_order_relaxed); });
    std::thread b([&] { for (int i = 0; i < 50000; ++i) c[1].n.fetch_add(1, std::memory_order_relaxed); });
    a.join(); b.join();
    std::cout << c[0].n + c[1].n << "\n";
}` },
      { lv: 'a', kind: 'predict', q: `A ring buffer keeps its producer index and consumer index in one struct. What does this print, and what is the problem?`, id: 'false-sharing-p5', code: String.raw`
#include <atomic>
#include <cstddef>
#include <iostream>
struct Ring { std::atomic<unsigned> head{0}; std::atomic<unsigned> tail{0}; int data[16]; };
int main() { std::cout << offsetof(Ring, head) << " " << offsetof(Ring, tail) << "\n"; }` },
      { lv: 'h', kind: 'write', q: `Fix that ring: put <code>head</code> and <code>tail</code> on separate 64-byte lines using <code>alignas(64)</code> on each member, and print their offsets: <code>0 64</code>.`, id: 'false-sharing-p6', code: String.raw`
#include <atomic>
#include <cstddef>
#include <iostream>
struct Ring {
    alignas(64) std::atomic<unsigned> head{0};
    alignas(64) std::atomic<unsigned> tail{0};
    int data[16];
};
int main() { std::cout << offsetof(Ring, head) << " " << offsetof(Ring, tail) << "\n"; }` },
      { lv: 'h', kind: 'think', q: `There is also <code>std::hardware_constructive_interference_size</code>. When would you use it instead?`, answer: `It is the maximum size that is likely to share one line. You use it to keep data that is always used together (for example a lock and the value it protects) within one line, so a single load brings both in. Destructive size is for separating, constructive size for grouping.` }
    ] },
  { id: 'copy-elision', title: 'Copy elision, RVO and NRVO',
    plain: `When a function returns an object, C++ often builds it <b>directly in the caller's variable</b> and never copies or moves it. Since C++17 this is guaranteed when you return a temporary (<code>return T(...);</code>). Returning a named local is usually elided too (NRVO), but not guaranteed.`,
    think: `Instead of building furniture in the workshop and carrying it to your house, the carpenter builds it in your living room. There is nothing to carry.`,
    syntax: String.raw`T make() { return T(1); }      // guaranteed elision (C++17)
T make2() { T t(1); return t; } // NRVO: usually elided, else moved
T x = make();                   // no copy, no move`,
    body: `<ul><li><b>Guaranteed:</b> returning a prvalue (a temporary) and initializing from one. The type does not even need a copy or move constructor.</li>
<li><b>NRVO:</b> returning a named local. Compilers do it when every return statement returns the same object. If not, the return is treated as an rvalue and moved.</li>
<li>Writing <code>return std::move(local);</code> <b>blocks</b> NRVO and forces a move. Don't do it.</li></ul>
<p>If you know C#: returning a struct copies it; returning a class returns a reference. C++ lets you return big values by value at no cost, which is why modern APIs return <code>std::vector</code> directly.</p>`,
    examples: [
      { t: 'Counting copies and moves', id: 'copy-elision-ex1', code: String.raw`
#include <iostream>

struct Noisy {
    Noisy() { std::cout << "ctor "; }
    Noisy(const Noisy&) { std::cout << "copy "; }
    Noisy(Noisy&&) noexcept { std::cout << "move "; }
};

Noisy temporary() { return Noisy(); }
Noisy named() { Noisy n; return n; }

int main() {
    Noisy a = temporary(); std::cout << "| ";
    Noisy b = named();     std::cout << "| ";
    Noisy c = a;           std::cout << "\n";
}`, expect: `Only the explicit copy into <code>c</code> costs anything beyond construction.` },
      { t: 'std::move on return makes it worse', id: 'copy-elision-ex2', code: String.raw`
#include <iostream>
#include <utility>

struct Noisy {
    Noisy() { std::cout << "ctor "; }
    Noisy(Noisy&&) noexcept { std::cout << "move "; }
};

Noisy good() { Noisy n; return n; }
Noisy bad() { Noisy n; return std::move(n); }

int main() {
    Noisy a = good(); std::cout << "| ";
    Noisy b = bad();  std::cout << "\n";
}`, expect: `<code>std::move</code> turns a free elision into a real move.` },
      { t: 'No copy constructor needed', id: 'copy-elision-ex3', code: String.raw`
#include <iostream>
#include <mutex>

struct Locked {
    std::mutex m;               // not copyable, not movable
    int value;
    explicit Locked(int v) : value(v) {}
};

Locked make(int v) { return Locked(v); }   // fine in C++17

int main() {
    Locked l = make(42);
    std::cout << l.value << "\n";
}`, expect: `Before C++17 this did not compile, because a copy or move constructor had to exist even if it was elided.` }
    ],
    warn: [`Different return statements returning different named locals defeat NRVO. The compiler then moves (or copies, if the type has no move).`],
    tips: [`Return by value and trust elision. Out-parameters like <code>void make(T&amp; out)</code> are rarely faster and harder to read.`],
    practice: [
      { lv: 'e', kind: 'predict', q: `What does this print?`, id: 'copy-elision-p1', code: String.raw`
#include <iostream>
struct N { N() { std::cout << "ctor\n"; } N(const N&) { std::cout << "copy\n"; } };
N make() { return N(); }
int main() { N x = make(); }` },
      { lv: 'e', kind: 'think', q: `Why does <code>return std::move(local);</code> make code slower?`, answer: `NRVO only applies when you return the name of a local object. <code>std::move(local)</code> is an expression, not a name, so the compiler can no longer construct the result in place and must call the move constructor.` },
      { lv: 'i', kind: 'predict', q: `Two different named locals are returned on different paths. What does this print on MSVC?`, id: 'copy-elision-p2', code: String.raw`
#include <iostream>
struct N {
    N() { std::cout << "ctor "; }
    N(N&&) noexcept { std::cout << "move "; }
};
N pick(bool first) {
    N a, b;
    if (first) return a;
    return b;
}
int main() { N x = pick(true); std::cout << "\n"; }` },
      { lv: 'i', kind: 'write', q: `Write <code>std::vector&lt;int&gt; squares(int n)</code> that returns the first n squares by value, and print <code>squares(5)</code> as <code>1 4 9 16 25</code>.`, id: 'copy-elision-p3', code: String.raw`
#include <iostream>
#include <vector>
std::vector<int> squares(int n) {
    std::vector<int> v;
    for (int i = 1; i <= n; ++i) v.push_back(i * i);
    return v;
}
int main() {
    for (int x : squares(5)) std::cout << x << " ";
    std::cout << "\n";
}` },
      { lv: 'a', kind: 'write', q: `Make a type <code>Guard</code> with deleted copy and move constructors, and a factory <code>Guard open(int id)</code> that returns <code>Guard(id)</code>. Print the id of the result: <code>7</code>. (This only compiles thanks to guaranteed elision.)`, id: 'copy-elision-p4', code: String.raw`
#include <iostream>
struct Guard {
    int id;
    explicit Guard(int i) : id(i) {}
    Guard(const Guard&) = delete;
    Guard(Guard&&) = delete;
};
Guard open(int id) { return Guard(id); }
int main() { Guard g = open(7); std::cout << g.id << "\n"; }` },
      { lv: 'a', kind: 'predict', q: `Passing by value and returning the parameter. Parameters are never NRVO'd. What does this print?`, id: 'copy-elision-p5', code: String.raw`
#include <iostream>
struct N {
    N() { std::cout << "ctor "; }
    N(const N&) { std::cout << "copy "; }
    N(N&&) noexcept { std::cout << "move "; }
};
N pass(N n) { return n; }
int main() { N x = pass(N()); std::cout << "\n"; }` },
      { lv: 'h', kind: 'write', q: `Count moves in a builder chain. A <code>Text</code> type logs <code>copy </code> and <code>move </code>. Write <code>Text withSuffix(Text t)</code> that appends <code>"!"</code> to <code>t.s</code> and returns <code>t</code>. Run <code>Text r = withSuffix(withSuffix(Text{"hi"}));</code> and print the log followed by <code>r.s</code>. Output: <code>move move hi!!</code>`, hint: `Each call moves its parameter into the return value; the arguments themselves are elided temporaries.`, id: 'copy-elision-p6', code: String.raw`
#include <iostream>
#include <string>
#include <utility>
struct Text {
    std::string s;
    Text(std::string v) : s(std::move(v)) {}
    Text(const Text& o) : s(o.s) { std::cout << "copy "; }
    Text(Text&& o) noexcept : s(std::move(o.s)) { std::cout << "move "; }
};
Text withSuffix(Text t) { t.s += "!"; return t; }
int main() {
    Text r = withSuffix(withSuffix(Text{"hi"}));
    std::cout << r.s << "\n";
}` },
      { lv: 'h', kind: 'think', q: `Why is it safe for a function to return a <code>std::vector</code> of a million elements by value in modern C++?`, answer: `Either the result is built directly in the caller's object (elision), or, if elision does not apply, the vector is moved, which copies three pointers and leaves the source empty. The million elements are never copied.` }
    ] },
  { id: 'branch-and-inline', title: 'Branches, inlining and compile-time tables',
    plain: `Modern CPUs guess which way a branch goes and run ahead. Wrong guesses cost 15-20 cycles each. Inlining removes call overhead and, more importantly, lets the optimizer see through function boundaries. Moving work to compile time removes it from run time entirely.`,
    think: `A railway switch operator who sets the tracks before the train arrives, based on yesterday's pattern. When the pattern holds, trains fly through; when it changes, the train stops and backs up.`,
    syntax: String.raw`if (x > 0) [[likely]] { ... }       // C++20 hint
switch (k) { case 0: [[unlikely]] ... }
constexpr auto table = makeTable();  // computed by the compiler
__forceinline int f();               // MSVC; inline is only a hint`,
    body: `<ul><li><b>Branch prediction</b> works on patterns. Sorted data makes <code>if (x &gt;= 128)</code> almost free; random data makes it expensive. Branchless code (<code>sum += (x &gt;= 128) * x;</code>) has no misprediction at all.</li>
<li><code>[[likely]]</code> and <code>[[unlikely]]</code> only change code layout. Use them for rare error paths, not as a general speed switch.</li>
<li><b>Inlining:</b> the <code>inline</code> keyword today mainly means "may be defined in several translation units". The optimizer decides what to inline. Small functions in headers and templates inline easily; virtual calls through a base pointer usually cannot be inlined, because the target is not known at compile time.</li>
<li><b>constexpr tables</b> replace run-time computation with a lookup into data baked into the binary.</li></ul>`,
    examples: [
      { t: 'Branchless counting', id: 'branch-and-inline-ex1', code: String.raw`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> data = {12, 200, 7, 150, 128, 3, 255, 64};
    long branchy = 0, branchless = 0;
    for (int x : data) if (x >= 128) branchy += x;
    for (int x : data) branchless += (x >= 128) * x;    // no jump to predict
    std::cout << branchy << " " << branchless << "\n";
}`, expect: `Same result. On random data the second loop has no mispredictions, so it runs at a steady speed.` },
      { t: 'A table built at compile time', id: 'branch-and-inline-ex2', code: String.raw`
#include <array>
#include <iostream>

constexpr std::array<int, 16> makePopcounts() {
    std::array<int, 16> t{};
    for (int i = 0; i < 16; ++i) {
        int c = 0;
        for (int v = i; v; v >>= 1) c += v & 1;
        t[i] = c;
    }
    return t;
}

constexpr auto kBits = makePopcounts();
static_assert(kBits[15] == 4);

int bits8(unsigned char b) { return kBits[b & 15] + kBits[b >> 4]; }

int main() { std::cout << bits8(0xF3) << " " << bits8(0x81) << "\n"; }`, expect: `The table exists in the binary as data; no code runs to build it.` },
      { t: 'Marking the cold path', id: 'branch-and-inline-ex3', code: String.raw`
#include <iostream>

int safeDivide(int a, int b) {
    if (b == 0) [[unlikely]] {
        std::cout << "divide by zero\n";
        return 0;
    }
    return a / b;
}

int main() {
    std::cout << safeDivide(10, 2) << "\n";
    std::cout << safeDivide(1, 0) << "\n";
}`, expect: `The compiler places the error branch out of the main path so the common case runs straight through.` }
    ],
    warn: [`Branchless tricks are not automatically faster. When a branch is predictable, the branchy version is usually as fast and easier to read. Measure.`],
    tips: [`Mark classes <code>final</code> or call through a concrete type (not a base pointer) to let the compiler devirtualize and inline.`],
    practice: [
      { lv: 'e', kind: 'think', q: `Why can sorting an array make a loop with an <code>if</code> inside run several times faster?`, answer: `After sorting, the condition is false for a long run and then true for a long run, so the branch predictor guesses right almost every time. On unsorted data it guesses wrong about half the time, and each miss costs many cycles.` },
      { lv: 'e', kind: 'predict', q: `What does this print?`, id: 'branch-and-inline-p1', code: String.raw`
#include <iostream>
int main() {
    int sum = 0;
    for (int x : {5, -3, 8, -1, 2}) sum += (x > 0) * x;
    std::cout << sum << "\n";
}` },
      { lv: 'i', kind: 'write', q: `Write a branchless <code>int maxOf(int a, int b)</code> using a comparison result as 0 or 1, and print <code>maxOf(3, 9)</code> and <code>maxOf(-2, -7)</code> as <code>9 -2</code>.`, hint: `<code>b + (a &gt; b) * (a - b)</code>`, id: 'branch-and-inline-p2', code: String.raw`
#include <iostream>
int maxOf(int a, int b) { return b + (a > b) * (a - b); }
int main() { std::cout << maxOf(3, 9) << " " << maxOf(-2, -7) << "\n"; }` },
      { lv: 'i', kind: 'write', q: `Build a <code>constexpr std::array&lt;int, 10&gt;</code> of the squares of 0 to 9 with a constexpr function, check <code>squares[9] == 81</code> with <code>static_assert</code>, and print <code>squares[7]</code>: <code>49</code>.`, id: 'branch-and-inline-p3', code: String.raw`
#include <array>
#include <iostream>
constexpr std::array<int, 10> makeSquares() { std::array<int, 10> a{}; for (int i = 0; i < 10; ++i) a[i] = i * i; return a; }
constexpr auto squares = makeSquares();
static_assert(squares[9] == 81);
int main() { std::cout << squares[7] << "\n"; }` },
      { lv: 'a', kind: 'predict', q: `Using a 4-bit popcount table, what does this print?`, id: 'branch-and-inline-p4', code: String.raw`
#include <iostream>
int main() {
    const int t[16] = {0,1,1,2,1,2,2,3,1,2,2,3,2,3,3,4};
    unsigned v = 0xB6;   // 1011 0110
    std::cout << t[v & 15] + t[v >> 4] << "\n";
}` },
      { lv: 'a', kind: 'write', q: `Mark the error path of <code>int parseDigit(char c)</code> with <code>[[unlikely]]</code>: return <code>c - '0'</code> for digits, otherwise -1. Print <code>parseDigit('7')</code> and <code>parseDigit('x')</code> as <code>7 -1</code>.`, id: 'branch-and-inline-p5', code: String.raw`
#include <iostream>
int parseDigit(char c) {
    if (c < '0' || c > '9') [[unlikely]] return -1;
    return c - '0';
}
int main() { std::cout << parseDigit('7') << " " << parseDigit('x') << "\n"; }` },
      { lv: 'h', kind: 'write', q: `Show devirtualization by design: a base <code>Shape</code> with virtual <code>area()</code>, and a <code>final</code> class <code>Square</code>. Write <code>int twice(const Square&amp; s) { return 2 * s.area(); }</code>; because Square is final, the compiler can call <code>Square::area</code> directly. Print <code>twice(Square{3})</code>: <code>18</code>.`, id: 'branch-and-inline-p6', code: String.raw`
#include <iostream>
struct Shape { virtual ~Shape() = default; virtual int area() const = 0; };
struct Square final : Shape {
    int side;
    explicit Square(int s) : side(s) {}
    int area() const override { return side * side; }
};
int twice(const Square& s) { return 2 * s.area(); }
int main() { std::cout << twice(Square{3}) << "\n"; }` },
      { lv: 'h', kind: 'think', q: `Why is a virtual call often more expensive than its few extra instructions suggest?`, answer: `The real cost is what it prevents: the compiler cannot inline an unknown target, so it cannot constant-fold, vectorize or otherwise optimize across the call. An indirect branch can also be mispredicted when the dynamic type varies.` }
    ] }
 ]},
 { name: 'Bits and representation', topics: [
  { id: 'bits-endianness', title: 'Bits, two\'s complement and byte order',
    plain: `Integers are bit patterns. Senior code reads and builds those patterns directly: testing flags, counting bits, packing fields. <b>Endianness</b> is the order bytes of a multi-byte number sit in memory; x64 is <b>little-endian</b> (lowest byte first).`,
    think: `Writing a date as day-month-year or year-month-day. The date is the same; only the order of the parts on paper differs, and two systems must agree on it before exchanging notes.`,
    syntax: String.raw`#include <bit>
std::popcount(x)       // number of 1 bits
std::countr_zero(x)    // trailing zero bits
std::bit_width(x)      // bits needed to hold x
std::rotl(x, k)        // rotate left
std::bit_cast<To>(v)   // reinterpret bytes safely
std::endian::native == std::endian::little`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Trick</th><th>Expression</th></tr>
<tr><td>Is bit k set?</td><td><code>(x &gt;&gt; k) &amp; 1</code></td></tr>
<tr><td>Set / clear / flip bit k</td><td><code>x |= 1u &lt;&lt; k</code>, <code>x &amp;= ~(1u &lt;&lt; k)</code>, <code>x ^= 1u &lt;&lt; k</code></td></tr>
<tr><td>Lowest set bit</td><td><code>x &amp; -x</code> (or <code>x &amp; (~x + 1)</code>)</td></tr>
<tr><td>Clear lowest set bit</td><td><code>x &amp; (x - 1)</code></td></tr>
<tr><td>Power of two?</td><td><code>x &amp;&amp; !(x &amp; (x - 1))</code>, or <code>std::has_single_bit(x)</code></td></tr></table></div>
<p><b>Two's complement:</b> <code>-x</code> equals <code>~x + 1</code>. Since C++20 this representation is required. Signed overflow is still undefined behaviour; unsigned arithmetic wraps modulo 2<sup>n</sup>.</p>
<p>Use unsigned types for bit manipulation. Shifting a negative signed number or shifting by the width of the type or more is a classic bug.</p>`,
    examples: [
      { t: 'The <bit> header', id: 'bits-endianness-ex1', code: String.raw`
#include <bit>
#include <cstdint>
#include <iostream>

int main() {
    std::uint32_t x = 0b1011'0000;   // 176
    std::cout << "popcount     " << std::popcount(x) << "\n";
    std::cout << "countr_zero  " << std::countr_zero(x) << "\n";
    std::cout << "bit_width    " << std::bit_width(x) << "\n";
    std::cout << "single bit?  " << std::has_single_bit(x) << "\n";
    std::cout << "bit_ceil     " << std::bit_ceil(x) << "\n";
    std::cout << "rotl by 28   " << std::rotl(x, 28) << "\n";
}` },
      { t: 'Which byte comes first?', id: 'bits-endianness-ex2', code: String.raw`
#include <array>
#include <bit>
#include <cstdint>
#include <iomanip>
#include <iostream>

int main() {
    std::uint32_t value = 0x11223344;
    auto bytes = std::bit_cast<std::array<std::uint8_t, 4>>(value);
    std::cout << std::hex << std::setfill('0');
    for (auto b : bytes) std::cout << std::setw(2) << static_cast<int>(b) << " ";
    std::cout << "\n" << (std::endian::native == std::endian::little ? "little-endian" : "big-endian") << "\n";
}`, expect: `The least significant byte 0x44 is stored first. Network protocols use big-endian, so you must swap when you send or receive.` },
      { t: 'Two\'s complement in action', id: 'bits-endianness-ex3', code: String.raw`
#include <bitset>
#include <cstdint>
#include <iostream>

int main() {
    std::int8_t x = 5;
    std::int8_t neg = static_cast<std::int8_t>(-x);
    std::cout << std::bitset<8>(static_cast<std::uint8_t>(x)) << "  5\n";
    std::cout << std::bitset<8>(static_cast<std::uint8_t>(~x)) << "  ~5\n";
    std::cout << std::bitset<8>(static_cast<std::uint8_t>(neg)) << "  -5 = ~5 + 1\n";
    std::uint8_t u = 255;
    u = static_cast<std::uint8_t>(u + 1);   // wraps, well-defined for unsigned
    std::cout << static_cast<int>(u) << "\n";
}` }
    ],
    warn: [`<code>1 &lt;&lt; 31</code> on a 32-bit <code>int</code> overflows into the sign bit, and <code>1 &lt;&lt; 32</code> is undefined. Write <code>1u &lt;&lt; k</code> or <code>std::uint64_t{1} &lt;&lt; k</code>.`],
    tips: [`To convert between host and network byte order portably in C++23 use <code>std::byteswap</code>; in C++20 write a small swap with shifts, as in the practice below.`],
    practice: [
      { lv: 'e', kind: 'predict', q: `What does this print?`, id: 'bits-endianness-p1', code: String.raw`
#include <iostream>
int main() {
    unsigned x = 0b1010;
    x |= 1u << 0;
    x &= ~(1u << 3);
    std::cout << x << "\n";
}` },
      { lv: 'e', kind: 'think', q: `Why does <code>x &amp; (x - 1)</code> clear the lowest set bit?`, answer: `Subtracting 1 turns the lowest 1 bit into 0 and all the 0 bits below it into 1s. ANDing with the original keeps the higher bits, clears that lowest 1 and the (originally zero) bits below it.` },
      { lv: 'i', kind: 'write', q: `Count the set bits of 2023 without <code>std::popcount</code>, by clearing the lowest set bit until the number is zero. Print <code>9</code>.`, id: 'bits-endianness-p2', code: String.raw`
#include <iostream>
int main() {
    unsigned x = 2023;
    int count = 0;
    while (x) { x &= x - 1; ++count; }
    std::cout << count << "\n";
}` },
      { lv: 'i', kind: 'predict', q: `What does this print?`, id: 'bits-endianness-p3', code: String.raw`
#include <bit>
#include <iostream>
int main() {
    unsigned v = 40;    // 101000
    std::cout << (v & (~v + 1)) << " " << std::countr_zero(v) << " " << std::bit_width(v) << "\n";
}` },
      { lv: 'a', kind: 'write', q: `Write <code>std::uint32_t swap32(std::uint32_t v)</code> that reverses the byte order using shifts and masks. Print <code>swap32(0x11223344)</code> in hex: <code>44332211</code>.`, id: 'bits-endianness-p4', code: String.raw`
#include <cstdint>
#include <iostream>
std::uint32_t swap32(std::uint32_t v) {
    return (v >> 24) | ((v >> 8) & 0x0000FF00u) | ((v << 8) & 0x00FF0000u) | (v << 24);
}
int main() { std::cout << std::hex << swap32(0x11223344u) << "\n"; }` },
      { lv: 'a', kind: 'write', q: `Pack an RGB colour into one 32-bit value as <code>0x00RRGGBB</code>, then unpack it. For r=18, g=52, b=86 print the packed value in hex and the three parts: <code>123456 18 52 86</code>.`, id: 'bits-endianness-p5', code: String.raw`
#include <cstdint>
#include <iostream>
int main() {
    std::uint32_t r = 18, g = 52, b = 86;
    std::uint32_t packed = (r << 16) | (g << 8) | b;
    std::cout << std::hex << packed << std::dec << " "
              << ((packed >> 16) & 0xFF) << " " << ((packed >> 8) & 0xFF) << " " << (packed & 0xFF) << "\n";
}` },
      { lv: 'h', kind: 'predict', q: `Reading a float's bits. What does this print?`, id: 'bits-endianness-p6', code: String.raw`
#include <bit>
#include <cstdint>
#include <iostream>
int main() {
    std::uint32_t bits = std::bit_cast<std::uint32_t>(1.0f);
    std::cout << std::hex << bits << " sign " << (bits >> 31) << " exp " << std::dec << ((bits >> 23) & 0xFF) << "\n";
}` },
      { lv: 'h', kind: 'write', q: `Iterate over all subsets of the set bits of <code>mask = 0b1011</code> (including the empty set) using the trick <code>sub = (sub - 1) &amp; mask</code>, printing each subset as a number, largest first: <code>11 10 9 8 3 2 1 0</code>.`, hint: `Start at <code>sub = mask</code>; stop after printing 0.`, id: 'bits-endianness-p7', code: String.raw`
#include <iostream>
int main() {
    unsigned mask = 0b1011;
    unsigned sub = mask;
    while (true) {
        std::cout << sub;
        if (sub == 0) break;
        std::cout << " ";
        sub = (sub - 1) & mask;
    }
    std::cout << "\n";
}` }
    ] },
  { id: 'strict-aliasing', title: 'Strict aliasing and type punning',
    plain: `The compiler assumes that pointers to <b>different</b> types do not point to the same memory (with a few exceptions such as <code>char</code>). Reading a <code>float</code> through an <code>int*</code> breaks that assumption and is undefined behaviour. Use <code>std::memcpy</code> or <code>std::bit_cast</code> to look at the bytes of one type as another.`,
    think: `Two clerks each assume the other's folder is a different file. If someone hands them the same file under two labels, each edits it without telling the other, and the records go out of sync.`,
    syntax: String.raw`float f = 1.0f;
// int i = *reinterpret_cast<int*>(&f);   // UB
int i;
std::memcpy(&i, &f, sizeof i);            // OK
auto j = std::bit_cast<std::uint32_t>(f); // OK, C++20`,
    body: `<p>The rule lets optimizers keep values in registers. If <code>int* a</code> and <code>float* b</code> cannot alias, a write through <code>b</code> cannot change <code>*a</code>, so <code>*a</code> need not be reloaded. Code that breaks the rule often works in debug builds and fails at <code>/O2</code>.</p>
<ul><li>You may always inspect any object through <code>char</code>, <code>unsigned char</code> or <code>std::byte</code>.</li>
<li>Reading a union member other than the one last written is UB in C++ (unlike C), although MSVC and GCC tolerate it.</li>
<li><code>memcpy</code> of a few bytes compiles to a single register move; it is not slow.</li></ul>`,
    examples: [
      { t: 'The safe ways to reinterpret bytes', id: 'strict-aliasing-ex1', code: String.raw`
#include <bit>
#include <cstdint>
#include <cstring>
#include <iostream>

int main() {
    float f = -2.5f;
    std::uint32_t a;
    std::memcpy(&a, &f, sizeof a);
    std::uint32_t b = std::bit_cast<std::uint32_t>(f);
    std::cout << std::hex << a << " " << b << "\n";
}`, expect: `Both give the IEEE 754 bit pattern of -2.5. Neither breaks aliasing rules.` },
      { t: 'Looking at bytes through unsigned char is allowed', id: 'strict-aliasing-ex2', code: String.raw`
#include <iostream>

int main() {
    int value = 258;   // 0x00000102
    const unsigned char* p = reinterpret_cast<const unsigned char*>(&value);
    for (int i = 0; i < 4; ++i) std::cout << static_cast<int>(p[i]) << " ";
    std::cout << "\n";
}`, expect: `Character types are the one exception: they may alias anything.` },
      { t: 'What not to write', src: String.raw`float f = 1.0f;
int bits = *reinterpret_cast<int*>(&f);      // UB: int lvalue reads a float object

union U { float f; int i; };
U u; u.f = 1.0f;
int bits2 = u.i;                              // UB in C++ (fine in C)

void scale(int* count, float* factor) {
    *factor = 2.0f;
    // the compiler may assume *count did not change, even if both point to the same bytes
}`, label: 'aliasing-bugs.cpp' }
    ],
    warn: [`Casting a byte buffer received from the network to <code>Packet*</code> and reading fields is technically UB and can also be misaligned. Copy the bytes into a real <code>Packet</code> with <code>memcpy</code>.`],
    tips: [`If you must disable the optimization for old code, GCC and Clang have <code>-fno-strict-aliasing</code>. MSVC does not do type-based alias optimisation in the same aggressive way, which hides these bugs until the code moves to another compiler.`],
    practice: [
      { lv: 'e', kind: 'think', q: `Which pointer types may legally point at any object's bytes?`, answer: `<code>char*</code>, <code>unsigned char*</code> and <code>std::byte*</code> (plus <code>signed char</code> for reading). Every other pointer type must match the object's type (or a compatible signed/unsigned variant or base class).` },
      { lv: 'e', kind: 'predict', q: `What does this print?`, id: 'strict-aliasing-p1', code: String.raw`
#include <bit>
#include <cstdint>
#include <iostream>
int main() { std::cout << std::hex << std::bit_cast<std::uint32_t>(2.0f) << "\n"; }` },
      { lv: 'i', kind: 'write', q: `Read the bits of the double <code>1.5</code> with <code>std::memcpy</code> into a <code>std::uint64_t</code> and print them in hex: <code>3ff8000000000000</code>.`, id: 'strict-aliasing-p2', code: String.raw`
#include <cstdint>
#include <cstring>
#include <iostream>
int main() {
    double d = 1.5;
    std::uint64_t bits;
    std::memcpy(&bits, &d, sizeof bits);
    std::cout << std::hex << bits << "\n";
}` },
      { lv: 'i', kind: 'predict', q: `Little-endian bytes of a 16-bit value. What does this print?`, id: 'strict-aliasing-p3', code: String.raw`
#include <cstdint>
#include <iostream>
int main() {
    std::uint16_t v = 0x0A0B;
    const unsigned char* p = reinterpret_cast<const unsigned char*>(&v);
    std::cout << static_cast<int>(p[0]) << " " << static_cast<int>(p[1]) << "\n";
}` },
      { lv: 'a', kind: 'write', q: `A message arrives as bytes <code>{0x2A, 0x00, 0x00, 0x00, 0x07, 0x00}</code>: a little-endian <code>uint32_t id</code> followed by a <code>uint16_t kind</code>. Parse it into a struct with <code>memcpy</code> (one field at a time, no pointer casts) and print <code>id 42 kind 7</code>.`, id: 'strict-aliasing-p4', code: String.raw`
#include <cstdint>
#include <cstring>
#include <iostream>
struct Msg { std::uint32_t id; std::uint16_t kind; };
int main() {
    const unsigned char bytes[6] = {0x2A, 0x00, 0x00, 0x00, 0x07, 0x00};
    Msg m;
    std::memcpy(&m.id, bytes, 4);
    std::memcpy(&m.kind, bytes + 4, 2);
    std::cout << "id " << m.id << " kind " << m.kind << "\n";
}` },
      { lv: 'a', kind: 'write', q: `Write <code>bool isNegative(float f)</code> that reads the sign bit through <code>std::bit_cast</code>, and print the results for <code>-0.0f</code> and <code>3.0f</code> as <code>1 0</code>. (A plain comparison <code>f &lt; 0</code> would say false for -0.0.)`, id: 'strict-aliasing-p5', code: String.raw`
#include <bit>
#include <cstdint>
#include <iostream>
bool isNegative(float f) { return (std::bit_cast<std::uint32_t>(f) >> 31) != 0; }
int main() { std::cout << isNegative(-0.0f) << " " << isNegative(3.0f) << "\n"; }` },
      { lv: 'h', kind: 'think', q: `This function compiles to code that returns 1 at -O2 on GCC even when both pointers refer to the same memory. Why? <code>int f(int* a, float* b) { *a = 1; *b = 2.0f; return *a; }</code>`, answer: `Under strict aliasing the compiler assumes an <code>int*</code> and a <code>float*</code> never point to the same object, so the store through <code>b</code> cannot change <code>*a</code>. It folds <code>return *a</code> to <code>return 1</code>. Calling it with aliased pointers is undefined behaviour, so the "wrong" answer is allowed.` },
      { lv: 'h', kind: 'predict', q: `A classic: the fast inverse square root bit hack, done legally with <code>bit_cast</code>. It approximates 1/&radic;x and after one refinement step it comes out about 0.2% low. What does it print to 3 decimals?`, id: 'strict-aliasing-p6', code: String.raw`
#include <bit>
#include <cstdint>
#include <iomanip>
#include <iostream>
float rsqrt(float x) {
    std::uint32_t i = std::bit_cast<std::uint32_t>(x);
    i = 0x5f3759dfu - (i >> 1);
    float y = std::bit_cast<float>(i);
    return y * (1.5f - 0.5f * x * y * y);
}
int main() { std::cout << std::fixed << std::setprecision(3) << rsqrt(4.0f) << "\n"; }` }
    ] }
 ]},
 { name: 'Concurrency internals', topics: [
  { id: 'memory-order', title: 'The memory model: atomics and ordering',
    plain: `Compilers and CPUs reorder memory operations. Atomics with the right <b>memory order</b> tell them which reorderings are forbidden. <b>Release</b> on a store and <b>acquire</b> on the load that sees it create a <i>happens-before</i> edge: everything written before the release is visible after the acquire.`,
    think: `Sending a parcel and then a text saying "it's at your door". Release is posting the text only after the parcel is delivered; acquire is not opening the door until you have read the text.`,
    syntax: String.raw`std::atomic<bool> ready{false};
data = 42;                                         // plain write
ready.store(true, std::memory_order_release);      // publish
while (!ready.load(std::memory_order_acquire)) {}  // wait
use(data);                                         // guaranteed to see 42`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Order</th><th>Guarantee</th><th>Typical use</th></tr>
<tr><td><code>relaxed</code></td><td>Atomic, but no ordering with other memory</td><td>Counters, statistics</td></tr>
<tr><td><code>acquire</code> (loads)</td><td>Later reads/writes stay after it</td><td>Reading a flag, then the data</td></tr>
<tr><td><code>release</code> (stores)</td><td>Earlier reads/writes stay before it</td><td>Writing data, then a flag</td></tr>
<tr><td><code>acq_rel</code></td><td>Both, for read-modify-write</td><td>Lock-free structures</td></tr>
<tr><td><code>seq_cst</code> (default)</td><td>One global order all threads agree on</td><td>When unsure</td></tr></table></div>
<p>A <b>data race</b> (two threads, one writes, no synchronization, at least one non-atomic access) is undefined behaviour. Atomics and mutexes are the two ways to synchronize. On x64, acquire and release cost nothing extra for plain loads and stores; <code>seq_cst</code> stores need a fence. On ARM all orders differ in cost, so getting this right matters for portable code.</p>
<p>If you know C#: <code>Volatile.Read</code> and <code>Volatile.Write</code> are acquire and release; <code>Interlocked</code> operations are sequentially consistent.</p>`,
    examples: [
      { t: 'Publishing data with release and acquire', id: 'memory-order-ex1', code: String.raw`
#include <atomic>
#include <iostream>
#include <string>
#include <thread>

std::string message;
std::atomic<bool> ready{false};

int main() {
    std::thread producer([] {
        message = "payload built by the producer";
        ready.store(true, std::memory_order_release);
    });
    std::thread consumer([] {
        while (!ready.load(std::memory_order_acquire)) { /* spin */ }
        std::cout << message << "\n";      // safe: happens-after the write
    });
    producer.join();
    consumer.join();
}`, expect: `Without release/acquire (for example with relaxed on both), the consumer could see <code>ready == true</code> and still read an unfinished string.` },
      { t: 'Relaxed is enough for a counter', id: 'memory-order-ex2', code: String.raw`
#include <atomic>
#include <iostream>
#include <thread>
#include <vector>

int main() {
    std::atomic<int> hits{0};
    std::vector<std::thread> workers;
    for (int t = 0; t < 4; ++t)
        workers.emplace_back([&hits] { for (int i = 0; i < 25000; ++i) hits.fetch_add(1, std::memory_order_relaxed); });
    for (auto& w : workers) w.join();     // join synchronizes with each thread's end
    std::cout << hits.load() << "\n";
}`, expect: `Each increment is atomic, so none are lost. Ordering with other data does not matter for a pure count.` },
      { t: 'A plain int would be a data race', src: String.raw`int counter = 0;
std::thread a([&] { for (int i = 0; i < 100000; ++i) ++counter; });
std::thread b([&] { for (int i = 0; i < 100000; ++i) ++counter; });
a.join(); b.join();
// UB: two unsynchronized writers. Typical results: anything below 200000.`, label: 'race.cpp' }
    ],
    warn: [`<code>volatile</code> in C++ is not a threading tool. It stops the compiler from removing accesses but gives no atomicity and no ordering between threads.`],
    tips: [`Start with the default <code>seq_cst</code> or a mutex. Only weaken to acquire/release or relaxed with a reason and a comment that names the happens-before edge you rely on.`],
    practice: [
      { lv: 'e', kind: 'think', q: `What is a data race, and why is it undefined behaviour rather than just "a wrong number"?`, answer: `Two threads access the same memory location, at least one writes, and there is no synchronization between them. The compiler optimizes assuming races do not happen (it may keep values in registers, split or merge writes), so the effects can be torn values, stale reads forever or other nonsense, not just a lost increment.` },
      { lv: 'e', kind: 'predict', q: `What does this print?`, id: 'memory-order-p1', code: String.raw`
#include <atomic>
#include <iostream>
int main() {
    std::atomic<int> a{5};
    int old = a.fetch_add(3);
    int prev = a.exchange(1);
    std::cout << old << " " << prev << " " << a.load() << "\n";
}` },
      { lv: 'i', kind: 'write', q: `Start 3 threads that each add their number (1, 2 and 3) to a shared <code>std::atomic&lt;int&gt;</code> 1000 times, join them, and print the total: <code>6000</code>.`, id: 'memory-order-p2', code: String.raw`
#include <atomic>
#include <iostream>
#include <thread>
#include <vector>
int main() {
    std::atomic<int> total{0};
    std::vector<std::thread> ts;
    for (int k = 1; k <= 3; ++k)
        ts.emplace_back([&total, k] { for (int i = 0; i < 1000; ++i) total.fetch_add(k, std::memory_order_relaxed); });
    for (auto& t : ts) t.join();
    std::cout << total << "\n";
}` },
      { lv: 'i', kind: 'think', q: `In the publishing example, which memory order would be wrong to use for the store of <code>ready</code>, and what could go wrong?`, answer: `<code>relaxed</code>. Then the store to <code>ready</code> could become visible before the writes to <code>message</code>, so the consumer might print a partly built or empty string. Release forbids moving the earlier writes after the flag store.` },
      { lv: 'a', kind: 'write', q: `Use release/acquire to hand a vector from one thread to another: the producer fills <code>std::vector&lt;int&gt; data</code> with 1..5 and sets a flag; the consumer waits for the flag and prints the sum. Print <code>15</code>.`, id: 'memory-order-p3', code: String.raw`
#include <atomic>
#include <iostream>
#include <numeric>
#include <thread>
#include <vector>
int main() {
    std::vector<int> data;
    std::atomic<bool> ready{false};
    int sum = 0;
    std::thread producer([&] { for (int i = 1; i <= 5; ++i) data.push_back(i); ready.store(true, std::memory_order_release); });
    std::thread consumer([&] { while (!ready.load(std::memory_order_acquire)) {} sum = std::accumulate(data.begin(), data.end(), 0); });
    producer.join();
    consumer.join();
    std::cout << sum << "\n";
}` },
      { lv: 'a', kind: 'predict', q: `<code>is_lock_free</code> tells you whether an atomic uses real CPU instructions or a hidden lock. What does this print on MSVC x64?`, id: 'memory-order-p4', code: String.raw`
#include <atomic>
#include <iostream>
struct Big { long long a, b, c; };
int main() {
    std::cout << std::atomic<int>{}.is_lock_free() << " "
              << std::atomic<long long>{}.is_lock_free() << " "
              << std::atomic<Big>{}.is_lock_free() << "\n";
}` },
      { lv: 'h', kind: 'write', q: `Implement a spin lock with <code>std::atomic_flag</code> (<code>test_and_set</code> with acquire, <code>clear</code> with release). Protect a plain <code>int</code> counter that 4 threads each increment 10,000 times, and print <code>40000</code>.`, id: 'memory-order-p5', code: String.raw`
#include <atomic>
#include <iostream>
#include <thread>
#include <vector>
class SpinLock {
    std::atomic_flag flag_ = ATOMIC_FLAG_INIT;
public:
    void lock() { while (flag_.test_and_set(std::memory_order_acquire)) {} }
    void unlock() { flag_.clear(std::memory_order_release); }
};
int main() {
    SpinLock lock;
    int counter = 0;
    std::vector<std::thread> ts;
    for (int t = 0; t < 4; ++t)
        ts.emplace_back([&] { for (int i = 0; i < 10000; ++i) { lock.lock(); ++counter; lock.unlock(); } });
    for (auto& t : ts) t.join();
    std::cout << counter << "\n";
}` },
      { lv: 'h', kind: 'think', q: `Why is <code>seq_cst</code> needed in the "store buffer" test: thread 1 does <code>x = 1; r1 = y;</code>, thread 2 does <code>y = 1; r2 = x;</code>, and both r1 and r2 end up 0?`, answer: `With acquire/release (or plain stores on x64), each core's store can sit in its store buffer while the following load reads the old value of the other variable, so r1 == r2 == 0 is allowed. <code>seq_cst</code> requires a single total order of all those operations, which forbids that outcome; on x64 the compiler emits a full fence (or <code>xchg</code>) for the seq_cst store.` }
    ] },
  { id: 'lock-free', title: 'Lock-free programming: CAS loops and ABA',
    plain: `A lock-free structure never blocks: some thread always makes progress. The core tool is <b>compare-and-swap</b> (CAS): "set this to <i>new</i> only if it still equals <i>expected</i>". If another thread got there first, you reload and retry.`,
    think: `Editing a shared online document by sending "change line 3 from X to Y". If someone else already changed line 3, your edit is rejected and you read it again before retrying, instead of locking the whole document.`,
    syntax: String.raw`T expected = a.load();
T desired;
do {
    desired = f(expected);
} while (!a.compare_exchange_weak(expected, desired));
// on failure, expected is updated to the current value`,
    body: `<ul><li><code>compare_exchange_weak</code> may fail spuriously; use it in loops. <code>compare_exchange_strong</code> fails only when the value really differs.</li>
<li><b>ABA problem:</b> a thread reads A, gets delayed, others change A to B and back to A (often by freeing and reusing a node), and the CAS wrongly succeeds. Fixes: tagged pointers with a version counter, hazard pointers, or epoch-based reclamation.</li>
<li>Lock-free is about progress, not speed. Under low contention a mutex is often as fast and far simpler.</li></ul>`,
    examples: [
      { t: 'Atomic maximum with a CAS loop', id: 'lock-free-ex1', code: String.raw`
#include <atomic>
#include <iostream>
#include <thread>
#include <vector>

void updateMax(std::atomic<int>& best, int value) {
    int current = best.load(std::memory_order_relaxed);
    while (value > current && !best.compare_exchange_weak(current, value, std::memory_order_relaxed)) {
        // current now holds the latest value; loop re-checks it
    }
}

int main() {
    std::atomic<int> best{0};
    std::vector<std::thread> ts;
    for (int t = 0; t < 4; ++t)
        ts.emplace_back([&best, t] { for (int i = 0; i < 1000; ++i) updateMax(best, t * 1000 + i); });
    for (auto& th : ts) th.join();
    std::cout << best << "\n";
}`, expect: `There is no <code>fetch_max</code> in C++20, so you build it from CAS. The result is exact whatever the interleaving.` },
      { t: 'A lock-free stack push (Treiber stack)', id: 'lock-free-ex2', code: String.raw`
#include <atomic>
#include <iostream>
#include <thread>
#include <vector>

struct Node { int value; Node* next; };

std::atomic<Node*> head{nullptr};

void push(int v) {
    Node* n = new Node{v, head.load(std::memory_order_relaxed)};
    while (!head.compare_exchange_weak(n->next, n, std::memory_order_release, std::memory_order_relaxed)) {
        // n->next was refreshed with the current head; try again
    }
}

int main() {
    std::vector<std::thread> ts;
    for (int t = 0; t < 4; ++t)
        ts.emplace_back([t] { for (int i = 0; i < 250; ++i) push(t * 250 + i); });
    for (auto& th : ts) th.join();
    int count = 0;
    long sum = 0;
    for (Node* n = head.load(); n; ) { ++count; sum += n->value; Node* next = n->next; delete n; n = next; }
    std::cout << count << " nodes, sum " << sum << "\n";
}`, expect: `All 1000 pushes land. Pop is the hard part: it is where ABA and safe memory reclamation bite.` },
      { t: 'How ABA happens', src: String.raw`// Thread 1 (pop):                  Thread 2:
Node* old = head;          // A
Node* next = old->next;    // B
          // ... preempted ...      pop A, pop B, delete B, push A again
head.compare_exchange(old, next);  // succeeds: head is A again!
// head now points to B, which was deleted -> use-after-free`, label: 'aba.txt' }
    ],
    warn: [`Never free a node that another thread might still be reading. Lock-free pop needs a reclamation scheme (hazard pointers, epochs or reference counting) or it has use-after-free bugs that appear only under load.`],
    tips: [`Prefer a well-tested library (for example a lock-free queue from a mature project) over writing your own for production. Write your own to learn.`],
    practice: [
      { lv: 'e', kind: 'think', q: `What does <code>compare_exchange_weak(expected, desired)</code> do when the current value is not equal to <code>expected</code>?`, answer: `It does not store anything, returns false, and writes the current value into <code>expected</code>, so the loop can recompute <code>desired</code> from fresh data and try again.` },
      { lv: 'e', kind: 'predict', q: `What does this print?`, id: 'lock-free-p1', code: String.raw`
#include <atomic>
#include <iostream>
int main() {
    std::atomic<int> a{10};
    int expected = 7;
    bool ok1 = a.compare_exchange_strong(expected, 20);
    bool ok2 = a.compare_exchange_strong(expected, 20);
    std::cout << ok1 << " " << expected << " " << ok2 << " " << a << "\n";
}` },
      { lv: 'i', kind: 'write', q: `Implement <code>fetch_multiply(std::atomic&lt;int&gt;&amp; a, int k)</code> with a CAS loop that returns the old value. Starting from 3, multiply by 4 then by 5, printing the returned old values and the final value: <code>3 12 60</code>.`, id: 'lock-free-p2', code: String.raw`
#include <atomic>
#include <iostream>
int fetch_multiply(std::atomic<int>& a, int k) {
    int old = a.load();
    while (!a.compare_exchange_weak(old, old * k)) {}
    return old;
}
int main() {
    std::atomic<int> a{3};
    int x = fetch_multiply(a, 4);
    int y = fetch_multiply(a, 5);
    std::cout << x << " " << y << " " << a << "\n";
}` },
      { lv: 'i', kind: 'predict', q: `A single-threaded run of the Treiber stack. What does this print?`, id: 'lock-free-p3', code: String.raw`
#include <atomic>
#include <iostream>
struct Node { int v; Node* next; };
std::atomic<Node*> head{nullptr};
void push(int v) { Node* n = new Node{v, head.load()}; while (!head.compare_exchange_weak(n->next, n)) {} }
int main() {
    push(1); push(2); push(3);
    for (Node* n = head.load(); n; ) { std::cout << n->v << " "; Node* nx = n->next; delete n; n = nx; }
    std::cout << "\n";
}` },
      { lv: 'a', kind: 'write', q: `Use a CAS loop to implement a capped counter: <code>bool tryIncrement(std::atomic&lt;int&gt;&amp; c, int limit)</code> increments only while the value is below <code>limit</code>. Let 4 threads each try 100 times with limit 250, join, and print the final value and the number of successful calls: <code>250 250</code>.`, id: 'lock-free-p4', code: String.raw`
#include <atomic>
#include <iostream>
#include <thread>
#include <vector>
bool tryIncrement(std::atomic<int>& c, int limit) {
    int cur = c.load();
    while (cur < limit) {
        if (c.compare_exchange_weak(cur, cur + 1)) return true;
    }
    return false;
}
int main() {
    std::atomic<int> c{0}, ok{0};
    std::vector<std::thread> ts;
    for (int t = 0; t < 4; ++t)
        ts.emplace_back([&] { for (int i = 0; i < 100; ++i) if (tryIncrement(c, 250)) ok.fetch_add(1); });
    for (auto& t : ts) t.join();
    std::cout << c << " " << ok << "\n";
}` },
      { lv: 'a', kind: 'think', q: `How does adding a version counter to the head pointer prevent ABA?`, answer: `The CAS compares the pointer and the counter together (for example a 16-byte struct with <code>compare_exchange</code> on <code>cmpxchg16b</code>, or spare pointer bits). Every successful update increments the counter, so even if the pointer returns to A, the counter differs and the stale CAS fails.` },
      { lv: 'h', kind: 'write', q: `Show the tagged-pointer idea with indexes instead of pointers: pack a 16-bit node index and a 16-bit version into one <code>std::atomic&lt;std::uint32_t&gt;</code>. Write <code>pack(idx, ver)</code> and <code>idxOf</code>/<code>verOf</code>, then CAS from (idx 5, ver 0) to (idx 5, ver 1) with the old packed value, and a second CAS using the stale value. Print <code>1 0 5 1</code> (first CAS ok, second fails, final idx and version).`, id: 'lock-free-p5', code: String.raw`
#include <atomic>
#include <cstdint>
#include <iostream>
std::uint32_t pack(std::uint32_t idx, std::uint32_t ver) { return (ver << 16) | idx; }
std::uint32_t idxOf(std::uint32_t p) { return p & 0xFFFF; }
std::uint32_t verOf(std::uint32_t p) { return p >> 16; }
int main() {
    std::atomic<std::uint32_t> head{pack(5, 0)};
    std::uint32_t stale = head.load();
    std::uint32_t expected = stale;
    bool first = head.compare_exchange_strong(expected, pack(5, 1));
    expected = stale;
    bool second = head.compare_exchange_strong(expected, pack(5, 2));
    std::uint32_t now = head.load();
    std::cout << first << " " << second << " " << idxOf(now) << " " << verOf(now) << "\n";
}` },
      { lv: 'h', kind: 'think', q: `Lock-free, wait-free and obstruction-free: what is the difference?`, answer: `Obstruction-free: a thread finishes if it runs alone. Lock-free: at any time at least one thread makes progress, though a given thread may retry forever. Wait-free: every thread finishes in a bounded number of its own steps. CAS loops are usually lock-free but not wait-free.` }
    ] }
 ]},
 { name: 'Language machinery', topics: [
  { id: 'vtables-dispatch', title: 'How virtual calls work: vptr and vtables',
    plain: `A class with virtual functions gets a hidden pointer (the <b>vptr</b>) in every object. It points to a per-class table of function pointers (the <b>vtable</b>). A virtual call loads the vptr, picks the slot, and calls through it.`,
    think: `Every employee carries a badge that points to their department's phone list. "Call support" means: look at the badge, open that department's list, dial the number on the support line. Same instruction, different department, different number.`,
    syntax: String.raw`struct Base { virtual void f(); virtual ~Base(); };   // adds a vptr
obj->f();   // roughly: (*obj->vptr[0])(obj)`,
    body: `<ul><li>On MSVC x64 the vptr is 8 bytes at offset 0, so adding the first virtual function grows every object by 8 bytes (plus alignment).</li>
<li>Constructors set the vptr step by step: while the <code>Base</code> constructor runs, the object's vptr points to <code>Base</code>'s vtable. That is why calling a virtual function from a constructor does not reach the derived override.</li>
<li><b>Devirtualization:</b> when the compiler knows the dynamic type (a local object, a <code>final</code> class or method, whole-program optimisation) it calls the function directly and can inline it.</li>
<li>Multiple inheritance gives an object several vptrs, one per polymorphic base subobject.</li></ul>
<p>If you know C#: every object of a class already has a method table pointer (part of the object header), so you never see this cost appear or disappear.</p>`,
    examples: [
      { t: 'The vptr costs 8 bytes', id: 'vtables-dispatch-ex1', code: String.raw`
#include <iostream>

struct Plain   { int x; };
struct Virtual { int x; virtual void f() {} virtual ~Virtual() = default; };
struct Two : Virtual { int y; void f() override {} };

int main() {
    std::cout << "Plain   " << sizeof(Plain) << "\n";
    std::cout << "Virtual " << sizeof(Virtual) << "\n";
    std::cout << "Two     " << sizeof(Two) << "\n";
}`, expect: `<code>Virtual</code> is 8 (vptr) + 4 (x) + 4 padding. <code>Two</code> reuses the same vptr, but MSVC does not place <code>y</code> in the base's tail padding, so it starts at offset 16 and the size grows to 24.` },
      { t: 'Virtual calls during construction', id: 'vtables-dispatch-ex2', code: String.raw`
#include <iostream>

struct Base {
    Base() { std::cout << "Base ctor calls: "; hello(); }
    virtual ~Base() = default;
    virtual void hello() { std::cout << "Base::hello\n"; }
};

struct Derived : Base {
    Derived() { std::cout << "Derived ctor calls: "; hello(); }
    void hello() override { std::cout << "Derived::hello\n"; }
};

int main() { Derived d; }`, expect: `While <code>Base()</code> runs, the object is a <code>Base</code>: its vptr still points to Base's vtable.` },
      { t: 'A hand-made vtable', id: 'vtables-dispatch-ex3', code: String.raw`
#include <iostream>

struct ShapeVTable { double (*area)(const void*); const char* (*name)(); };

struct Circle { double r; };
struct Rect   { double w, h; };

const ShapeVTable circleVt = { [](const void* p) { auto c = static_cast<const Circle*>(p); return 3.0 * c->r * c->r; }, [] { return "circle"; } };
const ShapeVTable rectVt   = { [](const void* p) { auto r = static_cast<const Rect*>(p); return r->w * r->h; }, [] { return "rect"; } };

struct ShapeRef { const void* obj; const ShapeVTable* vt; };

int main() {
    Circle c{2};
    Rect r{3, 4};
    ShapeRef shapes[] = {{&c, &circleVt}, {&r, &rectVt}};
    for (auto& s : shapes) std::cout << s.vt->name() << " " << s.vt->area(s.obj) << "\n";
}`, expect: `This is what the compiler generates for you, written by hand (C programs and many plugin APIs do exactly this).` }
    ],
    warn: [`Deleting a derived object through a base pointer without a virtual destructor skips the derived destructor. Any class meant to be used polymorphically needs <code>virtual ~Base()</code>.`],
    tips: [`Mark leaf classes <code>final</code>. It documents intent and lets the compiler devirtualize calls on that type.`],
    practice: [
      { lv: 'e', kind: 'predict', q: `What does this print on MSVC x64?`, id: 'vtables-dispatch-p1', code: String.raw`
#include <iostream>
struct A { virtual void f() {} };
struct B { void f() {} };
int main() { std::cout << sizeof(A) << " " << sizeof(B) << "\n"; }` },
      { lv: 'e', kind: 'think', q: `Where does the vtable live, and how many are there?`, answer: `One vtable per polymorphic class (not per object), stored in read-only data in the binary. Each object only holds a pointer to its class's table.` },
      { lv: 'i', kind: 'predict', q: `What does this print?`, id: 'vtables-dispatch-p2', code: String.raw`
#include <iostream>
struct Animal { virtual ~Animal() = default; virtual const char* sound() const { return "..."; } };
struct Dog : Animal { const char* sound() const override { return "woof"; } };
void speak(Animal a) { std::cout << a.sound() << "\n"; }
void speakRef(const Animal& a) { std::cout << a.sound() << "\n"; }
int main() { Dog d; speak(d); speakRef(d); }` },
      { lv: 'i', kind: 'write', q: `Make <code>Base</code> with a virtual destructor that prints <code>~Base</code> and <code>Derived</code> whose destructor prints <code>~Derived</code>. Delete a <code>Derived</code> through a <code>Base*</code>. Output: <code>~Derived</code> then <code>~Base</code>.`, id: 'vtables-dispatch-p3', code: String.raw`
#include <iostream>
struct Base { virtual ~Base() { std::cout << "~Base\n"; } };
struct Derived : Base { ~Derived() override { std::cout << "~Derived\n"; } };
int main() { Base* p = new Derived; delete p; }` },
      { lv: 'a', kind: 'predict', q: `Multiple inheritance: two polymorphic bases. What does this print on MSVC x64?`, id: 'vtables-dispatch-p4', code: String.raw`
#include <iostream>
struct A { virtual void a() {} int x = 0; };
struct B { virtual void b() {} int y = 0; };
struct C : A, B { int z = 0; };
int main() { std::cout << sizeof(A) << " " << sizeof(C) << "\n"; }` },
      { lv: 'a', kind: 'write', q: `Using the hand-made vtable idea, add a <code>Square</code> with side 5 and its own table, put it in the array with the circle (r = 1) and print each as <code>name area</code>: <code>circle 3</code> and <code>square 25</code>.`, id: 'vtables-dispatch-p5', code: String.raw`
#include <iostream>
struct VT { double (*area)(const void*); const char* (*name)(); };
struct Circle { double r; };
struct Square { double s; };
const VT circleVt = { [](const void* p) { auto c = static_cast<const Circle*>(p); return 3.0 * c->r * c->r; }, [] { return "circle"; } };
const VT squareVt = { [](const void* p) { auto q = static_cast<const Square*>(p); return q->s * q->s; }, [] { return "square"; } };
struct Ref { const void* obj; const VT* vt; };
int main() {
    Circle c{1};
    Square s{5};
    Ref all[] = {{&c, &circleVt}, {&s, &squareVt}};
    for (auto& r : all) std::cout << r.vt->name() << " " << r.vt->area(r.obj) << "\n";
}` },
      { lv: 'h', kind: 'predict', q: `A virtual call inside a destructor. What does this print?`, id: 'vtables-dispatch-p6', code: String.raw`
#include <iostream>
struct Base {
    virtual ~Base() { name(); }
    virtual void name() const { std::cout << "Base\n"; }
};
struct Derived : Base { void name() const override { std::cout << "Derived\n"; } };
int main() { Base* p = new Derived; p->name(); delete p; }` },
      { lv: 'h', kind: 'think', q: `Why does calling a pure virtual function from a base constructor crash at run time (MSVC prints "R6025 pure virtual function call")?`, answer: `During the base constructor the vptr points to the base vtable, whose slot for a pure virtual function holds a stub (<code>_purecall</code>) that aborts. The derived override is not reachable yet because the derived part does not exist.` },
      { lv: 'a', kind: 'write', q: `Keep a <code>std::vector&lt;std::unique_ptr&lt;Shape&gt;&gt;</code> holding a <code>Circle</code> (r = 2, area 3·r²) and a <code>Rect</code> (2 x 5), both overriding virtual <code>area()</code> and <code>name()</code>. Print each as <code>name area</code>: <code>circle 12</code> and <code>rect 10</code>.`, id: 'vtables-dispatch-p7', code: String.raw`
#include <iostream>
#include <memory>
#include <vector>
struct Shape { virtual ~Shape() = default; virtual double area() const = 0; virtual const char* name() const = 0; };
struct Circle final : Shape { double r; explicit Circle(double v) : r(v) {} double area() const override { return 3.0 * r * r; } const char* name() const override { return "circle"; } };
struct Rect final : Shape { double w, h; Rect(double a, double b) : w(a), h(b) {} double area() const override { return w * h; } const char* name() const override { return "rect"; } };
int main() {
    std::vector<std::unique_ptr<Shape>> shapes;
    shapes.push_back(std::make_unique<Circle>(2));
    shapes.push_back(std::make_unique<Rect>(2, 5));
    for (const auto& s : shapes) std::cout << s->name() << " " << s->area() << "\n";
}` }
    ] },
  { id: 'templates-advanced', title: 'Advanced templates: variadics, forwarding, if constexpr',
    plain: `Templates are compile-time code generation. <b>Variadic templates</b> take any number of types, <b>fold expressions</b> combine them, <b>perfect forwarding</b> passes arguments on without losing whether they were lvalues or rvalues, and <b>if constexpr</b> drops branches that do not apply to a type.`,
    think: `A form letter with blanks: the template is written once, and the printer fills in names and items for each recipient before anything is sent. Nothing is decided while the letter is being read.`,
    syntax: String.raw`template <typename... Ts>
auto sum(Ts... xs) { return (xs + ... + 0); }       // fold

template <typename T, typename... A>
std::unique_ptr<T> make(A&&... a) { return std::unique_ptr<T>(new T(std::forward<A>(a)...)); }

if constexpr (std::is_integral_v<T>) { ... } else { ... }`,
    body: `<ul><li><code>A&amp;&amp;</code> on a template parameter is a <b>forwarding reference</b>, not an rvalue reference: it binds to anything. <code>std::forward&lt;A&gt;(a)</code> casts back to the original value category.</li>
<li><b>SFINAE</b> (substitution failure is not an error) was the C++11/14 way to enable overloads conditionally with <code>std::enable_if</code>. Concepts and <code>requires</code> replace it with readable code.</li>
<li><code>if constexpr</code> is evaluated during instantiation; the discarded branch is not compiled for that type, so it may contain code that would not compile for it.</li></ul>
<p>If you know C#: generics are checked once and shared at run time; C++ templates are instantiated separately for each type, which is why they are fast and why errors can be long.</p>`,
    examples: [
      { t: 'Folds over a parameter pack', id: 'templates-advanced-ex1', code: String.raw`
#include <iostream>
#include <string>

template <typename... Ts>
auto sum(Ts... xs) { return (xs + ... + 0); }

template <typename... Ts>
void printAll(const Ts&... xs) {
    ((std::cout << xs << ' '), ...);
    std::cout << "(" << sizeof...(Ts) << " args)\n";
}

int main() {
    std::cout << sum(1, 2, 3, 4) << "\n";
    printAll(1, 2.5, std::string("three"), 'x');
}` },
      { t: 'Perfect forwarding keeps moves as moves', id: 'templates-advanced-ex2', code: String.raw`
#include <iostream>
#include <string>
#include <utility>

void sink(const std::string&) { std::cout << "copy-version\n"; }
void sink(std::string&&)      { std::cout << "move-version\n"; }

template <typename T>
void relay(T&& arg) { sink(std::forward<T>(arg)); }

template <typename T>
void relayBroken(T&& arg) { sink(arg); }   // a named rvalue ref is an lvalue

int main() {
    std::string s = "hi";
    relay(s);
    relay(std::string("tmp"));
    relayBroken(std::string("tmp"));
}`, expect: `Without <code>std::forward</code> the temporary is treated as an lvalue and the move is lost.` },
      { t: 'if constexpr picks code per type', id: 'templates-advanced-ex3', code: String.raw`
#include <iostream>
#include <string>
#include <type_traits>

template <typename T>
std::string describe(const T& v) {
    if constexpr (std::is_integral_v<T>) return "integer " + std::to_string(v);
    else if constexpr (std::is_floating_point_v<T>) return "float " + std::to_string(v);
    else return "text " + std::string(v);
}

int main() {
    std::cout << describe(42) << "\n" << describe(1.5) << "\n" << describe("hey") << "\n";
}`, expect: `<code>std::to_string(v)</code> would not compile for a <code>const char*</code>, but that branch is discarded for it.` }
    ],
    warn: [`<code>std::forward</code> each argument at most once. After forwarding an rvalue it may have been moved from.`],
    tips: [`Prefer concepts (<code>template &lt;std::integral T&gt;</code>) over <code>enable_if</code> in new code. The intent is clear and errors name the failed requirement.`],
    practice: [
      { lv: 'e', kind: 'predict', q: `What does this print?`, id: 'templates-advanced-p1', code: String.raw`
#include <iostream>
template <typename... Ts> constexpr int count(Ts...) { return sizeof...(Ts); }
template <typename... Ts> auto product(Ts... xs) { return (xs * ...); }
int main() { std::cout << count(1, 'a', 2.0) << " " << product(2, 3, 4) << "\n"; }` },
      { lv: 'e', kind: 'think', q: `In <code>template &lt;typename T&gt; void f(T&amp;&amp; x)</code>, why can <code>x</code> bind to an lvalue?`, answer: `Because <code>T</code> is deduced. For an lvalue argument of type <code>U</code>, T becomes <code>U&amp;</code>, and reference collapsing turns <code>U&amp; &amp;&amp;</code> into <code>U&amp;</code>. This only happens with a deduced template parameter, which is why it is called a forwarding reference.` },
      { lv: 'i', kind: 'write', q: `Write a variadic <code>maxOf(first, rest...)</code> using recursion or a fold, and print <code>maxOf(3, 9, 4, 7)</code>: <code>9</code>.`, id: 'templates-advanced-p2', code: String.raw`
#include <algorithm>
#include <iostream>
template <typename T, typename... Ts>
T maxOf(T first, Ts... rest) {
    T m = first;
    ((m = std::max(m, static_cast<T>(rest))), ...);
    return m;
}
int main() { std::cout << maxOf(3, 9, 4, 7) << "\n"; }` },
      { lv: 'i', kind: 'predict', q: `What does this print?`, id: 'templates-advanced-p3', code: String.raw`
#include <iostream>
#include <type_traits>
template <typename T> const char* kind(T) {
    if constexpr (std::is_pointer_v<T>) return "pointer";
    else if constexpr (std::is_integral_v<T>) return "integral";
    else return "other";
}
int main() { int x = 0; std::cout << kind(x) << " " << kind(&x) << " " << kind(2.0) << "\n"; }` },
      { lv: 'a', kind: 'write', q: `Write <code>makeLogged&lt;T&gt;(args...)</code> that prints how many arguments it got, then returns <code>T(std::forward&lt;Args&gt;(args)...)</code>. Make a <code>std::string</code> from <code>(3, 'z')</code> and print it. Output: <code>2 args</code> then <code>zzz</code>.`, id: 'templates-advanced-p4', code: String.raw`
#include <iostream>
#include <string>
#include <utility>
template <typename T, typename... Args>
T makeLogged(Args&&... args) {
    std::cout << sizeof...(Args) << " args\n";
    return T(std::forward<Args>(args)...);
}
int main() { std::cout << makeLogged<std::string>(3, 'z') << "\n"; }` },
      { lv: 'a', kind: 'write', q: `Write the same constrained function twice: <code>half</code> for integral types using SFINAE (<code>std::enable_if_t</code>) and <code>halfC</code> using a concept. Print <code>half(9)</code> and <code>halfC(9)</code>: <code>4 4</code>.`, id: 'templates-advanced-p5', code: String.raw`
#include <concepts>
#include <iostream>
#include <type_traits>
template <typename T, typename = std::enable_if_t<std::is_integral_v<T>>>
T half(T v) { return v / 2; }
template <std::integral T>
T halfC(T v) { return v / 2; }
int main() { std::cout << half(9) << " " << halfC(9) << "\n"; }` },
      { lv: 'h', kind: 'write', q: `Use a fold over the comma operator to call a function on every argument in order: <code>forEachArg(f, args...)</code>. Call it with a lambda that prints its argument in brackets, on <code>1, "two", 3.5</code>. Output: <code>[1][two][3.5]</code>.`, id: 'templates-advanced-p6', code: String.raw`
#include <iostream>
#include <utility>
template <typename F, typename... Ts>
void forEachArg(F&& f, Ts&&... xs) { (f(std::forward<Ts>(xs)), ...); }
int main() {
    forEachArg([](const auto& x) { std::cout << "[" << x << "]"; }, 1, "two", 3.5);
    std::cout << "\n";
}` },
      { lv: 'h', kind: 'predict', q: `Value categories through forwarding. What does this print?`, id: 'templates-advanced-p7', code: String.raw`
#include <iostream>
#include <utility>
void g(int&) { std::cout << "L"; }
void g(int&&) { std::cout << "R"; }
template <typename T> void f(T&& x) { g(std::forward<T>(x)); g(x); }
int main() { int a = 1; f(a); f(2); std::cout << "\n"; }` }
    ] },
  { id: 'crtp-type-erasure', title: 'CRTP and type erasure',
    plain: `Two ways to get polymorphism without classic virtual inheritance. <b>CRTP</b> (curiously recurring template pattern) gives each derived class a base that knows the derived type at compile time: no vptr, calls can inline. <b>Type erasure</b> hides many unrelated types behind one value type with a uniform interface, like <code>std::function</code> and <code>std::any</code> do.`,
    think: `CRTP is a recipe card stamped with the dish's name, so the cook never has to ask what is being made. Type erasure is a universal power adapter: anything with a plug fits into one socket shape.`,
    syntax: String.raw`template <typename Derived>
struct Base { void run() { static_cast<Derived*>(this)->step(); } };
struct Mine : Base<Mine> { void step(); };

// type erasure: a value that holds "anything drawable"
class Drawable { struct Concept; template <typename T> struct Model; std::unique_ptr<Concept> self; };`,
    body: `<ul><li><b>CRTP</b> is static polymorphism: the set of types is fixed at compile time and you cannot put different <code>Mine</code>/<code>Yours</code> objects in one container. Used for mixins (adding <code>operator!=</code> from <code>operator==</code>, counters, cloning) and for zero-cost interfaces in hot code.</li>
<li><b>Type erasure</b> uses an internal virtual interface (Concept) and a template that implements it for each type (Model). The user's types do not inherit anything; they only need the right member functions. This is "value semantics plus run-time polymorphism".</li></ul>`,
    examples: [
      { t: 'CRTP: shared code without virtual calls', id: 'crtp-type-erasure-ex1', code: String.raw`
#include <iostream>

template <typename Derived>
struct Shape {
    double twiceArea() const { return 2 * static_cast<const Derived*>(this)->area(); }
};

struct Square : Shape<Square> { double side; explicit Square(double s) : side(s) {} double area() const { return side * side; } };
struct Circle : Shape<Circle> { double r; explicit Circle(double v) : r(v) {} double area() const { return 3.0 * r * r; } };

int main() {
    std::cout << Square(3).twiceArea() << " " << Circle(1).twiceArea() << "\n";
    std::cout << "sizeof(Square) " << sizeof(Square) << "\n";   // no vptr
}` },
      { t: 'CRTP mixin: an instance counter per type', id: 'crtp-type-erasure-ex2', code: String.raw`
#include <iostream>

template <typename T>
struct Counted {
    static inline int alive = 0;
    Counted() { ++alive; }
    Counted(const Counted&) { ++alive; }
    ~Counted() { --alive; }
};

struct Bullet : Counted<Bullet> {};
struct Enemy  : Counted<Enemy> {};

int main() {
    Bullet a, b, c;
    Enemy e;
    { Bullet tmp; std::cout << "bullets in scope " << Bullet::alive << "\n"; }
    std::cout << "bullets " << Bullet::alive << ", enemies " << Enemy::alive << "\n";
}`, expect: `Each <code>Counted&lt;T&gt;</code> is a different class, so each type gets its own counter.` },
      { t: 'Type erasure by hand', id: 'crtp-type-erasure-ex3', code: String.raw`
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Speaker {
    struct Concept { virtual ~Concept() = default; virtual std::string say() const = 0; };
    template <typename T> struct Model : Concept {
        T obj;
        explicit Model(T o) : obj(std::move(o)) {}
        std::string say() const override { return obj.say(); }
    };
    std::unique_ptr<Concept> self_;
public:
    template <typename T> Speaker(T obj) : self_(std::make_unique<Model<T>>(std::move(obj))) {}
    std::string say() const { return self_->say(); }
};

struct Dog   { std::string say() const { return "woof"; } };
struct Robot { int id; std::string say() const { return "beep " + std::to_string(id); } };

int main() {
    std::vector<Speaker> all;
    all.emplace_back(Dog{});
    all.emplace_back(Robot{7});
    for (const auto& s : all) std::cout << s.say() << "\n";
}`, expect: `<code>Dog</code> and <code>Robot</code> share no base class, yet live in one vector.` }
    ],
    warn: [`With CRTP it is easy to write <code>struct B : Base&lt;A&gt;</code> by copy-paste mistake. Make the base constructor private and <code>friend Derived;</code> so the wrong derivation fails to compile.`],
    tips: [`Reach for <code>std::function</code>, <code>std::any</code> or <code>std::variant</code> first. Hand-written type erasure pays off when you need a specific interface (several methods) with value semantics.`],
    practice: [
      { lv: 'e', kind: 'predict', q: `What does this print?`, id: 'crtp-type-erasure-p1', code: String.raw`
#include <iostream>
template <typename D> struct Greeter { void greet() const { std::cout << "Hi, " << static_cast<const D*>(this)->name() << "\n"; } };
struct Ann : Greeter<Ann> { const char* name() const { return "Ann"; } };
int main() { Ann{}.greet(); }` },
      { lv: 'e', kind: 'think', q: `Why can you not store a <code>Square</code> and a <code>Circle</code> (both CRTP-derived from <code>Shape&lt;...&gt;</code>) in one <code>std::vector&lt;Shape*&gt;</code>?`, answer: `There is no single <code>Shape</code> type: <code>Shape&lt;Square&gt;</code> and <code>Shape&lt;Circle&gt;</code> are unrelated classes. CRTP polymorphism is resolved at compile time; for one container you need a common base with virtual functions, a variant, or type erasure.` },
      { lv: 'i', kind: 'write', q: `Write a CRTP mixin <code>Comparable&lt;D&gt;</code> that provides <code>operator!=</code>, <code>operator&gt;</code> and <code>operator&lt;=</code> from the derived class's <code>==</code> and <code>&lt;</code>. Use it on <code>struct Ver { int major; }</code> and print <code>(Ver{2} != Ver{3}) (Ver{2} &gt; Ver{3}) (Ver{3} &lt;= Ver{3})</code>: <code>1 0 1</code>.`, id: 'crtp-type-erasure-p2', code: String.raw`
#include <iostream>
template <typename D>
struct Comparable {
    friend bool operator!=(const D& a, const D& b) { return !(a == b); }
    friend bool operator>(const D& a, const D& b) { return b < a; }
    friend bool operator<=(const D& a, const D& b) { return !(b < a); }
};
struct Ver : Comparable<Ver> {
    int major;
    explicit Ver(int m) : major(m) {}
    friend bool operator==(const Ver& a, const Ver& b) { return a.major == b.major; }
    friend bool operator<(const Ver& a, const Ver& b) { return a.major < b.major; }
};
int main() { std::cout << (Ver{2} != Ver{3}) << " " << (Ver{2} > Ver{3}) << " " << (Ver{3} <= Ver{3}) << "\n"; }` },
      { lv: 'i', kind: 'predict', q: `Per-type counters with a CRTP mixin. What does this print?`, id: 'crtp-type-erasure-p3', code: String.raw`
#include <iostream>
template <typename T> struct Counted { static inline int made = 0; Counted() { ++made; } };
struct A : Counted<A> {};
struct B : Counted<B> {};
int main() { A a1, a2, a3; B b1; std::cout << A::made << " " << B::made << "\n"; }` },
      { lv: 'a', kind: 'write', q: `Store three unrelated callables in <code>std::vector&lt;std::function&lt;int(int)&gt;&gt;</code>: a lambda that doubles, a plain function that adds 10, and a struct with <code>operator()</code> that squares. Apply each to 4 and print <code>8 14 16</code>.`, id: 'crtp-type-erasure-p4', code: String.raw`
#include <functional>
#include <iostream>
#include <vector>
int addTen(int x) { return x + 10; }
struct Square { int operator()(int x) const { return x * x; } };
int main() {
    std::vector<std::function<int(int)>> fs = {[](int x) { return 2 * x; }, addTen, Square{}};
    for (auto& f : fs) std::cout << f(4) << " ";
    std::cout << "\n";
}` },
      { lv: 'a', kind: 'write', q: `Extend the hand-written <code>Speaker</code> so it is copyable: add a virtual <code>clone()</code> to the Concept, implement it in Model, and write a copy constructor. Copy a vector of two speakers (Dog and Robot 7) and print the copy's sayings: <code>woof</code> and <code>beep 7</code>.`, id: 'crtp-type-erasure-p5', code: String.raw`
#include <iostream>
#include <memory>
#include <string>
#include <vector>
class Speaker {
    struct Concept { virtual ~Concept() = default; virtual std::string say() const = 0; virtual std::unique_ptr<Concept> clone() const = 0; };
    template <typename T> struct Model : Concept {
        T obj;
        explicit Model(T o) : obj(std::move(o)) {}
        std::string say() const override { return obj.say(); }
        std::unique_ptr<Concept> clone() const override { return std::make_unique<Model>(obj); }
    };
    std::unique_ptr<Concept> self_;
public:
    template <typename T> Speaker(T obj) : self_(std::make_unique<Model<T>>(std::move(obj))) {}
    Speaker(const Speaker& o) : self_(o.self_->clone()) {}
    Speaker(Speaker&&) noexcept = default;
    std::string say() const { return self_->say(); }
};
struct Dog { std::string say() const { return "woof"; } };
struct Robot { int id; std::string say() const { return "beep " + std::to_string(id); } };
int main() {
    std::vector<Speaker> a;
    a.emplace_back(Dog{});
    a.emplace_back(Robot{7});
    std::vector<Speaker> b = a;
    for (const auto& s : b) std::cout << s.say() << "\n";
}` },
      { lv: 'h', kind: 'think', q: `Compare classic virtual inheritance, CRTP and type erasure on three points: can different types share one container, can calls inline, and must user types inherit from your base?`, answer: `Virtual inheritance: yes (via base pointers), usually no inlining, yes must inherit. CRTP: no common container, yes inlining, yes must inherit (from the template base). Type erasure: yes (the erased value type), no inlining through the erased call, and no inheritance needed: any type with the right members works.` },
      { lv: 'h', kind: 'predict', q: `How big are these on MSVC x64?`, id: 'crtp-type-erasure-p6', code: String.raw`
#include <iostream>
#include <memory>
template <typename D> struct Base { int value() const { return static_cast<const D*>(this)->v; } };
struct Crtp : Base<Crtp> { int v = 1; };
struct Virt { virtual int value() const { return v; } int v = 1; };
struct Erased { std::unique_ptr<int> p; };
int main() { std::cout << sizeof(Crtp) << " " << sizeof(Virt) << " " << sizeof(Erased) << "\n"; }` }
    ] },
  { id: 'linkage-abi', title: 'Linkage, the ODR and the ABI',
    plain: `C++ compiles each .cpp file (a <b>translation unit</b>) separately and the linker glues them together by name. <b>Linkage</b> decides which names other files can see; the <b>One Definition Rule</b> (ODR) says each thing has exactly one definition program-wide; the <b>ABI</b> is the binary contract (name mangling, layout, calling convention) between separately compiled code.`,
    think: `Several authors write chapters separately and an editor binds the book. Linkage is whether a term is in the shared glossary or private to a chapter. The ODR says the glossary may define each term once. The ABI is the agreed page size and numbering, so chapters printed separately still fit the binding.`,
    syntax: String.raw`static int helper();        // internal linkage: this .cpp only
namespace { int counter; }  // same, the modern way
extern int shared;          // declared here, defined elsewhere
inline int version = 3;     // C++17: one shared definition in a header
extern "C" int api(int);    // C linkage: no name mangling`,
    body: `<ul><li><b>Name mangling:</b> C++ encodes parameter types into symbol names so overloads can coexist. MSVC turns <code>int add(int, int)</code> into <code>?add@@YAHHH@Z</code>. <code>extern "C"</code> turns that off so C and other languages can call you.</li>
<li><b>ODR violations</b> are silent: two .cpp files defining <code>struct Config</code> differently compile fine, the linker keeps one, and the program reads garbage. Inline functions and class definitions may appear in many files only if they are identical.</li>
<li><b>ABI stability:</b> changing a class's members, virtual function order or inline function bodies in a library breaks every binary compiled against the old header. Stable DLL interfaces use C functions, opaque pointers (pimpl) or COM-style interfaces.</li></ul>
<p>If you know C#: assemblies carry metadata, so there is no mangling or header mismatch; the C++ ABI problem is closest to P/Invoke signatures having to match the native side exactly.</p>`,
    examples: [
      { t: 'internal linkage: two files, two counters', src: String.raw`// a.cpp
namespace { int counter = 0; }   // private to a.cpp
void bumpA() { ++counter; }

// b.cpp
namespace { int counter = 100; } // a different variable
void bumpB() { ++counter; }

// No clash at link time: each counter has internal linkage.`, label: 'a.cpp / b.cpp' },
      { t: 'An inline variable shared through a header', src: String.raw`// config.h
#pragma once
inline int logLevel = 2;          // C++17: one variable for the whole program
inline constexpr int kMaxUsers = 64;

// any .cpp that includes config.h sees the same logLevel`, label: 'config.h' },
      { t: 'A C-compatible API from C++', src: String.raw`// shapes_api.h  -- callable from C, C#, Python ...
#ifdef __cplusplus
extern "C" {
#endif
typedef struct Shape Shape;            // opaque: callers never see the layout
Shape* shape_create_circle(double r);
double shape_area(const Shape* s);
void shape_destroy(Shape* s);
#ifdef __cplusplus
}
#endif

// From C#:  [DllImport("shapes")] static extern IntPtr shape_create_circle(double r);`, label: 'shapes_api.h' },
      { t: 'Static locals: one per program, initialized once', id: 'linkage-abi-ex1', code: String.raw`
#include <iostream>

int nextId() {
    static int id = 0;      // initialized once, thread-safe since C++11
    return ++id;
}

namespace { const char* tag() { return "internal"; } }

int main() {
    std::cout << nextId() << " " << nextId() << " " << nextId() << "\n";
    std::cout << tag() << "\n";
}` }
    ],
    warn: [`Never pass C++ objects such as <code>std::string</code> or <code>std::vector</code> across a DLL boundary when the two sides may be built with different compilers or settings (debug vs release CRT). Their layouts differ and memory must be freed by the same runtime that allocated it.`],
    tips: [`Look at mangled names with <code>dumpbin /symbols file.obj</code> and turn them back into readable C++ with <code>undname</code> (both ship with Visual Studio).`],
    practice: [
      { lv: 'e', kind: 'think', q: `What is the difference between a declaration and a definition, in terms of the linker?`, answer: `A declaration says a name exists and what its type is (<code>extern int x;</code>, <code>int f(int);</code>). A definition creates the actual storage or code (<code>int x = 1;</code>, a function body). The linker needs exactly one definition for each used name with external linkage.` },
      { lv: 'e', kind: 'predict', q: `What does this print?`, id: 'linkage-abi-p1', code: String.raw`
#include <iostream>
int calls() { static int n = 10; return n++; }
int main() { calls(); calls(); std::cout << calls() << "\n"; }` },
      { lv: 'i', kind: 'think', q: `Two .cpp files both contain <code>int helper() { return 1; }</code> at namespace scope (not static, not inline). What happens, and name two ways to fix it?`, answer: `The linker reports a duplicate symbol (LNK2005 on MSVC) because both have external linkage. Fix by making it <code>static</code> or putting it in an unnamed namespace in each file (two private copies), or by marking it <code>inline</code> and moving it into a shared header (one definition shared).` },
      { lv: 'i', kind: 'predict', q: `A static local in a function and an inline variable. What does this print?`, id: 'linkage-abi-p5', code: String.raw`
#include <iostream>
inline int shared = 5;
int bump() { static int calls = 0; shared += 10; return ++calls; }
int main() { bump(); bump(); std::cout << bump() << " " << shared << "\n"; }` },
      { lv: 'i', kind: 'write', q: `Use an unnamed namespace to hold a private <code>int total</code> and a public function <code>int add(int v)</code> that adds to it and returns the new total. Call add(5) and add(7) and print <code>12</code>.`, id: 'linkage-abi-p2', code: String.raw`
#include <iostream>
namespace { int total = 0; }
int add(int v) { total += v; return total; }
int main() { add(5); std::cout << add(7) << "\n"; }` },
      { lv: 'a', kind: 'write', q: `Write an opaque C-style API in one file: <code>struct Counter</code> hidden behind <code>extern "C"</code> functions <code>counter_new</code>, <code>counter_inc</code>, <code>counter_get</code> and <code>counter_free</code>. Increment twice and print <code>2</code>.`, id: 'linkage-abi-p3', code: String.raw`
#include <iostream>
struct Counter { int value = 0; };
extern "C" {
    Counter* counter_new() { return new Counter; }
    void counter_inc(Counter* c) { ++c->value; }
    int counter_get(const Counter* c) { return c->value; }
    void counter_free(Counter* c) { delete c; }
}
int main() {
    Counter* c = counter_new();
    counter_inc(c);
    counter_inc(c);
    std::cout << counter_get(c) << "\n";
    counter_free(c);
}` },
      { lv: 'a', kind: 'think', q: `You add a new private member to a class in a DLL's public header and ship only the new DLL. Old applications crash. Why, and how does the pimpl idiom prevent it?`, answer: `The applications were compiled with the old size and member offsets baked into their code (stack allocations, inline accessors). The new DLL uses a different layout, so both sides disagree about where data lives. With pimpl the public class holds only a pointer to a hidden <code>Impl</code>; its size never changes, and all member access happens inside the DLL.` },
      { lv: 'h', kind: 'write', q: `Show function-local statics are initialized once even with many threads: a function <code>int&amp; registry()</code> returns a static counter whose initializer prints <code>init</code>. Four threads each call it and increment the counter under a mutex; after joining, print the counter. Output: <code>init</code> then <code>4</code>.`, id: 'linkage-abi-p4', code: String.raw`
#include <iostream>
#include <mutex>
#include <thread>
#include <vector>
int makeStart() { std::cout << "init\n"; return 0; }
int& registry() { static int count = makeStart(); return count; }
int main() {
    std::mutex m;
    std::vector<std::thread> ts;
    for (int i = 0; i < 4; ++i) ts.emplace_back([&] { int& r = registry(); std::lock_guard<std::mutex> g(m); ++r; });
    for (auto& t : ts) t.join();
    std::cout << registry() << "\n";
}` },
      { lv: 'h', kind: 'think', q: `What is the "static initialization order fiasco" and what is the usual fix?`, answer: `Globals in different translation units are initialized in an unspecified order, so a global constructor in a.cpp that uses a global from b.cpp may see it uninitialized. The usual fix is to replace the global with a function returning a reference to a function-local static (constructed on first use), or to make it <code>constinit</code>/<code>constexpr</code> so it needs no dynamic initialization.` }
    ] },
  { id: 'coroutines', title: 'Coroutines: functions that pause',
    plain: `A <b>coroutine</b> is a function that can suspend in the middle and resume later, keeping its local variables. C++20 provides the language machinery (<code>co_yield</code>, <code>co_await</code>, <code>co_return</code>); you or a library supply the return type that decides what suspending means.`,
    think: `A bookmark in a novel. You stop mid-chapter, do something else, and come back to exactly the same sentence with the story still in your head.`,
    syntax: String.raw`Generator<int> count(int n) {
    for (int i = 0; i < n; ++i)
        co_yield i;            // pause and hand out i
}
// The return type must have a nested promise_type.`,
    body: `<ul><li>When a function contains <code>co_yield</code>, <code>co_await</code> or <code>co_return</code>, the compiler moves its locals into a heap-allocated <b>coroutine frame</b> and turns the body into a state machine.</li>
<li>The <code>promise_type</code> controls the behaviour: what to do at the start (<code>initial_suspend</code>), on each yield, and at the end.</li>
<li>A <code>std::coroutine_handle</code> resumes or destroys the frame. Whoever owns the handle must destroy it, or the frame leaks.</li>
<li>C++23 adds <code>std::generator</code>; in C++20 you write a small generator type yourself or use a library.</li></ul>
<p>If you know C#: <code>co_yield</code> is <code>yield return</code> and <code>co_await</code> is <code>await</code>. The difference is that C# ships the machinery for <code>IEnumerable</code> and <code>Task</code>, while C++20 ships only the hooks.</p>`,
    examples: [
      { t: 'A minimal generator', id: 'coroutines-ex1', code: String.raw`
#include <coroutine>
#include <iostream>

struct Generator {
    struct promise_type {
        int current = 0;
        Generator get_return_object() { return Generator{std::coroutine_handle<promise_type>::from_promise(*this)}; }
        std::suspend_always initial_suspend() noexcept { return {}; }
        std::suspend_always final_suspend() noexcept { return {}; }
        std::suspend_always yield_value(int v) noexcept { current = v; return {}; }
        void return_void() noexcept {}
        void unhandled_exception() { throw; }
    };
    std::coroutine_handle<promise_type> h;
    explicit Generator(std::coroutine_handle<promise_type> handle) : h(handle) {}
    Generator(const Generator&) = delete;
    ~Generator() { if (h) h.destroy(); }
    bool next() { h.resume(); return !h.done(); }
    int value() const { return h.promise().current; }
};

Generator fibonacci(int count) {
    int a = 0, b = 1;
    for (int i = 0; i < count; ++i) {
        co_yield a;
        int t = a + b; a = b; b = t;
    }
}

int main() {
    Generator g = fibonacci(8);
    while (g.next()) std::cout << g.value() << " ";
    std::cout << "\n";
}`, expect: `<code>a</code> and <code>b</code> survive between yields because they live in the coroutine frame, not on the stack.` },
      { t: 'Seeing the suspension points', id: 'coroutines-ex2', code: String.raw`
#include <coroutine>
#include <iostream>

struct Task {
    struct promise_type {
        Task get_return_object() { return Task{std::coroutine_handle<promise_type>::from_promise(*this)}; }
        std::suspend_always initial_suspend() noexcept { return {}; }
        std::suspend_always final_suspend() noexcept { return {}; }
        void return_void() noexcept {}
        void unhandled_exception() { throw; }
    };
    std::coroutine_handle<promise_type> h;
    ~Task() { if (h) h.destroy(); }
};

Task steps() {
    std::cout << "  step 1\n";
    co_await std::suspend_always{};
    std::cout << "  step 2\n";
    co_await std::suspend_always{};
    std::cout << "  step 3\n";
}

int main() {
    Task t = steps();
    std::cout << "created (nothing ran yet)\n";
    while (!t.h.done()) { std::cout << "resume\n"; t.h.resume(); }
}`, expect: `Because <code>initial_suspend</code> returns <code>suspend_always</code>, the body does not start until the first resume.` }
    ],
    warn: [`A coroutine that takes parameters by reference keeps the reference, not a copy. If the caller's object dies before the coroutine resumes, the coroutine reads a dangling reference. Take coroutine parameters by value.`],
    tips: [`For real async I/O on Windows, use a library such as C++/WinRT (which has <code>co_await</code> support for Windows APIs) or cppcoro-style task types rather than writing your own scheduler.`],
    practice: [
      { lv: 'e', kind: 'think', q: `Where do a coroutine's local variables live while it is suspended?`, answer: `In the coroutine frame, which the compiler normally allocates on the heap when the coroutine is first called. The stack frame is gone while it is suspended; the coroutine frame keeps the locals until the handle is destroyed.` },
      { lv: 'e', kind: 'predict', q: `Using the <code>Generator</code> type from the first example (repeated here), what does this print?`, id: 'coroutines-p1', code: String.raw`
#include <coroutine>
#include <iostream>
struct Generator {
    struct promise_type {
        int current = 0;
        Generator get_return_object() { return Generator{std::coroutine_handle<promise_type>::from_promise(*this)}; }
        std::suspend_always initial_suspend() noexcept { return {}; }
        std::suspend_always final_suspend() noexcept { return {}; }
        std::suspend_always yield_value(int v) noexcept { current = v; return {}; }
        void return_void() noexcept {}
        void unhandled_exception() { throw; }
    };
    std::coroutine_handle<promise_type> h;
    explicit Generator(std::coroutine_handle<promise_type> handle) : h(handle) {}
    ~Generator() { if (h) h.destroy(); }
    bool next() { h.resume(); return !h.done(); }
    int value() const { return h.promise().current; }
};
Generator evens(int limit) { for (int i = 0; i <= limit; i += 2) co_yield i; }
int main() { auto g = evens(7); while (g.next()) std::cout << g.value() << " "; std::cout << "\n"; }` },
      { lv: 'i', kind: 'write', q: `Using the same <code>Generator</code>, write <code>countdown(int n)</code> that yields n, n-1, ..., 1, and print <code>countdown(4)</code> as <code>4 3 2 1</code>.`, id: 'coroutines-p2', code: String.raw`
#include <coroutine>
#include <iostream>
struct Generator {
    struct promise_type {
        int current = 0;
        Generator get_return_object() { return Generator{std::coroutine_handle<promise_type>::from_promise(*this)}; }
        std::suspend_always initial_suspend() noexcept { return {}; }
        std::suspend_always final_suspend() noexcept { return {}; }
        std::suspend_always yield_value(int v) noexcept { current = v; return {}; }
        void return_void() noexcept {}
        void unhandled_exception() { throw; }
    };
    std::coroutine_handle<promise_type> h;
    explicit Generator(std::coroutine_handle<promise_type> handle) : h(handle) {}
    ~Generator() { if (h) h.destroy(); }
    bool next() { h.resume(); return !h.done(); }
    int value() const { return h.promise().current; }
};
Generator countdown(int n) { for (int i = n; i >= 1; --i) co_yield i; }
int main() { auto g = countdown(4); while (g.next()) std::cout << g.value() << " "; std::cout << "\n"; }` },
      { lv: 'i', kind: 'predict', q: `Interleaving two generators. What does this print?`, id: 'coroutines-p3', code: String.raw`
#include <coroutine>
#include <iostream>
struct Gen {
    struct promise_type {
        char current = 0;
        Gen get_return_object() { return Gen{std::coroutine_handle<promise_type>::from_promise(*this)}; }
        std::suspend_always initial_suspend() noexcept { return {}; }
        std::suspend_always final_suspend() noexcept { return {}; }
        std::suspend_always yield_value(char v) noexcept { current = v; return {}; }
        void return_void() noexcept {}
        void unhandled_exception() { throw; }
    };
    std::coroutine_handle<promise_type> h;
    explicit Gen(std::coroutine_handle<promise_type> handle) : h(handle) {}
    ~Gen() { if (h) h.destroy(); }
    bool next() { h.resume(); return !h.done(); }
    char value() const { return h.promise().current; }
};
Gen letters(char from, int n) { for (int i = 0; i < n; ++i) co_yield static_cast<char>(from + i); }
int main() {
    auto a = letters('a', 3), b = letters('X', 3);
    while (a.next() && b.next()) std::cout << a.value() << b.value();
    std::cout << "\n";
}` },
      { lv: 'a', kind: 'write', q: `Write a generator <code>primes()</code> that yields prime numbers forever (an infinite loop with <code>co_yield</code>), and take only the first 6 from it in <code>main</code>. Print <code>2 3 5 7 11 13</code>. The generator's destructor cleans up the unfinished frame.`, id: 'coroutines-p4', code: String.raw`
#include <coroutine>
#include <iostream>
struct Generator {
    struct promise_type {
        int current = 0;
        Generator get_return_object() { return Generator{std::coroutine_handle<promise_type>::from_promise(*this)}; }
        std::suspend_always initial_suspend() noexcept { return {}; }
        std::suspend_always final_suspend() noexcept { return {}; }
        std::suspend_always yield_value(int v) noexcept { current = v; return {}; }
        void return_void() noexcept {}
        void unhandled_exception() { throw; }
    };
    std::coroutine_handle<promise_type> h;
    explicit Generator(std::coroutine_handle<promise_type> handle) : h(handle) {}
    ~Generator() { if (h) h.destroy(); }
    bool next() { h.resume(); return !h.done(); }
    int value() const { return h.promise().current; }
};
Generator primes() {
    for (int n = 2;; ++n) {
        bool prime = true;
        for (int d = 2; d * d <= n; ++d) if (n % d == 0) { prime = false; break; }
        if (prime) co_yield n;
    }
}
int main() {
    auto g = primes();
    for (int i = 0; i < 6 && g.next(); ++i) std::cout << g.value() << " ";
    std::cout << "\n";
}` },
      { lv: 'a', kind: 'think', q: `What happens if the <code>Generator</code> destructor does not call <code>h.destroy()</code>?`, answer: `The coroutine frame, which was heap-allocated when the coroutine started, is never freed: a memory leak, and the destructors of locals still in the frame never run. The handle is a raw, non-owning pointer, so the wrapper type must own it like a <code>unique_ptr</code> owns its object.` },
      { lv: 'h', kind: 'write', q: `Add <code>co_return</code> support: make a <code>Lazy</code> coroutine type whose promise stores an <code>int</code> through <code>return_value(int)</code>. Write <code>Lazy answer()</code> that prints <code>computing</code> and does <code>co_return 6 * 7;</code>. In main, create it, print <code>created</code>, resume it once, then print the stored result. Output: <code>created</code>, <code>computing</code>, <code>42</code>.`, id: 'coroutines-p5', code: String.raw`
#include <coroutine>
#include <iostream>
struct Lazy {
    struct promise_type {
        int result = 0;
        Lazy get_return_object() { return Lazy{std::coroutine_handle<promise_type>::from_promise(*this)}; }
        std::suspend_always initial_suspend() noexcept { return {}; }
        std::suspend_always final_suspend() noexcept { return {}; }
        void return_value(int v) noexcept { result = v; }
        void unhandled_exception() { throw; }
    };
    std::coroutine_handle<promise_type> h;
    explicit Lazy(std::coroutine_handle<promise_type> handle) : h(handle) {}
    ~Lazy() { if (h) h.destroy(); }
};
Lazy answer() {
    std::cout << "computing\n";
    co_return 6 * 7;
}
int main() {
    Lazy l = answer();
    std::cout << "created\n";
    l.h.resume();
    std::cout << l.h.promise().result << "\n";
}` },
      { lv: 'h', kind: 'think', q: `Why is passing a <code>const std::string&amp;</code> parameter to a coroutine that suspends dangerous when called as <code>auto g = gen(std::string("temp"));</code>?`, answer: `The coroutine frame stores the reference, not a copy. The temporary string is destroyed at the end of the full expression, right after the coroutine's first suspension, so when the coroutine resumes later it reads a dangling reference. Taking the parameter by value copies it into the frame.` }
    ] }
 ]},
 { name: 'Review', topics: [
  { id: 'bugs-expert', title: 'Spot the bug: senior edition',
    plain: `These bugs pass code review, pass the tests and ship. Each one comes from something in this track: lifetimes, aliasing, memory ordering, linkage or exception safety.`,
    body: `<p>Open each bug, find the problem before reading the answer, then think about which tool would have caught it: a sanitizer, a static analyzer, a code review rule or a test under load.</p>`,
    bugs: [
      { t: 'The view outlives the string', src: String.raw`std::string_view name() {
    std::string s = "temporary";
    return s;                       // view into s, which dies here
}

std::string_view v = std::string("abc") + "def";   // view into a temporary
std::cout << v;                                     // dangling`, a: `<code>string_view</code> does not own its characters. Both views point into strings that are destroyed at the end of the statement. Return <code>std::string</code>, or keep the owning string alive as long as the view.` },
      { t: 'Use after move inside a lambda', id: 'bugs-expert-bug1', code: String.raw`
#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::vector<std::string> log;
    std::string msg = "saved";
    auto save = [&log, m = std::move(msg)]() mutable { log.push_back(std::move(m)); };
    save();
    save();                          // m is already moved-from
    std::cout << log.size() << " [" << log[0] << "] [" << log[1] << "]\n";
}`, a: `The lambda owns <code>m</code> and moves it out on the first call. The second call pushes a moved-from (here empty) string. Moved-from objects are valid but unspecified. Either copy in the lambda, or make it clear the callable may run only once.` },
      { t: 'Two threads, one flag, no synchronisation', src: String.raw`bool done = false;          // plain bool
int result = 0;

std::thread worker([&] { result = compute(); done = true; });
while (!done) {}            // may spin forever: the compiler can hoist the read
std::cout << result;        // may print 0 even if done was seen
worker.join();`, a: `A data race on <code>done</code> and <code>result</code>: undefined behaviour. The optimizer may read <code>done</code> once and loop forever, and nothing orders the write of <code>result</code> before the flag. Use <code>std::atomic&lt;bool&gt;</code> with release/acquire, or a condition variable. ThreadSanitizer (Clang/GCC) reports this immediately.` },
      { t: 'Same struct name, two definitions', src: String.raw`// net.cpp
struct Config { int port; };
int readPort(const Config& c) { return c.port; }

// app.cpp
struct Config { bool verbose; int port; };   // different layout, same name
int readPort(const Config& c);
Config c{true, 8080};
std::cout << readPort(c);                     // reads the wrong bytes`, a: `An ODR violation. Both files compile, the linker matches <code>readPort(const Config&amp;)</code> by its mangled name, and net.cpp reads <code>port</code> at offset 0, which in app.cpp is <code>verbose</code>. No diagnostic is required. Put shared types in one header, and use unnamed namespaces for file-local types.` },
      { t: 'An exception halfway through an assignment', id: 'bugs-expert-bug2', code: String.raw`
#include <cstdlib>
#include <iostream>
#include <stdexcept>

class Buffer {
    int* data_;
    int size_;
public:
    explicit Buffer(int n) : data_(new int[n]{}), size_(n) {}
    ~Buffer() { delete[] data_; }
    Buffer& operator=(const Buffer& o) {
        delete[] data_;                       // old data gone...
        size_ = o.size_;
        if (size_ > 1000) throw std::length_error("too big");   // stands in for new failing
        data_ = new int[size_];               // ...before the new data exists
        for (int i = 0; i < size_; ++i) data_[i] = o.data_[i];
        return *this;
    }
    int size() const { return size_; }
};

int main() {
    Buffer a(4), big(2000);
    try { a = big; } catch (const std::exception& e) { std::cout << "caught: " << e.what() << "\n"; }
    std::cout << "a claims size " << a.size() << " but its data was already deleted\n";
    // a's destructor would now delete data_ a second time; we stop here on purpose
    std::exit(0);
}`, a: `The assignment destroys the old state before the new state is safely built. When allocation throws, <code>a</code> has a dangling <code>data_</code> and a wrong size, and its destructor will double-delete. Build the new buffer first (or use copy-and-swap), then swap it in; or simply use <code>std::vector&lt;int&gt;</code>.` },
      { t: 'Counters that fight over one cache line', id: 'bugs-expert-bug3', code: String.raw`
#include <atomic>
#include <iostream>
#include <thread>

struct Stats {
    std::atomic<long> reads{0};    // written by reader threads
    std::atomic<long> writes{0};   // written by writer threads, 8 bytes away
};

int main() {
    Stats s;
    std::thread r([&] { for (int i = 0; i < 100000; ++i) s.reads.fetch_add(1, std::memory_order_relaxed); });
    std::thread w([&] { for (int i = 0; i < 100000; ++i) s.writes.fetch_add(1, std::memory_order_relaxed); });
    r.join(); w.join();
    std::cout << s.reads << " " << s.writes << " (correct, but both on one cache line)\n";
}`, a: `The results are right; the bug is performance. Two independent hot atomics share a cache line, so the threads invalidate each other on every increment (false sharing). Give each counter <code>alignas(64)</code>.` },
      { t: 'Misaligned access from a byte buffer', src: String.raw`std::uint8_t packet[64];
recv(socket, packet, sizeof packet);
// header is 1 byte, then a 4-byte length
std::uint32_t len = *reinterpret_cast<std::uint32_t*>(packet + 1);   // misaligned + aliasing UB`, a: `Two problems: reading a <code>uint32_t</code> at an odd address (slow on x64, a crash on some ARM chips and with SIMD), and breaking strict aliasing. Copy the bytes out with <code>std::memcpy(&amp;len, packet + 1, 4);</code> and fix byte order if the protocol is big-endian.` }
    ],
    tips: [`Build your test suite with <code>/fsanitize=address</code> on MSVC regularly. It catches use-after-free, buffer overflows and some lifetime bugs above at the moment they happen.`],
    practice: [
      { lv: 'e', kind: 'think', q: `Which of these bugs would AddressSanitizer catch: dangling string_view, data race, ODR violation, false sharing?`, answer: `The dangling <code>string_view</code> (a read of freed memory). It does not detect data races (that is ThreadSanitizer), most ODR violations (some linkers or ASan's ODR checks catch a few), or false sharing (a profiler shows it).` },
      { lv: 'e', kind: 'predict', q: `What does this print?`, id: 'bugs-expert-p1', code: String.raw`
#include <iostream>
#include <string>
#include <utility>
int main() {
    std::string a = "data";
    std::string b = std::move(a);
    std::cout << b << " " << a.size() << "\n";
}` },
      { lv: 'i', kind: 'write', q: `Fix the dangling view: write <code>std::string greeting(std::string_view name)</code> that returns <code>"Hello, " + name</code> as an owning string, and print <code>greeting("Ana")</code>: <code>Hello, Ana</code>.`, id: 'bugs-expert-p2', code: String.raw`
#include <iostream>
#include <string>
#include <string_view>
std::string greeting(std::string_view name) {
    std::string out = "Hello, ";
    out += name;
    return out;
}
int main() { std::cout << greeting("Ana") << "\n"; }` },
      { lv: 'i', kind: 'write', q: `Fix the flag bug: a worker thread sets <code>result = 42</code> and then an <code>std::atomic&lt;bool&gt; done</code> with release; main waits with acquire and prints <code>result</code>. Output: <code>42</code>.`, id: 'bugs-expert-p3', code: String.raw`
#include <atomic>
#include <iostream>
#include <thread>
int main() {
    int result = 0;
    std::atomic<bool> done{false};
    std::thread worker([&] { result = 42; done.store(true, std::memory_order_release); });
    while (!done.load(std::memory_order_acquire)) {}
    std::cout << result << "\n";
    worker.join();
}` },
      { lv: 'a', kind: 'write', q: `Fix the <code>Buffer</code> assignment with copy-and-swap: take the parameter by value, swap members, and let the parameter's destructor free the old data. Assign a 3-element buffer to a 1-element one and print the new size: <code>3</code>.`, id: 'bugs-expert-p4', code: String.raw`
#include <iostream>
#include <utility>
class Buffer {
    int* data_;
    int size_;
public:
    explicit Buffer(int n) : data_(new int[n]{}), size_(n) {}
    Buffer(const Buffer& o) : data_(new int[o.size_]), size_(o.size_) { for (int i = 0; i < size_; ++i) data_[i] = o.data_[i]; }
    ~Buffer() { delete[] data_; }
    Buffer& operator=(Buffer o) { std::swap(data_, o.data_); std::swap(size_, o.size_); return *this; }
    int size() const { return size_; }
};
int main() {
    Buffer a(1), b(3);
    a = b;
    std::cout << a.size() << "\n";
}` },
      { lv: 'a', kind: 'predict', q: `Fixed false sharing: what does this print on MSVC x64?`, id: 'bugs-expert-p5', code: String.raw`
#include <atomic>
#include <cstddef>
#include <iostream>
struct Stats { alignas(64) std::atomic<long> reads{0}; alignas(64) std::atomic<long> writes{0}; };
int main() { std::cout << offsetof(Stats, writes) << " " << sizeof(Stats) << "\n"; }` },
      { lv: 'h', kind: 'write', q: `Read a 32-bit big-endian length that starts at byte 1 of a packet <code>{0x07, 0x00, 0x00, 0x01, 0x2C}</code> safely: <code>memcpy</code> into a <code>uint32_t</code>, then convert from big-endian on this little-endian machine by swapping bytes. Print <code>300</code>.`, id: 'bugs-expert-p6', code: String.raw`
#include <cstdint>
#include <cstring>
#include <iostream>
std::uint32_t swap32(std::uint32_t v) { return (v >> 24) | ((v >> 8) & 0xFF00u) | ((v << 8) & 0xFF0000u) | (v << 24); }
int main() {
    const unsigned char packet[5] = {0x07, 0x00, 0x00, 0x01, 0x2C};
    std::uint32_t raw;
    std::memcpy(&raw, packet + 1, sizeof raw);
    std::cout << swap32(raw) << "\n";
}` },
      { lv: 'h', kind: 'think', q: `A service passes all tests but crashes once a week under load. List the bug classes from this track you would suspect first and the tool for each.`, answer: `Data races (ThreadSanitizer, or code review of shared state), use-after-free and dangling views from lifetime bugs (AddressSanitizer, ideally running in a load test), exception-safety holes on rare failure paths (fault injection tests), and ODR/ABI mismatches between separately built modules (consistent build flags, one shared header). Crashes that need load to appear usually point to concurrency first.` }
    ] },
  { id: 'cheat-expert', title: 'Cheat sheet: senior C++',
    plain: `The facts from this track on one page: sizes on MSVC x64, memory orders, and which tool finds which class of bug.`,
    body: `<h2>Sizes on MSVC x64 (release)</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Type</th><th>sizeof</th><th>Note</th></tr>
<tr><td><code>void*</code>, <code>std::size_t</code></td><td>8</td><td></td></tr>
<tr><td><code>long</code></td><td>4</td><td>8 on Linux x64</td></tr>
<tr><td><code>std::string</code></td><td>32</td><td>15 chars inline (SSO)</td></tr>
<tr><td><code>std::vector&lt;T&gt;</code></td><td>24</td><td>3 pointers</td></tr>
<tr><td><code>std::unique_ptr&lt;T&gt;</code></td><td>8</td><td>with the default deleter</td></tr>
<tr><td><code>std::shared_ptr&lt;T&gt;</code></td><td>16</td><td>object + control block</td></tr>
<tr><td><code>std::function&lt;...&gt;</code>, <code>std::any</code></td><td>64</td><td>small-buffer inside</td></tr>
<tr><td>Polymorphic class</td><td>+8</td><td>the vptr</td></tr>
<tr><td>Cache line</td><td>64</td><td><code>hardware_destructive_interference_size</code></td></tr></table></div>
<h2>Memory orders</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Use</th><th>Order</th></tr>
<tr><td>Statistics counter</td><td><code>relaxed</code></td></tr>
<tr><td>Publish data then a flag</td><td>store <code>release</code> / load <code>acquire</code></td></tr>
<tr><td>CAS in a lock-free structure</td><td><code>acq_rel</code> on success, <code>acquire</code> or <code>relaxed</code> on failure</td></tr>
<tr><td>Not sure</td><td><code>seq_cst</code> (the default) or a mutex</td></tr></table></div>
<h2>Which tool finds which bug</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Bug</th><th>Tool</th></tr>
<tr><td>Use-after-free, overflow, double free</td><td>AddressSanitizer (<code>/fsanitize=address</code> on MSVC)</td></tr>
<tr><td>Signed overflow, bad shifts, misaligned access</td><td>UndefinedBehaviorSanitizer (Clang/GCC; clang-cl on Windows)</td></tr>
<tr><td>Data races</td><td>ThreadSanitizer (Clang/GCC on Linux)</td></tr>
<tr><td>Uninitialized reads</td><td>MemorySanitizer (Clang), MSVC <code>/analyze</code>, compiler warnings</td></tr>
<tr><td>Leaks</td><td>CRT debug heap (<code>_CrtDumpMemoryLeaks</code>), LeakSanitizer</td></tr>
<tr><td>False sharing, cache misses</td><td>Profilers: VTune, Visual Studio CPU Usage, perf</td></tr>
<tr><td>ODR and ABI mismatches</td><td>Consistent flags, one header per type, linker warnings</td></tr></table></div>
<h2>Bit tricks</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Goal</th><th>Code</th></tr>
<tr><td>Lowest set bit</td><td><code>x &amp; -x</code></td></tr><tr><td>Clear lowest set bit</td><td><code>x &amp; (x - 1)</code></td></tr>
<tr><td>Power of two</td><td><code>std::has_single_bit(x)</code></td></tr><tr><td>Round up to power of two</td><td><code>std::bit_ceil(x)</code></td></tr>
<tr><td>Align up to <code>a</code> (power of two)</td><td><code>(n + a - 1) &amp; ~(a - 1)</code></td></tr><tr><td>Reinterpret bytes</td><td><code>std::bit_cast&lt;To&gt;(from)</code></td></tr></table></div>`,
    examples: [
      { t: 'Check the sizes on your compiler', id: 'cheat-expert-ex1', code: String.raw`
#include <any>
#include <functional>
#include <iostream>
#include <memory>
#include <string>
#include <vector>

int main() {
    std::cout << "string      " << sizeof(std::string) << "\n";
    std::cout << "vector<int> " << sizeof(std::vector<int>) << "\n";
    std::cout << "unique_ptr  " << sizeof(std::unique_ptr<int>) << "\n";
    std::cout << "shared_ptr  " << sizeof(std::shared_ptr<int>) << "\n";
    std::cout << "function    " << sizeof(std::function<void()>) << "\n";
    std::cout << "any         " << sizeof(std::any) << "\n";
    std::cout << "long        " << sizeof(long) << "\n";
}` }
    ],
    practice: [
      { lv: 'e', kind: 'predict', q: `What does this print on MSVC x64?`, id: 'cheat-expert-p1', code: String.raw`
#include <iostream>
#include <memory>
#include <vector>
int main() { std::cout << sizeof(std::vector<double>) << " " << sizeof(std::shared_ptr<double>) << "\n"; }` },
      { lv: 'i', kind: 'predict', q: `What does this print?`, id: 'cheat-expert-p2', code: String.raw`
#include <bit>
#include <iostream>
int main() { unsigned x = 100; std::cout << (x & (x - 1)) << " " << std::bit_ceil(x) << " " << std::has_single_bit(64u) << "\n"; }` },
      { lv: 'a', kind: 'write', q: `Print, one per line, whether each of <code>1, 6, 16, 1024, 1000</code> is a power of two using <code>std::has_single_bit</code>, in the form <code>16 yes</code>. Output: <code>1 yes</code>, <code>6 no</code>, <code>16 yes</code>, <code>1024 yes</code>, <code>1000 no</code>.`, id: 'cheat-expert-p3', code: String.raw`
#include <bit>
#include <iostream>
int main() {
    for (unsigned v : {1u, 6u, 16u, 1024u, 1000u}) std::cout << v << (std::has_single_bit(v) ? " yes" : " no") << "\n";
}` },
      { lv: 'h', kind: 'think', q: `You are reviewing a pull request that adds <code>std::memory_order_relaxed</code> to a flag that signals "config loaded" to other threads. What do you ask for?`, answer: `A release store for the flag and acquire loads where it is read (or seq_cst), because readers then access the config data, which must happen-after its initialization. Relaxed only guarantees the flag itself is atomic, not that the config writes are visible. Also ask for a comment naming the happens-before edge.` }
    ] }
 ]}
]};
