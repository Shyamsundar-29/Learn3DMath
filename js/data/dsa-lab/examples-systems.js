/* Systems-level concepts: bits, memory management, caches, hashing internals. */
EXAMPLES.push(
{ level: 'easy', group: 'Bits and bytes', id: 'bit-basics', title: 'Set, clear, toggle and test a bit',
  concept: 'Programs pack many on/off options into one integer called <b>flags</b>. <b>1 &lt;&lt; bit</b> makes a mask with one bit on: OR sets it, AND with the inverted mask clears it, XOR toggles it, and shifting right then AND 1 reads it.',
  time: 'O(1)', space: 'O(1)', bits: true,
  code: String.raw`#include <iostream>
using namespace std;

int main() {
    unsigned flags = 0;
    int bit = 3;
    flags = flags | (1 << bit);       // set bit 3
    flags = flags | (1 << 0);         // set bit 0
    bool isSet = (flags >> bit) & 1;  // test bit 3
    flags = flags & ~(1 << bit);      // clear bit 3
    flags = flags ^ (1 << 5);         // toggle bit 5
    cout << "flags = " << flags << endl;
    cout << "bit 3 was set: " << isSet << endl;
}` },
{ level: 'easy', group: 'Bits and bytes', id: 'power-of-two', title: 'Is it a power of two?',
  concept: 'A power of two has exactly one bit on. <b>x - 1</b> turns that bit off and every bit below it on, so <b>x &amp; (x - 1)</b> is 0 only for powers of two. Allocators and hash tables use this check all the time.',
  time: 'O(1)', space: 'O(1)', bits: true,
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {1, 6, 8, 12, 16, 31};
    for (int i = 0; i < nums.size(); i++) {
        int x = nums[i];
        int low = x & (x - 1);
        bool pow2 = x > 0 && low == 0;
        cout << x << (pow2 ? " is" : " is not") << " a power of two" << endl;
    }
}` },
{ level: 'intermediate', group: 'Bits and bytes', id: 'count-bits', title: 'Count the 1 bits (popcount)',
  concept: '<b>x &amp; (x - 1)</b> removes the lowest 1 bit. Repeat until <b>x</b> is 0 and count the rounds: the loop runs once per 1 bit, not once per bit. This is Kernighan\'s trick.',
  time: 'O(number of 1 bits)', space: 'O(1)', bits: true,
  code: String.raw`#include <iostream>
using namespace std;

int popcount(unsigned x) {
    int count = 0;
    while (x != 0) {
        x = x & (x - 1);   // drop the lowest 1 bit
        count++;
    }
    return count;
}

int main() {
    cout << "popcount(13) = " << popcount(13) << endl;
    cout << "popcount(255) = " << popcount(255) << endl;
    cout << "popcount(1024) = " << popcount(1024) << endl;
}` },
{ level: 'intermediate', group: 'Bits and bytes', id: 'byte-swap', title: 'Endianness: swap the bytes',
  concept: 'x86 and ARM store the lowest byte of a number first (little-endian); network protocols send the highest byte first (big-endian). To convert, cut the value into 4 bytes with shifts and the mask <b>0xFF</b>, then put them back in reverse order.',
  time: 'O(1)', space: 'O(1)', bits: true,
  code: String.raw`#include <iostream>
#include <cstdint>
using namespace std;

int main() {
    uint32_t value = 0x12345678;
    uint32_t b0 = value & 0xFF;          // lowest byte
    uint32_t b1 = (value >> 8) & 0xFF;
    uint32_t b2 = (value >> 16) & 0xFF;
    uint32_t b3 = (value >> 24) & 0xFF;  // highest byte
    uint32_t swapped = (b0 << 24) | (b1 << 16) | (b2 << 8) | b3;
    cout << hex;
    cout << "bytes in memory on x86: " << b0 << " " << b1 << " " << b2 << " " << b3 << endl;
    cout << value << " -> " << swapped << endl;
}` },
{ level: 'intermediate', group: 'Bits and bytes', id: 'bitmask-subsets', title: 'Every subset as a bitmask',
  concept: 'With n items, each number <b>mask</b> from 0 to 2ⁿ − 1 is one subset: bit <b>i</b> on means item i is in it. Counting up visits every subset exactly once, with no recursion.',
  time: 'O(n · 2ⁿ)', space: 'O(1)', bits: true,
  code: String.raw`#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    vector<string> items = {"a", "b", "c"};
    int n = items.size();
    for (int mask = 0; mask < (1 << n); mask++) {
        cout << "{";
        for (int i = 0; i < n; i++) {
            if (mask & (1 << i)) cout << " " << items[i];
        }
        cout << " }" << endl;
    }
}` },
{ level: 'intermediate', group: 'Systems', id: 'ring-buffer', title: 'Ring buffer (circular queue)',
  concept: 'A fixed array where <b>tail</b> is the next slot to write and <b>head</b> the next to read. Both wrap around with % so the space is reused without moving data. Audio, logging and network drivers use this.',
  time: 'O(1) per push and pop', space: 'O(capacity)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

vector<int> buf(4, 0);
int head = 0, tail = 0, count = 0;

bool push(int v) {
    if (count == buf.size()) return false;   // full
    buf[tail] = v;
    tail = (tail + 1) % buf.size();
    count++;
    return true;
}

int pop() {
    int v = buf[head];
    head = (head + 1) % buf.size();
    count--;
    return v;
}

int main() {
    push(1); push(2); push(3);
    cout << "pop " << pop() << endl;
    push(4); push(5);
    if (!push(6)) cout << "push 6: full" << endl;
    while (count > 0) cout << pop() << " ";
    cout << endl;
}` },
{ level: 'intermediate', group: 'Caches and hashing', id: 'hash-chaining', title: 'Hash table with chaining',
  concept: 'The key picks a bucket with <b>key % BUCKETS</b>. Keys that land in the same bucket are kept in a small linked list, so a collision just makes the list longer. This is how most std::unordered_map versions work inside.',
  time: 'O(1) average', space: 'O(n)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

struct Node {
    int key;
    int value;
    Node* next;
    Node(int k, int v, Node* n) : key(k), value(v), next(n) {}
};

const int BUCKETS = 4;
vector<Node*> table(BUCKETS, nullptr);

int bucketOf(int key) { return key % BUCKETS; }

void put(int key, int value) {
    int b = bucketOf(key);
    for (Node* curr = table[b]; curr != nullptr; curr = curr->next) {
        if (curr->key == key) { curr->value = value; return; }
    }
    table[b] = new Node(key, value, table[b]);   // add at the front of the chain
}

int get(int key) {
    for (Node* curr = table[bucketOf(key)]; curr != nullptr; curr = curr->next)
        if (curr->key == key) return curr->value;
    return -1;
}

int main() {
    put(1, 10); put(5, 50); put(9, 90); put(2, 20);
    put(5, 55);   // update
    cout << get(5) << " " << get(9) << " " << get(3) << endl;
}` },
{ level: 'advanced', group: 'Caches and hashing', id: 'open-addressing', title: 'Open addressing with tombstones',
  concept: 'All keys live in one array. On a collision, step to the next slot (linear probing). Deleting writes a tombstone (<b>-2</b>) instead of emptying the slot, so later searches keep probing past it. Empty slots are <b>-1</b>.',
  time: 'O(1) average', space: 'O(capacity)',
  code: String.raw`#include <iostream>
#include <string>
#include <vector>
using namespace std;

const int EMPTY = -1, DELETED = -2;
vector<int> slots(7, EMPTY);

int home(int key) { return key % slots.size(); }

void insert(int key) {
    int i = home(key);
    while (slots[i] != EMPTY && slots[i] != DELETED) i = (i + 1) % slots.size();
    slots[i] = key;
}

int findKey(int key) {
    int i = home(key);
    while (slots[i] != EMPTY) {
        if (slots[i] == key) return i;
        i = (i + 1) % slots.size();
    }
    return -1;
}

void erase(int key) {
    int i = findKey(key);
    if (i != -1) slots[i] = DELETED;
}

int main() {
    insert(10); insert(17); insert(24); insert(5);   // 10, 17 and 24 all hash to slot 3
    erase(17);
    cout << "24 is at slot " << findKey(24) << endl;
    insert(31);                                      // reuses the tombstone
    for (int s : slots) cout << (s == EMPTY ? "." : s == DELETED ? "x" : to_string(s)) << " ";
    cout << endl;
}` },
{ level: 'advanced', group: 'Caches and hashing', id: 'lru-cache', title: 'LRU cache',
  concept: 'A hash map (<b>where</b>) finds a node in O(1); a doubly linked list keeps nodes in order of use, most recent right after <b>head</b>. When the cache is full, the node just before <b>tail</b> is the least recently used and gets evicted.',
  time: 'O(1) per get and put', space: 'O(capacity)',
  code: String.raw`#include <iostream>
#include <unordered_map>
using namespace std;

struct Node {
    int key, value;
    Node* prev;
    Node* next;
    Node(int k, int v) : key(k), value(v), prev(nullptr), next(nullptr) {}
};

const int CAPACITY = 2;
unordered_map<int, Node*> where;
Node* head = new Node(0, 0);   // sentinel before the most recent
Node* tail = new Node(0, 0);   // sentinel after the least recent

void unlink(Node* n) {
    n->prev->next = n->next;
    n->next->prev = n->prev;
}

void pushFront(Node* n) {
    n->next = head->next;
    n->prev = head;
    head->next->prev = n;
    head->next = n;
}

int get(int key) {
    if (!where.count(key)) return -1;
    Node* n = where[key];
    unlink(n);
    pushFront(n);
    return n->value;
}

void put(int key, int value) {
    if (where.count(key)) {
        Node* n = where[key];
        n->value = value;
        unlink(n);
        pushFront(n);
        return;
    }
    if (where.size() == CAPACITY) {
        Node* lru = tail->prev;
        unlink(lru);
        where.erase(lru->key);
        delete lru;
    }
    Node* n = new Node(key, value);
    where[key] = n;
    pushFront(n);
}

int main() {
    head->next = tail;
    tail->prev = head;
    put(1, 1);
    put(2, 2);
    cout << get(1) << endl;   // 1 becomes most recent
    put(3, 3);                // evicts 2
    cout << get(2) << endl;
    put(4, 4);                // evicts 1
    cout << get(1) << endl;
    cout << get(3) << endl;
    cout << get(4) << endl;
}` },
{ level: 'advanced', group: 'Memory', id: 'memory-pool', title: 'Memory pool with a free list',
  concept: 'A pool hands out fixed-size blocks from one array. Free blocks are chained through <b>nextFree</b>, starting at <b>freeHead</b>, so alloc and free are a couple of assignments with no search. Game engines and kernels use this for many small objects.',
  time: 'O(1) per alloc and free', space: 'O(blocks)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

const int BLOCKS = 5;
vector<int> pool(BLOCKS, 0);       // the blocks (each holds one int here)
vector<int> nextFree(BLOCKS, 0);   // free-list links between blocks
int freeHead = 0;

void init() {
    for (int i = 0; i < BLOCKS; i++) nextFree[i] = i + 1;
    nextFree[BLOCKS - 1] = -1;
    freeHead = 0;
}

int alloc() {
    if (freeHead == -1) return -1;   // pool is empty
    int b = freeHead;
    freeHead = nextFree[b];
    nextFree[b] = -2;                // in use
    return b;
}

void release(int b) {
    nextFree[b] = freeHead;
    freeHead = b;
}

int main() {
    init();
    int a = alloc(); pool[a] = 11;
    int b = alloc(); pool[b] = 22;
    int c = alloc(); pool[c] = 33;
    release(b);
    int d = alloc(); pool[d] = 44;   // gets b's block back
    cout << "a=" << a << " b=" << b << " c=" << c << " d=" << d << endl;
    cout << "next free block: " << freeHead << endl;
}` },
{ level: 'advanced', group: 'Memory', id: 'bump-allocator', title: 'Arena (bump) allocator and alignment',
  concept: 'An arena hands out memory by moving <b>offset</b> forward. Each request is first rounded up to its alignment with <b>(offset + align - 1) &amp; ~(align - 1)</b>; the skipped bytes are padding. Everything is freed at once by resetting offset.',
  time: 'O(1) per allocation', space: 'O(arena size)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

vector<int> memory(32, 0);   // 32 bytes of arena, one int per byte
int offset = 0;

int allocate(int size, int align) {
    int start = (offset + align - 1) & ~(align - 1);   // round up to a multiple of align
    if (start + size > memory.size()) return -1;       // out of memory
    for (int i = start; i < start + size; i++) memory[i] = size;
    offset = start + size;
    return start;
}

int main() {
    cout << "char at " << allocate(1, 1) << endl;
    cout << "int at " << allocate(4, 4) << endl;
    cout << "short at " << allocate(2, 2) << endl;
    cout << "double at " << allocate(8, 8) << endl;
    cout << "16 more bytes: " << allocate(16, 4) << endl;
    int padding = 0;
    for (int i = 0; i < offset; i++) if (memory[i] == 0) padding++;
    cout << "padding bytes: " << padding << endl;
    offset = 0;   // free everything at once
}` },
{ level: 'advanced', group: 'Caches and hashing', id: 'bloom-filter', title: 'Bloom filter',
  concept: 'Adding a word sets the bits chosen by two hash functions. A lookup checks the same bits: if any is 0 the word was <b>never added</b>; if all are 1 it was <b>maybe added</b>. Here "bat" was never added but still says maybe: a false positive.',
  time: 'O(k) per add and lookup', space: 'O(m) bits',
  code: String.raw`#include <iostream>
#include <string>
#include <vector>
using namespace std;

const int M = 16;
vector<bool> bits(M, false);

int h1(const string& s) {
    int h = 0;
    for (char c : s) h = (h * 31 + c) % M;
    return h;
}

int h2(const string& s) {
    int h = 7;
    for (char c : s) h = (h * 17 + c * 3) % M;
    return h;
}

void add(const string& s) {
    bits[h1(s)] = true;
    bits[h2(s)] = true;
}

bool mightContain(const string& s) {
    return bits[h1(s)] && bits[h2(s)];
}

int main() {
    add("cat");
    add("dog");
    vector<string> queries = {"cat", "dog", "cow", "bat"};
    for (const string& q : queries) {
        cout << q << (mightContain(q) ? ": maybe present" : ": definitely not") << endl;
    }
}` },
{ level: 'advanced', group: 'Caches and hashing', id: 'direct-mapped-cache', title: 'CPU cache: direct-mapped',
  concept: 'A CPU cache splits each address into <b>tag</b>, <b>index</b> and <b>offset</b> bits. The index picks one cache line; it is a hit only if that line holds the same tag. Addresses 0x00 and 0x10 share index 0, so they keep evicting each other.',
  time: 'O(1) per access', space: 'O(lines)', bits: true,
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

const int OFFSET_BITS = 2;   // 4-byte lines
const int INDEX_BITS = 2;    // 4 lines

int main() {
    vector<int> tags(4, -1);   // tag held by each line, -1 = empty
    int hits = 0, misses = 0;
    vector<int> addrs = {0x00, 0x04, 0x01, 0x10, 0x00, 0x14, 0x04, 0x05};
    for (int i = 0; i < addrs.size(); i++) {
        int addr = addrs[i];
        int offset = addr & ((1 << OFFSET_BITS) - 1);
        int index = (addr >> OFFSET_BITS) & ((1 << INDEX_BITS) - 1);
        int tag = addr >> (OFFSET_BITS + INDEX_BITS);
        if (tags[index] == tag) {
            hits++;
            cout << "hit ";
        } else {
            misses++;
            tags[index] = tag;
            cout << "miss ";
        }
    }
    cout << endl << "hits " << hits << ", misses " << misses << endl;
}` },
{ level: 'hard', group: 'Memory', id: 'mark-sweep-gc', title: 'Garbage collection: mark and sweep',
  concept: 'Mark: start from the <b>roots</b> and follow every reference, marking what you reach. Sweep: walk all <b>objects</b> and delete the unmarked ones. Objects 4 and 5 point at each other but nothing reaches them, so they are collected anyway.',
  time: 'O(objects + references)', space: 'O(objects)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

struct Obj {
    int id;
    bool marked = false;
    vector<Obj*> refs;
    Obj(int i) : id(i) {}
};

vector<Obj*> objects;   // everything allocated
vector<Obj*> roots;     // what the program can still reach directly

Obj* make(int id) {
    Obj* o = new Obj(id);
    objects.push_back(o);
    return o;
}

void mark(Obj* o) {
    if (o == nullptr || o->marked) return;
    o->marked = true;
    for (Obj* r : o->refs) mark(r);
}

void sweep() {
    vector<Obj*> alive;
    for (Obj* o : objects) {
        if (o->marked) {
            o->marked = false;
            alive.push_back(o);
        } else {
            cout << "free " << o->id << endl;
            delete o;
        }
    }
    objects = alive;
}

int main() {
    Obj* a = make(1);
    Obj* b = make(2);
    Obj* c = make(3);
    Obj* d = make(4);
    Obj* e = make(5);
    a->refs.push_back(b);
    b->refs.push_back(c);
    d->refs.push_back(e);
    e->refs.push_back(d);   // a cycle nobody can reach
    roots.push_back(a);
    for (Obj* r : roots) mark(r);
    sweep();
    cout << "alive: " << objects.size() << endl;
}` },
{ level: 'hard', group: 'Memory', id: 'ref-counting-cycle', title: 'Reference counting and cycles',
  concept: 'Each object counts who points at it (<b>refs</b>) and frees itself when the count reaches 0. A chain frees cleanly, but in a cycle each object keeps the other\'s count at 1 forever. That is why shared_ptr needs weak_ptr to break cycles.',
  time: 'O(1) per retain and release', space: 'O(1)',
  code: String.raw`#include <iostream>
using namespace std;

struct Obj {
    int id;
    int refs = 0;
    Obj* other = nullptr;
    Obj(int i) : id(i) {}
};

void retain(Obj* o) { o->refs++; }

void release(Obj* o) {
    o->refs--;
    if (o->refs == 0) {
        cout << "free " << o->id << endl;
        if (o->other) release(o->other);   // let go of what it points to
        delete o;
    }
}

int main() {
    // A chain: a -> b
    Obj* a = new Obj(1); retain(a);
    Obj* b = new Obj(2); retain(b);
    a->other = b; retain(b);
    release(b); b = nullptr;   // a still holds b
    release(a); a = nullptr;   // frees 1, which frees 2

    // A cycle: x <-> y
    Obj* x = new Obj(3); retain(x);
    Obj* y = new Obj(4); retain(y);
    x->other = y; retain(y);
    y->other = x; retain(x);
    release(x); x = nullptr;
    release(y); y = nullptr;
    cout << "objects 3 and 4 were never freed" << endl;
}` },
{ level: 'hard', group: 'Systems', id: 'page-table', title: 'Virtual memory: page table',
  concept: 'A virtual address splits into a <b>page</b> number (high bits) and an <b>offset</b> (low bits). The page table maps pages to physical frames. A page that is not mapped yet causes a page fault, and the OS gives it the next free frame.',
  time: 'O(1) per translation', space: 'O(pages)', bits: true,
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

const int OFFSET_BITS = 4;
const int PAGE_SIZE = 1 << OFFSET_BITS;   // 16 bytes per page
vector<int> pageTable(16, -1);            // page -> frame, -1 = not in memory
int nextFrame = 0, faults = 0;

int translate(int vaddr) {
    int page = vaddr >> OFFSET_BITS;
    int offset = vaddr & (PAGE_SIZE - 1);
    if (pageTable[page] == -1) {   // page fault
        faults++;
        pageTable[page] = nextFrame++;
    }
    int frame = pageTable[page];
    return (frame << OFFSET_BITS) | offset;
}

int main() {
    vector<int> addrs = {0x23, 0x2F, 0x51, 0x24, 0x10, 0x5A};
    for (int i = 0; i < addrs.size(); i++) {
        int phys = translate(addrs[i]);
        cout << hex << addrs[i] << " -> " << phys << endl;
    }
    cout << dec << "page faults: " << faults << endl;
}` },
{ level: 'hard', group: 'Memory', id: 'buddy-allocator', title: 'Buddy allocator',
  concept: 'Memory is split into blocks of size 2ᵏ. A request takes the smallest free block that fits, halving bigger ones; each half that is not used goes on <b>freeList</b>. On free, a block\'s buddy is at <b>block ^ size</b>; if the buddy is free too, they merge back into one bigger block.',
  time: 'O(log n) per alloc and free', space: 'O(n)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

const int MAX_ORDER = 4;                    // whole memory = 2^4 = 16 units
vector<vector<int>> freeList(MAX_ORDER + 1); // free block starts, per order

int orderFor(int size) {
    int k = 0;
    while ((1 << k) < size) k++;
    return k;
}

int alloc(int size) {
    int want = orderFor(size);
    int k = want;
    while (k <= MAX_ORDER && freeList[k].empty()) k++;
    if (k > MAX_ORDER) return -1;
    int block = freeList[k].back();
    freeList[k].pop_back();
    while (k > want) {               // split: keep the left half, free the right half
        k--;
        freeList[k].push_back(block + (1 << k));
    }
    return block;
}

void freeBlock(int block, int size) {
    int k = orderFor(size);
    while (k < MAX_ORDER) {
        int buddy = block ^ (1 << k);
        int pos = -1;
        for (int i = 0; i < freeList[k].size(); i++)
            if (freeList[k][i] == buddy) pos = i;
        if (pos == -1) break;        // buddy is in use: stop merging
        freeList[k].erase(freeList[k].begin() + pos);
        block = min(block, buddy);
        k++;
    }
    freeList[k].push_back(block);
}

int main() {
    freeList[MAX_ORDER].push_back(0);
    int a = alloc(3);   // 4 units
    int b = alloc(2);   // 2 units
    int c = alloc(4);   // 4 units
    cout << "a=" << a << " b=" << b << " c=" << c << endl;
    freeBlock(b, 2);
    freeBlock(a, 3);
    freeBlock(c, 4);
    cout << "whole 16-unit blocks free: " << freeList[MAX_ORDER].size() << endl;
}` }
);
