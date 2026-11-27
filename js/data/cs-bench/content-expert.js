const CS_EXPERT = { id: 'expert', name: '.NET Expert', level: 'Expert', parts: [
 { name: 'The runtime and memory', topics: [
  { id: 'net-clr', title: 'From C# to machine code: IL, the JIT and tiers',
    plain: 'The C# compiler does not make machine code. It makes <b>IL</b> (intermediate language) inside a .dll. When a method runs for the first time, the <b>JIT</b> compiler in the CLR turns its IL into machine code for your CPU.',
    think: 'IL is sheet music. The JIT is the musician who plays it on whatever instrument (x64, ARM64) is in the room. A good musician plays a piece quickly the first time, then practises the parts you keep asking for until they are fast.',
    body: `<p>The path of your code:</p>
<ul><li><b>Roslyn</b> (the C# compiler) turns <code>Program.cs</code> into IL plus <b>metadata</b> (every type, method and field) in an assembly.</li>
<li>At run time the <b>CLR</b> loads the assembly. Each method starts as a stub. The first call runs the <b>JIT</b>, which compiles that method only.</li>
<li><b>Tiered compilation</b>: the first compile (tier 0) is quick and simple. A method called often (30+ calls, or a hot loop via on-stack replacement) is compiled again at <b>tier 1</b> with full optimisation.</li>
<li><b>Dynamic PGO</b> (on by default since .NET 8): tier 0 code records which types and branches really occur, so tier 1 can inline the common case of a virtual or interface call ("guarded devirtualization").</li>
<li><b>ReadyToRun</b> ships precompiled code inside the dll to cut startup; the JIT can still replace it with better tier 1 code. <b>Native AOT</b> compiles everything ahead of time and has no JIT at all.</li></ul>
<div class="tbl-wrap"><table class="t"><tr><th>Mode</th><th>Startup</th><th>Peak speed</th><th>Needs JIT at run time</th></tr>
<tr><td>JIT with tiering (default)</td><td>Good</td><td>Best (PGO)</td><td>Yes</td></tr>
<tr><td>ReadyToRun</td><td>Better</td><td>Best after re-JIT</td><td>Yes</td></tr>
<tr><td>Native AOT</td><td>Best</td><td>Very good, no PGO</td><td>No</td></tr></table></div>
<p>If you know C++: IL is like a portable object file, and the JIT is a compiler that runs on the user's machine with real profile data.</p>`,
    syntax: String.raw`// What Roslyn emits for: static int Add(int a, int b) => a + b;
.method private hidebysig static int32 Add(int32 a, int32 b) cil managed
{
    ldarg.0      // push a
    ldarg.1      // push b
    add          // pop both, push a + b
    ret          // return the top of the stack
}`,
    examples: [
      { t: 'Which runtime is running this code?', id: 'net-clr-ex1', code: String.raw`
using System.Runtime.InteropServices;
using System.Runtime.CompilerServices;

Console.WriteLine(RuntimeInformation.FrameworkDescription);
Console.WriteLine($"Architecture: {RuntimeInformation.ProcessArchitecture}");
Console.WriteLine($"64-bit process: {Environment.Is64BitProcess}");
Console.WriteLine($"JIT available: {RuntimeFeature.IsDynamicCodeSupported}");`, expect: 'Under Native AOT the last line would print <b>False</b>: there is no JIT, so code cannot be generated at run time.' },
      { t: 'Read the IL bytes of a method', id: 'net-clr-ex2', code: String.raw`
using System.Reflection;

var m = typeof(Calc).GetMethod(nameof(Calc.Add))!;
byte[] il = m.GetMethodBody()!.GetILAsByteArray()!;
Console.WriteLine($"IL size: {il.Length} bytes");
Console.WriteLine(string.Join(" ", il.Select(b => b.ToString("X2"))));

static class Calc
{
    public static int Add(int a, int b) => a + b;
}`, expect: 'The bytes are opcodes: <b>02</b> ldarg.0, <b>03</b> ldarg.1, <b>58</b> add, <b>2A</b> ret. Four bytes of IL; the JIT turns them into a couple of machine instructions, or inlines <code>Add</code> into the caller so no call happens at all.' },
      { t: 'The project settings that change how code is compiled', src: String.raw`<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <!-- Precompile to cut startup; the JIT can still re-optimise hot code -->
    <PublishReadyToRun>true</PublishReadyToRun>
    <!-- Or: no JIT at all, one native executable -->
    <!-- <PublishAot>true</PublishAot> -->
    <!-- Tiering is on by default; these exist for experiments -->
    <!-- <TieredCompilation>false</TieredCompilation> -->
    <!-- <TieredPGO>false</TieredPGO> -->
  </PropertyGroup>
</Project>`, label: 'App.csproj' }
    ],
    warn: ['Do not measure speed in Debug builds or with a single call. The first call includes JIT time, and tier 0 code is deliberately slow. Use <b>BenchmarkDotNet</b>, which warms up and runs in Release.'],
    tips: ['To see the machine code the JIT produces, set the environment variable <code>DOTNET_JitDisasm=MethodName</code> (works in Release builds of .NET 7+), or paste code into sharplab.io.'],
    practice: [
      { lv: 'e', kind: 'think', q: 'What does the C# compiler produce: machine code or IL?', answer: 'IL (intermediate language) plus metadata. The JIT turns IL into machine code at run time, one method at a time, the first time each method is called.' },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'net-clr-p1', code: String.raw`
using System.Runtime.CompilerServices;

Console.WriteLine(Environment.Is64BitProcess);
Console.WriteLine(IntPtr.Size);
Console.WriteLine(RuntimeFeature.IsDynamicCodeSupported);` },
      { lv: 'i', kind: 'write', q: 'Print the IL size in bytes of a static method <code>Square(int x) => x * x</code> in a class <code>M</code>, then print how many of those bytes are the opcode <b>0x5A</b> (mul). Output like <code>size: 10</code> and <code>mul: 1</code> on two lines (the size depends on the build; the mul count is 1).', hint: '<code>typeof(M).GetMethod("Square")!.GetMethodBody()!.GetILAsByteArray()!</code>', id: 'net-clr-p2', code: String.raw`
var il = typeof(M).GetMethod("Square")!.GetMethodBody()!.GetILAsByteArray()!;
Console.WriteLine($"size: {il.Length}");
Console.WriteLine($"mul: {il.Count(b => b == 0x5A)}");

static class M
{
    public static int Square(int x) => x * x;
}` },
      { lv: 'i', kind: 'think', q: 'Why does tier 0 code exist if tier 1 code is faster?', answer: 'Compiling with full optimisation is slow. Most methods run only a few times, so compiling them quickly and simply (tier 0) gives faster startup. Only methods that prove hot get the expensive tier 1 compile, now with profile data (PGO) collected by tier 0.' },
      { lv: 'a', kind: 'write', q: 'Print the framework description and whether the process can generate code at run time, as two lines: <code>Runtime: .NET 10.0.x</code> (whatever FrameworkDescription returns) and <code>Dynamic code: True</code>.', id: 'net-clr-p3', code: String.raw`
using System.Runtime.InteropServices;
using System.Runtime.CompilerServices;

Console.WriteLine($"Runtime: {RuntimeInformation.FrameworkDescription}");
Console.WriteLine($"Dynamic code: {RuntimeFeature.IsDynamicCodeSupported}");` },
      { lv: 'a', kind: 'predict', q: 'Roslyn compiles <code>a + b</code> on ints to which IL opcode name, and what does this print?', id: 'net-clr-p4', code: String.raw`
using System.Reflection.Emit;

var ops = typeof(OpCodes).GetFields()
    .Select(f => (OpCode)f.GetValue(null)!)
    .Where(o => o.Value == 0x58 || o.Value == 0x2A)
    .OrderBy(o => o.Value);
foreach (var o in ops) Console.WriteLine($"{o.Value:X2} {o.Name}");` },
      { lv: 'h', kind: 'write', q: 'List the distinct opcode <b>names</b> used by a method <code>static int Max(int a, int b) => a &gt; b ? a : b;</code>, decoding single-byte opcodes only with <code>OpCodes</code> fields, in order of first appearance, joined by spaces. (Branch opcodes carry 1-byte operands, so skip operands for short-branch opcodes.) Print the joined names.', hint: 'Build a dictionary from <code>OpCode.Value</code> to <code>OpCode</code>; operand size comes from <code>OperandType</code>: <code>ShortInlineBrTarget</code> is 1 byte, <code>InlineNone</code> is 0.', id: 'net-clr-p5', code: String.raw`
using System.Reflection.Emit;

var table = typeof(OpCodes).GetFields()
    .Select(f => (OpCode)f.GetValue(null)!)
    .Where(o => o.Size == 1)
    .ToDictionary(o => (byte)o.Value);
var il = typeof(M).GetMethod("Max")!.GetMethodBody()!.GetILAsByteArray()!;
var names = new List<string>();
for (int i = 0; i < il.Length; i++)
{
    var op = table[il[i]];
    if (!names.Contains(op.Name!)) names.Add(op.Name!);
    i += op.OperandType switch
    {
        OperandType.ShortInlineBrTarget or OperandType.ShortInlineI or OperandType.ShortInlineVar => 1,
        OperandType.InlineBrTarget or OperandType.InlineI or OperandType.InlineMethod or OperandType.InlineField or OperandType.InlineType or OperandType.InlineString => 4,
        _ => 0
    };
}
Console.WriteLine(string.Join(" ", names));

static class M
{
    public static int Max(int a, int b) => a > b ? a : b;
}` },
      { lv: 'h', kind: 'think', q: 'Dynamic PGO makes an interface call <code>shape.Area()</code> faster even though the JIT cannot know the type at compile time. How?', answer: 'Tier 0 code counts which concrete types actually reach the call. If one type dominates (say <code>Circle</code>), tier 1 emits a type check plus a direct, inlinable call to <code>Circle.Area</code> ("guarded devirtualization"), falling back to the normal interface dispatch for other types.' }
    ] },

  { id: 'net-memory-layout', title: 'Memory layout: stack, heap, struct size and padding',
    plain: 'Value types (<code>int</code>, <code>struct</code>) are stored inline: in a local on the stack, inside an array, or inside the object that holds them. Reference types (<code>class</code>, arrays, strings) live on the managed heap, and a variable holds an 8-byte reference to them.',
    think: 'A struct is the parcel itself; a class instance is a parcel in a warehouse and you carry its locker number. Copying a struct copies the parcel; copying a reference copies the locker number.',
    body: `<ul><li>Every heap object on x64 has a 16-byte overhead: an 8-byte <b>object header</b> (lock and hash-code bits) and an 8-byte <b>method table pointer</b> (the type). The smallest object is 24 bytes.</li>
<li>A <b>struct</b> has no header. Its size is its fields plus <b>padding</b>, so each field sits at an address that is a multiple of its own size.</li>
<li>Structs default to <code>LayoutKind.Sequential</code>: fields keep the order you wrote. Classes use <code>Auto</code>: the runtime may reorder fields to remove padding.</li>
<li><code>[StructLayout(LayoutKind.Sequential, Pack = 1)]</code> removes padding (useful for file formats and interop, slower to access). <code>LayoutKind.Explicit</code> with <code>[FieldOffset]</code> places fields by hand, even on top of each other (a union).</li>
<li><code>Unsafe.SizeOf&lt;T&gt;()</code> is the managed size; <code>Marshal.SizeOf&lt;T&gt;()</code> is the size when marshalled to native code. They match for blittable structs.</li></ul>
<div class="tbl-wrap"><table class="t"><tr><th>Type</th><th>Size on x64</th></tr><tr><td>bool, byte</td><td>1</td></tr><tr><td>char, short</td><td>2</td></tr><tr><td>int, float</td><td>4</td></tr><tr><td>long, double, reference, IntPtr</td><td>8</td></tr><tr><td>decimal, Guid</td><td>16</td></tr><tr><td>object header + method table</td><td>16</td></tr></table></div>`,
    syntax: String.raw`[StructLayout(LayoutKind.Sequential, Pack = 1)]
struct Header { public byte Kind; public int Length; }   // 5 bytes, no padding

[StructLayout(LayoutKind.Explicit)]
struct Union
{
    [FieldOffset(0)] public int AsInt;
    [FieldOffset(0)] public float AsFloat;   // same 4 bytes
}`,
    examples: [
      { t: 'Field order changes a struct\'s size', id: 'net-memory-layout-ex1', code: String.raw`
#pragma warning disable CS0649 // the fields are only measured, never set
using System.Runtime.CompilerServices;

Console.WriteLine($"Padded:  {Unsafe.SizeOf<Padded>()} bytes");
Console.WriteLine($"Ordered: {Unsafe.SizeOf<Ordered>()} bytes");
Console.WriteLine($"Packed:  {Unsafe.SizeOf<Packed>()} bytes");

struct Padded  { public byte A; public int B; public byte C; }   // 1 + 3 pad + 4 + 1 + 3 pad
struct Ordered { public int B; public byte A; public byte C; }   // 4 + 1 + 1 + 2 pad

[System.Runtime.InteropServices.StructLayout(System.Runtime.InteropServices.LayoutKind.Sequential, Pack = 1)]
struct Packed  { public byte A; public int B; public byte C; }   // no padding`, expect: 'The struct\'s size is rounded up to a multiple of its largest field (4 here), which is why <b>Ordered</b> is 8, not 6.' },
      { t: 'Explicit layout: one set of bytes, two views', id: 'net-memory-layout-ex2', code: String.raw`
using System.Runtime.InteropServices;

var u = new FloatBits { AsFloat = 1.0f };
Console.WriteLine($"1.0f as int bits: 0x{u.AsInt:X8}");
u.AsInt = 0x40490FDB;
Console.WriteLine($"0x40490FDB as float: {u.AsFloat}");

[StructLayout(LayoutKind.Explicit)]
struct FloatBits
{
    [FieldOffset(0)] public float AsFloat;
    [FieldOffset(0)] public int AsInt;
}`, expect: '<b>0x3F800000</b> is how IEEE 754 stores 1.0. <b>0x40490FDB</b> is the float closest to pi. In real code prefer <code>BitConverter.SingleToInt32Bits</code>.' },
      { t: 'Value copy versus reference copy', id: 'net-memory-layout-ex3', code: String.raw`
var s1 = new PointS { X = 1 };
var s2 = s1;          // copies the 4 bytes
s2.X = 99;
var c1 = new PointC { X = 1 };
var c2 = c1;          // copies the reference
c2.X = 99;
Console.WriteLine($"struct: s1.X = {s1.X}");
Console.WriteLine($"class:  c1.X = {c1.X}");

struct PointS { public int X; }
class PointC { public int X; }` }
    ],
    warn: ['"Structs live on the stack" is wrong as a rule. A struct field inside a class lives on the heap with that object, and a struct in a <code>List&lt;T&gt;</code> lives in the list\'s heap array. Where a value lives depends on what holds it.', 'Large structs (over about 16 bytes) cost a full copy on every assignment and every call. Pass them with <code>in</code> or <code>ref readonly</code>, or make them classes.'],
    tips: ['Mark structs <code>readonly struct</code> when they never change. The compiler then avoids hidden defensive copies when you call members on <code>in</code> parameters and readonly fields.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'net-memory-layout-p1', code: String.raw`
#pragma warning disable CS0649 // the fields are only measured, never set
using System.Runtime.CompilerServices;

Console.WriteLine(Unsafe.SizeOf<long>());
Console.WriteLine(Unsafe.SizeOf<decimal>());
Console.WriteLine(Unsafe.SizeOf<A>());

struct A { public byte X; public long Y; }` },
      { lv: 'e', kind: 'think', q: 'On x64, how many bytes of overhead does every heap object have, and what are they?', answer: '16 bytes: an 8-byte object header (sync block index / hash and lock bits) and an 8-byte method table pointer that says what type the object is.' },
      { lv: 'i', kind: 'write', q: 'A struct has fields <code>byte Flag; double Value; short Id;</code> in that order. Print its size, then reorder the fields to make it as small as possible and print that size, as <code>before: 24</code> and <code>after: 16</code>.', id: 'net-memory-layout-p2', code: String.raw`
#pragma warning disable CS0649 // the fields are only measured, never set
using System.Runtime.CompilerServices;

Console.WriteLine($"before: {Unsafe.SizeOf<Before>()}");
Console.WriteLine($"after: {Unsafe.SizeOf<After>()}");

struct Before { public byte Flag; public double Value; public short Id; }
struct After { public double Value; public short Id; public byte Flag; }` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'net-memory-layout-p3', code: String.raw`
var arr = new P[2];
arr[0].X = 5;
P copy = arr[0];
copy.X = 7;
ref P r = ref arr[1];
r.X = 9;
Console.WriteLine($"{arr[0].X} {arr[1].X}");

struct P { public int X; }` },
      { lv: 'a', kind: 'write', q: 'Use an explicit-layout struct to split a <code>long</code> 0x0000000500000007 into its low and high <code>int</code> halves. Print <code>low = 7</code> and <code>high = 5</code>.', hint: 'Low half at offset 0, high half at offset 4 (x64 is little-endian).', id: 'net-memory-layout-p4', code: String.raw`
using System.Runtime.InteropServices;

var s = new Split { Whole = 0x0000000500000007 };
Console.WriteLine($"low = {s.Low}");
Console.WriteLine($"high = {s.High}");

[StructLayout(LayoutKind.Explicit)]
struct Split
{
    [FieldOffset(0)] public long Whole;
    [FieldOffset(0)] public int Low;
    [FieldOffset(4)] public int High;
}` },
      { lv: 'a', kind: 'predict', q: 'Managed size versus marshalled size. What does this print?', id: 'net-memory-layout-p5', code: String.raw`
#pragma warning disable CS0649 // the fields are only measured, never set
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;

Console.WriteLine($"{Unsafe.SizeOf<Rec>()} {Marshal.SizeOf<Rec>()}");
Console.WriteLine($"{Unsafe.SizeOf<WithBool>()} {Marshal.SizeOf<WithBool>()}");

struct Rec { public int A; public short B; }
struct WithBool { public bool Flag; public byte B; }` },
      { lv: 'h', kind: 'write', q: 'Write a <code>[StructLayout(LayoutKind.Sequential, Pack = 1)]</code> struct <code>WireHeader</code> with <code>byte Version; ushort Length; uint Checksum;</code>. Fill it with 2, 300, 0xDEADBEEF, copy its bytes into a byte array with <code>MemoryMarshal.AsBytes</code> over a one-element span, and print the size and the bytes in hex separated by spaces.', hint: '<code>MemoryMarshal.AsBytes(new ReadOnlySpan&lt;WireHeader&gt;(ref h))</code>', id: 'net-memory-layout-p6', code: String.raw`
using System.Runtime.InteropServices;

var h = new WireHeader { Version = 2, Length = 300, Checksum = 0xDEADBEEF };
ReadOnlySpan<byte> bytes = MemoryMarshal.AsBytes(new ReadOnlySpan<WireHeader>(ref h));
Console.WriteLine($"size: {bytes.Length}");
Console.WriteLine(string.Join(" ", bytes.ToArray().Select(b => b.ToString("X2"))));

[StructLayout(LayoutKind.Sequential, Pack = 1)]
struct WireHeader { public byte Version; public ushort Length; public uint Checksum; }` },
      { lv: 'h', kind: 'think', q: 'Why does the runtime use <code>LayoutKind.Auto</code> for classes but <code>Sequential</code> for structs by default?', answer: 'Class instances are only reached through references, so nobody outside the runtime can depend on field order; the runtime is free to pack fields tightly. Structs are often passed to native code or reinterpreted as bytes, so the default keeps the declared order to make the layout predictable.' }
    ] },

  { id: 'net-boxing', title: 'Boxing: when a value becomes an object',
    plain: '<b>Boxing</b> copies a value type into a new heap object so it can be used as <code>object</code> or an interface. <b>Unboxing</b> copies it back out. Each box is a heap allocation and a copy.',
    think: 'Boxing is putting a coin in a little envelope so it fits a slot that only takes envelopes. Two envelopes holding the same coin value are still two envelopes.',
    body: `<p>Boxing happens when a value type meets a place that expects a reference:</p>
<ul><li>Assigning to <code>object</code>, <code>ValueType</code>, <code>Enum</code> or an <b>interface</b> type.</li>
<li>Calling a method the struct does not override from <code>object</code> (old code paths of <code>GetHashCode</code>, <code>ToString</code>).</li>
<li>Old non-generic collections (<code>ArrayList</code>, <code>Hashtable</code>) and <code>params object[]</code> arguments, such as <code>string.Format</code> with value types.</li></ul>
<p>Avoid it with <b>generics</b>: a method <code>void Use&lt;T&gt;(T x) where T : IComparable&lt;T&gt;</code> is compiled separately for each value type, so calls on <code>x</code> are direct and nothing is boxed.</p>
<p>A boxed struct is a <b>copy</b>. Changing the box does not change the original, and mutating a struct through an interface changes only the box.</p>`,
    syntax: String.raw`int n = 42;
object o = n;              // box: new heap object holding 42
int back = (int)o;         // unbox: copy 42 out
IComparable c = n;         // box too: interfaces are reference types
void Ok<T>(T v) where T : IComparable<T> { }   // no boxing for value-type T`,
    examples: [
      { t: 'Each box is a separate object', id: 'net-boxing-ex1', code: String.raw`
int n = 5;
object a = n;
object b = n;
Console.WriteLine($"Same object: {ReferenceEquals(a, b)}");
Console.WriteLine($"Equal values: {a.Equals(b)}");
Console.WriteLine($"a == b (reference compare): {a == b}");`, expect: '<code>==</code> on two <code>object</code> variables compares references, so two boxes of 5 are not <code>==</code>.' },
      { t: 'Mutating a struct through an interface changes a copy', id: 'net-boxing-ex2', code: String.raw`
var c = new Counter();
c.Increment();
IIncrement boxed = c;        // boxes a copy (Count = 1)
boxed.Increment();
boxed.Increment();
Console.WriteLine($"original: {c.Count}");
Console.WriteLine($"box: {((Counter)boxed).Count}");

interface IIncrement { void Increment(); }
struct Counter : IIncrement
{
    public int Count;
    public void Increment() => Count++;
}` },
      { t: 'Counting the allocations boxing causes', id: 'net-boxing-ex3', code: String.raw`
using System.Runtime.CompilerServices;

var data = new int[1000];
Sum(data); SumGeneric(data);   // warm up both paths
long t0 = GC.GetAllocatedBytesForCurrentThread();
long s1 = Sum(data);
long t1 = GC.GetAllocatedBytesForCurrentThread();
long s2 = SumGeneric(data);
long t2 = GC.GetAllocatedBytesForCurrentThread();
Console.WriteLine($"boxing path: {(t1 - t0) / data.Length} bytes per item");
Console.WriteLine($"generic path: {t2 - t1} bytes in total");
GC.KeepAlive(s1 + s2);

[MethodImpl(MethodImplOptions.NoInlining)]
static long Sum(int[] items)
{
    long total = 0;
    foreach (int x in items) { object o = x; total += (int)o; }   // box every item
    return total;
}
[MethodImpl(MethodImplOptions.NoInlining)]
static long SumGeneric(int[] items)
{
    long total = 0;
    foreach (int x in items) total += Add(x);
    return total;
}
static int Add<T>(T value) where T : IConvertible => value.ToInt32(null);`, expect: 'Each box on x64 is 24 bytes (16 of overhead, the int, padding). The generic version calls <code>ToInt32</code> directly on the int with no box.' }
    ],
    warn: ['<code>Dictionary&lt;MyStruct, V&gt;</code> where <code>MyStruct</code> does not implement <code>IEquatable&lt;MyStruct&gt;</code> and override <code>GetHashCode</code> uses the reflection-based <code>ValueType.Equals</code>, which can box and is slow. Implement both, or use a <code>record struct</code>, which does it for you.'],
    tips: ['String interpolation with value types no longer boxes since C# 10: <code>$"{n}"</code> uses <code>DefaultInterpolatedStringHandler</code>, which has generic <code>AppendFormatted&lt;T&gt;</code> overloads.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'net-boxing-p1', code: String.raw`
int x = 10;
object o = x;
x = 20;
Console.WriteLine(o);
Console.WriteLine((int)o + x);` },
      { lv: 'e', kind: 'think', q: 'Name three things that cause a value type to be boxed.', answer: 'Assigning it to <code>object</code> or an interface type; passing it as <code>params object[]</code> (for example to <code>string.Format</code> or old <code>Console.WriteLine</code> overloads); storing it in a non-generic collection such as <code>ArrayList</code>; calling a non-overridden <code>object</code> method on it.' },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'net-boxing-p2', code: String.raw`
object a = 3;
object b = 3;
Console.WriteLine(a == b);
Console.WriteLine(a.Equals(b));
Console.WriteLine((int)a == (int)b);` },
      { lv: 'i', kind: 'write', q: 'Show that unboxing must use the exact type: box a <code>short</code> 7 into <code>object</code>, then try <code>(int)o</code> inside try/catch and print the exception type name, then print <code>(int)(short)o</code>. Output: <code>InvalidCastException</code> then <code>7</code>.', id: 'net-boxing-p3', code: String.raw`
short s = 7;
object o = s;
try
{
    int bad = (int)o;
    Console.WriteLine(bad);
}
catch (Exception e)
{
    Console.WriteLine(e.GetType().Name);
}
Console.WriteLine((int)(short)o);` },
      { lv: 'a', kind: 'write', q: 'Write a generic <code>static T Max&lt;T&gt;(T a, T b) where T : IComparable&lt;T&gt;</code> that never boxes, and print <code>Max(3, 9)</code> and <code>Max("pear", "apple")</code>.', id: 'net-boxing-p4', code: String.raw`
Console.WriteLine(Max(3, 9));
Console.WriteLine(Max("pear", "apple"));

static T Max<T>(T a, T b) where T : IComparable<T> => a.CompareTo(b) >= 0 ? a : b;` },
      { lv: 'a', kind: 'predict', q: 'The struct is changed through a boxed copy and through a generic method. What does this print?', id: 'net-boxing-p5', code: String.raw`
var t = new Tally();
Bump(t);
BumpGeneric(ref t);
IBump i = t;
i.Bump();
Console.WriteLine($"{t.N} {((Tally)i).N}");

static void Bump(IBump b) => b.Bump();
static void BumpGeneric<T>(ref T b) where T : IBump => b.Bump();

interface IBump { void Bump(); }
struct Tally : IBump { public int N; public void Bump() => N++; }` },
      { lv: 'h', kind: 'write', q: 'Make a <code>readonly record struct Key(int A, string B)</code> and a plain <code>struct SlowKey { public int A; public string B; }</code>. Use both as <code>Dictionary</code> keys with value 1, look each up with an equal new key, and print <code>record: True</code> and <code>plain: True</code>. Then print whether <code>SlowKey</code> implements <code>IEquatable&lt;SlowKey&gt;</code> (<code>False</code>) and whether <code>Key</code> implements <code>IEquatable&lt;Key&gt;</code> (<code>True</code>).', id: 'net-boxing-p6', code: String.raw`
var fast = new Dictionary<Key, int> { [new Key(1, "x")] = 1 };
var slow = new Dictionary<SlowKey, int> { [new SlowKey { A = 1, B = "x" }] = 1 };
Console.WriteLine($"record: {fast.ContainsKey(new Key(1, "x"))}");
Console.WriteLine($"plain: {slow.ContainsKey(new SlowKey { A = 1, B = "x" })}");
Console.WriteLine(typeof(IEquatable<SlowKey>).IsAssignableFrom(typeof(SlowKey)));
Console.WriteLine(typeof(IEquatable<Key>).IsAssignableFrom(typeof(Key)));

readonly record struct Key(int A, string B);
struct SlowKey { public int A; public string B; }` },
      { lv: 'h', kind: 'think', q: 'Why does a generic method with a <code>where T : struct</code> constraint avoid boxing, when a method taking <code>IComparable</code> does not?', answer: 'For each value type argument the JIT compiles a separate copy of the generic method, specialised for that exact type, so interface calls on <code>T</code> become direct (constrained) calls on the value with no box. A parameter typed as an interface is a reference, so the value has to be boxed to be passed at all.' }
    ] },

  { id: 'net-gc', title: 'The garbage collector: generations, LOH and finalizers',
    plain: 'The GC frees heap objects nothing refers to any more. It sorts objects by age into <b>generation 0, 1 and 2</b>, because most objects die young and checking only the young ones is cheap.',
    think: 'A busy desk (gen 0) is cleared every hour; papers still needed go to a drawer (gen 1), and from there to the archive (gen 2), which is tidied rarely because it takes all day.',
    body: `<ul><li>New objects go in <b>gen 0</b>. A gen 0 collection marks what is still reachable from <b>roots</b> (locals, statics, GC handles), moves survivors to gen 1, and resets gen 0. It usually takes well under a millisecond.</li>
<li>Survivors of gen 1 go to <b>gen 2</b>. A gen 2 (full) collection is the expensive one.</li>
<li>Objects of <b>85,000 bytes or more</b> go straight to the <b>Large Object Heap</b>, which counts as gen 2 and is not compacted by default. Allocating many short-lived big arrays causes full GCs and fragmentation; pool them instead.</li>
<li><b>Workstation GC</b> (desktop default) uses one heap; <b>Server GC</b> (ASP.NET Core default) uses one heap and GC thread per core for throughput. <b>Background GC</b> lets gen 2 run while your threads keep working.</li>
<li><b>Finalizers</b> (<code>~Type()</code>) run on a separate thread some time after an object becomes unreachable. An object with a finalizer survives one extra collection. Use <code>IDisposable</code> for cleanup; keep finalizers only as a safety net for unmanaged handles (better: <code>SafeHandle</code>).</li></ul>`,
    syntax: String.raw`GC.GetGeneration(obj);                 // 0, 1 or 2
GC.Collect();                          // force a full collection (tests and demos only)
GC.WaitForPendingFinalizers();
GC.GetAllocatedBytesForCurrentThread();
GC.SuppressFinalize(this);             // in Dispose: no need to finalize`,
    examples: [
      { t: 'Objects get older as they survive collections', id: 'net-gc-ex1', code: String.raw`
var obj = new object();
Console.WriteLine($"new:              gen {GC.GetGeneration(obj)}");
GC.Collect();
Console.WriteLine($"after 1 collect:  gen {GC.GetGeneration(obj)}");
GC.Collect();
Console.WriteLine($"after 2 collects: gen {GC.GetGeneration(obj)}");
GC.Collect();
Console.WriteLine($"after 3 collects: gen {GC.GetGeneration(obj)}");
GC.KeepAlive(obj);` },
      { t: 'The 85,000-byte line: the Large Object Heap', id: 'net-gc-ex2', code: String.raw`
var small = new byte[84_000];
var big = new byte[85_000];
Console.WriteLine($"84,000 bytes: gen {GC.GetGeneration(small)}");
Console.WriteLine($"85,000 bytes: gen {GC.GetGeneration(big)} (Large Object Heap)");
GC.KeepAlive(small); GC.KeepAlive(big);`, expect: 'The threshold counts the whole object, header included, so an array a few bytes under 85,000 elements of <code>byte</code> already crosses it.' },
      { t: 'Dispose runs now; a finalizer runs later', id: 'net-gc-ex3', code: String.raw`
using System.Runtime.CompilerServices;

using (var r = new Resource("A"))
{
    Console.WriteLine("using block ends");
}
MakeGarbage();
Console.WriteLine("collecting");
GC.Collect();
GC.WaitForPendingFinalizers();
Console.WriteLine("done");

[MethodImpl(MethodImplOptions.NoInlining)]
static void MakeGarbage() => _ = new Resource("B");   // never disposed

class Resource : IDisposable
{
    private readonly string _name;
    public Resource(string name) => _name = name;
    public void Dispose()
    {
        Console.WriteLine($"{_name}: Dispose");
        GC.SuppressFinalize(this);
    }
    ~Resource() => Console.WriteLine($"{_name}: finalizer");
}`, expect: '<b>B</b> was never disposed, so only the finalizer cleaned it up, on the finalizer thread, at a time you did not choose. <b>A</b> called <code>SuppressFinalize</code>, so its finalizer never runs.' },
      { t: 'GC settings in the project file', src: String.raw`<PropertyGroup>
  <ServerGarbageCollector>true</ServerGarbageCollector>       <!-- one heap per core -->
  <ConcurrentGarbageCollection>true</ConcurrentGarbageCollection> <!-- background gen 2 -->
  <!-- .NET 8+: let the GC shrink and grow heaps with load (DATAS) -->
  <GarbageCollectionAdaptationMode>1</GarbageCollectionAdaptationMode>
</PropertyGroup>`, label: 'App.csproj' }
    ],
    warn: ['Calling <code>GC.Collect()</code> in production code almost always makes things slower: it promotes live short-lived objects to older generations and blocks threads. It belongs in tests and demos.', 'Event handlers keep subscribers alive. A short-lived object that subscribes to a static or long-lived event and never unsubscribes is the most common managed "memory leak".'],
    tips: ['Use <code>WeakReference&lt;T&gt;</code> or <code>ConditionalWeakTable</code> to attach data to objects without keeping them alive.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'net-gc-p1', code: String.raw`
var list = new List<int>();
Console.WriteLine(GC.GetGeneration(list));
GC.Collect();
Console.WriteLine(GC.GetGeneration(list));
var huge = new long[20_000];   // 160,000 bytes
Console.WriteLine(GC.GetGeneration(huge));
GC.KeepAlive(list); GC.KeepAlive(huge);` },
      { lv: 'e', kind: 'think', q: 'Why does the GC divide objects into generations?', answer: 'Most objects die young (the "generational hypothesis"). Collecting only gen 0 checks a small area that is mostly garbage, so it is fast; long-lived objects in gen 2 are checked rarely.' },
      { lv: 'i', kind: 'write', q: 'Find the smallest <code>byte[]</code> length (to the nearest 100) that lands in gen 2 straight away. Loop lengths from 84,800 up in steps of 100 and print the first one with <code>GC.GetGeneration</code> equal to 2, as <code>first LOH length: N</code>.', id: 'net-gc-p2', code: String.raw`
for (int len = 84_800; ; len += 100)
{
    var a = new byte[len];
    if (GC.GetGeneration(a) == 2)
    {
        Console.WriteLine($"first LOH length: {len}");
        break;
    }
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'net-gc-p3', code: String.raw`
using System.Runtime.CompilerServices;

var weak = Make();
Console.WriteLine(Alive(weak));
GC.Collect();
Console.WriteLine(Alive(weak));

[MethodImpl(MethodImplOptions.NoInlining)]
static WeakReference<object> Make() => new WeakReference<object>(new object());

// Checked in its own method so no hidden local in the caller keeps the object alive
[MethodImpl(MethodImplOptions.NoInlining)]
static bool Alive(WeakReference<object> w) => w.TryGetTarget(out _);` },
      { lv: 'a', kind: 'write', q: 'Write a class <code>Handle</code> that implements the full dispose pattern: <code>Dispose()</code> prints <code>disposed</code> and calls <code>GC.SuppressFinalize</code>; the finalizer prints <code>finalized</code>. Create one in a <code>using</code> declaration inside a non-inlined method, call it, then force a collection with finalizers. Only <code>disposed</code> should print, then <code>end</code>.', id: 'net-gc-p4', code: String.raw`
using System.Runtime.CompilerServices;

Run();
GC.Collect();
GC.WaitForPendingFinalizers();
Console.WriteLine("end");

[MethodImpl(MethodImplOptions.NoInlining)]
static void Run()
{
    using var h = new Handle();
}

class Handle : IDisposable
{
    public void Dispose()
    {
        Console.WriteLine("disposed");
        GC.SuppressFinalize(this);
    }
    ~Handle() => Console.WriteLine("finalized");
}` },
      { lv: 'a', kind: 'predict', q: 'A short-lived object subscribes to a static event. Is it collected? What does this print?', id: 'net-gc-p5', code: String.raw`
using System.Runtime.CompilerServices;

var weak = Subscribe();
GC.Collect();
Console.WriteLine($"listener alive: {Alive(weak)}");
Bus.Changed = null;
GC.Collect();
Console.WriteLine($"after clearing event: {Alive(weak)}");

[MethodImpl(MethodImplOptions.NoInlining)]
static bool Alive(WeakReference<Listener> w) => w.TryGetTarget(out _);

[MethodImpl(MethodImplOptions.NoInlining)]
static WeakReference<Listener> Subscribe()
{
    var l = new Listener();
    Bus.Changed += l.OnChanged;
    return new WeakReference<Listener>(l);
}

static class Bus { public static Action? Changed; }
class Listener { public void OnChanged() { } }` },
      { lv: 'h', kind: 'write', q: 'Show that an object with a finalizer survives one extra collection. Create an object of class <code>F</code> (with an empty finalizer) and one of class <code>N</code> (no finalizer) in a non-inlined method, keep only <code>WeakReference</code>s with <code>trackResurrection: true</code>, call <code>GC.Collect()</code> once, and print <code>N alive: False</code> and <code>F alive: True</code>. Then call <code>GC.WaitForPendingFinalizers()</code> and <code>GC.Collect()</code> and print <code>F alive: False</code>.', hint: '<code>new WeakReference(obj, trackResurrection: true)</code> keeps tracking the object while it waits for its finalizer.', id: 'net-gc-p6', code: String.raw`
using System.Runtime.CompilerServices;

var (f, n) = Make();
GC.Collect();
Console.WriteLine($"N alive: {n.IsAlive}");
Console.WriteLine($"F alive: {f.IsAlive}");
GC.WaitForPendingFinalizers();
GC.Collect();
Console.WriteLine($"F alive: {f.IsAlive}");

[MethodImpl(MethodImplOptions.NoInlining)]
static (WeakReference, WeakReference) Make() =>
    (new WeakReference(new F(), trackResurrection: true), new WeakReference(new N(), trackResurrection: true));

class F { ~F() { } }
class N { }` },
      { lv: 'h', kind: 'think', q: 'Your ASP.NET Core service allocates a new 1 MB buffer per request. Request rate goes up and latency spikes appear every few seconds. What is happening and what is the fix?', answer: 'Each 1 MB buffer goes on the Large Object Heap, which is collected only by gen 2 (full) GCs. Lots of short-lived LOH allocations trigger frequent full collections and fragment the LOH, so you see pauses. Rent buffers from <code>ArrayPool&lt;byte&gt;.Shared</code> (or use streaming / <code>System.IO.Pipelines</code>) so the same arrays are reused.' }
    ] },

  { id: 'net-span', title: 'Span<T>, Memory<T> and stackalloc',
    plain: '<code>Span&lt;T&gt;</code> is a view of contiguous memory (part of an array, a string, a stack buffer or native memory) that you can read and slice <b>without copying</b>. <code>Memory&lt;T&gt;</code> is the same idea, but can be stored on the heap and used across <code>await</code>.',
    think: 'A span is a window frame you hold over part of a long wall of numbers. Sliding or shrinking the frame is free; the wall never moves.',
    body: `<ul><li><code>Span&lt;T&gt;</code> is a <b>ref struct</b>: a reference plus a length, 16 bytes on x64. It can only live on the stack: it cannot be a field of a class, be boxed, be captured by a lambda, or be held across <code>await</code>.</li>
<li><code>ReadOnlySpan&lt;char&gt;</code> lets you parse strings without <code>Substring</code> allocations: <code>"2026-11-18".AsSpan(0, 4)</code> is the year, no new string.</li>
<li><code>stackalloc</code> gives a temporary buffer on the stack: <code>Span&lt;byte&gt; buf = stackalloc byte[256];</code>. Keep it small (a few KB) or you risk a stack overflow; fall back to <code>ArrayPool</code> for bigger sizes.</li>
<li><code>Memory&lt;T&gt;</code> is a normal struct that remembers an array (or other owner) plus offset and length; call <code>.Span</code> when you need to work on it. Use it in async APIs.</li>
<li>Most of the BCL has span overloads: <code>int.Parse(ReadOnlySpan&lt;char&gt;)</code>, <code>TryFormat</code>, <code>Stream.Read(Span&lt;byte&gt;)</code>, <code>Encoding.GetBytes</code>.</li></ul>`,
    syntax: String.raw`Span<int> all = array;                     // view of the whole array
Span<int> middle = all.Slice(2, 3);        // or all[2..5]
ReadOnlySpan<char> year = date.AsSpan(0, 4);
Span<byte> buf = stackalloc byte[64];
Memory<byte> mem = array.AsMemory(10, 20); // storable, async-friendly
Span<byte> view = mem.Span;`,
    examples: [
      { t: 'Slicing writes through to the array', id: 'net-span-ex1', code: String.raw`
int[] data = { 1, 2, 3, 4, 5, 6 };
Span<int> middle = data.AsSpan(2, 3);   // 3, 4, 5
for (int i = 0; i < middle.Length; i++) middle[i] *= 10;
Console.WriteLine(string.Join(", ", data));
Console.WriteLine($"Span size on x64: {System.Runtime.CompilerServices.Unsafe.SizeOf<Span<int>>()} bytes");` },
      { t: 'Parsing without allocating', id: 'net-span-ex2', code: String.raw`
string line = "2026-11-18";
Parse(line); // warm up
long before = GC.GetAllocatedBytesForCurrentThread();
var (y, m, d) = Parse(line);
long after = GC.GetAllocatedBytesForCurrentThread();
Console.WriteLine($"{y} / {m} / {d}");
Console.WriteLine($"allocated: {after - before} bytes");

static (int, int, int) Parse(ReadOnlySpan<char> s) =>
    (int.Parse(s[..4]), int.Parse(s.Slice(5, 2)), int.Parse(s[8..]));`, expect: 'The same code with <code>Substring</code> would allocate three strings.' },
      { t: 'A small buffer on the stack', id: 'net-span-ex3', code: String.raw`
int value = 255;
Span<char> buf = stackalloc char[32];
value.TryFormat(buf, out int written, "X4");
Console.WriteLine($"hex: {buf[..written].ToString()}");
Span<byte> bytes = stackalloc byte[4];
BitConverter.TryWriteBytes(bytes, 0x01020304);
Console.WriteLine($"little-endian bytes: {string.Join(" ", bytes.ToArray())}");` },
      { t: 'Span cannot cross an await', id: 'net-span-ex4-cerr', code: String.raw`
await Work(new byte[8]);

static async Task Work(byte[] data)
{
    Span<byte> span = data;
    await Task.Yield();
    span[0] = 1;
}`, expect: 'A span may point into the stack, and the stack frame is gone after an <code>await</code>. Use <code>Memory&lt;byte&gt;</code> and take <code>.Span</code> after the await.' }
    ],
    warn: ['Never return a span over a <code>stackalloc</code> buffer or a local from a method. The compiler stops most cases (ref safety rules), but <code>unsafe</code> code can get around them and read freed stack memory.', '<code>stackalloc</code> in a loop allocates a new block each iteration and frees nothing until the method returns. Hoist it out of the loop.'],
    tips: ['A common pattern: <code>Span&lt;byte&gt; buf = n &lt;= 256 ? stackalloc byte[256] : (rented = ArrayPool&lt;byte&gt;.Shared.Rent(n));</code>, then return the rented array in a <code>finally</code>.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'net-span-p1', code: String.raw`
int[] a = { 10, 20, 30, 40, 50 };
Span<int> s = a[1..4];
s[0] = 99;
Console.WriteLine(a[1]);
Console.WriteLine(s.Length);
var copy = a[1..4];   // range on an array (not a span)
copy[0] = 7;
Console.WriteLine(a[1]);` },
      { lv: 'e', kind: 'think', q: 'Why can a <code>Span&lt;T&gt;</code> not be a field of a class?', answer: 'A span can point into the stack (stackalloc or a local). A class lives on the heap and can outlive the stack frame, so storing a span there could leave it pointing at freed stack memory. <code>ref struct</code> rules make the compiler forbid it.' },
      { lv: 'i', kind: 'write', q: 'Sum the numbers in <code>"12,7,30,1"</code> without <code>Split</code> or <code>Substring</code>: walk a <code>ReadOnlySpan&lt;char&gt;</code>, find each comma with <code>IndexOf</code>, parse the slice, and print <code>sum = 50</code>.', id: 'net-span-p2', code: String.raw`
ReadOnlySpan<char> s = "12,7,30,1";
int sum = 0;
while (true)
{
    int comma = s.IndexOf(',');
    if (comma < 0) { sum += int.Parse(s); break; }
    sum += int.Parse(s[..comma]);
    s = s[(comma + 1)..];
}
Console.WriteLine($"sum = {sum}");` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'net-span-p3', code: String.raw`
Span<int> buf = stackalloc int[5];
buf.Fill(3);
buf[1..3].Clear();
foreach (var x in buf) Console.Write(x);
Console.WriteLine();
Console.WriteLine(buf.IndexOf(0));` },
      { lv: 'a', kind: 'write', q: 'Reverse the words of <code>"one two three"</code> in place in a <code>char[]</code> using spans: reverse the whole span, then reverse each word slice. Print <code>three two one</code>.', hint: '<code>span.Reverse()</code> works on any slice.', id: 'net-span-p4', code: String.raw`
char[] text = "one two three".ToCharArray();
Span<char> s = text;
s.Reverse();
int start = 0;
for (int i = 0; i <= s.Length; i++)
{
    if (i == s.Length || s[i] == ' ')
    {
        s[start..i].Reverse();
        start = i + 1;
    }
}
Console.WriteLine(new string(text));` },
      { lv: 'a', kind: 'predict', q: 'A <code>Memory&lt;T&gt;</code> slice is kept and used later. What does this print?', id: 'net-span-p5', code: String.raw`
var arr = new int[] { 1, 2, 3, 4 };
Memory<int> tail = arr.AsMemory(2);
arr[3] = 40;
Console.WriteLine(string.Join(" ", tail.ToArray()));
tail.Span[0] = 30;
Console.WriteLine(string.Join(" ", arr));` },
      { lv: 'h', kind: 'write', q: 'Write <code>static int CountDigits(ReadOnlySpan&lt;char&gt; s)</code> that counts ASCII digits, then call it on <code>"a1b22c333"</code> and on the span <code>"x9y".AsSpan(1)</code>. Measure allocations with <code>GC.GetAllocatedBytesForCurrentThread</code> around the second call (after a warm-up) and print <code>6</code>, <code>1</code> and <code>allocated: 0</code>.', id: 'net-span-p6', code: String.raw`
Console.WriteLine(CountDigits("a1b22c333"));
CountDigits("x9y".AsSpan(1));
long before = GC.GetAllocatedBytesForCurrentThread();
int n = CountDigits("x9y".AsSpan(1));
long after = GC.GetAllocatedBytesForCurrentThread();
Console.WriteLine(n);
Console.WriteLine($"allocated: {after - before}");

static int CountDigits(ReadOnlySpan<char> s)
{
    int count = 0;
    foreach (char c in s) if (char.IsAsciiDigit(c)) count++;
    return count;
}` },
      { lv: 'h', kind: 'think', q: 'When should an API take <code>Memory&lt;T&gt;</code> instead of <code>Span&lt;T&gt;</code>?', answer: 'When the data must outlive the call or be used across <code>await</code>: async methods, data stored in a field, or work handed to another thread. <code>Span&lt;T&gt;</code> is for synchronous code that uses the data during the call; it is cheaper and works with stack memory.' }
    ] },

  { id: 'net-pooling', title: 'Pooling: ArrayPool, object pools and reusable builders',
    plain: 'A <b>pool</b> keeps objects you are done with so the next caller can reuse them instead of allocating new ones. <code>ArrayPool&lt;T&gt;.Shared</code> does this for arrays and is used all over ASP.NET Core.',
    think: 'A library lends books instead of every reader buying their own copy. You must give the book back, and you must not keep reading it after you returned it.',
    body: `<ul><li><code>ArrayPool&lt;T&gt;.Shared.Rent(n)</code> returns an array of <b>at least</b> n elements (often rounded up to a power of two). Always use the length you asked for, not <code>array.Length</code>.</li>
<li>Return it with <code>Return(array)</code>, usually in a <code>finally</code>. A rented array is not cleared: it may contain old data. Pass <code>clearArray: true</code> when returning arrays that held secrets.</li>
<li>Using an array after returning it is a serious bug: another caller may already be writing into it.</li>
<li>For your own objects, <code>Microsoft.Extensions.ObjectPool</code> (a NuGet package outside the shared framework) provides <code>ObjectPool&lt;T&gt;</code> with policies; the idea is a small thread-safe stack of reusable instances.</li>
<li>Pooling helps only for objects that are costly to create or large (LOH arrays, StringBuilders, buffers). Pooling tiny objects is often slower than the gen 0 allocator, which is extremely fast.</li></ul>`,
    syntax: String.raw`byte[] buf = ArrayPool<byte>.Shared.Rent(4096);
try
{
    int n = stream.Read(buf, 0, 4096);
    Process(buf.AsSpan(0, n));      // only the part you filled
}
finally
{
    ArrayPool<byte>.Shared.Return(buf);
}`,
    examples: [
      { t: 'Rent gives at least what you asked for', id: 'net-pooling-ex1', code: String.raw`
using System.Buffers;

var pool = ArrayPool<int>.Shared;
int[] a = pool.Rent(100);
Console.WriteLine($"asked 100, got {a.Length}");
a[0] = 42;
pool.Return(a);
int[] b = pool.Rent(100);
Console.WriteLine($"same array back: {ReferenceEquals(a, b)}");
Console.WriteLine($"old data still there: {b[0]}");
pool.Return(b, clearArray: true);`, expect: 'The shared pool rounds sizes up to buckets (16, 32, 64, 128...). It hands back the array this thread just returned, with its old contents.' },
      { t: 'Allocation-free work with a rented buffer', id: 'net-pooling-ex2', code: String.raw`
using System.Buffers;
using System.Text;

Encode("héllo wörld");   // warm up: the first call creates the pooled array
long before = GC.GetAllocatedBytesForCurrentThread();
int total = 0;
for (int i = 0; i < 1000; i++) total += Encode("héllo wörld");
long after = GC.GetAllocatedBytesForCurrentThread();
Console.WriteLine($"bytes encoded: {total}");
Console.WriteLine($"allocated in 1000 calls: {after - before}");

static int Encode(string s)
{
    byte[] buf = ArrayPool<byte>.Shared.Rent(Encoding.UTF8.GetMaxByteCount(s.Length));
    try
    {
        return Encoding.UTF8.GetBytes(s, buf);
    }
    finally
    {
        ArrayPool<byte>.Shared.Return(buf);
    }
}`, expect: 'Each call needs a 39-byte buffer, but after the first call the same pooled array is reused, so 1000 calls allocate nothing.' },
      { t: 'A minimal object pool', id: 'net-pooling-ex3', code: String.raw`
using System.Collections.Concurrent;
using System.Text;

var pool = new SimplePool<StringBuilder>(() => new StringBuilder(), sb => sb.Clear());
var first = pool.Get();
first.Append("report 1");
Console.WriteLine(first.ToString());
pool.Return(first);
var second = pool.Get();
Console.WriteLine($"reused: {ReferenceEquals(first, second)}, empty: {second.Length == 0}");
Console.WriteLine($"created: {pool.Created}");

class SimplePool<T> where T : class
{
    private readonly ConcurrentBag<T> _items = new();
    private readonly Func<T> _create;
    private readonly Action<T> _reset;
    public int Created { get; private set; }
    public SimplePool(Func<T> create, Action<T> reset) { _create = create; _reset = reset; }
    public T Get()
    {
        if (_items.TryTake(out var item)) return item;
        Created++;
        return _create();
    }
    public void Return(T item) { _reset(item); _items.Add(item); }
}` }
    ],
    warn: ['Never keep using a rented array after <code>Return</code>, and never return the same array twice. Both corrupt data in code you did not write.'],
    tips: ['<code>ArrayPool&lt;T&gt;.Create(maxLength, maxPerBucket)</code> makes a private pool when you need very large arrays (the shared pool keeps arrays up to about 1 GB in .NET 8+, but not unlimited numbers of them).'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'net-pooling-p1', code: String.raw`
using System.Buffers;

var a = ArrayPool<byte>.Shared.Rent(10);
var b = ArrayPool<byte>.Shared.Rent(17);
Console.WriteLine(a.Length);
Console.WriteLine(b.Length);
ArrayPool<byte>.Shared.Return(a);
ArrayPool<byte>.Shared.Return(b);` },
      { lv: 'e', kind: 'think', q: 'Why must you use the length you asked for rather than <code>rented.Length</code>?', answer: 'The pool returns an array at least as long as requested, often longer (rounded up to a bucket size), and it is not cleared. Reading past your length reads leftover data from other users of the pool.' },
      { lv: 'i', kind: 'write', q: 'Rent an <code>int[]</code> of 5 from the shared pool, fill the first 5 slots with 1..5 in a try block, print their sum (<code>15</code>), and return the array in <code>finally</code> with <code>clearArray: true</code>. Then print <code>returned</code>.', id: 'net-pooling-p2', code: String.raw`
using System.Buffers;

int[] arr = ArrayPool<int>.Shared.Rent(5);
try
{
    for (int i = 0; i < 5; i++) arr[i] = i + 1;
    Console.WriteLine(arr.AsSpan(0, 5).ToArray().Sum());
}
finally
{
    ArrayPool<int>.Shared.Return(arr, clearArray: true);
}
Console.WriteLine("returned");` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'net-pooling-p3', code: String.raw`
using System.Buffers;

var pool = ArrayPool<char>.Create(maxArrayLength: 64, maxArraysPerBucket: 1);
var x = pool.Rent(20);
pool.Return(x);
var y = pool.Rent(30);
var z = pool.Rent(30);
Console.WriteLine(ReferenceEquals(x, y));
Console.WriteLine(ReferenceEquals(y, z));
Console.WriteLine(y.Length);` },
      { lv: 'a', kind: 'write', q: 'Write <code>static string Join(int[] nums)</code> that formats numbers separated by commas into a rented <code>char[]</code> with <code>TryFormat</code> (no <code>StringBuilder</code>, no <code>string.Join</code>), creates the final string once, and returns the buffer. Print <code>Join(new[] { 3, 14, 159 })</code>: <code>3,14,159</code>.', hint: 'Rent 12 chars per number. Track a position, call <code>n.TryFormat(buf.AsSpan(pos), out int w)</code>, add a comma between numbers.', id: 'net-pooling-p4', code: String.raw`
using System.Buffers;

Console.WriteLine(Join(new[] { 3, 14, 159 }));

static string Join(int[] nums)
{
    char[] buf = ArrayPool<char>.Shared.Rent(nums.Length * 12);
    try
    {
        int pos = 0;
        for (int i = 0; i < nums.Length; i++)
        {
            if (i > 0) buf[pos++] = ',';
            nums[i].TryFormat(buf.AsSpan(pos), out int w);
            pos += w;
        }
        return new string(buf, 0, pos);
    }
    finally
    {
        ArrayPool<char>.Shared.Return(buf);
    }
}` },
      { lv: 'a', kind: 'think', q: 'When does pooling make things worse?', answer: 'For small, cheap objects: gen 0 allocation is a pointer bump, and the pool\'s locking or thread-local bookkeeping costs more. Pooled objects also live long and get promoted to gen 2, where writes into them need card-marking and they make full GCs slower. Pool large or expensive objects only, and measure.' },
      { lv: 'h', kind: 'write', q: 'Build a <code>PooledBuffer</code> ref struct that rents a <code>byte[]</code> in its constructor, exposes <code>Span&lt;byte&gt; Span</code> over the requested length, and returns the array in <code>Dispose()</code>. Use it with <code>using var b = new PooledBuffer(8);</code>, fill with 7, print the sum (<code>56</code>), and print <code>disposed: True</code> from a static counter after the using scope ends.', id: 'net-pooling-p5', code: String.raw`
using System.Buffers;

Fill();
Console.WriteLine($"disposed: {PooledBuffer.Returned == 1}");

static void Fill()
{
    using var b = new PooledBuffer(8);
    b.Span.Fill(7);
    int sum = 0;
    foreach (var x in b.Span) sum += x;
    Console.WriteLine(sum);
}

ref struct PooledBuffer
{
    public static int Returned;
    private byte[]? _array;
    private readonly int _length;
    public PooledBuffer(int length) { _array = ArrayPool<byte>.Shared.Rent(length); _length = length; }
    public Span<byte> Span => _array.AsSpan(0, _length);
    public void Dispose()
    {
        if (_array is null) return;
        ArrayPool<byte>.Shared.Return(_array);
        _array = null;
        Returned++;
    }
}` },
      { lv: 'h', kind: 'predict', q: 'A buffer is used after it was returned. What does this print?', id: 'net-pooling-p6', code: String.raw`
using System.Buffers;

var pool = ArrayPool<int>.Shared;
var mine = pool.Rent(8);
mine[0] = 1;
pool.Return(mine);            // bug: kept a reference
var theirs = pool.Rent(8);    // someone else rents
theirs[0] = 999;
Console.WriteLine(mine[0]);` }
    ] }
 ]},
 { name: 'Async and threads', topics: [
  { id: 'net-async-internals', title: 'Async internals: the state machine, contexts and ValueTask',
    plain: 'The compiler rewrites an <code>async</code> method into a <b>state machine</b>. Each <code>await</code> is a point where the method can pause, return to its caller, and later resume from a saved state number with its locals stored in fields.',
    think: 'A cook reading a recipe puts a bookmark at "wait for the oven", goes to do other work, and comes back to the bookmark when the timer rings. The bookmark is the state number; the counter top holds the ingredients (locals).',
    body: `<ul><li>An <code>await</code> first checks <code>IsCompleted</code>. If the task is already done, it continues <b>synchronously</b>: no thread switch, no allocation.</li>
<li>If not, it saves state, registers a continuation, and returns an incomplete <code>Task</code> to the caller. The first real pause allocates the state machine box on the heap.</li>
<li>Where the continuation runs depends on the captured <b>SynchronizationContext</b> (UI thread in WPF/WinForms, none in ASP.NET Core and console apps) or the TaskScheduler; with none, it runs on a thread-pool thread.</li>
<li><code>ConfigureAwait(false)</code> says "do not come back to the captured context". It matters in libraries that might be called from UI code; ASP.NET Core has no context, so it changes nothing there.</li>
<li><code>ValueTask&lt;T&gt;</code> avoids allocating a <code>Task</code> when the result is often available synchronously (cache hits). Rules: await it <b>once</b>, never await it twice or concurrently, and do not call <code>.Result</code> before it completes.</li>
<li><b>async void</b> exists only for event handlers. Its exceptions cannot be caught by the caller and crash the process.</li></ul>`,
    syntax: String.raw`// Roughly what the compiler builds for:  async Task<int> F() { var x = await G(); return x + 1; }
struct F_StateMachine : IAsyncStateMachine
{
    public int state;                       // -1 running, 0 paused at the first await, -2 done
    public AsyncTaskMethodBuilder<int> builder;
    private TaskAwaiter<int> awaiter;
    public void MoveNext()
    {
        if (state != 0)
        {
            awaiter = G().GetAwaiter();
            if (!awaiter.IsCompleted) { state = 0; builder.AwaitUnsafeOnCompleted(ref awaiter, ref this); return; }
        }
        int x = awaiter.GetResult();
        state = -2;
        builder.SetResult(x + 1);
    }
    public void SetStateMachine(IAsyncStateMachine sm) { }
}`,
    examples: [
      { t: 'The compiler really generates a state machine', id: 'net-async-internals-ex1', code: String.raw`
using System.Reflection;
using System.Runtime.CompilerServices;

var method = typeof(Work).GetMethod(nameof(Work.LoadAsync))!;
var attr = method.GetCustomAttribute<AsyncStateMachineAttribute>()!;
Console.WriteLine($"state machine type: {attr.StateMachineType.Name}");
Console.WriteLine($"is a struct: {attr.StateMachineType.IsValueType}");
foreach (var f in attr.StateMachineType.GetFields(BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic).OrderBy(f => f.Name))
    Console.WriteLine($"  field {f.Name}: {f.FieldType.Name}");
Console.WriteLine(await Work.LoadAsync(20));

static class Work
{
    public static async Task<int> LoadAsync(int x)
    {
        int doubled = x * 2;
        await Task.Yield();
        return doubled + 2;
    }
}`, expect: 'The local <code>doubled</code> and the parameter <code>x</code> became fields so they survive the pause. This program is built without optimisations, so the state machine is a class; a Release build makes it a struct that is boxed only if the method really pauses.' },
      { t: 'Already-completed awaits do not pause', id: 'net-async-internals-ex2', code: String.raw`
var cache = new Dictionary<int, string> { [1] = "one" };
Console.WriteLine("before");
var t = GetAsync(cache, 1);
Console.WriteLine($"returned completed: {t.IsCompleted}");
Console.WriteLine(await t);
var t2 = GetAsync(cache, 2);
Console.WriteLine($"miss returned completed: {t2.IsCompleted}");
Console.WriteLine(await t2);

static async ValueTask<string> GetAsync(Dictionary<int, string> cache, int key)
{
    if (cache.TryGetValue(key, out var v)) return v;     // no await: completes synchronously
    await Task.Delay(10);                                 // the slow path really pauses
    return cache[key] = $"loaded {key}";
}` },
      { t: 'IAsyncEnumerable: await inside a loop', id: 'net-async-internals-ex3', code: String.raw`
await foreach (var page in Pages(3))
    Console.WriteLine(page);

static async IAsyncEnumerable<string> Pages(int count)
{
    for (int i = 1; i <= count; i++)
    {
        await Task.Delay(5);          // pretend to fetch the next page
        yield return $"page {i}";
    }
}` },
      { t: 'The classic UI deadlock (needs a single-threaded context)', src: String.raw`// WinForms / WPF / old ASP.NET: there is a SynchronizationContext with ONE thread
private void Button_Click(object sender, EventArgs e)
{
    string s = LoadAsync().Result;     // blocks the UI thread...
}

private async Task<string> LoadAsync()
{
    await Task.Delay(100);             // ...and this continuation wants the UI thread back
    return "done";                     // never runs: deadlock
}

// Fixes: make the handler async and await; or in library code use
// await Task.Delay(100).ConfigureAwait(false);`, label: 'Form1.cs' }
    ],
    warn: ['Never block on async code with <code>.Result</code>, <code>.Wait()</code> or <code>GetAwaiter().GetResult()</code> in code that runs on a context or on the thread pool under load. It deadlocks UI apps and starves the thread pool in servers.', 'Awaiting a <code>ValueTask</code> twice, or calling <code>.Result</code> on it before it completes, is undefined: if it is backed by a pooled <code>IValueTaskSource</code>, you may read someone else\'s result. Call <code>.AsTask()</code> if you need to await more than once.'],
    tips: ['Return <code>Task</code> directly without <code>async</code>/<code>await</code> when a method only forwards a call (<code>Task F() =&gt; G();</code>). It saves the state machine, but exceptions then surface at the await instead of inside your method\'s frame.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'net-async-internals-p1', code: String.raw`
Console.WriteLine("A");
var t = Work();
Console.WriteLine("C");
await t;
Console.WriteLine("E");

static async Task Work()
{
    Console.WriteLine("B");
    await Task.Delay(10);
    Console.WriteLine("D");
}` },
      { lv: 'e', kind: 'think', q: 'Does code in an <code>async</code> method before the first <code>await</code> run on another thread?', answer: 'No. An async method runs synchronously on the caller\'s thread until it reaches an await on something that is not complete yet. Only then does it return to the caller, and the rest runs later as a continuation.' },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'net-async-internals-p2', code: String.raw`
var t1 = Fast();
var t2 = Slow();
Console.WriteLine($"{t1.IsCompleted} {t2.IsCompleted}");
Console.WriteLine(await t1 + await t2);

static async Task<int> Fast() { await Task.CompletedTask; return 1; }
static async Task<int> Slow() { await Task.Delay(20); return 2; }` },
      { lv: 'i', kind: 'write', q: 'Write an async iterator <code>Countdown(int from)</code> returning <code>IAsyncEnumerable&lt;int&gt;</code> that yields from..1 with <code>await Task.Yield()</code> between items, consume it with <code>await foreach</code>, and print the numbers on one line: <code>3 2 1</code>.', id: 'net-async-internals-p3', code: String.raw`
var parts = new List<int>();
await foreach (var n in Countdown(3)) parts.Add(n);
Console.WriteLine(string.Join(" ", parts));

static async IAsyncEnumerable<int> Countdown(int from)
{
    for (int i = from; i >= 1; i--)
    {
        await Task.Yield();
        yield return i;
    }
}` },
      { lv: 'a', kind: 'write', q: 'Show that an exception thrown in an async method is stored in the task, not thrown at the call. Call <code>Fail()</code> (which awaits <code>Task.Yield()</code> then throws <code>InvalidOperationException("boom")</code>), print <code>called</code>, then await it in try/catch and print <code>caught boom</code>.', id: 'net-async-internals-p4', code: String.raw`
var t = Fail();
Console.WriteLine("called");
try
{
    await t;
}
catch (InvalidOperationException e)
{
    Console.WriteLine($"caught {e.Message}");
}

static async Task Fail()
{
    await Task.Yield();
    throw new InvalidOperationException("boom");
}` },
      { lv: 'a', kind: 'predict', q: 'There is no SynchronizationContext in a console app. What does this print?', id: 'net-async-internals-p5', code: String.raw`
Console.WriteLine(SynchronizationContext.Current is null);
await Task.Yield();
Console.WriteLine(SynchronizationContext.Current is null);
Console.WriteLine(TaskScheduler.Current == TaskScheduler.Default);` },
      { lv: 'h', kind: 'write', q: 'Write a cache method <code>static ValueTask&lt;int&gt; GetLength(string key)</code> that returns a synchronously completed <code>ValueTask</code> (via <code>new ValueTask&lt;int&gt;(value)</code>) when <code>key</code> is in a static dictionary, and otherwise calls an async helper that awaits <code>Task.Delay(5)</code>, stores <code>key.Length</code> and returns it. Call it for "abc" twice and print <code>3 False</code> then <code>3 True</code>, where the bool is <code>IsCompletedSuccessfully</code> before awaiting.', id: 'net-async-internals-p6', code: String.raw`
var first = Cache.GetLength("abc");
bool c1 = first.IsCompletedSuccessfully;
Console.WriteLine($"{await first} {c1}");
var second = Cache.GetLength("abc");
bool c2 = second.IsCompletedSuccessfully;
Console.WriteLine($"{await second} {c2}");

static class Cache
{
    private static readonly Dictionary<string, int> _store = new();
    public static ValueTask<int> GetLength(string key) =>
        _store.TryGetValue(key, out var v) ? new ValueTask<int>(v) : new ValueTask<int>(LoadAsync(key));
    private static async Task<int> LoadAsync(string key)
    {
        await Task.Delay(5);
        return _store[key] = key.Length;
    }
}` },
      { lv: 'h', kind: 'think', q: 'Why does an ASP.NET Core app not deadlock on <code>.Result</code> the way a WinForms app does, and why is it still a bad idea?', answer: 'ASP.NET Core has no SynchronizationContext, so the continuation can run on any pool thread and the blocked thread is not needed to finish the task. But the blocked thread still sits idle; under load many requests block pool threads at once, the pool grows slowly (about one thread per second), and the app slows to a crawl: thread-pool starvation.' }
    ] },

  { id: 'net-threadpool', title: 'The thread pool, SemaphoreSlim and starvation',
    plain: 'The <b>thread pool</b> keeps a set of worker threads and runs queued work items (tasks, timer callbacks, async continuations) on them. Creating a thread is expensive; the pool reuses them.',
    think: 'A restaurant keeps a fixed team of waiters instead of hiring one per table. If waiters stand frozen at one table waiting for the kitchen, new guests wait at the door even though the kitchen is idle.',
    body: `<ul><li>The pool starts with about one thread per CPU core and adds more slowly (the "hill-climbing" algorithm) when work queues up. Blocking threads with <code>.Result</code>, <code>Thread.Sleep</code> or synchronous I/O makes the pool look busy while doing nothing: <b>starvation</b>.</li>
<li><code>Task.Run</code> queues CPU-bound work to the pool. Do not wrap I/O in <code>Task.Run</code>; use the async I/O API directly.</li>
<li><code>SemaphoreSlim</code> limits how many callers run a section at once and has <code>WaitAsync</code>, so waiting does not block a thread. <code>lock</code> cannot contain an <code>await</code>.</li>
<li><code>Parallel.For</code>/<code>Parallel.ForEachAsync</code> split work over cores with a degree of parallelism you can cap.</li>
<li><code>System.Threading.Channels</code> gives async producer/consumer queues with optional bounds (back-pressure).</li></ul>`,
    syntax: String.raw`await Task.Run(() => CpuHeavy());             // CPU work to the pool
var gate = new SemaphoreSlim(3);               // at most 3 at once
await gate.WaitAsync();
try { await CallServiceAsync(); } finally { gate.Release(); }
await Parallel.ForEachAsync(items, new ParallelOptions { MaxDegreeOfParallelism = 4 }, async (x, ct) => await Handle(x, ct));`,
    examples: [
      { t: 'SemaphoreSlim limits concurrency', id: 'net-threadpool-ex1', code: String.raw`
var gate = new SemaphoreSlim(2);
int running = 0, maxRunning = 0;
var tasks = Enumerable.Range(1, 6).Select(async i =>
{
    await gate.WaitAsync();
    try
    {
        int now = Interlocked.Increment(ref running);
        int seen;
        do { seen = maxRunning; } while (now > seen && Interlocked.CompareExchange(ref maxRunning, now, seen) != seen);
        await Task.Delay(30);
        Interlocked.Decrement(ref running);
    }
    finally { gate.Release(); }
});
await Task.WhenAll(tasks);
Console.WriteLine($"6 jobs done, at most {maxRunning} at a time");` },
      { t: 'A bounded channel: producer waits when the queue is full', id: 'net-threadpool-ex2', code: String.raw`
using System.Threading.Channels;

var channel = Channel.CreateBounded<int>(new BoundedChannelOptions(2) { SingleReader = true });
var producer = Task.Run(async () =>
{
    for (int i = 1; i <= 5; i++) await channel.Writer.WriteAsync(i);
    channel.Writer.Complete();
});
int sum = 0, count = 0;
await foreach (var item in channel.Reader.ReadAllAsync())
{
    sum += item;
    count++;
}
await producer;
Console.WriteLine($"consumed {count} items, sum {sum}");` },
      { t: 'Parallel.For with thread-local totals', id: 'net-threadpool-ex3', code: String.raw`
long total = 0;
Parallel.For(1, 1_000_001,
    () => 0L,                                   // each worker starts its own subtotal
    (i, state, local) => local + i,             // no shared writes in the hot loop
    local => Interlocked.Add(ref total, local)); // combine once per worker
Console.WriteLine($"sum 1..1,000,000 = {total}");` },
      { t: 'Sync over async: how starvation starts', src: String.raw`// In an ASP.NET Core endpoint, under load:
app.MapGet("/bad", () =>
{
    var data = httpClient.GetStringAsync(url).Result;   // blocks a pool thread for the whole call
    return data;
});
// 200 concurrent requests → 200 blocked pool threads. The pool adds roughly one
// thread per second, so latency climbs to seconds even though the CPU is idle.

app.MapGet("/good", async () => await httpClient.GetStringAsync(url));`, label: 'Program.cs' }
    ],
    warn: ['Do not call <code>Task.Run</code> inside ASP.NET Core request handlers to "make them async". It moves work from one pool thread to another and adds overhead.'],
    tips: ['Watch <code>dotnet-counters monitor System.Runtime</code>: a growing <b>ThreadPool Queue Length</b> with a slowly rising <b>ThreadPool Thread Count</b> is the signature of starvation.'],
    practice: [
      { lv: 'e', kind: 'think', q: 'What is thread-pool starvation?', answer: 'Pool threads are blocked (waiting on <code>.Result</code>, locks or synchronous I/O) so queued work cannot start. The pool injects new threads slowly, so throughput collapses even though the CPU is mostly idle.' },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'net-threadpool-p1', code: String.raw`
var results = await Task.WhenAll(
    Task.Run(() => 1 + 1),
    Task.Run(() => 2 * 3),
    Task.Run(() => 10 - 1));
Console.WriteLine(string.Join(",", results));
Console.WriteLine(results.Sum());` },
      { lv: 'i', kind: 'write', q: 'Use <code>Parallel.ForEach</code> over the numbers 1..100 with <code>Interlocked.Add</code> to compute the sum of squares, and print <code>338350</code>.', id: 'net-threadpool-p2', code: String.raw`
long total = 0;
Parallel.ForEach(Enumerable.Range(1, 100), n => Interlocked.Add(ref total, (long)n * n));
Console.WriteLine(total);` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'net-threadpool-p3', code: String.raw`
var gate = new SemaphoreSlim(1);
Console.WriteLine(gate.CurrentCount);
await gate.WaitAsync();
Console.WriteLine(gate.CurrentCount);
Console.WriteLine(gate.Wait(0));
gate.Release();
Console.WriteLine(gate.CurrentCount);` },
      { lv: 'a', kind: 'write', q: 'Run 8 async jobs, each awaiting <code>Task.Delay(20)</code>, through <code>Parallel.ForEachAsync</code> with <code>MaxDegreeOfParallelism = 3</code>. Track the highest number running at once with Interlocked and print <code>max parallel: 3</code>.', id: 'net-threadpool-p4', code: String.raw`
int running = 0, max = 0;
await Parallel.ForEachAsync(Enumerable.Range(1, 8), new ParallelOptions { MaxDegreeOfParallelism = 3 }, async (i, ct) =>
{
    int now = Interlocked.Increment(ref running);
    int seen;
    do { seen = max; } while (now > seen && Interlocked.CompareExchange(ref max, now, seen) != seen);
    await Task.Delay(20, ct);
    Interlocked.Decrement(ref running);
});
Console.WriteLine($"max parallel: {max}");` },
      { lv: 'a', kind: 'predict', q: 'An unbounded channel with two writers. What does this print?', id: 'net-threadpool-p5', code: String.raw`
using System.Threading.Channels;

var ch = Channel.CreateUnbounded<string>();
await Task.WhenAll(
    Task.Run(async () => { await ch.Writer.WriteAsync("a"); await ch.Writer.WriteAsync("b"); }),
    Task.Run(async () => { await ch.Writer.WriteAsync("c"); }));
ch.Writer.Complete();
var items = new List<string>();
await foreach (var s in ch.Reader.ReadAllAsync()) items.Add(s);
items.Sort();
Console.WriteLine(string.Join("", items));
Console.WriteLine(ch.Reader.Completion.IsCompleted);` },
      { lv: 'h', kind: 'write', q: 'Build a tiny pipeline with two channels: stage 1 writes 1..5 to channel A; stage 2 reads A, squares each number and writes to channel B; stage 3 reads B and sums. Complete each writer when its stage ends and print <code>55</code>.', id: 'net-threadpool-p6', code: String.raw`
using System.Threading.Channels;

var a = Channel.CreateBounded<int>(2);
var b = Channel.CreateBounded<int>(2);
var stage1 = Task.Run(async () =>
{
    for (int i = 1; i <= 5; i++) await a.Writer.WriteAsync(i);
    a.Writer.Complete();
});
var stage2 = Task.Run(async () =>
{
    await foreach (var n in a.Reader.ReadAllAsync()) await b.Writer.WriteAsync(n * n);
    b.Writer.Complete();
});
int sum = 0;
await foreach (var sq in b.Reader.ReadAllAsync()) sum += sq;
await Task.WhenAll(stage1, stage2);
Console.WriteLine(sum);` },
      { lv: 'h', kind: 'think', q: 'Why is <code>lock</code> not allowed around an <code>await</code>, and what do you use instead?', answer: 'A <code>Monitor</code> lock is owned by a thread, and after an await the method may resume on a different thread, which could not release it; holding a thread lock across a long wait would also block. Use <code>SemaphoreSlim(1, 1)</code> with <code>await WaitAsync()</code> and <code>Release()</code> in <code>finally</code>.' }
    ] },

  { id: 'net-memory-model', title: 'The memory model: volatile, Interlocked and lazy initialisation',
    plain: 'Compilers and CPUs may reorder memory reads and writes as long as a single thread cannot tell. With several threads, you need <b>atomic</b> operations and <b>memory barriers</b> to make sure one thread sees another\'s writes in the right order.',
    think: 'Two people edit the same whiteboard. Without a rule like "write the answer, then tick the done box", the other person might see the tick before the answer is written.',
    body: `<ul><li><code>count++</code> on a shared field is three steps (read, add, write). Two threads can both read 5 and both write 6: a lost update. Use <code>Interlocked.Increment</code>, or a <code>lock</code>.</li>
<li><code>Interlocked</code> operations (<code>Increment</code>, <code>Add</code>, <code>Exchange</code>, <code>CompareExchange</code>) are atomic and act as <b>full fences</b>.</li>
<li><code>Volatile.Read</code> has <b>acquire</b> semantics (later reads cannot move before it) and <code>Volatile.Write</code> has <b>release</b> semantics (earlier writes cannot move after it). The <code>volatile</code> keyword makes every access to a field behave like that.</li>
<li>.NET on x64 is strongly ordered, so many races "work" on your PC and fail on ARM64 (Apple silicon, Graviton, phones). Write code against the .NET memory model, not against x64.</li>
<li>Prefer high-level tools: <code>lock</code> (or the new <code>System.Threading.Lock</code> type in .NET 9+), <code>Lazy&lt;T&gt;</code>, <code>ConcurrentDictionary</code>, <code>Channel</code>. Hand-written lock-free code is for measured hot spots.</li></ul>`,
    syntax: String.raw`Interlocked.Increment(ref _count);
Interlocked.CompareExchange(ref _field, newValue, expected);
Volatile.Write(ref _ready, true);     // publish
if (Volatile.Read(ref _ready)) ...    // observe
private readonly Lock _gate = new();  // .NET 9+
lock (_gate) { ... }`,
    examples: [
      { t: 'Atomic increments from many threads', id: 'net-memory-model-ex1', code: String.raw`
int atomic = 0;
var threads = Enumerable.Range(0, 4).Select(_ => new Thread(() =>
{
    for (int i = 0; i < 100_000; i++) Interlocked.Increment(ref atomic);
})).ToList();
threads.ForEach(t => t.Start());
threads.ForEach(t => t.Join());
Console.WriteLine($"Interlocked total: {atomic}");`, expect: 'With a plain <code>atomic++</code> the total would usually be less than 400,000, and different on every run.' },
      { t: 'Lazy<T> runs the factory exactly once', id: 'net-memory-model-ex2', code: String.raw`
int created = 0;
var config = new Lazy<string>(() =>
{
    Interlocked.Increment(ref created);
    Thread.Sleep(20);                         // slow to build
    return "loaded";
}, LazyThreadSafetyMode.ExecutionAndPublication);

var readers = Enumerable.Range(0, 8).Select(_ => Task.Run(() => config.Value)).ToArray();
await Task.WhenAll(readers);
Console.WriteLine($"values: {readers.Select(r => r.Result).Distinct().Single()}");
Console.WriteLine($"factory ran {created} time(s)");` },
      { t: 'Publishing data safely with Volatile', id: 'net-memory-model-ex3', code: String.raw`
var box = new Mailbox();
var reader = Task.Run(() =>
{
    while (!box.TryRead(out int value)) Thread.SpinWait(10);
    return box.Payload;
});
box.Publish(42);
Console.WriteLine($"reader saw {await reader}");

class Mailbox
{
    public int Payload;
    private bool _ready;
    public void Publish(int value)
    {
        Payload = value;                     // 1. write the data
        Volatile.Write(ref _ready, true);    // 2. release: data is visible before the flag
    }
    public bool TryRead(out int value)
    {
        bool ready = Volatile.Read(ref _ready);   // acquire: later reads see the data
        value = ready ? Payload : 0;
        return ready;
    }
}` },
      { t: 'A lost-update race (do not do this)', src: String.raw`int counter = 0;
Parallel.For(0, 1_000_000, _ => counter++);   // read-modify-write, not atomic
Console.WriteLine(counter);                   // e.g. 612,904 ... different every run`, label: 'Race.cs' }
    ],
    warn: ['Double-checked locking without <code>volatile</code> (or <code>Volatile.Read</code>) can hand out a reference to a half-constructed object on weakly ordered CPUs. Use <code>Lazy&lt;T&gt;</code> or <code>LazyInitializer.EnsureInitialized</code>.'],
    tips: ['In .NET 9+ declare lock objects as <code>System.Threading.Lock</code>: <code>lock</code> on it uses a faster, dedicated implementation, and the compiler warns if you accidentally lock on it as a plain object.'],
    practice: [
      { lv: 'e', kind: 'think', q: 'Why can <code>counter++</code> lose updates when two threads run it?', answer: 'It is three steps: read the value, add one, write it back. Two threads can read the same old value and both write old + 1, so one increment disappears.' },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'net-memory-model-p1', code: String.raw`
int x = 5;
int old = Interlocked.Exchange(ref x, 9);
Console.WriteLine($"{old} {x}");
int seen = Interlocked.CompareExchange(ref x, 1, 5);
Console.WriteLine($"{seen} {x}");
seen = Interlocked.CompareExchange(ref x, 1, 9);
Console.WriteLine($"{seen} {x}");` },
      { lv: 'i', kind: 'write', q: 'Start 4 threads that each add 1..1000 to a shared <code>long</code> using <code>Interlocked.Add</code>, join them, and print <code>2002000</code>.', id: 'net-memory-model-p2', code: String.raw`
long total = 0;
var threads = Enumerable.Range(0, 4).Select(_ => new Thread(() =>
{
    for (int i = 1; i <= 1000; i++) Interlocked.Add(ref total, i);
})).ToList();
threads.ForEach(t => t.Start());
threads.ForEach(t => t.Join());
Console.WriteLine(total);` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'net-memory-model-p2b', code: String.raw`
int calls = 0;
string? cache = null;
for (int i = 0; i < 3; i++)
    LazyInitializer.EnsureInitialized(ref cache, () => { calls++; return "value"; });
Console.WriteLine($"{cache} {calls}");` },
      { lv: 'a', kind: 'write', q: 'Implement a lock-free <code>AtomicMax(ref int target, int value)</code> with a <code>CompareExchange</code> loop that stores <code>value</code> only if it is larger. Run it from 4 tasks with values 0..999 each (task k offsets by k*1000), and print <code>3999</code>.', id: 'net-memory-model-p3', code: String.raw`
int max = int.MinValue;
await Task.WhenAll(Enumerable.Range(0, 4).Select(k => Task.Run(() =>
{
    for (int i = 0; i < 1000; i++) AtomicMax(ref max, k * 1000 + i);
})));
Console.WriteLine(max);

static void AtomicMax(ref int target, int value)
{
    int current = Volatile.Read(ref target);
    while (value > current)
    {
        int seen = Interlocked.CompareExchange(ref target, value, current);
        if (seen == current) return;
        current = seen;
    }
}` },
      { lv: 'a', kind: 'predict', q: 'The new <code>Lock</code> type. What does this print?', id: 'net-memory-model-p4', code: String.raw`
var gate = new Lock();
int n = 0;
Parallel.For(0, 1000, _ => { lock (gate) { n++; } });
Console.WriteLine(n);
Console.WriteLine(gate.IsHeldByCurrentThread);
using (gate.EnterScope())
{
    Console.WriteLine(gate.IsHeldByCurrentThread);
}` },
      { lv: 'h', kind: 'write', q: 'Write a thread-safe singleton with double-checked locking done right: a <code>private static volatile Settings? _instance</code>, a lock object, and <code>Instance</code> that checks, locks, checks again, then creates. Count constructions in a static field, read <code>Instance</code> from 16 parallel tasks, and print <code>constructed 1 time(s)</code>.', id: 'net-memory-model-p5', code: String.raw`
await Task.WhenAll(Enumerable.Range(0, 16).Select(_ => Task.Run(() => Settings.Instance)));
Console.WriteLine($"constructed {Settings.Constructed} time(s)");

sealed class Settings
{
    public static int Constructed;
    private static volatile Settings? _instance;
    private static readonly object _gate = new();
    private Settings() { Interlocked.Increment(ref Constructed); Thread.Sleep(10); }
    public static Settings Instance
    {
        get
        {
            var s = _instance;
            if (s is not null) return s;
            lock (_gate)
            {
                return _instance ??= new Settings();
            }
        }
    }
}` },
      { lv: 'h', kind: 'think', q: 'Code that publishes an object through a plain field works on your x64 laptop but intermittently fails on ARM64 servers. Why?', answer: 'x64 has a strong memory model: stores are not reordered with other stores, so readers see the fields written before the reference. ARM64 is weakly ordered: without a release/acquire pair (<code>Volatile.Write</code>/<code>Volatile.Read</code>, <code>volatile</code>, a lock or Interlocked), a reader can see the new reference before the object\'s fields are visible.' }
    ] }
 ]},
 { name: 'Unsafe code and interop', topics: [
  { id: 'net-unsafe', title: 'Unsafe code, pointers and function pointers',
    plain: 'Inside an <code>unsafe</code> block C# has real pointers: <code>int*</code>, <code>&amp;x</code>, <code>*p</code>, pointer arithmetic. The runtime no longer checks your accesses, so a mistake corrupts memory instead of throwing.',
    think: 'Normal C# is driving on a road with crash barriers. Unsafe code removes the barriers so you can take a shortcut across the field; you had better know where the ditches are.',
    body: `<ul><li>Enable it with <code>&lt;AllowUnsafeBlocks&gt;true&lt;/AllowUnsafeBlocks&gt;</code> in the project.</li>
<li>Locals and struct fields have stable addresses. Objects on the heap can be <b>moved</b> by the GC, so you must <code>fixed</code> (pin) them before taking a pointer: <code>fixed (byte* p = array) { ... }</code>.</li>
<li><code>stackalloc</code> returns a pointer in unsafe code, or a <code>Span&lt;T&gt;</code> in safe code; prefer the span.</li>
<li><b>Function pointers</b> (<code>delegate*&lt;int, int, int&gt;</code>) call a static method with no delegate object; <code>delegate* unmanaged&lt;...&gt;</code> calls native code.</li>
<li>Most needs are covered safely by <code>Span&lt;T&gt;</code>, <code>MemoryMarshal</code> and <code>Unsafe</code> (System.Runtime.CompilerServices.Unsafe), which give pointer-like speed with types.</li></ul>`,
    syntax: String.raw`unsafe
{
    int x = 10;
    int* p = &x;
    *p += 5;                          // x is now 15
    fixed (int* q = array) { q[1] = 7; }
    delegate*<int, int, int> add = &Add;
    int r = add(2, 3);
}`,
    examples: [
      { t: 'Pointers to locals and pointer arithmetic', id: 'net-unsafe-ex1', code: String.raw`
unsafe
{
    int x = 10;
    int* p = &x;
    *p += 5;
    Console.WriteLine($"x = {x}");

    int* buf = stackalloc int[4];
    for (int i = 0; i < 4; i++) buf[i] = i * i;
    int* q = buf + 2;
    Console.WriteLine($"*(buf + 2) = {*q}, q[1] = {q[1]}");
    Console.WriteLine($"distance in elements: {q - buf}");
}` },
      { t: 'Pinning an array with fixed', id: 'net-unsafe-ex2', code: String.raw`
byte[] data = { 1, 2, 3, 4, 5, 6, 7, 8 };
unsafe
{
    fixed (byte* p = data)
    {
        long* wide = (long*)p;              // read 8 bytes as one long
        Console.WriteLine($"as long: 0x{*wide:X16}");
        p[0] = 0xFF;                         // writes into the managed array
    }
}
Console.WriteLine($"data[0] = {data[0]}");`, expect: 'x64 is little-endian, so byte 0 is the lowest byte of the long.' },
      { t: 'Function pointers: calls with no delegate', id: 'net-unsafe-ex3', code: String.raw`
unsafe
{
    delegate*<int, int, int> op = &Ops.Add;
    Console.WriteLine(op(2, 3));
    op = &Ops.Mul;
    Console.WriteLine(op(2, 3));
}

static class Ops
{
    public static int Add(int a, int b) => a + b;
    public static int Mul(int a, int b) => a * b;
}` },
      { t: 'You cannot take the address of a movable object without fixed', id: 'net-unsafe-ex4-cerr', code: String.raw`
int[] arr = { 1, 2, 3 };
unsafe
{
    int* p = &arr[0];
    Console.WriteLine(*p);
}` }
    ],
    warn: ['Keep pinned regions short. A pinned object cannot be moved, so the GC cannot compact around it; long-lived pins fragment the heap. For long-term pins use <code>GC.AllocateArray&lt;T&gt;(n, pinned: true)</code>, which uses the Pinned Object Heap.'],
    tips: ['<code>System.Runtime.CompilerServices.Unsafe</code> gives typed tricks without the <code>unsafe</code> keyword: <code>Unsafe.As&lt;TFrom, TTo&gt;(ref x)</code>, <code>Unsafe.Add(ref r, i)</code>. They still skip safety checks.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'net-unsafe-p1', code: String.raw`
unsafe
{
    int a = 3, b = 4;
    int* p = &a;
    *p = *p * 10;
    p = &b;
    *p += a;
    Console.WriteLine($"{a} {b}");
    Console.WriteLine(sizeof(int*));
}` },
      { lv: 'e', kind: 'think', q: 'Why do you need <code>fixed</code> to point at an array element but not at a local <code>int</code>?', answer: 'A local lives on the stack and does not move. An array lives on the GC heap and can be moved during compaction; <code>fixed</code> pins it so the pointer stays valid for the block.' },
      { lv: 'i', kind: 'write', q: 'Using a pointer loop inside <code>fixed</code>, sum the array <code>{ 4, 8, 15, 16, 23, 42 }</code> (walk the pointer with <code>p++</code> to the end) and print <code>108</code>.', id: 'net-unsafe-p2', code: String.raw`
int[] nums = { 4, 8, 15, 16, 23, 42 };
int sum = 0;
unsafe
{
    fixed (int* start = nums)
    {
        int* end = start + nums.Length;
        for (int* p = start; p < end; p++) sum += *p;
    }
}
Console.WriteLine(sum);` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'net-unsafe-p3', code: String.raw`
unsafe
{
    short* s = stackalloc short[3];
    s[0] = 1; s[1] = 2; s[2] = 3;
    byte* b = (byte*)s;
    Console.WriteLine($"{b[0]} {b[1]} {b[2]} {b[4]}");
    Console.WriteLine((long)(s + 2) - (long)s);
}` },
      { lv: 'a', kind: 'write', q: 'Store three function pointers in an array <code>delegate*&lt;int, int&gt;[]</code> pointing to static methods Double, Square and Negate, apply them in order to 3 (3 → 6 → 36 → -36) and print each result on its own line.', id: 'net-unsafe-p4', code: String.raw`
unsafe
{
    var steps = new delegate*<int, int>[] { &F.Double, &F.Square, &F.Negate };
    int v = 3;
    foreach (var step in steps)
    {
        v = step(v);
        Console.WriteLine(v);
    }
}

static class F
{
    public static int Double(int x) => x * 2;
    public static int Square(int x) => x * x;
    public static int Negate(int x) => -x;
}` },
      { lv: 'a', kind: 'predict', q: 'Unsafe.As reinterprets a reference. What does this print?', id: 'net-unsafe-p5', code: String.raw`
using System.Runtime.CompilerServices;

float f = 1.5f;
int bits = Unsafe.As<float, int>(ref f);
Console.WriteLine($"0x{bits:X8}");
int[] arr = { 10, 20, 30 };
ref int first = ref arr[0];
Console.WriteLine(Unsafe.Add(ref first, 2));` },
      { lv: 'h', kind: 'write', q: 'Allocate a pinned array with <code>GC.AllocateArray&lt;int&gt;(4, pinned: true)</code>, take its address once with <code>fixed</code> into an <code>nint</code>, run <code>GC.Collect()</code>, then write 1..4 through that saved pointer (no fixed this time, because the array is permanently pinned) and print the array joined by commas: <code>1,2,3,4</code>. Print <code>GC.GetGeneration</code> of the array too (pinned object heap reports 2).', id: 'net-unsafe-p6', code: String.raw`
int[] arr = GC.AllocateArray<int>(4, pinned: true);
nint address;
unsafe
{
    fixed (int* p = arr) address = (nint)p;
}
GC.Collect();
unsafe
{
    int* q = (int*)address;
    for (int i = 0; i < 4; i++) q[i] = i + 1;
}
Console.WriteLine(string.Join(",", arr));
Console.WriteLine(GC.GetGeneration(arr));` },
      { lv: 'h', kind: 'think', q: 'Why would you use <code>delegate*</code> instead of a <code>Func&lt;int, int&gt;</code>?', answer: 'A function pointer is just an address: calling it is one indirect call with no delegate object, no allocation, and no invocation-list checks. It matters in very hot dispatch tables and for calling native code (<code>delegate* unmanaged</code>). The cost is losing safety and closures: it can only point at static methods.' }
    ] },

  { id: 'net-interop', title: 'Calling native code: P/Invoke and marshalling',
    plain: '<b>P/Invoke</b> lets C# call functions in native DLLs (the Windows API, C libraries). You declare the function with <code>[DllImport]</code> or <code>[LibraryImport]</code>, and the runtime converts (marshals) arguments between .NET and native types.',
    think: 'Calling a native function is like sending a parcel abroad: the contents must be repacked into the other country\'s standard box sizes, and you must say exactly what is inside.',
    body: `<ul><li><b>Blittable</b> types (<code>int</code>, <code>double</code>, pointers, structs of them) have the same layout on both sides and are passed without conversion. <code>bool</code>, <code>char</code>, <code>string</code> and arrays of non-blittable types need marshalling.</li>
<li>Strings: Windows APIs ending in <b>W</b> take UTF-16 (<code>CharSet.Unicode</code>), which matches .NET strings. <b>A</b> versions take ANSI.</li>
<li><code>[LibraryImport]</code> (.NET 7+) is the modern form: a <b>source generator</b> writes the marshalling code at compile time, so it works with Native AOT and trimming. It needs <code>partial</code> methods and the SDK\'s generator; <code>[DllImport]</code> marshals at run time.</li>
<li>Native memory you allocate (<code>Marshal.AllocHGlobal</code>, <code>NativeMemory.Alloc</code>) is not tracked by the GC: free it yourself, ideally wrapped in a <code>SafeHandle</code>.</li>
<li>Callbacks from native code: pass a function pointer to a <code>[UnmanagedCallersOnly]</code> static method; no delegate to keep alive.</li></ul>`,
    syntax: String.raw`[DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
static extern int lstrlenW(string s);

// Modern, generated at compile time (needs partial + the SDK generator):
[LibraryImport("kernel32.dll", StringMarshalling = StringMarshalling.Utf16)]
private static partial int lstrlenW(string s);`,
    examples: [
      { t: 'Call a Windows function', id: 'net-interop-ex1', code: String.raw`
using System.Runtime.InteropServices;

Console.WriteLine(Native.lstrlenW("hello"));
Console.WriteLine(Native.lstrcmpiW("Apple", "APPLE") == 0 ? "equal ignoring case" : "different");

static class Native
{
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
    public static extern int lstrlenW(string s);

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
    public static extern int lstrcmpiW(string a, string b);
}` },
      { t: 'Native memory: you allocate, you free', id: 'net-interop-ex2', code: String.raw`
using System.Runtime.InteropServices;

nint p = Marshal.StringToHGlobalUni("native text");
try
{
    Console.WriteLine(Marshal.PtrToStringUni(p));
    Console.WriteLine($"second char as UTF-16 code: {Marshal.ReadInt16(p, 2)}");
}
finally
{
    Marshal.FreeHGlobal(p);
}
unsafe
{
    int* block = (int*)NativeMemory.AllocZeroed(4, sizeof(int));
    block[3] = 7;
    Console.WriteLine($"block: {block[0]} {block[1]} {block[2]} {block[3]}");
    NativeMemory.Free(block);
}` },
      { t: 'Native code calling back into C#: qsort with a function pointer', id: 'net-interop-ex3', code: String.raw`
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;

int[] data = { 42, 7, 19, 3, 25 };
unsafe
{
    fixed (int* p = data)
    {
        Crt.qsort(p, (nuint)data.Length, sizeof(int), &Crt.CompareInts);
    }
}
Console.WriteLine(string.Join(" ", data));

static unsafe class Crt
{
    [DllImport("msvcrt.dll", CallingConvention = CallingConvention.Cdecl)]
    public static extern void qsort(void* items, nuint count, nuint size, delegate* unmanaged[Cdecl]<void*, void*, int> compare);

    [UnmanagedCallersOnly(CallConvs = new[] { typeof(CallConvCdecl) })]
    public static int CompareInts(void* a, void* b) => (*(int*)a).CompareTo(*(int*)b);
}`, expect: 'The C runtime\'s <code>qsort</code> calls <code>CompareInts</code> directly through a native function pointer. <code>[UnmanagedCallersOnly]</code> methods cannot be called from C#, only from native code.' },
      { t: 'LibraryImport in a real project', src: String.raw`using System.Runtime.InteropServices;

internal static partial class Native
{
    [LibraryImport("kernel32.dll", StringMarshalling = StringMarshalling.Utf16)]
    internal static partial int lstrlenW(string s);

    [LibraryImport("kernel32.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    internal static partial bool CloseHandle(nint handle);
}
// The generator writes the method body: pins the string, calls the export,
// and handles SetLastError — all visible in obj/ generated files.`, label: 'Native.cs' }
    ],
    warn: ['A wrong signature (int vs long, missing <code>CharSet</code>, wrong calling convention) does not fail at compile time. It corrupts the stack or returns garbage at run time. Check sizes on both sides, especially for 32-bit vs 64-bit types like <code>long</code> on Windows (32-bit in C) vs <code>nint</code>.'],
    tips: ['Wrap native handles in a class derived from <code>SafeHandle</code>. It releases the handle reliably, even if a thread aborts, and prevents the handle being closed while a call is still using it.'],
    practice: [
      { lv: 'e', kind: 'think', q: 'What does "blittable" mean, and why does it matter for P/Invoke?', answer: 'A blittable type has the same memory layout in managed and native code (ints, doubles, pointers, structs of only those). It can be passed by pinning, with no conversion or copying; non-blittable types such as <code>bool</code>, <code>string</code> and <code>char</code> need marshalling code.' },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'net-interop-p1', code: String.raw`
using System.Runtime.InteropServices;

Console.WriteLine(K.lstrlenW("C# interop"));
Console.WriteLine(K.lstrlenW(""));

static class K
{
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
    public static extern int lstrlenW(string s);
}` },
      { lv: 'i', kind: 'write', q: 'Allocate native memory for 5 ints with <code>NativeMemory.Alloc</code>, write the squares 0,1,4,9,16, sum them through the pointer, free the memory, and print <code>30</code>.', id: 'net-interop-p2', code: String.raw`
using System.Runtime.InteropServices;

int sum = 0;
unsafe
{
    int* p = (int*)NativeMemory.Alloc(5, sizeof(int));
    try
    {
        for (int i = 0; i < 5; i++) p[i] = i * i;
        for (int i = 0; i < 5; i++) sum += p[i];
    }
    finally
    {
        NativeMemory.Free(p);
    }
}
Console.WriteLine(sum);` },
      { lv: 'i', kind: 'predict', q: 'Marshalled sizes of common types. What does this print?', id: 'net-interop-p3', code: String.raw`
using System.Runtime.InteropServices;

Console.WriteLine(Marshal.SizeOf<int>());
Console.WriteLine(Marshal.SizeOf<bool>());
Console.WriteLine(Marshal.SizeOf<char>());
Console.WriteLine(Marshal.SizeOf<nint>());` },
      { lv: 'a', kind: 'write', q: 'Use <code>MultiByteToWideChar</code> from kernel32 (code page 65001 = UTF-8, flags 0) with a null output buffer to ask how many UTF-16 chars the UTF-8 bytes of <code>"héllo"</code> need, and print <code>5</code>. Declare <code>static extern unsafe int MultiByteToWideChar(uint codePage, uint flags, byte* src, int srcLen, char* dst, int dstLen);</code>.', id: 'net-interop-p4', code: String.raw`
using System.Runtime.InteropServices;
using System.Text;

byte[] utf8 = Encoding.UTF8.GetBytes("héllo");
int needed;
unsafe
{
    fixed (byte* src = utf8)
    {
        needed = W.MultiByteToWideChar(65001, 0, src, utf8.Length, null, 0);
    }
}
Console.WriteLine(needed);

static unsafe class W
{
    [DllImport("kernel32.dll")]
    public static extern int MultiByteToWideChar(uint codePage, uint flags, byte* src, int srcLen, char* dst, int dstLen);
}` },
      { lv: 'a', kind: 'predict', q: 'UTF-16 strings in native memory. What does this print?', id: 'net-interop-p5', code: String.raw`
using System.Runtime.InteropServices;

nint p = Marshal.StringToHGlobalUni("AB");
Console.WriteLine(Marshal.ReadInt16(p, 0));
Console.WriteLine(Marshal.ReadInt16(p, 2));
Console.WriteLine(Marshal.ReadInt16(p, 4));
Marshal.FreeHGlobal(p);` },
      { lv: 'h', kind: 'write', q: 'Sort an array of doubles <code>{ 2.5, -1.0, 9.75, 0.5 }</code> descending with msvcrt\'s <code>qsort</code> and an <code>[UnmanagedCallersOnly]</code> comparer, and print <code>9.75 2.5 0.5 -1</code>.', id: 'net-interop-p6', code: String.raw`
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;

double[] v = { 2.5, -1.0, 9.75, 0.5 };
unsafe
{
    fixed (double* p = v) C.qsort(p, (nuint)v.Length, sizeof(double), &C.Descending);
}
Console.WriteLine(string.Join(" ", v));

static unsafe class C
{
    [DllImport("msvcrt.dll", CallingConvention = CallingConvention.Cdecl)]
    public static extern void qsort(void* items, nuint count, nuint size, delegate* unmanaged[Cdecl]<void*, void*, int> cmp);

    [UnmanagedCallersOnly(CallConvs = new[] { typeof(CallConvCdecl) })]
    public static int Descending(void* a, void* b) => (*(double*)b).CompareTo(*(double*)a);
}` },
      { lv: 'h', kind: 'think', q: 'Why does Native AOT prefer <code>[LibraryImport]</code> over <code>[DllImport]</code>?', answer: '<code>[DllImport]</code> with non-blittable parameters generates marshalling IL at run time, which needs dynamic code generation. <code>[LibraryImport]</code> has a source generator write that marshalling code at compile time as ordinary C#, so it can be compiled ahead of time and trimmed safely.' }
    ] }
 ]},
 { name: 'Metaprogramming', topics: [
  { id: 'net-reflection', title: 'Reflection and attributes',
    plain: '<b>Reflection</b> reads an assembly\'s metadata at run time: types, methods, properties, attributes. You can also create objects and call members you only know by name. It powers serializers, DI containers, test runners and ORMs.',
    think: 'Reflection is reading the building plans while standing in the building. Powerful, but much slower than just walking to the room you know.',
    body: `<ul><li><code>typeof(T)</code> or <code>obj.GetType()</code> gives a <code>Type</code>; from it <code>GetProperties()</code>, <code>GetMethods()</code>, <code>GetCustomAttribute&lt;T&gt;()</code>.</li>
<li><b>Attributes</b> are metadata you attach to code (<code>[Obsolete]</code>, <code>[JsonPropertyName("id")]</code>, your own). They do nothing on their own; code reads them with reflection (or a source generator reads them at compile time).</li>
<li>Generic types can be built at run time: <code>typeof(List&lt;&gt;).MakeGenericType(typeof(int))</code>.</li>
<li><code>MethodInfo.Invoke</code> is slow (argument arrays, boxing, checks). For repeated calls, create a delegate once with <code>CreateDelegate</code>, or use expression trees or generated code.</li>
<li>Reflection breaks with trimming and Native AOT unless the code is annotated (<code>[DynamicallyAccessedMembers]</code>), because the trimmer cannot see what you will look up by name.</li></ul>`,
    syntax: String.raw`Type t = typeof(Order);
foreach (PropertyInfo p in t.GetProperties()) Console.WriteLine(p.Name);
var attr = t.GetCustomAttribute<TableAttribute>();
object o = Activator.CreateInstance(t)!;
MethodInfo m = t.GetMethod("Total")!;
var call = m.CreateDelegate<Func<Order, decimal>>();`,
    examples: [
      { t: 'Read properties and a custom attribute', id: 'net-reflection-ex1', code: String.raw`
using System.Reflection;

var type = typeof(Customer);
var table = type.GetCustomAttribute<TableAttribute>()!;
Console.WriteLine($"{type.Name} -> table {table.Name}");
foreach (var p in type.GetProperties())
{
    var col = p.GetCustomAttribute<ColumnAttribute>();
    Console.WriteLine($"  {p.Name} ({p.PropertyType.Name}) -> {col?.Name ?? p.Name.ToLowerInvariant()}");
}

[AttributeUsage(AttributeTargets.Class)]
class TableAttribute(string name) : Attribute { public string Name { get; } = name; }
[AttributeUsage(AttributeTargets.Property)]
class ColumnAttribute(string name) : Attribute { public string Name { get; } = name; }

[Table("customers")]
class Customer
{
    [Column("customer_id")] public int Id { get; set; }
    public string Name { get; set; } = "";
}` },
      { t: 'Build a generic type and call a method by name', id: 'net-reflection-ex2', code: String.raw`
Type listOfString = typeof(List<>).MakeGenericType(typeof(string));
var list = Activator.CreateInstance(listOfString)!;
listOfString.GetMethod("Add")!.Invoke(list, new object[] { "built at run time" });
Console.WriteLine(listOfString.Name + " / " + string.Join(",", listOfString.GetGenericArguments().Select(a => a.Name)));
Console.WriteLine($"Count = {listOfString.GetProperty("Count")!.GetValue(list)}");

var secret = typeof(Vault).GetMethod("Open", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance)!;
Console.WriteLine(secret.Invoke(new Vault(), null));

class Vault { private string Open() => "private method reached"; }`, expect: 'Reflection ignores <code>private</code>. That is why serializers can set private fields, and why reflection-heavy code is fragile when the target changes.' },
      { t: 'Turn a slow Invoke into a fast delegate', id: 'net-reflection-ex3', code: String.raw`
using System.Reflection;

MethodInfo m = typeof(Pricing).GetMethod(nameof(Pricing.WithTax))!;
object? viaInvoke = m.Invoke(null, new object[] { 100m });
var fast = m.CreateDelegate<Func<decimal, decimal>>();
Console.WriteLine($"Invoke: {viaInvoke}");
Console.WriteLine($"Delegate: {fast(100m)}");

static class Pricing
{
    public static decimal WithTax(decimal net) => net * 1.18m;
}`, expect: 'Both give the same answer. <code>Invoke</code> allocates an argument array and boxes the decimal on every call; the delegate is a direct call after the one-time setup.' }
    ],
    warn: ['Reflection over user input (type names from a request, a config file) can create or call things you did not intend. Never let outside data choose which type or method to invoke without an allow-list.'],
    tips: ['Cache <code>PropertyInfo</code>, <code>MethodInfo</code> and delegates in static fields. The lookups themselves are expensive.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'net-reflection-p1', code: String.raw`
var t = typeof(Point);
Console.WriteLine(t.Name);
Console.WriteLine(t.IsValueType);
Console.WriteLine(string.Join(",", t.GetProperties().Select(p => p.Name)));

record struct Point(int X, int Y);` },
      { lv: 'e', kind: 'think', q: 'An attribute is attached to a class but nothing seems to happen. Why?', answer: 'Attributes are only metadata. They have an effect only when some code (the runtime, a framework, a serializer, a source generator or your own reflection code) looks for them and acts on them.' },
      { lv: 'i', kind: 'write', q: 'Write an attribute <code>[Required]</code> for properties and a method <code>static List&lt;string&gt; Validate(object o)</code> that returns the names of <code>[Required]</code> string properties that are null or empty. Validate a <code>Signup { [Required] Email = "", [Required] Name = "Ana", Note = "" }</code> and print <code>missing: Email</code>.', id: 'net-reflection-p2', code: String.raw`
using System.Reflection;

var errors = Validate(new Signup { Email = "", Name = "Ana", Note = "" });
Console.WriteLine($"missing: {string.Join(", ", errors)}");

static List<string> Validate(object o) =>
    o.GetType().GetProperties()
        .Where(p => p.GetCustomAttribute<RequiredAttribute>() is not null && string.IsNullOrEmpty(p.GetValue(o) as string))
        .Select(p => p.Name)
        .ToList();

[AttributeUsage(AttributeTargets.Property)]
class RequiredAttribute : Attribute { }

class Signup
{
    [Required] public string Email { get; set; } = "";
    [Required] public string Name { get; set; } = "";
    public string Note { get; set; } = "";
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'net-reflection-p3', code: String.raw`
Type t = typeof(Dictionary<,>).MakeGenericType(typeof(string), typeof(int));
Console.WriteLine(t.IsGenericType);
Console.WriteLine(t.ContainsGenericParameters);
Console.WriteLine(typeof(Dictionary<,>).ContainsGenericParameters);
Console.WriteLine(t.GetGenericArguments()[1].Name);` },
      { lv: 'a', kind: 'write', q: 'Write a tiny "mapper" that copies every readable property of a <code>Source</code> object to the writable property with the same name and type on a new <code>Target</code> (created with <code>Activator.CreateInstance</code>). Map <code>Source { Id = 7, Name = "Kit", Secret = "x" }</code> to <code>Target { Id, Name }</code> and print <code>7 Kit</code>.', id: 'net-reflection-p4', code: String.raw`
var t = Map<Source, Target>(new Source { Id = 7, Name = "Kit", Secret = "x" });
Console.WriteLine($"{t.Id} {t.Name}");

static TOut Map<TIn, TOut>(TIn input) where TIn : notnull
{
    var output = (TOut)Activator.CreateInstance(typeof(TOut))!;
    foreach (var sp in typeof(TIn).GetProperties())
    {
        var tp = typeof(TOut).GetProperty(sp.Name);
        if (tp is { CanWrite: true } && tp.PropertyType == sp.PropertyType)
            tp.SetValue(output, sp.GetValue(input));
    }
    return output;
}

class Source { public int Id { get; set; } public string Name { get; set; } = ""; public string Secret { get; set; } = ""; }
class Target { public int Id { get; set; } public string Name { get; set; } = ""; }` },
      { lv: 'a', kind: 'predict', q: 'Inheritance and attributes. What does this print?', id: 'net-reflection-p5', code: String.raw`
using System.Reflection;

Console.WriteLine(typeof(Child).GetCustomAttribute<TagAttribute>()?.Value ?? "none");
Console.WriteLine(typeof(Child).GetCustomAttribute<TagAttribute>(inherit: false)?.Value ?? "none");
Console.WriteLine(typeof(Child).GetProperties().Length);

[AttributeUsage(AttributeTargets.Class, Inherited = true)]
class TagAttribute(string value) : Attribute { public string Value { get; } = value; }

[Tag("base")] class Parent { public int A { get; set; } }
class Child : Parent { public int B { get; set; } }` },
      { lv: 'h', kind: 'write', q: 'Find every non-abstract class in the current assembly that implements <code>IPlugin</code>, create each with <code>Activator.CreateInstance</code>, sort by <code>Name</code>, and print each <code>Name: Run()</code> result. Plugins: <code>Hello</code> returns "hi", <code>Adder</code> returns "2+2=4", and an abstract <code>BasePlugin</code> that must be skipped.', id: 'net-reflection-p6', code: String.raw`
var plugins = typeof(IPlugin).Assembly.GetTypes()
    .Where(t => t.IsClass && !t.IsAbstract && typeof(IPlugin).IsAssignableFrom(t))
    .Select(t => (IPlugin)Activator.CreateInstance(t)!)
    .OrderBy(p => p.Name);
foreach (var p in plugins) Console.WriteLine($"{p.Name}: {p.Run()}");

interface IPlugin { string Name { get; } string Run(); }
abstract class BasePlugin : IPlugin { public abstract string Name { get; } public abstract string Run(); }
class Hello : BasePlugin { public override string Name => "Hello"; public override string Run() => "hi"; }
class Adder : IPlugin { public string Name => "Adder"; public string Run() => "2+2=4"; }` },
      { lv: 'h', kind: 'think', q: 'Why is reflection a problem for trimming and Native AOT?', answer: 'The trimmer removes code it cannot prove is used. Members looked up by string name at run time are invisible to it, so they may be removed and fail at run time. AOT also cannot generate new code (for example <code>MakeGenericType</code> over a value type that was never compiled). The fixes are annotations such as <code>[DynamicallyAccessedMembers]</code> or replacing reflection with source generators.' }
    ] },

  { id: 'net-expression-trees', title: 'Expression trees: code as data',
    plain: 'When a lambda is assigned to <code>Expression&lt;Func&lt;...&gt;&gt;</code> instead of <code>Func&lt;...&gt;</code>, the compiler builds a <b>tree of objects</b> describing the code, not the code itself. You can inspect it, rewrite it, translate it (EF Core turns it into SQL), or compile it into a fast delegate.',
    think: 'A normal lambda is a cooked meal. An expression tree is the recipe card: you can read it, translate it into another language, change an ingredient, or cook it yourself.',
    body: `<ul><li><code>Expression&lt;Func&lt;int, int&gt;&gt; e = x =&gt; x * 2 + 1;</code> gives a <code>LambdaExpression</code> whose <code>Body</code> is a <code>BinaryExpression</code> (Add) with a left child (Multiply) and a right child (Constant 1).</li>
<li><code>e.Compile()</code> turns the tree into IL and a delegate. Compiling is slow (milliseconds); cache the result.</li>
<li>You can build trees by hand with the <code>Expression</code> factory methods. This is how libraries make fast property getters and setters instead of reflection.</li>
<li><code>ExpressionVisitor</code> walks and rewrites trees. <code>IQueryable</code> providers (EF Core, OData) visit the tree and translate it.</li>
<li>Not every C# feature fits in an expression tree (no statement bodies, no <code>await</code>, limited newer syntax).</li></ul>`,
    syntax: String.raw`Expression<Func<int, int>> e = x => x * 2 + 1;
var p = Expression.Parameter(typeof(int), "x");
var body = Expression.Add(Expression.Multiply(p, Expression.Constant(2)), Expression.Constant(1));
var lambda = Expression.Lambda<Func<int, int>>(body, p);
Func<int, int> f = lambda.Compile();`,
    examples: [
      { t: 'Inspect a lambda as a tree', id: 'net-expression-trees-ex1', code: String.raw`
using System.Linq.Expressions;

Expression<Func<int, int>> e = x => x * 2 + 1;
Console.WriteLine(e);
var add = (BinaryExpression)e.Body;
Console.WriteLine($"root: {add.NodeType}");
Console.WriteLine($"left: {add.Left.NodeType} ({add.Left})");
Console.WriteLine($"right: {add.Right.NodeType} ({add.Right})");
Console.WriteLine($"compiled(5) = {e.Compile()(5)}");` },
      { t: 'Build a fast property getter by hand', id: 'net-expression-trees-ex2', code: String.raw`
using System.Linq.Expressions;

var getName = MakeGetter<Person, string>("Name");
var getAge = MakeGetter<Person, int>("Age");
var p = new Person { Name = "Ana", Age = 34 };
Console.WriteLine($"{getName(p)} is {getAge(p)}");

static Func<T, TValue> MakeGetter<T, TValue>(string property)
{
    var obj = Expression.Parameter(typeof(T), "obj");
    var access = Expression.Property(obj, property);
    return Expression.Lambda<Func<T, TValue>>(access, obj).Compile();
}

class Person { public string Name { get; set; } = ""; public int Age { get; set; } }`, expect: 'After the one-time compile, calling the getter costs about the same as writing <code>p.Name</code> by hand, far less than <code>PropertyInfo.GetValue</code>.' },
      { t: 'Translate a tree into something else (a tiny SQL WHERE)', id: 'net-expression-trees-ex3', code: String.raw`
using System.Linq.Expressions;

Expression<Func<Order, bool>> filter = o => o.Amount > 100 && o.Status == "shipped";
Console.WriteLine("WHERE " + ToSql(filter.Body));

static string ToSql(Expression e) => e switch
{
    BinaryExpression b => $"({ToSql(b.Left)} {Op(b.NodeType)} {ToSql(b.Right)})",
    MemberExpression m => m.Member.Name.ToLowerInvariant(),
    ConstantExpression { Value: string s } => $"'{s}'",
    ConstantExpression c => c.Value?.ToString() ?? "NULL",
    _ => throw new NotSupportedException(e.NodeType.ToString())
};

static string Op(ExpressionType t) => t switch
{
    ExpressionType.AndAlso => "AND",
    ExpressionType.OrElse => "OR",
    ExpressionType.Equal => "=",
    ExpressionType.GreaterThan => ">",
    ExpressionType.LessThan => "<",
    _ => throw new NotSupportedException(t.ToString())
};

class Order { public decimal Amount { get; set; } public string Status { get; set; } = ""; }`, expect: 'This is the idea behind EF Core\'s LINQ provider, minus parameters, joins and thousands of edge cases.' }
    ],
    warn: ['Calling <code>Compile()</code> on every request is a classic performance bug: each call generates new IL (and dynamic methods are not cheap to collect). Compile once and cache the delegate.'],
    tips: ['<code>Expression.Lambda(...).Compile(preferInterpretation: true)</code> skips IL generation and interprets the tree: slower to run, much faster to create, and works where dynamic code is not allowed.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'net-expression-trees-p1', code: String.raw`
using System.Linq.Expressions;

Expression<Func<int, int, int>> e = (a, b) => a - b * 2;
Console.WriteLine(e.Body.NodeType);
Console.WriteLine(e.Parameters.Count);
Console.WriteLine(e.Compile()(10, 3));` },
      { lv: 'e', kind: 'think', q: 'What is the difference between <code>Func&lt;int, bool&gt; f = x =&gt; x &gt; 5;</code> and <code>Expression&lt;Func&lt;int, bool&gt;&gt; e = x =&gt; x &gt; 5;</code>?', answer: 'The first compiles to IL: a delegate you can only call. The second compiles to code that builds an object tree describing <code>x &gt; 5</code>, which you can inspect, translate (for example to SQL) or compile into a delegate later.' },
      { lv: 'i', kind: 'write', q: 'Build by hand (no lambda syntax) the expression <code>(x, y) =&gt; x * x + y</code> for ints, print the tree with <code>ToString()</code> and the result for (3, 4): <code>(x, y) =&gt; ((x * x) + y)</code> and <code>13</code>.', id: 'net-expression-trees-p2', code: String.raw`
using System.Linq.Expressions;

var x = Expression.Parameter(typeof(int), "x");
var y = Expression.Parameter(typeof(int), "y");
var body = Expression.Add(Expression.Multiply(x, x), y);
var lambda = Expression.Lambda<Func<int, int, int>>(body, x, y);
Console.WriteLine(lambda);
Console.WriteLine(lambda.Compile()(3, 4));` },
      { lv: 'i', kind: 'predict', q: 'A captured variable inside an expression tree. What does this print?', id: 'net-expression-trees-p3', code: String.raw`
using System.Linq.Expressions;

int limit = 10;
Expression<Func<int, bool>> e = n => n > limit;
var f = e.Compile();
Console.WriteLine(f(15));
limit = 20;
Console.WriteLine(f(15));
Console.WriteLine(((BinaryExpression)e.Body).Right.NodeType);` },
      { lv: 'a', kind: 'write', q: 'Write an <code>ExpressionVisitor</code> that replaces every integer constant <code>c</code> with <code>c * 10</code>. Apply it to <code>x =&gt; x + 2 * 3</code> (written as <code>x + 2 * k</code> with no constant folding: use a hand-built tree <code>Add(x, Multiply(2, 3))</code>), compile, and print the rewritten tree and the value at x = 1: <code>x =&gt; (x + (20 * 30))</code> and <code>601</code>.', id: 'net-expression-trees-p4', code: String.raw`
using System.Linq.Expressions;

var x = Expression.Parameter(typeof(int), "x");
var tree = Expression.Lambda<Func<int, int>>(
    Expression.Add(x, Expression.Multiply(Expression.Constant(2), Expression.Constant(3))), x);
var rewritten = (Expression<Func<int, int>>)new TimesTen().Visit(tree);
Console.WriteLine(rewritten);
Console.WriteLine(rewritten.Compile()(1));

class TimesTen : ExpressionVisitor
{
    protected override Expression VisitConstant(ConstantExpression node) =>
        node.Value is int i ? Expression.Constant(i * 10) : node;
}` },
      { lv: 'a', kind: 'predict', q: 'What does this print?', id: 'net-expression-trees-p5', code: String.raw`
using System.Linq.Expressions;

Expression<Func<string, bool>> e = s => s.Length > 3 && s.StartsWith("a");
var and = (BinaryExpression)e.Body;
Console.WriteLine(and.NodeType);
Console.WriteLine(and.Left);
Console.WriteLine(((MethodCallExpression)and.Right).Method.Name);
Console.WriteLine(e.Compile()("apple"));` },
      { lv: 'h', kind: 'write', q: 'Generate a setter: write <code>static Action&lt;T, TValue&gt; MakeSetter&lt;T, TValue&gt;(string prop)</code> using <code>Expression.Assign</code>, use it to set <code>Counter.Value</code> to 41 and then to its current value + 1 (read it normally), and print <code>42</code>.', id: 'net-expression-trees-p6', code: String.raw`
using System.Linq.Expressions;

var set = MakeSetter<Counter, int>("Value");
var c = new Counter();
set(c, 41);
set(c, c.Value + 1);
Console.WriteLine(c.Value);

static Action<T, TValue> MakeSetter<T, TValue>(string prop)
{
    var obj = Expression.Parameter(typeof(T), "obj");
    var value = Expression.Parameter(typeof(TValue), "value");
    var assign = Expression.Assign(Expression.Property(obj, prop), value);
    return Expression.Lambda<Action<T, TValue>>(assign, obj, value).Compile();
}

class Counter { public int Value { get; set; } }` },
      { lv: 'h', kind: 'think', q: 'Why can EF Core translate <code>Where(o =&gt; o.Amount &gt; 100)</code> into SQL, but not <code>Where(o =&gt; MyHelper(o))</code>?', answer: 'EF Core receives the lambda as an expression tree and translates the node types it knows (comparisons, member access, known methods like <code>Contains</code>). <code>MyHelper</code> appears only as an opaque method call node: EF cannot see inside its compiled IL, so it cannot turn it into SQL and throws (or evaluates on the client in old versions).' }
    ] },

  { id: 'net-source-generators', title: 'Source generators: code written at compile time',
    plain: 'A <b>source generator</b> is a compiler plug-in that reads your code during the build and adds new C# files to it. It replaces work that used to need reflection at run time with ordinary code generated at compile time.',
    think: 'Instead of a chef who reads the recipe card every time a dish is ordered (reflection), the kitchen prints a ready step-by-step sheet for each dish the night before (generation).',
    body: `<ul><li>Generators ship in NuGet packages or the SDK and run inside Roslyn. They can read syntax and semantic models, but <b>cannot change</b> your code, only add files.</li>
<li>The SDK already includes many: <code>System.Text.Json</code> (<code>JsonSerializerContext</code>), <code>[GeneratedRegex]</code>, <code>[LibraryImport]</code>, <code>[LoggerMessage]</code>, configuration binding, ASP.NET Core minimal API request delegates (RDG), options validation.</li>
<li>Benefits: faster startup (no reflection), less memory, works with trimming and Native AOT, and errors show up at compile time.</li>
<li>Write your own with <code>IIncrementalGenerator</code>: build a pipeline from <code>context.SyntaxProvider.ForAttributeWithMetadataName(...)</code> to <code>RegisterSourceOutput</code>. Incremental pipelines cache results so the IDE stays fast.</li>
<li>See generated files in Visual Studio under Dependencies → Analyzers, or set <code>&lt;EmitCompilerGeneratedFiles&gt;true&lt;/EmitCompilerGeneratedFiles&gt;</code>.</li></ul>
<p>The bench compiles each example with the compiler alone, so the SDK generators do not run here; the examples below show the generated pattern written by hand.</p>`,
    syntax: String.raw`[Generator]
public sealed class ToStringGenerator : IIncrementalGenerator
{
    public void Initialize(IncrementalGeneratorInitializationContext context)
    {
        var classes = context.SyntaxProvider.ForAttributeWithMetadataName(
            "Demo.AutoToStringAttribute",
            predicate: static (node, _) => node is ClassDeclarationSyntax,
            transform: static (ctx, _) => (INamedTypeSymbol)ctx.TargetSymbol);

        context.RegisterSourceOutput(classes, static (spc, type) =>
            spc.AddSource($"{type.Name}.ToString.g.cs", Emit(type)));
    }
}`,
    examples: [
      { t: 'Using the SDK generators in a real project', src: String.raw`using System.Text.Json.Serialization;
using System.Text.RegularExpressions;

// JSON without reflection: metadata for Order is generated at compile time
[JsonSerializable(typeof(Order))]
internal partial class AppJson : JsonSerializerContext { }
// string json = JsonSerializer.Serialize(order, AppJson.Default.Order);

internal static partial class Patterns
{
    // The regex engine code for this pattern is generated at compile time
    [GeneratedRegex(@"^\d{3}-\d{4}$")]
    internal static partial Regex Phone();
}

internal static partial class Log
{
    // A zero-allocation, pre-parsed logging method
    [LoggerMessage(Level = LogLevel.Information, Message = "Order {OrderId} shipped")]
    internal static partial void OrderShipped(ILogger logger, int orderId);
}`, label: 'Generated.cs' },
      { t: 'What a generator produces: reflection replaced by plain code', id: 'net-source-generators-ex1', code: String.raw`
// A generator for [AutoToString] would write this partial class part for you.
var o = new Order { Id = 7, Customer = "Ana", Total = 19.5m };
Console.WriteLine(o);

[AutoToString]
partial class Order
{
    public int Id { get; set; }
    public string Customer { get; set; } = "";
    public decimal Total { get; set; }
}

// ---- Order.ToString.g.cs (what the generator emits) ----
partial class Order
{
    public override string ToString() => $"Order {{ Id = {Id}, Customer = {Customer}, Total = {Total} }}";
}

[AttributeUsage(AttributeTargets.Class)]
class AutoToStringAttribute : Attribute { }`, expect: 'No reflection at run time: the property list was known when the code was compiled.' },
      { t: 'Compile-time information you already have', id: 'net-source-generators-ex2', code: String.raw`
using System.Runtime.CompilerServices;

Log("starting");
Check(2 + 2 == 5);

static void Log(string message, [CallerMemberName] string member = "", [CallerLineNumber] int line = 0) =>
    Console.WriteLine($"[{member}:{line}] {message}");

static void Check(bool condition, [CallerArgumentExpression(nameof(condition))] string expr = "")
{
    if (!condition) Console.WriteLine($"check failed: {expr}");
}`, expect: 'The compiler fills in these parameters at each call site: no stack walking at run time. <code>CallerArgumentExpression</code> is how <code>ArgumentNullException.ThrowIfNull</code> knows the argument name.' }
    ],
    warn: ['A slow or non-incremental generator runs on every keystroke in the IDE. Use <code>IIncrementalGenerator</code>, keep the pipeline\'s values equatable (records, not symbols) so caching works, and never do I/O in a generator.'],
    tips: ['When you write a generator, also write a small analyzer that reports clear diagnostics (for example "class must be partial"). It is part of the same package and makes the generator pleasant to use.'],
    practice: [
      { lv: 'e', kind: 'think', q: 'Can a source generator change code you wrote?', answer: 'No. It can only add new source files to the compilation. That is why the generated-code pattern uses <code>partial</code> classes and methods: you declare, the generator implements.' },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'net-source-generators-p1', code: String.raw`
using System.Runtime.CompilerServices;

Where();
Console.WriteLine(nameof(Console.WriteLine));
Console.WriteLine(nameof(List<int>.Count));

static void Where([CallerMemberName] string name = "") => Console.WriteLine(name);` },
      { lv: 'i', kind: 'write', q: 'Write a <code>Guard.NotEmpty(string value, [CallerArgumentExpression("value")] string expr = "")</code> that throws <code>ArgumentException($"{expr} must not be empty")</code>. Call it with <code>user.Name</code> where <code>user.Name</code> is empty, catch the exception, and print its message: <code>user.Name must not be empty</code>.', id: 'net-source-generators-p2', code: String.raw`
using System.Runtime.CompilerServices;

var user = new User { Name = "" };
try
{
    Guard.NotEmpty(user.Name);
}
catch (ArgumentException e)
{
    Console.WriteLine(e.Message);
}

static class Guard
{
    public static void NotEmpty(string value, [CallerArgumentExpression(nameof(value))] string expr = "")
    {
        if (string.IsNullOrEmpty(value)) throw new ArgumentException($"{expr} must not be empty");
    }
}

class User { public string Name { get; set; } = ""; }` },
      { lv: 'i', kind: 'predict', q: 'Partial methods with an implementation. What does this print?', id: 'net-source-generators-p3', code: String.raw`
var c = new Calculator();
Console.WriteLine(c.Twice(21));

partial class Calculator
{
    public partial int Twice(int x);           // declared by you
}

partial class Calculator
{
    public partial int Twice(int x) => x * 2;  // the "generated" part
}` },
      { lv: 'a', kind: 'write', q: 'Hand-write what an "enum to string" generator would emit: for <code>enum Color { Red, Green, Blue }</code> write a static class <code>ColorNames</code> with a switch-based <code>ToFastString(this Color c)</code> extension (no <code>Enum.ToString()</code>), and print <code>Green</code> and <code>Blue</code>.', id: 'net-source-generators-p4', code: String.raw`
Console.WriteLine(Color.Green.ToFastString());
Console.WriteLine(Color.Blue.ToFastString());

enum Color { Red, Green, Blue }

// What a generator would emit for [FastToString] on the enum
static class ColorNames
{
    public static string ToFastString(this Color c) => c switch
    {
        Color.Red => nameof(Color.Red),
        Color.Green => nameof(Color.Green),
        Color.Blue => nameof(Color.Blue),
        _ => c.ToString()
    };
}` },
      { lv: 'a', kind: 'think', q: 'Name three generators that ship with the .NET SDK and what each replaces.', answer: 'System.Text.Json <code>JsonSerializerContext</code> (replaces reflection-based serialization metadata); <code>[GeneratedRegex]</code> (replaces runtime Regex compilation); <code>[LoggerMessage]</code> (replaces string-template parsing and boxing in logging); <code>[LibraryImport]</code> (replaces runtime P/Invoke marshalling stubs); the minimal API Request Delegate Generator and configuration binder generator (replace reflection in ASP.NET Core).' },
      { lv: 'h', kind: 'write', q: 'Write what a <code>[GenerateEquality]</code> generator would emit for <code>partial class Money { public decimal Amount; public string Currency = ""; }</code>: implement <code>IEquatable&lt;Money&gt;</code>, <code>Equals(object?)</code>, <code>GetHashCode()</code> via <code>HashCode.Combine</code>, and <code>==</code>/<code>!=</code>. Print <code>new Money{Amount=5,Currency="EUR"} == new Money{Amount=5,Currency="EUR"}</code> (True) and the same with USD on the right (False).', id: 'net-source-generators-p5', code: String.raw`
Console.WriteLine(new Money { Amount = 5, Currency = "EUR" } == new Money { Amount = 5, Currency = "EUR" });
Console.WriteLine(new Money { Amount = 5, Currency = "EUR" } == new Money { Amount = 5, Currency = "USD" });

partial class Money
{
    public decimal Amount;
    public string Currency = "";
}

// ---- Money.Equality.g.cs ----
partial class Money : IEquatable<Money>
{
    public bool Equals(Money? other) => other is not null && Amount == other.Amount && Currency == other.Currency;
    public override bool Equals(object? obj) => Equals(obj as Money);
    public override int GetHashCode() => HashCode.Combine(Amount, Currency);
    public static bool operator ==(Money? a, Money? b) => a is null ? b is null : a.Equals(b);
    public static bool operator !=(Money? a, Money? b) => !(a == b);
}` },
      { lv: 'h', kind: 'think', q: 'Why must values flowing through an incremental generator pipeline be equatable, and why not pass <code>ISymbol</code> objects along?', answer: 'The incremental engine caches each step\'s output and skips later steps when the new output equals the cached one. Symbols and syntax nodes are new objects on every compilation and do not compare equal, so passing them defeats caching and the generator re-runs on every keystroke. Extract the data you need into records or value-equatable structs early.' }
    ] },

  { id: 'net-performance', title: 'Performance engineering: allocation-free code',
    plain: 'Fast .NET code mostly means <b>allocating less</b> and doing less work per item. Fewer allocations mean fewer GCs; fewer virtual calls and copies mean more inlining. Always measure before and after.',
    think: 'A courier who drives back to the depot for each parcel (allocating) wastes more time than one who loads the van once and plans the route.',
    body: `<ul><li>Measure with <b>BenchmarkDotNet</b> (<code>[MemoryDiagnoser]</code> shows bytes allocated per call) and profile real workloads with <code>dotnet-trace</code> or Visual Studio. Guessing is usually wrong.</li>
<li><code>foreach</code> over a <code>List&lt;T&gt;</code> uses a <b>struct enumerator</b>: no allocation. The same loop over <code>IEnumerable&lt;T&gt;</code> boxes the enumerator. LINQ adds iterator objects and delegate calls; fine in most code, avoid in hot loops.</li>
<li><code>string.Create</code>, <code>TryFormat</code> and span-based APIs build strings without temporary strings. <code>StringBuilder</code> with a good initial capacity helps when concatenating in loops.</li>
<li><code>SearchValues&lt;T&gt;</code> (.NET 8+) precomputes a fast vectorised search for a set of chars or bytes. <code>FrozenDictionary</code> and <code>FrozenSet</code> (.NET 8+) are slower to build and faster to read: ideal for lookup tables built once.</li>
<li><code>CollectionsMarshal.AsSpan(list)</code> and <code>CollectionsMarshal.GetValueRefOrAddDefault</code> remove copies and double lookups in hot code.</li>
<li>Seal classes that are not meant to be inherited: the JIT can then devirtualize calls on them.</li></ul>`,
    syntax: String.raw`[MemoryDiagnoser]
public class ParseBench
{
    [Benchmark(Baseline = true)] public int Split() => "1,2,3".Split(',').Sum(int.Parse);
    [Benchmark] public int Span() { /* walk a ReadOnlySpan<char> */ return 6; }
}
// dotnet run -c Release  → BenchmarkDotNet prints mean time and allocated bytes`,
    examples: [
      { t: 'The same loop, with and without a hidden allocation', id: 'net-performance-ex1', code: String.raw`
using System.Runtime.CompilerServices;

var list = new List<int> { 1, 2, 3, 4 };
SumList(list); SumEnumerable(list);   // warm up
long a = GC.GetAllocatedBytesForCurrentThread();
int s1 = SumList(list);
long b = GC.GetAllocatedBytesForCurrentThread();
int s2 = SumEnumerable(list);
long c = GC.GetAllocatedBytesForCurrentThread();
Console.WriteLine($"List<int> foreach:   {b - a} bytes");
Console.WriteLine($"IEnumerable foreach: {c - b} bytes (the boxed enumerator)");
GC.KeepAlive(s1 + s2);

[MethodImpl(MethodImplOptions.NoInlining)]
static int SumList(List<int> items) { int s = 0; foreach (var x in items) s += x; return s; }
[MethodImpl(MethodImplOptions.NoInlining)]
static int SumEnumerable(IEnumerable<int> items) { int s = 0; foreach (var x in items) s += x; return s; }` },
      { t: 'string.Create: build a string in place', id: 'net-performance-ex2', code: String.raw`
string id = FormatId(42, "EU");
Console.WriteLine(id);

static string FormatId(int number, string region) =>
    string.Create(region.Length + 7, (number, region), static (span, state) =>
    {
        state.region.AsSpan().CopyTo(span);
        span[state.region.Length] = '-';
        state.number.TryFormat(span[(state.region.Length + 1)..], out _, "D6");
    });`, expect: 'The final string is allocated once and filled directly; no intermediate strings for the region, the dash or the padded number.' },
      { t: 'SearchValues and FrozenDictionary', id: 'net-performance-ex3', code: String.raw`
using System.Buffers;
using System.Collections.Frozen;

SearchValues<char> separators = SearchValues.Create(",;| ");
string line = "red;green|blue,amber";
int first = line.AsSpan().IndexOfAny(separators);
Console.WriteLine($"first separator at {first}: '{line[first]}'");

FrozenDictionary<string, int> statusCodes = new Dictionary<string, int>
{
    ["ok"] = 200, ["created"] = 201, ["not-found"] = 404
}.ToFrozenDictionary();
Console.WriteLine($"not-found = {statusCodes["not-found"]}");
Console.WriteLine($"type: {statusCodes.GetType().BaseType!.Name}");` },
      { t: 'Update a dictionary value with one lookup', id: 'net-performance-ex4', code: String.raw`
using System.Runtime.InteropServices;

var counts = new Dictionary<string, int>();
foreach (var word in "to be or not to be".Split(' '))
{
    ref int slot = ref CollectionsMarshal.GetValueRefOrAddDefault(counts, word, out _);
    slot++;      // writes straight into the dictionary entry
}
Console.WriteLine(string.Join(", ", counts.Select(kv => $"{kv.Key}={kv.Value}")));`, expect: 'The usual <code>counts[word] = counts.GetValueOrDefault(word) + 1</code> hashes the key twice.' }
    ],
    warn: ['Micro-optimising code that is not on a hot path makes it harder to read and gains nothing. Profile first; usually a few methods account for most of the time.', 'Do not keep a <code>ref</code> from <code>CollectionsMarshal</code> or a span from <code>AsSpan(list)</code> while adding to the collection: a resize moves the storage and your ref points at the old array.'],
    tips: ['Turn on <code>&lt;TieredPGO&gt;</code> (default) and test in Release. Many "slow" results come from Debug builds or from measuring the very first call.'],
    practice: [
      { lv: 'e', kind: 'think', q: 'Why does reducing allocations make a .NET service faster even if each allocation is cheap?', answer: 'Allocation is cheap, but every allocated byte brings the next GC closer. Fewer allocations mean fewer collections, fewer pauses, fewer objects promoted to older generations, and better cache use.' },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'net-performance-p1', code: String.raw`
using System.Collections.Frozen;

var set = new[] { "a", "b", "c" }.ToFrozenSet();
Console.WriteLine(set.Contains("b"));
Console.WriteLine(set.Count);
var dict = new Dictionary<int, string> { [1] = "one" }.ToFrozenDictionary();
Console.WriteLine(dict.TryGetValue(2, out _));` },
      { lv: 'i', kind: 'write', q: 'Count words in <code>"a b a c b a"</code> using <code>CollectionsMarshal.GetValueRefOrAddDefault</code> and print entries sorted by key as <code>a=3 b=2 c=1</code>.', id: 'net-performance-p2', code: String.raw`
using System.Runtime.InteropServices;

var counts = new Dictionary<string, int>();
foreach (var w in "a b a c b a".Split(' '))
    CollectionsMarshal.GetValueRefOrAddDefault(counts, w, out _)++;
Console.WriteLine(string.Join(" ", counts.OrderBy(kv => kv.Key).Select(kv => $"{kv.Key}={kv.Value}")));` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'net-performance-p3', code: String.raw`
using System.Runtime.InteropServices;

var list = new List<int> { 1, 2, 3 };
Span<int> span = CollectionsMarshal.AsSpan(list);
span[0] = 100;
Console.WriteLine(list[0]);
Console.WriteLine(span.Length);` },
      { lv: 'a', kind: 'write', q: 'Use <code>string.Create</code> to build a string of <code>n</code> characters cycling through "ABC" (for n = 7: <code>ABCABCA</code>) without any intermediate strings, and print it.', id: 'net-performance-p4', code: String.raw`
Console.WriteLine(Cycle(7));

static string Cycle(int n) =>
    string.Create(n, 0, static (span, _) =>
    {
        for (int i = 0; i < span.Length; i++) span[i] = (char)('A' + i % 3);
    });` },
      { lv: 'a', kind: 'predict', q: 'SearchValues with bytes. What does this print?', id: 'net-performance-p5', code: String.raw`
using System.Buffers;

var crlf = SearchValues.Create("\r\n"u8);
ReadOnlySpan<byte> data = "GET / HTTP/1.1\r\nHost: x\r\n"u8;
int i = data.IndexOfAny(crlf);
Console.WriteLine(i);
Console.WriteLine(data.Slice(i).IndexOfAnyExcept(crlf) + i);` },
      { lv: 'h', kind: 'write', q: 'Write an allocation-free <code>static int SumCsv(ReadOnlySpan&lt;char&gt; s)</code> using <code>MemoryExtensions.Split</code> ranges (.NET 9+: <code>foreach (Range r in s.Split(\',\'))</code>) and <code>int.Parse(s[r])</code>. Warm it up, measure with <code>GC.GetAllocatedBytesForCurrentThread</code>, and print <code>sum: 60</code> and <code>allocated: 0</code> for <code>"10,20,30"</code>.', id: 'net-performance-p6', code: String.raw`
SumCsv("1,2");
long before = GC.GetAllocatedBytesForCurrentThread();
int sum = SumCsv("10,20,30");
long after = GC.GetAllocatedBytesForCurrentThread();
Console.WriteLine($"sum: {sum}");
Console.WriteLine($"allocated: {after - before}");

static int SumCsv(ReadOnlySpan<char> s)
{
    int total = 0;
    foreach (Range r in s.Split(',')) total += int.Parse(s[r]);
    return total;
}` },
      { lv: 'h', kind: 'think', q: 'Why can sealing a class make calls to its virtual methods faster?', answer: 'If a class is sealed, no subclass can override its methods, so when the JIT knows a variable\'s type is that class it can turn a virtual call into a direct call and inline it. Type checks such as <code>is</code> and casts to a sealed type are also cheaper (an exact type compare instead of walking the hierarchy).' }
    ] }
 ]},

 { name: 'Shipping and diagnosing', topics: [
  { id: 'net-aot-trimming', title: 'Native AOT and trimming',
    plain: '<b>Trimming</b> removes code your app never uses, so the published output is smaller. <b>Native AOT</b> goes further: it compiles the whole app to one native executable with no JIT, so it starts in milliseconds and uses less memory.',
    think: 'Trimming is packing only the clothes you will wear for the trip. AOT is cooking every meal in advance: instant to serve, but you cannot improvise a new dish on the road.',
    body: `<ul><li>Turn them on at publish time: <code>&lt;PublishTrimmed&gt;true&lt;/PublishTrimmed&gt;</code>, or <code>&lt;PublishAot&gt;true&lt;/PublishAot&gt;</code> (implies trimming). AOT output is per-platform (win-x64, linux-arm64...).</li>
<li><b>What breaks</b>: anything the compiler cannot see statically. Reflection on members found by name, <code>Assembly.LoadFrom</code>, <code>Type.GetType("...")</code>, <code>MakeGenericType</code> over value types not compiled ahead, <code>Reflection.Emit</code> and expression tree compilation (they need a JIT), and libraries that rely on these (older serializers, some DI and ORM patterns).</li>
<li><b>Annotations</b> tell the trimmer what you need: <code>[DynamicallyAccessedMembers(PublicProperties)]</code> on a <code>Type</code> parameter keeps those members; <code>[RequiresUnreferencedCode]</code> and <code>[RequiresDynamicCode]</code> mark APIs that are not safe, so callers get warnings (IL2026, IL3050).</li>
<li>Build with the analyzers on (<code>&lt;IsAotCompatible&gt;true&lt;/IsAotCompatible&gt;</code> in libraries) and treat their warnings as errors: a warning-free publish is the guarantee that it works.</li>
<li>ASP.NET Core supports AOT with minimal APIs, <code>CreateSlimBuilder</code> and source-generated JSON (<code>JsonSerializerContext</code>); MVC controllers and Razor are not AOT-compatible.</li></ul>`,
    syntax: String.raw`<PropertyGroup>
  <PublishAot>true</PublishAot>
  <InvariantGlobalization>true</InvariantGlobalization>   <!-- smaller: no ICU data -->
</PropertyGroup>
// dotnet publish -c Release -r linux-x64   → one native file, no JIT`,
    examples: [
      { t: 'Ask the runtime what it can do', id: 'net-aot-trimming-ex1', code: String.raw`
using System.Runtime.CompilerServices;

Console.WriteLine($"Dynamic code supported: {RuntimeFeature.IsDynamicCodeSupported}");
Console.WriteLine($"Dynamic code compiled:  {RuntimeFeature.IsDynamicCodeCompiled}");
// Under Native AOT both are False: Expression.Compile() falls back to an interpreter
// and Reflection.Emit throws PlatformNotSupportedException.
var e = (System.Linq.Expressions.Expression<Func<int, int>>)(x => x + 1);
Console.WriteLine($"compiled lambda: {e.Compile()(41)}");` },
      { t: 'Annotations that keep trimming safe', id: 'net-aot-trimming-ex2', code: String.raw`
using System.Diagnostics.CodeAnalysis;

Describe(typeof(Order));
Console.WriteLine(LoadByName("System.Text.StringBuilder"));

// The trimmer keeps the public properties of whatever type flows into this parameter
static void Describe([DynamicallyAccessedMembers(DynamicallyAccessedMemberTypes.PublicProperties)] Type t) =>
    Console.WriteLine($"{t.Name}: {string.Join(", ", t.GetProperties().Select(p => p.Name))}");

// Callers get warning IL2026 when publishing trimmed: they must accept the risk
[RequiresUnreferencedCode("Loads a type by name; the type may have been trimmed away.")]
static string LoadByName(string name) => Type.GetType(name)?.Name ?? "not found";

class Order { public int Id { get; set; } public decimal Total { get; set; } }`, expect: 'This build does not trim, so both work. In a trimmed publish, <code>Describe</code> keeps working because of the annotation, while <code>LoadByName</code> is flagged at build time.' },
      { t: 'An AOT-friendly ASP.NET Core app', src: String.raw`using System.Text.Json.Serialization;

var builder = WebApplication.CreateSlimBuilder(args);    // fewer features, AOT-friendly
builder.Services.ConfigureHttpJsonOptions(o =>
    o.SerializerOptions.TypeInfoResolverChain.Insert(0, AppJson.Default));

var app = builder.Build();
app.MapGet("/todos/{id}", (int id) => new Todo(id, "Write docs", false));
app.Run();

public record Todo(int Id, string Title, bool Done);

[JsonSerializable(typeof(Todo))]
internal partial class AppJson : JsonSerializerContext { }
// Csproj: <PublishAot>true</PublishAot>
// Result: ~10 MB self-contained binary, startup in tens of milliseconds`, label: 'Program.cs' }
    ],
    warn: ['Never silence trim or AOT warnings to "make the build green". Each warning is a place where the app can fail at run time with a missing member or a <code>PlatformNotSupportedException</code>, often only on some code paths.'],
    tips: ['Use AOT where startup and memory matter most: serverless functions, CLI tools, containers that scale to zero, sidecars. Long-running services often run faster with the JIT, because tier 1 + dynamic PGO optimises using real traffic.'],
    practice: [
      { lv: 'e', kind: 'think', q: 'What is the difference between trimming and Native AOT?', answer: 'Trimming removes unused IL from the app and its libraries but still runs on the JIT. Native AOT compiles everything to machine code at publish time (and trims), producing a native executable that needs no JIT and starts much faster, but cannot generate code at run time.' },
      { lv: 'e', kind: 'predict', q: 'On this bench (normal JIT), what does this print?', id: 'net-aot-trimming-p1', code: String.raw`
using System.Runtime.CompilerServices;

Console.WriteLine(RuntimeFeature.IsDynamicCodeSupported);
Console.WriteLine(RuntimeFeature.IsDynamicCodeCompiled);` },
      { lv: 'i', kind: 'write', q: 'Write <code>static string Dump&lt;[DynamicallyAccessedMembers(DynamicallyAccessedMemberTypes.PublicProperties)] T&gt;(T value)</code> that prints <code>Name=Value</code> pairs of public properties joined by "; ". Call it on <code>new Point { X = 1, Y = 2 }</code> and print <code>X=1; Y=2</code>.', id: 'net-aot-trimming-p2', code: String.raw`
using System.Diagnostics.CodeAnalysis;

Console.WriteLine(Dump(new Point { X = 1, Y = 2 }));

static string Dump<[DynamicallyAccessedMembers(DynamicallyAccessedMemberTypes.PublicProperties)] T>(T value) =>
    string.Join("; ", typeof(T).GetProperties().Select(p => $"{p.Name}={p.GetValue(value)}"));

class Point { public int X { get; set; } public int Y { get; set; } }` },
      { lv: 'i', kind: 'think', q: 'A library uses <code>Activator.CreateInstance(Type.GetType(configValue))</code>. Why does it break when trimmed, and what are two fixes?', answer: 'The trimmer cannot know which type the config string names, so that type\'s constructor may be removed and creation fails at run time. Fixes: replace the string lookup with a static registration (a dictionary of factories or DI registration the trimmer can see), or annotate and root the types explicitly (<code>[DynamicDependency]</code>, a <code>TrimmerRootDescriptor</code>), or use a source generator.' },
      { lv: 'a', kind: 'write', q: 'Replace a reflection-based factory with a trim-safe one: a static <code>Dictionary&lt;string, Func&lt;IShape&gt;&gt;</code> registry with "circle" and "square", a <code>Create(string kind)</code> that throws <code>ArgumentException</code> for unknown kinds, and print the areas of a circle (r = 1, print <code>F2</code>: <code>3.14</code>) and a square (side 2: <code>4.00</code>), then the error message for "hexagon": <code>unknown shape: hexagon</code>.', id: 'net-aot-trimming-p3', code: String.raw`
foreach (var kind in new[] { "circle", "square", "hexagon" })
{
    try { Console.WriteLine(Shapes.Create(kind).Area().ToString("F2")); }
    catch (ArgumentException e) { Console.WriteLine(e.Message); }
}

interface IShape { double Area(); }
sealed class Circle : IShape { public double Area() => Math.PI; }
sealed class Square : IShape { public double Area() => 4; }

static class Shapes
{
    private static readonly Dictionary<string, Func<IShape>> Registry = new()
    {
        ["circle"] = () => new Circle(),
        ["square"] = () => new Square(),
    };
    public static IShape Create(string kind) =>
        Registry.TryGetValue(kind, out var make) ? make() : throw new ArgumentException($"unknown shape: {kind}");
}` },
      { lv: 'a', kind: 'predict', q: 'Feature switches are read from AppContext. What does this print?', id: 'net-aot-trimming-p4', code: String.raw`
AppContext.SetSwitch("MyApp.UseFastPath", true);
Console.WriteLine(AppContext.TryGetSwitch("MyApp.UseFastPath", out bool on) && on);
Console.WriteLine(AppContext.TryGetSwitch("MyApp.Missing", out _));
Console.WriteLine(AppContext.TryGetSwitch("System.Globalization.Invariant", out bool inv) ? inv.ToString() : "not set");` },
      { lv: 'h', kind: 'write', q: 'Mark a method <code>[RequiresDynamicCode("uses MakeGenericType")]</code> that builds <code>List&lt;T&gt;</code> for a runtime type, check <code>RuntimeFeature.IsDynamicCodeSupported</code> before calling it, and fall back to <code>List&lt;object&gt;</code> otherwise. Call it for <code>typeof(int)</code> and print the created type\'s name: <code>List`1[Int32]</code> (format as <code>Name[Arg]</code>).', id: 'net-aot-trimming-p5', code: String.raw`
using System.Diagnostics.CodeAnalysis;
using System.Runtime.CompilerServices;

object list = RuntimeFeature.IsDynamicCodeSupported ? MakeList(typeof(int)) : new List<object>();
var t = list.GetType();
Console.WriteLine($"{t.Name}[{t.GetGenericArguments()[0].Name}]");

[RequiresDynamicCode("uses MakeGenericType")]
static object MakeList(Type item) => Activator.CreateInstance(typeof(List<>).MakeGenericType(item))!;` },
      { lv: 'h', kind: 'think', q: 'Why might a long-running web API be faster on the JIT than under Native AOT, even though AOT starts faster?', answer: 'The JIT recompiles hot methods at tier 1 using dynamic PGO data from real traffic: it devirtualizes common interface calls, inlines across assemblies, and lays out hot paths. AOT compiles once without run-time profiles (static PGO can help but is not the default), so steady-state throughput can be lower. AOT wins on startup, memory and deployment size.' }
    ] },

  { id: 'net-diagnostics', title: 'Diagnostics: metrics, tracing and production tools',
    plain: 'In production you cannot attach a debugger. .NET gives you <b>metrics</b> (numbers over time), <b>traces</b> (timed operations across services) and <b>dumps</b> (a snapshot of memory) that the <code>dotnet-*</code> tools and OpenTelemetry can collect.',
    think: 'Metrics are the car\'s dashboard, traces are the trip log with times for each stop, and a dump is a photo of the engine at the moment it broke.',
    body: `<ul><li><b>Metrics</b>: <code>System.Diagnostics.Metrics.Meter</code> creates counters and histograms. The runtime and ASP.NET Core publish built-in ones (GC heap size, thread-pool queue, request duration). Watch them live with <code>dotnet-counters monitor -p &lt;pid&gt;</code> or export via OpenTelemetry.</li>
<li><b>Tracing</b>: <code>ActivitySource</code> and <code>Activity</code> are .NET\'s OpenTelemetry spans. ASP.NET Core and HttpClient create them automatically, and the trace id flows across services in the <code>traceparent</code> header.</li>
<li><b>Logging</b>: <code>ILogger</code> with structured parameters (<code>"Order {OrderId} shipped"</code>), not string concatenation.</li>
<li><b>dotnet-trace</b> records CPU samples and runtime events for a time window; open the result in Visual Studio, PerfView or speedscope.</li>
<li><b>dotnet-dump collect</b> writes a memory dump; <code>dotnet-dump analyze</code> with <code>dumpheap -stat</code>, <code>gcroot &lt;address&gt;</code> finds what keeps objects alive: the core of leak hunting.</li>
<li><b>dotnet-gcdump</b> is a smaller heap-only snapshot, good for comparing two moments to see what grew.</li></ul>
<div class="tbl-wrap"><table class="t"><tr><th>Problem</th><th>First tool</th></tr>
<tr><td>High CPU</td><td>dotnet-counters (CPU), then dotnet-trace</td></tr>
<tr><td>Memory keeps growing</td><td>dotnet-counters (GC heap), two dotnet-gcdump files, then dotnet-dump gcroot</td></tr>
<tr><td>Slow requests, CPU idle</td><td>thread-pool queue length in dotnet-counters (starvation), traces</td></tr>
<tr><td>Hang or deadlock</td><td>dotnet-dump, then <code>clrstack -all</code></td></tr>
<tr><td>Crash</td><td>a dump on crash (<code>DOTNET_DbgEnableMiniDump=1</code>)</td></tr></table></div>`,
    syntax: String.raw`static readonly Meter Meter = new("Shop.Orders");
static readonly Counter<int> Placed = Meter.CreateCounter<int>("orders.placed");
Placed.Add(1, new KeyValuePair<string, object?>("region", "eu"));

static readonly ActivitySource Source = new("Shop.Orders");
using var activity = Source.StartActivity("PlaceOrder");
activity?.SetTag("order.id", 42);`,
    examples: [
      { t: 'A custom metric and a listener that reads it', id: 'net-diagnostics-ex1', code: String.raw`
using System.Diagnostics.Metrics;

using var meter = new Meter("Shop.Orders");
var placed = meter.CreateCounter<int>("orders.placed");
var totals = new Dictionary<string, int>();

using var listener = new MeterListener();
listener.InstrumentPublished = (instrument, l) =>
{
    if (instrument.Meter.Name == "Shop.Orders") l.EnableMeasurementEvents(instrument);
};
listener.SetMeasurementEventCallback<int>((instrument, value, tags, state) =>
{
    string region = tags.ToArray().FirstOrDefault(t => t.Key == "region").Value as string ?? "?";
    totals[region] = totals.GetValueOrDefault(region) + value;
});
listener.Start();

placed.Add(1, new KeyValuePair<string, object?>("region", "eu"));
placed.Add(2, new KeyValuePair<string, object?>("region", "us"));
placed.Add(1, new KeyValuePair<string, object?>("region", "eu"));
foreach (var (region, count) in totals.OrderBy(kv => kv.Key)) Console.WriteLine($"{region}: {count}");`, expect: 'dotnet-counters and OpenTelemetry exporters are just more sophisticated listeners on the same <code>Meter</code>.' },
      { t: 'Tracing with ActivitySource: parent and child spans', id: 'net-diagnostics-ex2', code: String.raw`
using System.Diagnostics;

var source = new ActivitySource("Shop.Checkout");
var finished = new List<string>();
ActivitySource.AddActivityListener(new ActivityListener
{
    ShouldListenTo = s => s.Name == "Shop.Checkout",
    Sample = (ref ActivityCreationOptions<ActivityContext> _) => ActivitySamplingResult.AllData,
    ActivityStopped = a => finished.Add($"{a.DisplayName} (parent: {a.Parent?.DisplayName ?? "none"}, items: {a.GetTagItem("items") ?? "-"})")
});

using (var checkout = source.StartActivity("Checkout"))
{
    checkout?.SetTag("items", 3);
    using (source.StartActivity("ReserveStock")) { }
    using (source.StartActivity("ChargeCard")) { }
}
finished.ForEach(Console.WriteLine);`, expect: 'Children stop before their parent. In a real system each would also carry the same <code>TraceId</code>, and an exporter would send them to Jaeger, Zipkin or Application Insights.' },
      { t: 'An EventSource: the runtime\'s own event channel', id: 'net-diagnostics-ex3', code: String.raw`
using System.Diagnostics.Tracing;

using var listener = new Printer();
ShopEvents.Log.OrderPlaced(42, 19.99);
ShopEvents.Log.OrderPlaced(43, 5.00);

[EventSource(Name = "Shop-Events")]
sealed class ShopEvents : EventSource
{
    public static readonly ShopEvents Log = new();
    [Event(1, Level = EventLevel.Informational)]
    public void OrderPlaced(int orderId, double amount) => WriteEvent(1, orderId, amount);
}

sealed class Printer : EventListener
{
    protected override void OnEventSourceCreated(EventSource source)
    {
        if (source.Name == "Shop-Events") EnableEvents(source, EventLevel.Informational);
    }
    protected override void OnEventWritten(EventWrittenEventArgs e) =>
        Console.WriteLine($"{e.EventName}: {string.Join(", ", e.PayloadNames!.Zip(e.Payload!, (n, v) => $"{n}={v}"))}");
}` },
      { t: 'The production toolbox', src: String.raw`dotnet tool install -g dotnet-counters
dotnet tool install -g dotnet-trace
dotnet tool install -g dotnet-dump
dotnet tool install -g dotnet-gcdump

dotnet-counters monitor -p 1234 --counters System.Runtime,Microsoft.AspNetCore.Hosting
dotnet-trace collect -p 1234 --duration 00:00:30          # CPU samples + runtime events
dotnet-gcdump collect -p 1234                            # heap snapshot (compare two)
dotnet-dump collect -p 1234                              # full dump
dotnet-dump analyze core_20261118.dmp
> dumpheap -stat                                         # which types use the most memory
> dumpheap -mt <MethodTable> ; gcroot <address>         # who keeps this object alive?
> clrstack -all                                          # every thread's managed stack`, label: 'terminal' }
    ],
    warn: ['Do not log or tag high-cardinality values (user ids, full URLs with ids) as metric dimensions. Every distinct value creates a new time series and can overwhelm the metrics backend.'],
    tips: ['Add OpenTelemetry once (<code>builder.Services.AddOpenTelemetry().WithMetrics(...).WithTracing(...)</code>, NuGet packages) and you get runtime, ASP.NET Core and HttpClient telemetry for free, plus your own Meters and ActivitySources.'],
    practice: [
      { lv: 'e', kind: 'think', q: 'Memory of a service grows slowly for days. Which tools would you use, in order?', answer: '<code>dotnet-counters</code> to confirm the GC heap (not native memory) is growing; two <code>dotnet-gcdump</code> snapshots some hours apart to see which types grew; then <code>dotnet-dump</code> with <code>gcroot</code> on a few of those objects to find what keeps them alive (often a static cache or event subscription).' },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'net-diagnostics-p1', code: String.raw`
using System.Diagnostics;

var source = new ActivitySource("Demo");
using (var a = source.StartActivity("Work"))
{
    Console.WriteLine(a is null);
}
Console.WriteLine(source.HasListeners());` },
      { lv: 'i', kind: 'write', q: 'Create a <code>Meter("Cache")</code> with a counter <code>cache.hits</code> and a counter <code>cache.misses</code>. Use a <code>MeterListener</code> to sum each by instrument name. Record hits 3 times and misses once, then print <code>cache.hits=3</code> and <code>cache.misses=1</code> (sorted by name).', id: 'net-diagnostics-p2', code: String.raw`
using System.Diagnostics.Metrics;

using var meter = new Meter("Cache");
var hits = meter.CreateCounter<long>("cache.hits");
var misses = meter.CreateCounter<long>("cache.misses");
var sums = new Dictionary<string, long>();
using var listener = new MeterListener
{
    InstrumentPublished = (i, l) => { if (i.Meter.Name == "Cache") l.EnableMeasurementEvents(i); }
};
listener.SetMeasurementEventCallback<long>((i, v, _, _) => sums[i.Name] = sums.GetValueOrDefault(i.Name) + v);
listener.Start();
hits.Add(1); hits.Add(1); hits.Add(1);
misses.Add(1);
foreach (var kv in sums.OrderBy(kv => kv.Key)) Console.WriteLine($"{kv.Key}={kv.Value}");` },
      { lv: 'i', kind: 'predict', q: 'Child activities share the parent\'s trace. What does this print?', id: 'net-diagnostics-p3', code: String.raw`
using System.Diagnostics;

var src = new ActivitySource("T");
ActivitySource.AddActivityListener(new ActivityListener
{
    ShouldListenTo = _ => true,
    Sample = (ref ActivityCreationOptions<ActivityContext> _) => ActivitySamplingResult.AllData
});
using var parent = src.StartActivity("parent")!;
using var child = src.StartActivity("child")!;
Console.WriteLine(child.Parent == parent);
Console.WriteLine(child.TraceId == parent.TraceId);
Console.WriteLine(child.SpanId == parent.SpanId);` },
      { lv: 'a', kind: 'write', q: 'Record a histogram <code>request.duration.ms</code> with values 12, 30, 7 and 51 through a <code>MeterListener</code> that keeps every value, then print the count, the max and the average: <code>count=4 max=51 avg=25</code>.', id: 'net-diagnostics-p4', code: String.raw`
using System.Diagnostics.Metrics;

using var meter = new Meter("Web");
var duration = meter.CreateHistogram<int>("request.duration.ms");
var values = new List<int>();
using var listener = new MeterListener
{
    InstrumentPublished = (i, l) => { if (i.Meter.Name == "Web") l.EnableMeasurementEvents(i); }
};
listener.SetMeasurementEventCallback<int>((_, v, _, _) => values.Add(v));
listener.Start();
foreach (var ms in new[] { 12, 30, 7, 51 }) duration.Record(ms);
Console.WriteLine($"count={values.Count} max={values.Max()} avg={values.Average()}");` },
      { lv: 'a', kind: 'think', q: 'Why does ASP.NET Core use <code>Activity</code> instead of its own tracing type?', answer: '<code>System.Diagnostics.Activity</code> is the BCL\'s implementation of the W3C Trace Context and OpenTelemetry span model. Using it means every library (HttpClient, ASP.NET Core, Azure SDKs, your code) shares one current-span concept, trace ids flow automatically through <code>traceparent</code>, and any OpenTelemetry exporter can collect them without adapters.' },
      { lv: 'h', kind: 'write', q: 'Write an <code>EventSource</code> named "Queue-Events" with an event <code>Enqueued(string item, int depth)</code> and an <code>EventListener</code> that records "item@depth" strings. Enqueue "a" (depth 1) and "b" (depth 2) and print <code>a@1, b@2</code>.', id: 'net-diagnostics-p5', code: String.raw`
using System.Diagnostics.Tracing;

using var listener = new Recorder();
QueueEvents.Log.Enqueued("a", 1);
QueueEvents.Log.Enqueued("b", 2);
Console.WriteLine(string.Join(", ", listener.Seen));

[EventSource(Name = "Queue-Events")]
sealed class QueueEvents : EventSource
{
    public static readonly QueueEvents Log = new();
    [Event(1)] public void Enqueued(string item, int depth) => WriteEvent(1, item, depth);
}

sealed class Recorder : EventListener
{
    public List<string> Seen { get; } = new();
    protected override void OnEventSourceCreated(EventSource s)
    {
        if (s.Name == "Queue-Events") EnableEvents(s, EventLevel.Verbose);
    }
    protected override void OnEventWritten(EventWrittenEventArgs e) => Seen.Add($"{e.Payload![0]}@{e.Payload[1]}");
}` },
      { lv: 'h', kind: 'think', q: 'Requests get slow every few minutes, CPU is low, and <code>dotnet-counters</code> shows ThreadPool Queue Length jumping to hundreds while Thread Count rises by one per second. What is the likely cause and how do you prove it?', answer: 'Thread-pool starvation from blocking calls (sync-over-async: <code>.Result</code>, <code>.Wait()</code>, synchronous I/O or locks) on pool threads. Prove it with <code>dotnet-dump collect</code> during an episode and <code>clrstack -all</code>, or a <code>dotnet-trace</code>: many threads will be parked in <code>Task.Wait</code>/<code>Monitor.Enter</code> under your code. Fix the blocking calls by going async end to end.' }
    ] }
 ]},
 { name: 'Review', topics: [
  { id: 'net-bugs', title: 'Spot the bug: senior .NET edition',
    plain: 'These bugs pass code review, pass tests on a laptop, and fail in production under load or after hours of uptime. Each one teaches a piece of the runtime.',
    body: '<p>Open each bug, read the code, and decide what goes wrong before you look at the answer.</p>',
    bugs: [
      { t: 'The struct that never changes', id: 'net-bugs-bug1', code: String.raw`
var c = new Cart();
c.AddItem();
c.AddItem();
Console.WriteLine($"items: {c.Count}");

class Cart
{
    private readonly Counter _items = new();
    public void AddItem() => _items.Increment();
    public int Count => _items.Value;
}

struct Counter
{
    public int Value;
    public void Increment() => Value++;
}`, a: 'A <code>readonly</code> field of a mutable struct type: every call to <code>Increment</code> runs on a <b>defensive copy</b>, so the field never changes and the count stays 0. Make the field non-readonly, make <code>Counter</code> a class, or make it a <code>readonly struct</code> so mutation is impossible.' },
      { t: 'Closures in a for loop', id: 'net-bugs-bug2', code: String.raw`
var actions = new List<Action>();
for (int i = 0; i < 3; i++)
    actions.Add(() => Console.Write(i + " "));
foreach (var a in actions) a();
Console.WriteLine();`, a: 'All three lambdas capture the <b>same</b> variable <code>i</code>, which is 3 after the loop, so it prints <code>3 3 3</code>. <code>foreach</code> gives a fresh variable per iteration (since C# 5) but <code>for</code> does not. Copy it: <code>int copy = i;</code> and capture <code>copy</code>.' },
      { t: 'Locking on a string', id: 'net-bugs-bug3', code: String.raw`
Console.WriteLine(ReferenceEquals(Billing.Gate, Shipping.Gate));

static class Billing  { public static readonly object Gate = "lock"; }
static class Shipping { public static readonly object Gate = "lock"; }`, a: 'String literals are <b>interned</b>: both fields hold the very same object, so two unrelated subsystems that <code>lock</code> on "their" gate actually share one lock and can block or deadlock each other. The same problem comes from <code>lock (this)</code> or <code>lock (typeof(X))</code>, which outside code can also lock. Lock on a private <code>readonly object _gate = new()</code> or <code>Lock</code>.' },
      { t: 'Changing a list while iterating it', id: 'net-bugs-bug4', code: String.raw`
var orders = new List<int> { 5, 0, 7, 0 };
try
{
    foreach (var o in orders)
        if (o == 0) orders.Remove(o);
}
catch (InvalidOperationException e)
{
    Console.WriteLine(e.Message);
}`, a: '<code>List&lt;T&gt;</code>\'s enumerator checks a version number and throws as soon as the list changes under it. Use <code>orders.RemoveAll(o =&gt; o == 0)</code>, iterate a copy, or loop backwards with an index.' },
      { t: 'The finalizer that brings an object back', id: 'net-bugs-bug5', code: String.raw`
using System.Runtime.CompilerServices;

Create();
GC.Collect();
GC.WaitForPendingFinalizers();
Console.WriteLine($"resurrected: {Zombie.Last is not null}, disposed state: {Zombie.Last?.Closed}");

[MethodImpl(MethodImplOptions.NoInlining)]
static void Create() => _ = new Zombie();

class Zombie
{
    public static Zombie? Last;
    public bool Closed;
    ~Zombie()
    {
        Closed = true;     // "cleaned up"...
        Last = this;       // ...and stored somewhere reachable again
    }
}`, a: 'The finalizer stores <code>this</code> in a static field, so the object becomes reachable again after its cleanup ran: <b>resurrection</b>. Code can now use an object whose resources are released, and its finalizer will not run again. Finalizers must never publish <code>this</code>; prefer <code>SafeHandle</code> over writing finalizers at all.' },
      { t: 'async void', src: String.raw`button.Click += async (s, e) => await SaveAsync();   // fine: event handler

public async void Refresh()          // called from normal code
{
    var data = await LoadAsync();     // if this throws...
    Render(data);
}

try { Refresh(); }                   // ...this catch never sees it:
catch (Exception ex) { Log(ex); }    // the exception is raised on the
                                     // SynchronizationContext / thread pool
                                     // and crashes the process.`, a: 'An <code>async void</code> method cannot be awaited, so callers cannot know when it finishes, and its exceptions bypass their try/catch and take down the process (or are lost). Return <code>Task</code> and await it. Keep <code>async void</code> only for event handlers, and catch everything inside them.' },
      { t: 'A static event that leaks pages', src: String.raw`public static class AppEvents
{
    public static event Action? ThemeChanged;
}

public class ReportPage
{
    public ReportPage() => AppEvents.ThemeChanged += Redraw;   // never removed
    private void Redraw() { /* uses a 50 MB chart */ }
}
// Every ReportPage ever opened stays alive forever: the static event's
// delegate list holds a reference to each page.`, a: 'The static event keeps a strong reference to each subscriber, so pages are never collected: memory grows with every page opened. Unsubscribe in <code>Dispose</code>/close, use a weak event pattern, or scope the event to an object with the same lifetime as the subscribers. <code>dotnet-dump gcroot</code> on a leaked page shows the static event as the root.' }
    ],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'net-bugs-p1', code: String.raw`
var funcs = new List<Func<int>>();
foreach (var n in new[] { 1, 2, 3 }) funcs.Add(() => n * 10);
for (int i = 0; i < 3; i++) funcs.Add(() => i);
Console.WriteLine(string.Join(" ", funcs.Select(f => f())));` },
      { lv: 'e', kind: 'think', q: 'Why is <code>lock (this)</code> discouraged?', answer: 'Any code that has a reference to the object can also lock on it, so outside code can block your methods or create deadlocks you cannot see. Use a private lock object that only your class can reach.' },
      { lv: 'i', kind: 'write', q: 'Fix the defensive-copy bug: the class <code>Meter</code> holds <code>private readonly Tally _t;</code> where <code>Tally</code> is a mutable struct with <code>Add()</code>. Change the design (make <code>Tally</code> a class) so that calling <code>Hit()</code> three times prints <code>3</code>.', id: 'net-bugs-p2', code: String.raw`
var m = new Meter();
m.Hit(); m.Hit(); m.Hit();
Console.WriteLine(m.Count);

class Meter
{
    private readonly Tally _t = new();
    public void Hit() => _t.Add();
    public int Count => _t.Value;
}

class Tally
{
    public int Value { get; private set; }
    public void Add() => Value++;
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'net-bugs-p3', code: String.raw`
string a = "gate";
string b = string.Concat("ga", "te");
string c = string.Intern(b);
Console.WriteLine(ReferenceEquals(a, b));
Console.WriteLine(ReferenceEquals(a, c));
Console.WriteLine(a == b);` },
      { lv: 'a', kind: 'write', q: 'Remove all negative numbers from <code>new List&lt;int&gt; { 3, -1, 4, -1, 5 }</code> safely while counting how many were removed, without iterating and removing at the same time. Print <code>removed 2: 3 4 5</code>.', id: 'net-bugs-p4', code: String.raw`
var nums = new List<int> { 3, -1, 4, -1, 5 };
int removed = nums.RemoveAll(n => n < 0);
Console.WriteLine($"removed {removed}: {string.Join(" ", nums)}");` },
      { lv: 'a', kind: 'predict', q: 'A struct in a list. What does this print?', id: 'net-bugs-p5', code: String.raw`
var points = new List<P> { new P { X = 1 } };
var copy = points[0];
copy.X = 5;
Console.WriteLine(points[0].X);
var arr = new[] { new P { X = 1 } };
arr[0].X = 5;
Console.WriteLine(arr[0].X);

struct P { public int X; }` },
      { lv: 'a', kind: 'write', q: 'The list indexer returns a copy, so <code>points[0].X = 5</code> does not compile for a struct. Use <code>CollectionsMarshal.AsSpan</code> to change the struct in place and print <code>5</code>.', id: 'net-bugs-p6', code: String.raw`
using System.Runtime.InteropServices;

var points = new List<P> { new P { X = 1 } };
CollectionsMarshal.AsSpan(points)[0].X = 5;
Console.WriteLine(points[0].X);

struct P { public int X; }` },
      { lv: 'h', kind: 'write', q: 'Show the static-event leak and its fix: a <code>Page</code> subscribes to a static <code>Action? Changed</code> in its constructor and implements <code>IDisposable</code> to unsubscribe. Create a page in a non-inlined method, keep a <code>WeakReference</code>, and check after <code>GC.Collect()</code> in a non-inlined helper. Print <code>without dispose: True</code>; then repeat with <code>Dispose()</code> called and print <code>with dispose: False</code>.', id: 'net-bugs-p7', code: String.raw`
using System.Runtime.CompilerServices;

var leaked = Open(dispose: false);
GC.Collect();
Console.WriteLine($"without dispose: {Alive(leaked)}");
Bus.Changed = null;   // clean up the first page before the second test
var closed = Open(dispose: true);
GC.Collect();
Console.WriteLine($"with dispose: {Alive(closed)}");

[MethodImpl(MethodImplOptions.NoInlining)]
static WeakReference Open(bool dispose)
{
    var page = new Page();
    if (dispose) page.Dispose();
    return new WeakReference(page);
}

[MethodImpl(MethodImplOptions.NoInlining)]
static bool Alive(WeakReference w) => w.IsAlive;

static class Bus { public static Action? Changed; }

class Page : IDisposable
{
    public Page() => Bus.Changed += Redraw;
    private void Redraw() { }
    public void Dispose() => Bus.Changed -= Redraw;
}` },
      { lv: 'h', kind: 'think', q: 'A team replaced <code>class Money</code> with <code>struct Money</code> "for performance" and now sees more allocations. How can a struct allocate more than a class?', answer: 'If the struct is used through interfaces (<code>IComparable</code>, <code>IEquatable</code> without a matching overload), stored as <code>object</code>, used as a dictionary key without <code>IEquatable&lt;Money&gt;</code>/<code>GetHashCode</code>, or passed to <code>params object[]</code>, every such use <b>boxes</b> a new copy on the heap. A class would have been allocated once and shared. Implement <code>IEquatable&lt;T&gt;</code>, use generic APIs, or make it a <code>readonly record struct</code>.' }
    ] },

  { id: 'net-cheat', title: 'Cheat sheet: .NET internals',
    plain: 'The numbers and choices senior .NET engineers keep in their heads.',
    body: `<h2>Sizes on x64</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Thing</th><th>Bytes</th></tr>
<tr><td>Object header + method table pointer</td><td>16</td></tr>
<tr><td>Smallest object (<code>new object()</code>)</td><td>24</td></tr>
<tr><td>Reference, <code>nint</code>, <code>long</code>, <code>double</code></td><td>8</td></tr>
<tr><td>Boxed <code>int</code></td><td>24</td></tr>
<tr><td><code>Span&lt;T&gt;</code> / <code>Memory&lt;T&gt;</code></td><td>16 / 16</td></tr>
<tr><td><code>decimal</code>, <code>Guid</code></td><td>16</td></tr>
<tr><td>Large Object Heap threshold</td><td>85,000</td></tr>
<tr><td>Empty string / empty array</td><td>24 / 24</td></tr></table></div>
<h2>GC generations</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Area</th><th>Holds</th><th>Collected</th></tr>
<tr><td>Gen 0</td><td>New objects</td><td>Very often, very fast</td></tr>
<tr><td>Gen 1</td><td>Survived one GC</td><td>Often; a buffer between 0 and 2</td></tr>
<tr><td>Gen 2</td><td>Long-lived objects</td><td>Rarely; full GC, can be background</td></tr>
<tr><td>LOH</td><td>Objects &ge; 85,000 bytes</td><td>With gen 2; not compacted by default</td></tr>
<tr><td>POH</td><td>Pinned arrays (<code>GC.AllocateArray(pinned: true)</code>)</td><td>With gen 2; never moved</td></tr></table></div>
<h2>Array, Span or Memory?</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Use</th><th>When</th></tr>
<tr><td><code>T[]</code></td><td>You own the data and need to store it</td></tr>
<tr><td><code>Span&lt;T&gt;</code> / <code>ReadOnlySpan&lt;T&gt;</code></td><td>Synchronous work on a slice of anything (array, string, stack, native)</td></tr>
<tr><td><code>Memory&lt;T&gt;</code></td><td>A slice that must be stored or used across <code>await</code></td></tr>
<tr><td><code>ArrayPool&lt;T&gt;</code></td><td>Temporary buffers, especially large ones</td></tr></table></div>
<h2>Which tool for which problem</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Symptom</th><th>Tool</th></tr>
<tr><td>Is it slow? By how much?</td><td>BenchmarkDotNet (with <code>[MemoryDiagnoser]</code>)</td></tr>
<tr><td>Live health of a process</td><td><code>dotnet-counters</code></td></tr>
<tr><td>Where does CPU time go</td><td><code>dotnet-trace</code>, Visual Studio profiler, PerfView</td></tr>
<tr><td>What fills the heap / who keeps it alive</td><td><code>dotnet-gcdump</code>, <code>dotnet-dump</code> + <code>gcroot</code></td></tr>
<tr><td>Hang or deadlock</td><td><code>dotnet-dump</code> + <code>clrstack -all</code></td></tr>
<tr><td>What did the JIT generate</td><td><code>DOTNET_JitDisasm</code>, sharplab.io</td></tr></table></div>
<h2>Async rules</h2>
<ul><li>Async all the way down; never <code>.Result</code>/<code>.Wait()</code> on hot paths.</li>
<li><code>ConfigureAwait(false)</code> in libraries; irrelevant in ASP.NET Core apps.</li>
<li>Await a <code>ValueTask</code> exactly once.</li>
<li><code>async void</code> only for event handlers.</li>
<li>Pass <code>CancellationToken</code> through every async API.</li></ul>`,
    examples: [
      { t: 'Check the numbers yourself', id: 'net-cheat-ex1', code: String.raw`
using System.Runtime.CompilerServices;

Console.WriteLine($"Span<int>:   {Unsafe.SizeOf<Span<int>>()}");
Console.WriteLine($"Memory<int>: {Unsafe.SizeOf<Memory<int>>()}");
Console.WriteLine($"decimal:     {sizeof(decimal)}");
Console.WriteLine($"Guid:        {Unsafe.SizeOf<Guid>()}");
Console.WriteLine($"byte[85000] gen: {GC.GetGeneration(new byte[85_000])}");
Console.WriteLine($"pinned array gen: {GC.GetGeneration(GC.AllocateArray<byte>(16, pinned: true))}");` }
    ],
    practice: [
      { lv: 'e', kind: 'think', q: 'Which collection type should a synchronous parser take as input so it works on arrays, strings and stack buffers without copying?', answer: '<code>ReadOnlySpan&lt;T&gt;</code> (<code>ReadOnlySpan&lt;char&gt;</code> for text, <code>ReadOnlySpan&lt;byte&gt;</code> for bytes).' },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'net-cheat-p1', code: String.raw`
object boxed = 1;
Console.WriteLine(GC.GetGeneration(boxed));
Console.WriteLine(GC.GetGeneration(new int[30_000]));
Console.WriteLine(GC.GetGeneration(new int[10_000]));
GC.KeepAlive(boxed);` },
      { lv: 'a', kind: 'write', q: 'Print a table of <code>Unsafe.SizeOf</code> for <code>bool, char, int, long, decimal, Guid, DateTime, TimeSpan</code> as <code>Name: N</code> lines, using a helper generic method.', id: 'net-cheat-p2', code: String.raw`
using System.Runtime.CompilerServices;

Show<bool>(); Show<char>(); Show<int>(); Show<long>();
Show<decimal>(); Show<Guid>(); Show<DateTime>(); Show<TimeSpan>();

static void Show<T>() => Console.WriteLine($"{typeof(T).Name}: {Unsafe.SizeOf<T>()}");` },
      { lv: 'h', kind: 'think', q: 'A request handler is slow only under load, CPU is at 20%, and the GC heap is stable. Which two numbers in <code>dotnet-counters</code> would you look at first, and what would they tell you?', answer: 'ThreadPool Queue Length and ThreadPool Thread Count. A long queue with a slowly growing thread count means starvation from blocking calls; a short queue points elsewhere (a slow downstream dependency or lock contention, visible as Monitor Lock Contention Count or in traces).' }
    ] }
 ]}
]};
