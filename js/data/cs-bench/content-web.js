/* ASP.NET Core track. Every runnable example starts a real app on a free port,
   calls it with HttpClient, prints what came back and stops. */
const CS_WEB = { id: 'web', name: 'ASP.NET Core', level: 'Web', parts: [
{ name: 'Foundations', topics: [
  { id: 'web-start', title: 'What ASP.NET Core is, and how these examples run',
    plain: 'ASP.NET Core is the .NET framework for building web apps and HTTP APIs. A small web server called <b>Kestrel</b> listens for requests, a <b>pipeline</b> of middleware handles each one, and an <b>endpoint</b> (your code) produces the response.',
    think: 'Think of a restaurant. Kestrel is the front door, middleware are the staff each order passes (host, cashier, kitchen checker), and the endpoint is the chef who cooks the dish you ordered.',
    syntax: String.raw`var builder = WebApplication.CreateBuilder(args);   // 1. configure services
var app = builder.Build();                          // 2. build the app
app.MapGet("/", () => "Hello");                     // 3. map endpoints (and middleware)
app.Run();                                          // 4. listen for requests`,
    body: `<p>A request travels like this: the client sends <code>GET /hello</code> → Kestrel parses it into an <code>HttpContext</code> → each middleware may look at it, change it or answer early → routing picks the matching endpoint → your code returns a value → it is written back as the response.</p>
<h2>How the examples on this page run</h2>
<p>A normal app ends with <code>app.Run()</code> and waits for a browser or another program. That would wait forever here, so every example does the client side too:</p>
<ul><li><code>builder.WebHost.UseUrls("http://127.0.0.1:0")</code> asks for any free port.</li>
<li><code>builder.Logging.ClearProviders()</code> keeps log lines out of the output.</li>
<li><code>await app.StartAsync()</code> starts listening without blocking.</li>
<li>An <code>HttpClient</code> pointed at <code>app.Urls.First()</code> sends real HTTP requests and prints the answers.</li>
<li><code>await app.StopAsync()</code> shuts the server down.</li></ul>
<p>Everything between <code>StartAsync</code> and <code>StopAsync</code> is the "browser". The server code above it is exactly what you would write in a real project. To run one yourself: <code>dotnet new web</code>, paste it into <code>Program.cs</code>, <code>dotnet run</code>.</p>
<div class="tbl-wrap"><table class="t"><tr><th>Word</th><th>Meaning</th></tr>
<tr><td>Host</td><td>The object that owns configuration, logging, DI and the server. <code>WebApplication</code> is the host plus the pipeline.</td></tr>
<tr><td>Kestrel</td><td>The built-in cross-platform web server.</td></tr>
<tr><td>Middleware</td><td>A step in the pipeline that sees every request (logging, auth, errors, CORS).</td></tr>
<tr><td>Endpoint</td><td>The code that handles one route, such as <code>GET /orders/{id}</code>.</td></tr>
<tr><td>HttpContext</td><td>Everything about the current request and response.</td></tr>
<tr><td>Services / DI</td><td>Objects the framework creates and hands to your code when asked.</td></tr></table></div>`,
    examples: [
      { t: 'The smallest web app, called for real', id: 'web-start-ex1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();

app.MapGet("/", () => "Hello from ASP.NET Core!");

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/"));
await app.StopAsync();`, expect: 'The first line is the response body the endpoint returned.' },
      { t: 'Status codes and headers come back too', id: 'web-start-ex2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();

app.MapGet("/hello", () => "Hi");

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var ok = await http.GetAsync("/hello");
Console.WriteLine($"{(int)ok.StatusCode} {ok.Content.Headers.ContentType}");
var missing = await http.GetAsync("/nope");
Console.WriteLine($"{(int)missing.StatusCode} {missing.StatusCode}");
await app.StopAsync();`, expect: 'A string result is sent as <code>text/plain</code>. A URL with no endpoint gets <b>404</b> without any code from you.' },
      { t: 'The same app the normal way', src: String.raw`var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/", () => "Hello from ASP.NET Core!");

app.Run();   // blocks and serves http://localhost:5xxx until you press Ctrl+C`, label: 'Program.cs (real project)' }
    ],
    warn: ['Do not copy the <code>HttpClient</code> part into a real server. It is only here so the page can show real responses. A real app ends with <code>app.Run()</code>.'],
    tips: ['If you know classic ASP.NET or IIS: ASP.NET Core does not need IIS. Kestrel serves requests itself, and IIS or nginx can sit in front as a reverse proxy.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-start-p1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/a", () => "A");
app.MapGet("/b", () => "B");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/b") + await http.GetStringAsync("/a"));
await app.StopAsync();` },
      { lv: 'e', kind: 'write', q: 'Map <code>GET /ping</code> to return <code>pong</code>, call it and print the body. Output: <code>pong</code>', id: 'web-start-p2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/ping", () => "pong");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/ping"));
await app.StopAsync();` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'web-start-p3', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/x", () => "x");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r1 = await http.GetAsync("/x");
var r2 = await http.PostAsync("/x", null);
Console.WriteLine($"{(int)r1.StatusCode} {(int)r2.StatusCode}");
await app.StopAsync();` },
      { lv: 'i', kind: 'write', q: 'Map <code>GET /time-of-day</code> returning the fixed text <code>morning</code> and <code>GET /</code> returning <code>home</code>. Print both bodies on one line separated by a space: <code>home morning</code>', id: 'web-start-p4', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/", () => "home");
app.MapGet("/time-of-day", () => "morning");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine($"{await http.GetStringAsync("/")} {await http.GetStringAsync("/time-of-day")}");
await app.StopAsync();` },
      { lv: 'a', kind: 'write', q: 'Call <code>GET /hello</code> and print the status code number and the content type on one line. Output: <code>200 text/plain; charset=utf-8</code>', id: 'web-start-p5', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/hello", () => "hi");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.GetAsync("/hello");
Console.WriteLine($"{(int)r.StatusCode} {r.Content.Headers.ContentType}");
await app.StopAsync();` },
      { lv: 'h', kind: 'think', q: 'Why does <code>app.Run()</code> never return in a normal app, and what would happen if the examples on this page used it?', answer: '<code>Run()</code> starts Kestrel and then waits until the host is told to stop (Ctrl+C, a SIGTERM from the OS or container). The examples would hang on that line and never reach the code that sends requests, so nothing would print. That is why they use <code>StartAsync</code>, send requests, then <code>StopAsync</code>.' }
    ] },

  { id: 'web-minimal-apis', title: 'Minimal APIs: MapGet, MapPost, MapPut, MapDelete',
    plain: 'A <b>minimal API</b> maps an HTTP method and a URL pattern straight to a function. The function\'s parameters are filled from the request and its return value becomes the response.',
    think: 'It is a phone switchboard: "calls for GET /orders go to this person, POST /orders to that one".',
    syntax: String.raw`app.MapGet("/items", () => items);                       // read all
app.MapGet("/items/{id}", (int id) => items[id]);          // read one
app.MapPost("/items", (Item item) => { ... });              // create
app.MapPut("/items/{id}", (int id, Item item) => { ... });  // replace
app.MapDelete("/items/{id}", (int id) => { ... });          // delete
var api = app.MapGroup("/api");                            // shared prefix
api.MapGet("/ping", Handlers.Ping);                        // a method instead of a lambda`,
    body: `<p>The handler can be a lambda, a local function, a static method or an instance method. Use lambdas for one-liners and named methods once a handler grows; named methods are easier to test and read.</p>
<p><code>MapGroup</code> gives several endpoints a shared prefix and shared settings (authorization, filters, tags) so you write them once.</p>
<div class="tbl-wrap"><table class="t"><tr><th>Verb</th><th>Usual meaning</th><th>Typical success code</th></tr>
<tr><td>GET</td><td>Read, no side effects</td><td>200</td></tr>
<tr><td>POST</td><td>Create something new</td><td>201 Created</td></tr>
<tr><td>PUT</td><td>Replace an existing thing</td><td>204 or 200</td></tr>
<tr><td>PATCH</td><td>Change part of a thing</td><td>204 or 200</td></tr>
<tr><td>DELETE</td><td>Remove</td><td>204 No Content</td></tr></table></div>`,
    examples: [
      { t: 'A small to-do API', id: 'web-minimal-apis-ex1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();

var todos = new List<Todo> { new(1, "Buy milk", false) };

app.MapGet("/todos", () => todos);
app.MapPost("/todos", (Todo t) => { todos.Add(t); return Results.Created($"/todos/{t.Id}", t); });
app.MapDelete("/todos/{id}", (int id) => todos.RemoveAll(t => t.Id == id) > 0 ? Results.NoContent() : Results.NotFound());

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var created = await http.PostAsJsonAsync("/todos", new Todo(2, "Write code", false));
Console.WriteLine($"POST   {(int)created.StatusCode} {created.Headers.Location}");
Console.WriteLine($"GET    {await http.GetStringAsync("/todos")}");
Console.WriteLine($"DELETE {(int)(await http.DeleteAsync("/todos/1")).StatusCode}");
Console.WriteLine($"DELETE {(int)(await http.DeleteAsync("/todos/1")).StatusCode}");
Console.WriteLine($"GET    {await http.GetStringAsync("/todos")}");
await app.StopAsync();

record Todo(int Id, string Title, bool Done);`, expect: 'Objects are written as JSON with <b>camelCase</b> names. The second DELETE finds nothing and returns 404.' },
      { t: 'Groups and named handler methods', id: 'web-minimal-apis-ex2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();

var v1 = app.MapGroup("/api/v1");
v1.MapGet("/status", Handlers.Status);
v1.MapGet("/echo/{word}", Handlers.Echo);

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/api/v1/status"));
Console.WriteLine(await http.GetStringAsync("/api/v1/echo/hello"));
await app.StopAsync();

static class Handlers
{
    public static string Status() => "up";
    public static string Echo(string word) => word.ToUpperInvariant();
}`, expect: 'Both routes share the <code>/api/v1</code> prefix from the group.' }
    ],
    warn: ['A <code>List&lt;T&gt;</code> shared by all requests, like the to-do list here, is not thread-safe. Real apps use a database or a concurrent collection, because requests run in parallel.'],
    tips: ['Return <code>Results.Created(location, value)</code> from a POST so clients learn the URL of the new item from the <b>Location</b> header.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-minimal-apis-p1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/numbers", () => new[] { 1, 2, 3 });
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/numbers"));
await app.StopAsync();` },
      { lv: 'e', kind: 'write', q: 'Map <code>GET /greet/{name}</code> returning <code>Hello, NAME!</code>. Call it with <code>Ravi</code>. Output: <code>Hello, Ravi!</code>', id: 'web-minimal-apis-p2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/greet/{name}", (string name) => $"Hello, {name}!");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/greet/Ravi"));
await app.StopAsync();` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'web-minimal-apis-p3', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
var names = new List<string>();
app.MapPost("/names/{n}", (string n) => { names.Add(n); return names.Count; });
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
await http.PostAsync("/names/a", null);
var r = await http.PostAsync("/names/b", null);
Console.WriteLine(await r.Content.ReadAsStringAsync());
await app.StopAsync();` },
      { lv: 'i', kind: 'write', q: 'Create a group <code>/api</code> with <code>GET /api/a</code> returning <code>A</code> and <code>GET /api/b</code> returning <code>B</code>. Print both bodies joined: <code>AB</code>', id: 'web-minimal-apis-p4', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
var api = app.MapGroup("/api");
api.MapGet("/a", () => "A");
api.MapGet("/b", () => "B");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/api/a") + await http.GetStringAsync("/api/b"));
await app.StopAsync();` },
      { lv: 'a', kind: 'write', q: 'Keep a counter. <code>POST /counter</code> adds 1 and returns 204. <code>GET /counter</code> returns the value. POST three times, then print the GET body: <code>3</code>', id: 'web-minimal-apis-p5', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
int counter = 0;
app.MapPost("/counter", () => { Interlocked.Increment(ref counter); return Results.NoContent(); });
app.MapGet("/counter", () => counter);
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
for (int i = 0; i < 3; i++) await http.PostAsync("/counter", null);
Console.WriteLine(await http.GetStringAsync("/counter"));
await app.StopAsync();` },
      { lv: 'h', kind: 'write', q: 'Build <code>PUT /items/{id}</code> that replaces the name of an item in a dictionary (start with <code>{1: "pen"}</code>), returning 204 when it exists and 404 when it does not. PUT <code>"book"</code> to id 1 and to id 9, then GET <code>/items/1</code>. Output: <code>204 404 book</code>', hint: 'Bind the body as a string parameter: <code>(int id, [FromBody] string name)</code> needs <code>using Microsoft.AspNetCore.Mvc;</code>.', id: 'web-minimal-apis-p6', code: String.raw`
using Microsoft.AspNetCore.Mvc;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
var items = new Dictionary<int, string> { [1] = "pen" };
app.MapPut("/items/{id}", (int id, [FromBody] string name) =>
{
    if (!items.ContainsKey(id)) return Results.NotFound();
    items[id] = name;
    return Results.NoContent();
});
app.MapGet("/items/{id}", (int id) => items.TryGetValue(id, out var n) ? Results.Ok(n) : Results.NotFound());
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var a = await http.PutAsJsonAsync("/items/1", "book");
var b = await http.PutAsJsonAsync("/items/9", "book");
var name = await http.GetFromJsonAsync<string>("/items/1");
Console.WriteLine($"{(int)a.StatusCode} {(int)b.StatusCode} {name}");
await app.StopAsync();` },
      { lv: 'a', kind: 'think', q: 'When should a handler be a lambda and when a named method?', answer: 'A lambda is fine for a one-line handler. Once it has logic, use a named method (often static, in a class per feature): it can be unit tested, it shows up with a real name in stack traces and logs, and <code>Program.cs</code> stays a readable list of routes.' }
    ] },

  { id: 'web-routing', title: 'Routing: parameters, constraints and catch-alls',
    plain: 'A <b>route template</b> such as <code>/orders/{id:int}</code> decides which URLs reach an endpoint. Parts in braces are <b>route parameters</b>; a <b>constraint</b> after a colon limits what they match.',
    think: 'A route template is a stencil laid over the URL: fixed letters must match exactly, and the holes (parameters) can hold any value of the right shape.',
    syntax: String.raw`app.MapGet("/orders/{id:int}", (int id) => ...);          // only digits
app.MapGet("/users/{name:alpha:minlength(3)}", ...);         // letters, at least 3
app.MapGet("/files/{*path}", (string path) => ...);         // catch-all: rest of the URL
app.MapGet("/page/{n:int?}", (int? n) => ...);              // optional
app.MapGet("/p/{id}", ...).WithName("GetProduct");          // named, for links`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Constraint</th><th>Matches</th></tr>
<tr><td><code>int</code>, <code>long</code>, <code>guid</code>, <code>bool</code>, <code>datetime</code></td><td>Values that parse as that type</td></tr>
<tr><td><code>alpha</code></td><td>Letters only</td></tr>
<tr><td><code>min(1)</code>, <code>max(99)</code>, <code>range(1,99)</code></td><td>Number limits</td></tr>
<tr><td><code>minlength(3)</code>, <code>length(2,10)</code></td><td>Text length</td></tr>
<tr><td><code>regex(^[a-z]+$)</code></td><td>A regular expression</td></tr></table></div>
<p>When a URL matches no route, or fails a constraint, the answer is <b>404</b>. Constraints are for choosing routes, not for validating input: an <code>{id:int}</code> that gets <code>abc</code> becomes a 404, not a helpful 400.</p>
<p>When two templates could match, the more specific one wins: <code>/users/me</code> beats <code>/users/{id}</code>.</p>`,
    examples: [
      { t: 'Constraints decide what matches', id: 'web-routing-ex1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();

app.MapGet("/orders/{id:int}", (int id) => $"order #{id}");
app.MapGet("/orders/latest", () => "the latest order");
app.MapGet("/users/{name:alpha:minlength(3)}", (string name) => $"user {name}");

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
foreach (var url in new[] { "/orders/42", "/orders/latest", "/orders/abc", "/users/asha", "/users/al", "/users/r2d2" })
{
    var r = await http.GetAsync(url);
    var body = r.IsSuccessStatusCode ? await r.Content.ReadAsStringAsync() : "";
    Console.WriteLine($"{url,-16} {(int)r.StatusCode} {body}");
}
await app.StopAsync();`, expect: '<code>/orders/latest</code> is a fixed route, so it wins even though it sits next to the parameter route. <code>abc</code>, <code>al</code> and <code>r2d2</code> fail their constraints.' },
      { t: 'Optional parameters, catch-all and link generation', id: 'web-routing-ex2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();

app.MapGet("/page/{n:int?}", (int? n) => $"page {n ?? 1}");
app.MapGet("/files/{*path}", (string path) => $"file: {path}");
app.MapGet("/products/{id:int}", (int id) => $"product {id}").WithName("GetProduct");
app.MapGet("/link", (LinkGenerator links) => links.GetPathByName("GetProduct", new { id = 7 }));

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/page"));
Console.WriteLine(await http.GetStringAsync("/page/3"));
Console.WriteLine(await http.GetStringAsync("/files/docs/2026/report.pdf"));
Console.WriteLine(await http.GetStringAsync("/link"));
await app.StopAsync();`, expect: '<code>LinkGenerator</code> builds URLs from route names, so links stay correct if a template changes.' }
    ],
    warn: ['Do not use constraints as validation. A client sending <code>/orders/abc</code> deserves a 400 with a message, but a failed constraint gives a bare 404. Validate inside the handler when the error must be explained.'],
    tips: ['Route matching is case-insensitive: <code>/Orders/5</code> reaches <code>/orders/{id}</code>.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-routing-p1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/sq/{n:int}", (int n) => n * n);
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/sq/7"));
Console.WriteLine((int)(await http.GetAsync("/sq/seven")).StatusCode);
await app.StopAsync();` },
      { lv: 'e', kind: 'write', q: 'Map <code>GET /add/{a:int}/{b:int}</code> returning the sum. Call <code>/add/2/40</code>. Output: <code>42</code>', id: 'web-routing-p2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/add/{a:int}/{b:int}", (int a, int b) => a + b);
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/add/2/40"));
await app.StopAsync();` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'web-routing-p3', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/users/{id}", (string id) => $"id {id}");
app.MapGet("/users/me", () => "me");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/users/me"));
Console.WriteLine(await http.GetStringAsync("/USERS/5"));
await app.StopAsync();` },
      { lv: 'i', kind: 'write', q: 'Map <code>GET /age/{years:int:range(0,130)}</code> returning <code>ok</code>. Print the status codes for <code>/age/30</code> and <code>/age/200</code> on one line: <code>200 404</code>', id: 'web-routing-p4', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/age/{years:int:range(0,130)}", (int years) => "ok");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var a = await http.GetAsync("/age/30");
var b = await http.GetAsync("/age/200");
Console.WriteLine($"{(int)a.StatusCode} {(int)b.StatusCode}");
await app.StopAsync();` },
      { lv: 'a', kind: 'write', q: 'Map a catch-all <code>GET /static/{*path}</code> that returns the number of path segments. Call <code>/static/img/icons/logo.png</code>. Output: <code>3</code>', id: 'web-routing-p5', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/static/{*path}", (string path) => path.Split('/').Length);
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/static/img/icons/logo.png"));
await app.StopAsync();` },
      { lv: 'h', kind: 'write', q: 'Name the route <code>GET /books/{id:int}</code> as <code>Book</code>. Add <code>GET /books/{id:int}/next</code> that uses <code>LinkGenerator</code> to return the path of the following book. Call <code>/books/4/next</code>. Output: <code>/books/5</code>', id: 'web-routing-p6', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/books/{id:int}", (int id) => $"book {id}").WithName("Book");
app.MapGet("/books/{id:int}/next", (int id, LinkGenerator links) => links.GetPathByName("Book", new { id = id + 1 }));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/books/4/next"));
await app.StopAsync();` },
      { lv: 'a', kind: 'think', q: 'A client calls <code>/orders/abc</code> on a route <code>/orders/{id:int}</code>. Why is 404 an unhelpful answer, and how would you give a better one?', answer: 'The order resource does exist as a concept; the client just sent a malformed id, which is a 400 Bad Request. Use <code>/orders/{id}</code> without the constraint, try to parse it in the handler and return <code>Results.ValidationProblem</code> or <code>Results.BadRequest</code> with a message. Keep constraints for telling apart routes that would otherwise clash.' }
    ] },

  { id: 'web-binding', title: 'Binding: route, query, headers, body and services',
    plain: '<b>Binding</b> fills a handler\'s parameters from the request. Simple types come from the route or the query string, complex types come from the JSON body, and registered services come from dependency injection.',
    think: 'The framework is a helpful assistant: it reads each parameter name on your handler and goes to fetch that thing from the right drawer of the request.',
    syntax: String.raw`app.MapGet("/search", (string q, int page = 1) => ...);          // query: ?q=...&page=2
app.MapGet("/r/{id}", (int id) => ...);                          // route
app.MapGet("/h", ([FromHeader(Name = "X-Api-Key")] string key) => ...);
app.MapPost("/orders", (Order order) => ...);                    // JSON body
app.MapGet("/svc", (IClock clock) => ...);                       // service from DI
app.MapGet("/list", ([AsParameters] Paging p) => ...);           // a group of parameters`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Parameter</th><th>Bound from (default)</th></tr>
<tr><td>Name matches a route parameter</td><td>Route</td></tr>
<tr><td>Simple type (int, string, Guid…), no route match</td><td>Query string</td></tr>
<tr><td>Complex type (record, class) on POST/PUT</td><td>JSON body</td></tr>
<tr><td>Registered service</td><td>Dependency injection</td></tr>
<tr><td><code>HttpContext</code>, <code>HttpRequest</code>, <code>CancellationToken</code>, <code>ClaimsPrincipal</code></td><td>The current request</td></tr></table></div>
<p>Override with attributes from <code>Microsoft.AspNetCore.Mvc</code>: <code>[FromRoute]</code>, <code>[FromQuery]</code>, <code>[FromHeader]</code>, <code>[FromBody]</code>, <code>[FromServices]</code>, <code>[FromForm]</code>. A required parameter that is missing gives a <b>400 Bad Request</b>; make it optional with <code>?</code> or a default value.</p>`,
    examples: [
      { t: 'Every source in one app', id: 'web-binding-ex1', code: String.raw`
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddSingleton<Greeter>();
var app = builder.Build();

app.MapGet("/search", (string q, int page = 1) => $"q={q} page={page}");
app.MapGet("/users/{id:int}", (int id, [FromHeader(Name = "X-Lang")] string? lang) => $"user {id} lang={lang ?? "en"}");
app.MapPost("/orders", (Order order) => $"{order.Qty} x {order.Item}");
app.MapGet("/hello/{name}", (string name, Greeter g) => g.Greet(name));

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/search?q=shoes"));
Console.WriteLine(await http.GetStringAsync("/search?q=shoes&page=3"));
var req = new HttpRequestMessage(HttpMethod.Get, "/users/7");
req.Headers.Add("X-Lang", "ta");
Console.WriteLine(await (await http.SendAsync(req)).Content.ReadAsStringAsync());
var post = await http.PostAsJsonAsync("/orders", new Order("tea", 2));
Console.WriteLine(await post.Content.ReadAsStringAsync());
Console.WriteLine(await http.GetStringAsync("/hello/Meena"));
Console.WriteLine((int)(await http.GetAsync("/search")).StatusCode);
await app.StopAsync();

record Order(string Item, int Qty);
class Greeter { public string Greet(string name) => $"Welcome, {name}"; }`, expect: 'The last line is <b>400</b>: <code>q</code> is required and the request did not send it.' },
      { t: '[AsParameters] groups related parameters', id: 'web-binding-ex2', code: String.raw`
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();

var all = Enumerable.Range(1, 25).Select(i => $"item{i}").ToList();
app.MapGet("/items", ([AsParameters] Paging p) => all.Skip((p.Page - 1) * p.Size).Take(p.Size));

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/items?page=3&size=4"));
Console.WriteLine(await http.GetStringAsync("/items?size=2"));
await app.StopAsync();

record struct Paging(int Page = 1, int Size = 10);`, expect: 'Each property of <code>Paging</code> binds like its own parameter, with the record\'s defaults.' }
    ],
    warn: ['Only one parameter can come from the body. If you need two objects, wrap them in one request record.'],
    tips: ['Bind <code>CancellationToken</code> in long handlers and pass it to database and HTTP calls. It is cancelled when the client disconnects, so the server stops wasting work.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-binding-p1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/repeat", (string text, int times = 2) => string.Concat(Enumerable.Repeat(text, times)));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/repeat?text=ab"));
Console.WriteLine(await http.GetStringAsync("/repeat?text=x&times=4"));
await app.StopAsync();` },
      { lv: 'e', kind: 'write', q: 'Map <code>GET /area</code> that reads <code>w</code> and <code>h</code> from the query string and returns <code>w * h</code>. Call <code>/area?w=6&amp;h=7</code>. Output: <code>42</code>', id: 'web-binding-p2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/area", (int w, int h) => w * h);
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/area?w=6&h=7"));
await app.StopAsync();` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'web-binding-p3', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapPost("/total", (Line[] lines) => lines.Sum(l => l.Price * l.Qty));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.PostAsJsonAsync("/total", new[] { new Line(2.5m, 2), new Line(10m, 1) });
Console.WriteLine(await r.Content.ReadAsStringAsync());
await app.StopAsync();
record Line(decimal Price, int Qty);` },
      { lv: 'i', kind: 'write', q: 'Map <code>POST /users</code> that takes a JSON body <code>{ "name": "...", "age": ... }</code> and returns <code>NAME is AGE</code>. Post Asha, 31. Output: <code>Asha is 31</code>', id: 'web-binding-p4', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapPost("/users", (User u) => $"{u.Name} is {u.Age}");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.PostAsJsonAsync("/users", new User("Asha", 31));
Console.WriteLine(await r.Content.ReadAsStringAsync());
await app.StopAsync();
record User(string Name, int Age);` },
      { lv: 'a', kind: 'write', q: 'Map <code>GET /whoami</code> that reads the header <code>X-User</code> (optional) and returns it, or <code>anonymous</code> when missing. Call it once with <code>X-User: ravi</code> and once without. Output: <code>ravi</code> then <code>anonymous</code> on separate lines.', id: 'web-binding-p5', code: String.raw`
using Microsoft.AspNetCore.Mvc;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/whoami", ([FromHeader(Name = "X-User")] string? user) => user ?? "anonymous");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var req = new HttpRequestMessage(HttpMethod.Get, "/whoami");
req.Headers.Add("X-User", "ravi");
Console.WriteLine(await (await http.SendAsync(req)).Content.ReadAsStringAsync());
Console.WriteLine(await http.GetStringAsync("/whoami"));
await app.StopAsync();` },
      { lv: 'h', kind: 'write', q: 'Register a singleton <code>Counter</code> service with a <code>Next()</code> method. Map <code>GET /ticket</code> that takes the service as a parameter and returns <code>ticket N</code>. Call it three times and print the last body. Output: <code>ticket 3</code>', id: 'web-binding-p6', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddSingleton<Counter>();
var app = builder.Build();
app.MapGet("/ticket", (Counter c) => $"ticket {c.Next()}");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
string last = "";
for (int i = 0; i < 3; i++) last = await http.GetStringAsync("/ticket");
Console.WriteLine(last);
await app.StopAsync();
class Counter { int n; public int Next() => Interlocked.Increment(ref n); }` },
      { lv: 'a', kind: 'think', q: 'A POST handler has two record parameters, <code>Order order, Address address</code>. Why does this not work, and what is the usual fix?', answer: 'An HTTP request has one body, so only one parameter can be bound from it. The framework cannot tell how to split one JSON document into two objects. Wrap them in one request type, for example <code>record PlaceOrder(Order Order, Address Address)</code>, and send <code>{ "order": {...}, "address": {...} }</code>.' }
    ] },

  { id: 'web-results', title: 'Results: status codes, JSON and ProblemDetails',
    plain: 'What a handler returns becomes the response. A string is sent as text, an object as JSON with status 200, and <code>Results</code> / <code>TypedResults</code> let you choose the status code and headers.',
    think: 'The return value is the parcel; <code>Results.NotFound()</code> or <code>Results.Created()</code> is the label on the box telling the client what kind of answer this is.',
    syntax: String.raw`return "text";                         // 200 text/plain
return new { id = 1 };                  // 200 application/json
return Results.Ok(value);               // 200
return Results.Created("/x/1", value);  // 201 + Location header
return Results.NoContent();             // 204
return Results.BadRequest("why");       // 400
return Results.NotFound();              // 404
return Results.Problem("detail", statusCode: 409);   // RFC 9457 problem JSON
return TypedResults.Ok(value);          // same, but the type is known at compile time`,
    body: `<p><b>ProblemDetails</b> is the standard JSON shape for errors (<code>type</code>, <code>title</code>, <code>status</code>, <code>detail</code>), so clients can handle all errors the same way. <code>builder.Services.AddProblemDetails()</code> makes the framework use it for its own errors too, and <code>app.UseExceptionHandler()</code> turns unhandled exceptions into a 500 problem response instead of a crash page.</p>
<p><b>TypedResults vs Results:</b> <code>Results.Ok(x)</code> returns the interface <code>IResult</code>. <code>TypedResults.Ok(x)</code> returns <code>Ok&lt;T&gt;</code>, which helps unit tests and OpenAPI documentation. A handler that can return two kinds uses <code>Results&lt;Ok&lt;T&gt;, NotFound&gt;</code>.</p>`,
    examples: [
      { t: 'Choosing the status code', id: 'web-results-ex1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();

var stock = new Dictionary<string, int> { ["tea"] = 3 };

app.MapGet("/stock/{item}", (string item) =>
    stock.TryGetValue(item, out var n) ? Results.Ok(new { item, n }) : Results.NotFound());
app.MapPost("/stock/{item}", (string item) =>
{
    if (stock.ContainsKey(item)) return Results.Conflict($"{item} already exists");
    stock[item] = 0;
    return Results.Created($"/stock/{item}", new { item, n = 0 });
});

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
async Task Show(HttpResponseMessage r) => Console.WriteLine($"{(int)r.StatusCode,3} {await r.Content.ReadAsStringAsync()}");
await Show(await http.GetAsync("/stock/tea"));
await Show(await http.GetAsync("/stock/coffee"));
await Show(await http.PostAsync("/stock/coffee", null));
await Show(await http.PostAsync("/stock/coffee", null));
await app.StopAsync();`, expect: 'NotFound has an empty body; Conflict carries the message you gave it.' },
      { t: 'ProblemDetails and the exception handler', id: 'web-results-ex2', code: String.raw`
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddProblemDetails();
var app = builder.Build();
app.UseExceptionHandler();

app.MapGet("/divide", (int a, int b) => b == 0
    ? Results.Problem(title: "Cannot divide by zero", statusCode: 400)
    : Results.Ok(a / b));
app.MapGet("/boom", string () => throw new InvalidOperationException("database is down"));

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
async Task Show(string url)
{
    var r = await http.GetAsync(url);
    var p = await r.Content.ReadFromJsonAsync<JsonElement>();
    // a problem response also carries a "traceId" that changes per request; it is left out here
    Console.WriteLine($"{(int)r.StatusCode} {r.Content.Headers.ContentType?.MediaType}");
    Console.WriteLine($"  type:   {p.GetProperty("type").GetString()}");
    Console.WriteLine($"  title:  {p.GetProperty("title").GetString()}");
    Console.WriteLine($"  status: {p.GetProperty("status").GetInt32()}");
}
await Show("/divide?a=1&b=0");
await Show("/boom");
await app.StopAsync();`, expect: 'Both errors use the same <code>application/problem+json</code> shape. The exception becomes a generic <b>500</b>: the message "database is down" is not sent to the client, which is what you want in production.' },
      { t: 'TypedResults with more than one outcome', id: 'web-results-ex3', code: String.raw`
using Microsoft.AspNetCore.Http.HttpResults;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();

app.MapGet("/square/{n:int}", Results<Ok<int>, BadRequest<string>> (int n) =>
    n < 0 ? TypedResults.BadRequest("n must not be negative") : TypedResults.Ok(n * n));

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
foreach (var url in new[] { "/square/9", "/square/-2" })
{
    var r = await http.GetAsync(url);
    Console.WriteLine($"{(int)r.StatusCode} {await r.Content.ReadAsStringAsync()}");
}
await app.StopAsync();`, expect: 'The return type <code>Results&lt;Ok&lt;int&gt;, BadRequest&lt;string&gt;&gt;</code> documents both outcomes. Note the error text is JSON (with quotes) because it went through <code>BadRequest&lt;string&gt;</code>.' }
    ],
    warn: ['Do not return 200 with <code>{ "success": false }</code> for errors. Clients, proxies, retries and monitoring all rely on the status code.'],
    tips: ['Use 201 for created, 204 for "done, nothing to send", 400 for bad input, 401 for "who are you?", 403 for "not allowed", 404 for "no such thing", 409 for conflicts, 422 or 400 for validation errors.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-results-p1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapDelete("/x", () => Results.NoContent());
app.MapGet("/y", () => new { ok = true, count = 2 });
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine((int)(await http.DeleteAsync("/x")).StatusCode);
Console.WriteLine(await http.GetStringAsync("/y"));
await app.StopAsync();` },
      { lv: 'e', kind: 'write', q: 'Map <code>GET /check/{n:int}</code> returning 200 with <code>even</code> for even numbers and 400 with <code>odd</code> otherwise. Print the status codes for 4 and 5: <code>200 400</code>', id: 'web-results-p2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/check/{n:int}", (int n) => n % 2 == 0 ? Results.Ok("even") : Results.BadRequest("odd"));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var a = await http.GetAsync("/check/4");
var b = await http.GetAsync("/check/5");
Console.WriteLine($"{(int)a.StatusCode} {(int)b.StatusCode}");
await app.StopAsync();` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'web-results-p3', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapPost("/things", () => Results.Created("/things/9", new { id = 9 }));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.PostAsync("/things", null);
Console.WriteLine($"{(int)r.StatusCode} {r.Headers.Location} {await r.Content.ReadAsStringAsync()}");
await app.StopAsync();` },
      { lv: 'i', kind: 'write', q: 'Map <code>GET /users/{id:int}</code> where only id 1 exists (name <code>Asha</code>). Return <code>TypedResults.Ok(name)</code> or <code>TypedResults.NotFound()</code>. Print the status codes for ids 1 and 2: <code>200 404</code>', id: 'web-results-p4', code: String.raw`
using Microsoft.AspNetCore.Http.HttpResults;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/users/{id:int}", Results<Ok<string>, NotFound> (int id) => id == 1 ? TypedResults.Ok("Asha") : TypedResults.NotFound());
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var a = await http.GetAsync("/users/1");
var b = await http.GetAsync("/users/2");
Console.WriteLine($"{(int)a.StatusCode} {(int)b.StatusCode}");
await app.StopAsync();` },
      { lv: 'a', kind: 'write', q: 'Return a problem response with title <code>Out of stock</code> and status 409 from <code>POST /buy</code>. Print the status code and the content type media type: <code>409 application/problem+json</code>', id: 'web-results-p5', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapPost("/buy", () => Results.Problem(title: "Out of stock", statusCode: 409));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.PostAsync("/buy", null);
Console.WriteLine($"{(int)r.StatusCode} {r.Content.Headers.ContentType?.MediaType}");
await app.StopAsync();` },
      { lv: 'h', kind: 'write', q: 'Add <code>AddProblemDetails</code> and <code>UseExceptionHandler</code>. Map <code>GET /fail</code> that throws. Read the response as JSON with <code>ReadFromJsonAsync&lt;JsonElement&gt;()</code> and print its <code>status</code> and <code>title</code> properties. Output: <code>500 An error occurred while processing your request.</code>', hint: 'Add <code>using System.Text.Json;</code> and read <code>doc.GetProperty("status").GetInt32()</code>.', id: 'web-results-p6', code: String.raw`
using System.Text.Json;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddProblemDetails();
var app = builder.Build();
app.UseExceptionHandler();
app.MapGet("/fail", string () => throw new Exception("secret detail"));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.GetAsync("/fail");
var doc = await r.Content.ReadFromJsonAsync<JsonElement>();
Console.WriteLine($"{doc.GetProperty("status").GetInt32()} {doc.GetProperty("title").GetString()}");
await app.StopAsync();` },
      { lv: 'a', kind: 'think', q: 'Why should an unhandled exception\'s message not be sent to the client in production?', answer: 'Exception messages and stack traces can reveal internals: table names, file paths, library versions, even data. Attackers use these to plan attacks. Send a generic problem response with a correlation id, and log the full exception on the server where only your team can read it.' }
    ] },

  { id: 'web-middleware', title: 'Middleware and the request pipeline',
    plain: '<b>Middleware</b> are steps every request passes through, in the order you add them. Each one can act before calling the next step, act after it, or answer straight away and stop the request (short-circuit).',
    think: 'Russian dolls: the request goes in through each layer to the endpoint at the centre, and the response comes back out through the same layers in reverse.',
    syntax: String.raw`app.Use(async (context, next) =>
{
    // before the rest of the pipeline
    await next(context);
    // after: the response is on its way back
});
app.Run(async context => await context.Response.WriteAsync("end"));  // terminal
app.UseMiddleware<TimingMiddleware>();                              // a class`,
    body: `<p>Order matters. A typical production order is:</p>
<ol><li><code>UseExceptionHandler</code> (outermost, to catch everything)</li><li><code>UseHsts</code> / <code>UseHttpsRedirection</code></li><li><code>UseStaticFiles</code></li><li><code>UseRouting</code> (implicit in minimal apps)</li><li><code>UseCors</code></li><li><code>UseAuthentication</code></li><li><code>UseAuthorization</code></li><li><code>UseRateLimiter</code>, <code>UseOutputCache</code></li><li>Endpoints</li></ol>
<p>A <b>middleware class</b> has a constructor taking <code>RequestDelegate next</code> and an <code>InvokeAsync(HttpContext)</code> method. It is created once, so take scoped services as <code>InvokeAsync</code> parameters, not constructor parameters.</p>`,
    examples: [
      { t: 'Watch the order: in, endpoint, out', id: 'web-middleware-ex1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();

var log = new List<string>();
app.Use(async (ctx, next) => { log.Add("A in"); await next(ctx); log.Add("A out"); });
app.Use(async (ctx, next) => { log.Add("B in"); await next(ctx); log.Add("B out"); });
app.MapGet("/", () => { log.Add("endpoint"); return "done"; });

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
await http.GetStringAsync("/");
Console.WriteLine(string.Join(" -> ", log));
await app.StopAsync();`, expect: 'In through A then B, out through B then A.' },
      { t: 'Short-circuit: answer early and stop', id: 'web-middleware-ex2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();

app.Use(async (ctx, next) =>
{
    if (ctx.Request.Headers["X-Api-Key"] != "s3cret")
    {
        ctx.Response.StatusCode = 401;
        await ctx.Response.WriteAsync("missing or wrong key");
        return;                 // next is never called
    }
    await next(ctx);
});
app.MapGet("/data", () => "the data");

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r1 = await http.GetAsync("/data");
Console.WriteLine($"{(int)r1.StatusCode} {await r1.Content.ReadAsStringAsync()}");
http.DefaultRequestHeaders.Add("X-Api-Key", "s3cret");
var r2 = await http.GetAsync("/data");
Console.WriteLine($"{(int)r2.StatusCode} {await r2.Content.ReadAsStringAsync()}");
await app.StopAsync();` },
      { t: 'A middleware class that adds a header', id: 'web-middleware-ex3', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();

app.UseMiddleware<RequestIdMiddleware>();
app.MapGet("/", () => "hi");

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
for (int i = 0; i < 3; i++)
{
    var r = await http.GetAsync("/");
    Console.WriteLine(r.Headers.GetValues("X-Request-Id").First());
}
await app.StopAsync();

class RequestIdMiddleware(RequestDelegate next)
{
    private int _count;
    public async Task InvokeAsync(HttpContext context)
    {
        var id = Interlocked.Increment(ref _count);
        context.Response.Headers["X-Request-Id"] = $"req-{id}";
        await next(context);
    }
}`, expect: 'Headers must be set before the body starts; setting them first, then calling <code>next</code>, is the safe pattern.' }
    ],
    warn: ['<code>UseAuthorization</code> placed before <code>UseAuthentication</code> sees an anonymous user and rejects everyone. Order is part of the logic.', 'Changing headers after <code>await next()</code> often throws "headers are read-only", because the body has already started. Use <code>context.Response.OnStarting(...)</code> if you must add headers late.'],
    tips: ['If you know classic ASP.NET: middleware replaces HTTP modules and handlers; <code>app.Use</code> is the new <code>BeginRequest</code>/<code>EndRequest</code>.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-middleware-p1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
var steps = "";
app.Use(async (ctx, next) => { steps += "1"; await next(ctx); steps += "4"; });
app.Use(async (ctx, next) => { steps += "2"; await next(ctx); steps += "3"; });
app.MapGet("/", () => "x");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
await http.GetStringAsync("/");
Console.WriteLine(steps);
await app.StopAsync();` },
      { lv: 'e', kind: 'write', q: 'Add middleware that sets the response header <code>X-Powered-By: bench</code> on every response. Call <code>GET /</code> and print the header value. Output: <code>bench</code>', id: 'web-middleware-p2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.Use(async (ctx, next) => { ctx.Response.Headers["X-Powered-By"] = "bench"; await next(ctx); });
app.MapGet("/", () => "hi");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.GetAsync("/");
Console.WriteLine(r.Headers.GetValues("X-Powered-By").First());
await app.StopAsync();` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'web-middleware-p3', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.Use(async (ctx, next) =>
{
    if (ctx.Request.Path == "/maintenance") { await ctx.Response.WriteAsync("closed"); return; }
    await next(ctx);
});
app.MapGet("/maintenance", () => "open");
app.MapGet("/shop", () => "shop");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/maintenance") + " " + await http.GetStringAsync("/shop"));
await app.StopAsync();` },
      { lv: 'i', kind: 'write', q: 'Count requests in a middleware and expose the count at <code>GET /count</code>. Make 4 requests to <code>/count</code> and print the last body. Output: <code>4</code>', id: 'web-middleware-p4', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
int count = 0;
app.Use(async (ctx, next) => { Interlocked.Increment(ref count); await next(ctx); });
app.MapGet("/count", () => count);
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
string last = "";
for (int i = 0; i < 4; i++) last = await http.GetStringAsync("/count");
Console.WriteLine(last);
await app.StopAsync();` },
      { lv: 'a', kind: 'write', q: 'Write middleware that catches any exception from later steps and answers 500 with the text <code>sorry</code>. Map <code>GET /bad</code> that throws. Print status and body: <code>500 sorry</code>', id: 'web-middleware-p5', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.Use(async (ctx, next) =>
{
    try { await next(ctx); }
    catch (Exception)
    {
        ctx.Response.StatusCode = 500;
        await ctx.Response.WriteAsync("sorry");
    }
});
app.MapGet("/bad", string () => throw new InvalidOperationException("x"));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.GetAsync("/bad");
Console.WriteLine($"{(int)r.StatusCode} {await r.Content.ReadAsStringAsync()}");
await app.StopAsync();` },
      { lv: 'h', kind: 'write', q: 'Write a middleware class <code>TimingHeader</code> that sets <code>X-Path-Length</code> to the length of the request path. Use <code>UseMiddleware</code>. Call <code>/abc/de</code> (404 is fine) and print the header. Output: <code>7</code>', id: 'web-middleware-p6', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.UseMiddleware<TimingHeader>();
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.GetAsync("/abc/de");
Console.WriteLine(r.Headers.GetValues("X-Path-Length").First());
await app.StopAsync();
class TimingHeader(RequestDelegate next)
{
    public Task InvokeAsync(HttpContext ctx)
    {
        ctx.Response.Headers["X-Path-Length"] = ctx.Request.Path.Value!.Length.ToString();
        return next(ctx);
    }
}` },
      { lv: 'a', kind: 'think', q: 'Why must exception handling middleware be added first?', answer: 'Middleware only sees exceptions thrown by steps added after it (inside it). Added first, it wraps the whole pipeline, so an exception from routing, auth or an endpoint is caught. Added last, it would only wrap the endpoint and anything before it could crash the request.' }
    ] }
]},
{ name: 'Services, configuration and input', topics: [
  { id: 'web-di', title: 'Dependency injection in web apps: lifetimes per request',
    plain: 'You register services in <code>builder.Services</code> and the framework creates them and passes them to handlers, controllers and other services. The <b>lifetime</b> says how long one instance lives: <b>Singleton</b> (the whole app), <b>Scoped</b> (one request), <b>Transient</b> (every time it is asked for).',
    think: 'Singleton is the office printer everyone shares. Scoped is the visitor badge you get at reception and hand back when you leave. Transient is a paper cup: a new one every time you want a drink.',
    syntax: String.raw`builder.Services.AddSingleton<IClock, SystemClock>();
builder.Services.AddScoped<IOrderService, OrderService>();     // one per request
builder.Services.AddTransient<IEmailBuilder, EmailBuilder>();
builder.Services.AddKeyedSingleton<IStore, RedisStore>("cache"); // keyed services`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Lifetime</th><th>Use for</th><th>Example</th></tr>
<tr><td>Singleton</td><td>Stateless or thread-safe shared things</td><td>Configuration, caches, <code>HttpClient</code> handlers</td></tr>
<tr><td>Scoped</td><td>Per-request state</td><td><code>DbContext</code>, the current user, a unit of work</td></tr>
<tr><td>Transient</td><td>Light, stateless helpers</td><td>Mappers, validators</td></tr></table></div>
<p>The golden rule: a service may only depend on services that live <b>at least as long</b> as itself. A singleton that takes a scoped service holds on to the first request\'s instance forever (a <b>captive dependency</b>). In Development, ASP.NET Core checks this and throws at startup.</p>`,
    examples: [
      { t: 'See the three lifetimes across two requests', id: 'web-di-ex1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddSingleton<IdSource>();
builder.Services.AddSingleton<SingletonThing>();
builder.Services.AddScoped<ScopedThing>();
builder.Services.AddTransient<TransientThing>();
var app = builder.Build();

app.MapGet("/ids", (SingletonThing s, ScopedThing sc1, ScopedThing sc2, TransientThing t1, TransientThing t2) =>
    $"singleton={s.Id} scoped={sc1.Id},{sc2.Id} transient={t1.Id},{t2.Id}");

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine("request 1: " + await http.GetStringAsync("/ids"));
Console.WriteLine("request 2: " + await http.GetStringAsync("/ids"));
await app.StopAsync();

class IdSource { int n; public int Next() => Interlocked.Increment(ref n); }
class SingletonThing(IdSource ids) { public int Id { get; } = ids.Next(); }
class ScopedThing(IdSource ids) { public int Id { get; } = ids.Next(); }
class TransientThing(IdSource ids) { public int Id { get; } = ids.Next(); }`, expect: 'The singleton keeps id 1 for both requests. Both scoped parameters in one request are the same object; the next request gets a new one. Each transient parameter is a fresh object.' },
      { t: 'Interfaces and constructor injection', id: 'web-di-ex2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddSingleton<IPriceList, FixedPriceList>();
builder.Services.AddScoped<Checkout>();
var app = builder.Build();

app.MapGet("/total", (string items, Checkout checkout) => checkout.Total(items.Split(',')));

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/total?items=tea,cake,tea"));
await app.StopAsync();

interface IPriceList { decimal PriceOf(string item); }
class FixedPriceList : IPriceList
{
    readonly Dictionary<string, decimal> _prices = new() { ["tea"] = 1.50m, ["cake"] = 3.25m };
    public decimal PriceOf(string item) => _prices[item];
}
class Checkout(IPriceList prices)
{
    public decimal Total(IEnumerable<string> items) => items.Sum(prices.PriceOf);
}`, expect: '<code>Checkout</code> asks for <code>IPriceList</code>; it never knows which class it got, so a test can pass a fake.' },
      { t: 'The captive-dependency check', id: 'web-di-ex3', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Environment.EnvironmentName = "Development";   // scope validation is on in Development
builder.Services.AddScoped<RequestState>();
builder.Services.AddSingleton<ReportCache>();          // a singleton that needs a scoped service
try
{
    var app = builder.Build();
    Console.WriteLine("built");
}
catch (AggregateException e)
{
    Console.WriteLine(e.InnerExceptions[0].Message);
}

class RequestState { }
class ReportCache(RequestState state) { public RequestState State { get; } = state; }`, expect: 'In Development the container refuses to build. In Production it would build and quietly keep one request\'s state forever.' }
    ],
    warn: ['Never inject a scoped service such as a <code>DbContext</code> into a singleton. If a singleton needs one, inject <code>IServiceScopeFactory</code> and create a scope for each unit of work.'],
    tips: ['If you need a service in middleware, take it as a parameter of <code>InvokeAsync</code> (it is resolved per request), not of the constructor.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-di-p1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddSingleton<Visits>();
var app = builder.Build();
app.MapGet("/", (Visits v) => ++v.Count);
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
await http.GetStringAsync("/");
await http.GetStringAsync("/");
Console.WriteLine(await http.GetStringAsync("/"));
await app.StopAsync();
class Visits { public int Count; }` },
      { lv: 'e', kind: 'write', q: 'Register <code>IGreeter</code> with an implementation that returns <code>Hi NAME</code>. Map <code>GET /hi/{name}</code> that uses it. Call it with Asha. Output: <code>Hi Asha</code>', id: 'web-di-p2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddSingleton<IGreeter, Greeter>();
var app = builder.Build();
app.MapGet("/hi/{name}", (string name, IGreeter g) => g.Greet(name));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/hi/Asha"));
await app.StopAsync();
interface IGreeter { string Greet(string name); }
class Greeter : IGreeter { public string Greet(string name) => $"Hi {name}"; }` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'web-di-p3', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddScoped<Bag>();
var app = builder.Build();
app.MapGet("/", (Bag a, Bag b) => { a.Items.Add("x"); b.Items.Add("y"); return a.Items.Count; });
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/"));
Console.WriteLine(await http.GetStringAsync("/"));
await app.StopAsync();
class Bag { public List<string> Items { get; } = new(); }` },
      { lv: 'i', kind: 'write', q: 'Change the service in the previous question to <b>transient</b>. Print the two responses on one line: <code>1 1</code>', id: 'web-di-p4', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddTransient<Bag>();
var app = builder.Build();
app.MapGet("/", (Bag a, Bag b) => { a.Items.Add("x"); b.Items.Add("y"); return a.Items.Count; });
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine($"{await http.GetStringAsync("/")} {await http.GetStringAsync("/")}");
await app.StopAsync();
class Bag { public List<string> Items { get; } = new(); }` },
      { lv: 'a', kind: 'write', q: 'A singleton <code>Auditor</code> must record into a scoped <code>AuditLog</code>. Inject <code>IServiceScopeFactory</code> into the singleton and create a scope in its <code>Record(string)</code> method; the scoped log returns how many entries it holds. Call <code>Record</code> twice from <code>GET /audit</code> handlers and print the last response. Output: <code>1</code> (each call gets a fresh scope).', id: 'web-di-p5', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddScoped<AuditLog>();
builder.Services.AddSingleton<Auditor>();
var app = builder.Build();
app.MapGet("/audit", (Auditor a) => a.Record("visit"));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
await http.GetStringAsync("/audit");
Console.WriteLine(await http.GetStringAsync("/audit"));
await app.StopAsync();
class AuditLog { readonly List<string> _e = new(); public int Add(string s) { _e.Add(s); return _e.Count; } }
class Auditor(IServiceScopeFactory scopes)
{
    public int Record(string what)
    {
        using var scope = scopes.CreateScope();
        return scope.ServiceProvider.GetRequiredService<AuditLog>().Add(what);
    }
}` },
      { lv: 'h', kind: 'write', q: 'Use <b>keyed services</b>: register two <code>IStore</code> implementations with keys <code>"fast"</code> and <code>"slow"</code> returning those words from <code>Name</code>. Map <code>GET /stores</code> that takes both with <code>[FromKeyedServices("fast")]</code> and <code>[FromKeyedServices("slow")]</code> and returns <code>fast+slow</code>. Output: <code>fast+slow</code>', id: 'web-di-p6', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddKeyedSingleton<IStore, FastStore>("fast");
builder.Services.AddKeyedSingleton<IStore, SlowStore>("slow");
var app = builder.Build();
app.MapGet("/stores", ([FromKeyedServices("fast")] IStore a, [FromKeyedServices("slow")] IStore b) => $"{a.Name}+{b.Name}");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/stores"));
await app.StopAsync();
interface IStore { string Name { get; } }
class FastStore : IStore { public string Name => "fast"; }
class SlowStore : IStore { public string Name => "slow"; }` },
      { lv: 'a', kind: 'think', q: 'Why is a <code>DbContext</code> registered as scoped and not as a singleton?', answer: 'A <code>DbContext</code> tracks the entities it loaded and is not thread-safe. As a singleton, every parallel request would share one change tracker: data would leak between users, memory would grow forever and concurrent use would throw. Scoped gives each request its own short-lived context that is disposed at the end.' }
    ] },

  { id: 'web-config', title: 'Configuration, environments and the options pattern',
    plain: '<b>Configuration</b> is a flat set of key/value settings collected from several sources (appsettings.json, environment variables, command line, user secrets). The <b>options pattern</b> binds a section of it to a typed class you inject as <code>IOptions&lt;T&gt;</code>.',
    think: 'Configuration is a stack of transparent sheets: appsettings.json at the bottom, then the environment\'s file, then environment variables on top. You read through the stack, so the top sheet wins.',
    syntax: String.raw`// appsettings.json: { "Shop": { "Name": "Corner", "MaxItems": 5 } }
string? name = builder.Configuration["Shop:Name"];         // ':' separates levels
int max = builder.Configuration.GetValue<int>("Shop:MaxItems");
builder.Services.Configure<ShopOptions>(builder.Configuration.GetSection("Shop"));
app.MapGet("/", (IOptions<ShopOptions> o) => o.Value.Name);`,
    body: `<p>Sources added later override earlier ones. The default order in a web app is: <code>appsettings.json</code> → <code>appsettings.{Environment}.json</code> → user secrets (Development only) → environment variables → command-line arguments.</p>
<p>Environment variables use a double underscore for the colon: <code>Shop__Name=Corner</code>. The environment name comes from <code>ASPNETCORE_ENVIRONMENT</code> (Development, Staging, Production).</p>
<div class="tbl-wrap"><table class="t"><tr><th>Interface</th><th>Lifetime</th><th>Sees changes?</th></tr>
<tr><td><code>IOptions&lt;T&gt;</code></td><td>Singleton</td><td>No, read once</td></tr>
<tr><td><code>IOptionsSnapshot&lt;T&gt;</code></td><td>Scoped</td><td>Yes, re-read per request</td></tr>
<tr><td><code>IOptionsMonitor&lt;T&gt;</code></td><td>Singleton</td><td>Yes, with change notifications</td></tr></table></div>`,
    examples: [
      { t: 'Layered configuration: later sources win', id: 'web-config-ex1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
// In a real app these come from appsettings.json and environment variables
builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?>
{
    ["Shop:Name"] = "Corner Shop",
    ["Shop:Currency"] = "INR",
    ["Shop:MaxItems"] = "5"
});
builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?>
{
    ["Shop:MaxItems"] = "20"            // a later source overrides an earlier one
});
var app = builder.Build();

app.MapGet("/settings", (IConfiguration cfg) =>
    $"{cfg["Shop:Name"]} uses {cfg["Shop:Currency"]}, max {cfg.GetValue<int>("Shop:MaxItems")} items");

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/settings"));
await app.StopAsync();` },
      { t: 'The options pattern with validation at startup', id: 'web-config-ex2', code: String.raw`
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?>
{
    ["Email:Host"] = "smtp.example.com",
    ["Email:Port"] = "587"
});
builder.Services.AddOptions<EmailOptions>()
    .Bind(builder.Configuration.GetSection("Email"))
    .Validate(o => o.Port is > 0 and < 65536, "Port must be 1-65535")
    .ValidateOnStart();
var app = builder.Build();

app.MapGet("/email", (IOptions<EmailOptions> o) => $"{o.Value.Host}:{o.Value.Port} tls={o.Value.UseTls}");

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/email"));
await app.StopAsync();

class EmailOptions
{
    public string Host { get; set; } = "";
    public int Port { get; set; }
    public bool UseTls { get; set; } = true;
}`, expect: '<code>UseTls</code> was not configured, so it keeps the default from the class. <code>ValidateOnStart</code> stops a bad configuration at startup instead of at the first request.' },
      { t: 'appsettings files and environments', src: String.raw`// appsettings.json (all environments)
{
  "Logging": { "LogLevel": { "Default": "Information" } },
  "Shop": { "Name": "Corner Shop", "MaxItems": 5 },
  "ConnectionStrings": { "Main": "Server=.;Database=Shop;Trusted_Connection=True" }
}

// appsettings.Development.json (only when ASPNETCORE_ENVIRONMENT=Development)
{
  "Logging": { "LogLevel": { "Default": "Debug" } },
  "Shop": { "MaxItems": 50 }
}

// Reading a connection string:
// builder.Configuration.GetConnectionString("Main")
// Environment variable override:  Shop__MaxItems=100`, label: 'appsettings.json' }
    ],
    warn: ['Never put real passwords or API keys in appsettings.json that is committed to git. Use user secrets in development (<code>dotnet user-secrets set</code>) and environment variables or a vault (Azure Key Vault, AWS Secrets Manager) in production.'],
    tips: ['Check the environment with <code>app.Environment.IsDevelopment()</code> to enable developer-only features such as detailed error pages or OpenAPI UI.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-config-p1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?> { ["App:Title"] = "Shop", ["App:Version"] = "2" });
builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?> { ["App:Version"] = "3" });
var cfg = builder.Configuration;
Console.WriteLine($"{cfg["App:Title"]} v{cfg["App:Version"]} {cfg["App:Missing"] ?? "none"}");` },
      { lv: 'e', kind: 'write', q: 'Add the setting <code>Greeting:Text = Namaste</code> in memory and map <code>GET /</code> returning it from <code>IConfiguration</code>. Output: <code>Namaste</code>', id: 'web-config-p2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?> { ["Greeting:Text"] = "Namaste" });
var app = builder.Build();
app.MapGet("/", (IConfiguration cfg) => cfg["Greeting:Text"]);
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/"));
await app.StopAsync();` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'web-config-p3', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?>
{
    ["Limits:Daily"] = "100",
    ["Limits:Hourly"] = "10"
});
var limits = builder.Configuration.GetSection("Limits").Get<Limits>()!;
Console.WriteLine(limits.Daily / limits.Hourly);
Console.WriteLine(builder.Configuration.GetValue("Limits:Weekly", 700));
class Limits { public int Daily { get; set; } public int Hourly { get; set; } }` },
      { lv: 'i', kind: 'write', q: 'Bind section <code>Cart</code> (<code>MaxItems = 3</code>) to a <code>CartOptions</code> class with <code>Configure&lt;T&gt;</code>. Map <code>GET /max</code> returning <code>MaxItems</code> from <code>IOptions&lt;CartOptions&gt;</code>. Output: <code>3</code>', id: 'web-config-p4', code: String.raw`
using Microsoft.Extensions.Options;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?> { ["Cart:MaxItems"] = "3" });
builder.Services.Configure<CartOptions>(builder.Configuration.GetSection("Cart"));
var app = builder.Build();
app.MapGet("/max", (IOptions<CartOptions> o) => o.Value.MaxItems);
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/max"));
await app.StopAsync();
class CartOptions { public int MaxItems { get; set; } }` },
      { lv: 'a', kind: 'write', q: 'Validate options at startup: section <code>Api:TimeoutSeconds</code> is <code>0</code>; the rule is "must be at least 1". Catch the <code>OptionsValidationException</code> thrown by <code>StartAsync</code> and print its message. Output: <code>Timeout must be at least 1 second</code>', hint: 'Use <code>AddOptions&lt;T&gt;().Bind(...).Validate(o =&gt; o.TimeoutSeconds &gt;= 1, "...").ValidateOnStart()</code>.', id: 'web-config-p5', code: String.raw`
using Microsoft.Extensions.Options;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?> { ["Api:TimeoutSeconds"] = "0" });
builder.Services.AddOptions<ApiOptions>()
    .Bind(builder.Configuration.GetSection("Api"))
    .Validate(o => o.TimeoutSeconds >= 1, "Timeout must be at least 1 second")
    .ValidateOnStart();
var app = builder.Build();
try { await app.StartAsync(); await app.StopAsync(); }
catch (OptionsValidationException e) { Console.WriteLine(e.Message); }
class ApiOptions { public int TimeoutSeconds { get; set; } }` },
      { lv: 'h', kind: 'write', q: 'Simulate an environment variable override: add <code>Db:Pool = 10</code>, then add a second in-memory source representing <code>Db__Pool=50</code> (key <code>Db:Pool</code>). Also read the environment name after setting <code>builder.Environment.EnvironmentName = "Staging"</code>. Print <code>Staging 50</code>.', id: 'web-config-p6', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Environment.EnvironmentName = "Staging";
builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?> { ["Db:Pool"] = "10" });
builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?> { ["Db:Pool"] = "50" });
Console.WriteLine($"{builder.Environment.EnvironmentName} {builder.Configuration["Db:Pool"]}");` },
      { lv: 'a', kind: 'think', q: 'When would you choose <code>IOptionsSnapshot</code> over <code>IOptions</code>?', answer: 'When the settings can change while the app runs (appsettings.json edited with reloadOnChange, or a remote configuration provider) and each request should see the latest values. <code>IOptions</code> reads once at first use and never changes. Snapshot is scoped, so it cannot be injected into singletons; use <code>IOptionsMonitor</code> there.' }
    ] },

  { id: 'web-validation', title: 'Validating input',
    plain: 'Never trust what a client sends. <b>Validate</b> each request and answer <b>400 Bad Request</b> with a <code>ValidationProblem</code> that lists every field and what is wrong with it.',
    think: 'A bouncer checks every ticket at the door. A clear list of what is wrong ("date missing, seat number too high") helps the person fix it on the first try.',
    syntax: String.raw`if (errors.Count > 0)
    return Results.ValidationProblem(errors);   // 400, application/problem+json
// errors is Dictionary<string, string[]>: field name -> messages

// DataAnnotations on the model
record Signup([Required] string Email, [Range(13, 120)] int Age);`,
    body: `<p>Two common ways in minimal APIs:</p>
<ul><li><b>Write the checks yourself</b> in the handler or a small validator class. Clear and easy to test.</li>
<li><b>DataAnnotations</b> attributes (<code>[Required]</code>, <code>[Range]</code>, <code>[EmailAddress]</code>, <code>[StringLength]</code>) and <code>Validator.TryValidateObject</code>.</li></ul>
<p>Since .NET 10, minimal APIs also validate DataAnnotations automatically after <code>builder.Services.AddValidation()</code>. It uses a source generator that the Web SDK runs during a normal <code>dotnet build</code>; the recorded examples on this page are compiled without that generator, so they validate explicitly instead.</p>
<p>Controllers with <code>[ApiController]</code> validate DataAnnotations automatically and return the same 400 problem shape.</p>`,
    examples: [
      { t: 'Hand-written validation with ValidationProblem', id: 'web-validation-ex1', code: String.raw`
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();

app.MapPost("/signup", (Signup s) =>
{
    var errors = new Dictionary<string, string[]>();
    if (string.IsNullOrWhiteSpace(s.Email) || !s.Email.Contains('@')) errors["email"] = ["A valid email is required."];
    if (s.Age < 13) errors["age"] = ["You must be at least 13."];
    return errors.Count > 0 ? Results.ValidationProblem(errors) : Results.Ok($"Welcome {s.Email}");
});

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var good = await http.PostAsJsonAsync("/signup", new Signup("asha@example.com", 30));
Console.WriteLine($"{(int)good.StatusCode} {await good.Content.ReadAsStringAsync()}");
var bad = await http.PostAsJsonAsync("/signup", new Signup("nope", 9));
var problem = await bad.Content.ReadFromJsonAsync<JsonElement>();
Console.WriteLine($"{(int)bad.StatusCode} {problem.GetProperty("title").GetString()}");
foreach (var field in problem.GetProperty("errors").EnumerateObject())
    Console.WriteLine($"  {field.Name}: {field.Value[0].GetString()}");
await app.StopAsync();

record Signup(string Email, int Age);` },
      { t: 'DataAnnotations checked with Validator', id: 'web-validation-ex2', code: String.raw`
using System.ComponentModel.DataAnnotations;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();

app.MapPost("/products", (Product p) =>
{
    var results = new List<ValidationResult>();
    if (!Validator.TryValidateObject(p, new ValidationContext(p), results, validateAllProperties: true))
        return Results.ValidationProblem(results.ToDictionary(r => r.MemberNames.First(), r => new[] { r.ErrorMessage! }));
    return Results.Created("/products/1", p);
});

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
foreach (var body in new[] { new Product { Name = "Pen", Price = 20 }, new Product { Name = "", Price = -1 } })
{
    var r = await http.PostAsJsonAsync("/products", body);
    Console.WriteLine($"{(int)r.StatusCode}");
}
await app.StopAsync();

class Product
{
    [Required, StringLength(40)] public string Name { get; set; } = "";
    [Range(0, 10000)] public decimal Price { get; set; }
}` },
      { t: '.NET 10 built-in minimal API validation', src: String.raw`// Program.cs in a project created with dotnet new web (the Web SDK runs the
// validation source generator during build)
using System.ComponentModel.DataAnnotations;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddValidation();          // .NET 10
var app = builder.Build();

app.MapPost("/products", (Product p) => Results.Created($"/products/1", p));
// A body like { "name": "", "price": -5 } now gets 400 with an errors list
// before the handler runs.

app.Run();

public record Product([Required] string Name, [Range(0, 1000)] decimal Price);`, label: 'Program.cs (.NET 10 project)' }
    ],
    warn: ['Client-side validation (in the browser or app) is for convenience only. Anyone can call your API directly, so the server must always validate.'],
    tips: ['Return every error at once, not just the first one, so the client can fix the whole form in one round trip.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-validation-p1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/qty", (int n) => n is >= 1 and <= 10 ? Results.Ok(n) : Results.BadRequest("1 to 10 only"));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
foreach (var n in new[] { 0, 5, 11 }) Console.Write((int)(await http.GetAsync($"/qty?n={n}")).StatusCode + " ");
Console.WriteLine();
await app.StopAsync();` },
      { lv: 'e', kind: 'write', q: 'Map <code>POST /comments</code> taking a record <code>Comment(string Text)</code>. Return 400 when the text is empty, otherwise 201. Post an empty and a non-empty comment and print both codes: <code>400 201</code>', id: 'web-validation-p2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapPost("/comments", (Comment c) => string.IsNullOrWhiteSpace(c.Text) ? Results.BadRequest() : Results.Created("/comments/1", c));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var a = await http.PostAsJsonAsync("/comments", new Comment(""));
var b = await http.PostAsJsonAsync("/comments", new Comment("nice"));
Console.WriteLine($"{(int)a.StatusCode} {(int)b.StatusCode}");
await app.StopAsync();
record Comment(string Text);` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'web-validation-p3', code: String.raw`
using System.ComponentModel.DataAnnotations;
var item = new Item { Code = "AB", Qty = 0 };
var results = new List<ValidationResult>();
bool ok = Validator.TryValidateObject(item, new ValidationContext(item), results, true);
Console.WriteLine($"{ok} {results.Count}");
foreach (var r in results) Console.WriteLine(r.MemberNames.First());
class Item
{
    [Required, MinLength(3)] public string Code { get; set; } = "";
    [Range(1, 99)] public int Qty { get; set; }
}` },
      { lv: 'i', kind: 'write', q: 'Validate a <code>Booking(string Room, int Nights)</code>: Room required, Nights between 1 and 30. Return <code>Results.ValidationProblem</code>. Post <code>("", 40)</code> and print the status and the number of fields in <code>errors</code>: <code>400 2</code>', id: 'web-validation-p4', code: String.raw`
using System.Text.Json;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapPost("/bookings", (Booking b) =>
{
    var errors = new Dictionary<string, string[]>();
    if (string.IsNullOrWhiteSpace(b.Room)) errors["room"] = ["Room is required."];
    if (b.Nights is < 1 or > 30) errors["nights"] = ["Nights must be 1-30."];
    return errors.Count > 0 ? Results.ValidationProblem(errors) : Results.Ok();
});
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.PostAsJsonAsync("/bookings", new Booking("", 40));
var p = await r.Content.ReadFromJsonAsync<JsonElement>();
Console.WriteLine($"{(int)r.StatusCode} {p.GetProperty("errors").EnumerateObject().Count()}");
await app.StopAsync();
record Booking(string Room, int Nights);` },
      { lv: 'a', kind: 'write', q: 'Move validation into a reusable endpoint filter: <code>ValidateFilter&lt;T&gt;</code> finds the argument of type <code>T</code>, runs <code>Validator.TryValidateObject</code>, and returns a ValidationProblem when it fails. Use it on <code>POST /users</code> with <code>[Required] Name</code>. Print the codes for an empty name and for "Asha": <code>400 200</code>', hint: 'Implement <code>IEndpointFilter</code> and add it with <code>.AddEndpointFilter&lt;ValidateFilter&lt;NewUser&gt;&gt;()</code>.', id: 'web-validation-p5', code: String.raw`
using System.ComponentModel.DataAnnotations;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapPost("/users", (NewUser u) => Results.Ok(u.Name)).AddEndpointFilter<ValidateFilter<NewUser>>();
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var a = await http.PostAsJsonAsync("/users", new NewUser { Name = "" });
var b = await http.PostAsJsonAsync("/users", new NewUser { Name = "Asha" });
Console.WriteLine($"{(int)a.StatusCode} {(int)b.StatusCode}");
await app.StopAsync();
class NewUser { [Required] public string Name { get; set; } = ""; }
class ValidateFilter<T> : IEndpointFilter where T : class
{
    public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext ctx, EndpointFilterDelegate next)
    {
        var arg = ctx.Arguments.OfType<T>().FirstOrDefault();
        if (arg is null) return Results.BadRequest();
        var results = new List<ValidationResult>();
        if (!Validator.TryValidateObject(arg, new ValidationContext(arg), results, true))
            return Results.ValidationProblem(results.ToDictionary(r => r.MemberNames.First(), r => new[] { r.ErrorMessage! }));
        return await next(ctx);
    }
}` },
      { lv: 'h', kind: 'write', q: 'Write a custom validation attribute <code>[NotInPast]</code> for a <code>DateOnly</code> property that fails when the date is before <code>2026-01-01</code> (a fixed "today" so the result is stable). Validate an <code>Event</code> with date 2025-12-31 and print the error message: <code>Date must not be in the past.</code>', id: 'web-validation-p6', code: String.raw`
using System.ComponentModel.DataAnnotations;
var e = new Event { Date = new DateOnly(2025, 12, 31) };
var results = new List<ValidationResult>();
Validator.TryValidateObject(e, new ValidationContext(e), results, true);
Console.WriteLine(results[0].ErrorMessage);
class NotInPastAttribute : ValidationAttribute
{
    static readonly DateOnly Today = new(2026, 1, 1);
    public NotInPastAttribute() : base("Date must not be in the past.") { }
    public override bool IsValid(object? value) => value is DateOnly d && d >= Today;
}
class Event { [NotInPast] public DateOnly Date { get; set; } }` },
      { lv: 'a', kind: 'think', q: 'Why is validating in the browser not enough?', answer: 'The browser runs code the user controls. Anyone can skip it with curl, Postman, a script or a modified page. Browser checks only make the form nicer. The server is the last line of defence and must validate every request as if it came from an attacker.' }
    ] },

  { id: 'web-controllers', title: 'Controllers: the MVC way to build APIs',
    plain: 'A <b>controller</b> is a class whose public methods (actions) handle requests. Attributes on the class and methods set the routes. It is the older, more structured alternative to minimal APIs and is still common in large codebases.',
    think: 'Minimal APIs are a food truck: quick, everything in one place. Controllers are a restaurant kitchen with stations: more ceremony, but clear places for everything.',
    syntax: String.raw`builder.Services.AddControllers();
app.MapControllers();

[ApiController]
[Route("api/[controller]")]            // [controller] = class name without "Controller"
public class OrdersController : ControllerBase
{
    [HttpGet("{id:int}")]
    public ActionResult<Order> Get(int id) => ... ? Ok(order) : NotFound();
}`,
    body: `<p><code>[ApiController]</code> turns on API conventions: automatic 400 responses when model validation fails, binding complex types from the body, and ProblemDetails for errors. <code>ActionResult&lt;T&gt;</code> lets an action return either a value or a result such as <code>NotFound()</code>.</p>
<div class="tbl-wrap"><table class="t"><tr><th></th><th>Minimal APIs</th><th>Controllers</th></tr>
<tr><td>Ceremony</td><td>Low</td><td>Higher: classes, attributes</td></tr>
<tr><td>Filters</td><td>Endpoint filters</td><td>Action, resource, exception filters</td></tr>
<tr><td>Validation</td><td>Manual or AddValidation (.NET 10)</td><td>Automatic with [ApiController]</td></tr>
<tr><td>Best for</td><td>Small services, microservices</td><td>Large APIs, teams used to MVC</td></tr></table></div>`,
    examples: [
      { t: 'A CRUD controller', id: 'web-controllers-ex1', code: String.raw`
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddControllers();
builder.Services.AddSingleton<BookStore>();
var app = builder.Build();
app.MapControllers();

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/api/books"));
var created = await http.PostAsJsonAsync("/api/books", new Book(0, "Clean Code"));
// Location is a full URL with this run's random port, so only its path is printed
Console.WriteLine($"{(int)created.StatusCode} {created.Headers.Location!.AbsolutePath} {await created.Content.ReadAsStringAsync()}");
Console.WriteLine((int)(await http.GetAsync("/api/books/99")).StatusCode);
await app.StopAsync();

public record Book(int Id, string Title);

public class BookStore
{
    public List<Book> Items { get; } = [new(1, "Refactoring")];
}

[ApiController]
[Route("api/[controller]")]
public class BooksController(BookStore store) : ControllerBase
{
    [HttpGet]
    public IEnumerable<Book> GetAll() => store.Items;

    [HttpGet("{id:int}")]
    public ActionResult<Book> Get(int id) => store.Items.FirstOrDefault(b => b.Id == id) is { } b ? b : NotFound();

    [HttpPost]
    public ActionResult<Book> Create(Book book)
    {
        var saved = book with { Id = store.Items.Max(b => b.Id) + 1 };
        store.Items.Add(saved);
        return CreatedAtAction(nameof(Get), new { id = saved.Id }, saved);
    }
}`, expect: '<code>CreatedAtAction</code> builds the Location header from the <code>Get</code> action\'s route.' },
      { t: '[ApiController] validates for you', id: 'web-controllers-ex2', code: String.raw`
using System.ComponentModel.DataAnnotations;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.PostAsJsonAsync("/api/contact", new { name = "", email = "not-an-email" });
var p = await r.Content.ReadFromJsonAsync<JsonElement>();
Console.WriteLine((int)r.StatusCode);
foreach (var f in p.GetProperty("errors").EnumerateObject().OrderBy(f => f.Name))
    Console.WriteLine($"  {f.Name}: {f.Value[0].GetString()}");
await app.StopAsync();

public class ContactForm
{
    [Required] public string Name { get; set; } = "";
    [EmailAddress] public string Email { get; set; } = "";
}

[ApiController]
[Route("api/contact")]
public class ContactController : ControllerBase
{
    [HttpPost]
    public IActionResult Send(ContactForm form) => Ok("sent");   // never reached with bad input
}`, expect: 'The action never runs: <code>[ApiController]</code> checks the model first and answers 400 with every error.' }
    ],
    warn: ['Controllers must be <code>public</code> and end in <code>Controller</code> (or carry <code>[ApiController]</code>/<code>[Controller]</code>) to be discovered. A private or misnamed class silently gives 404.'],
    tips: ['Inherit from <code>ControllerBase</code> for APIs. <code>Controller</code> adds view support (Razor pages and views) that an API does not need.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-controllers-p1', code: String.raw`
using Microsoft.AspNetCore.Mvc;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/api/math/double/21"));
await app.StopAsync();
[ApiController, Route("api/[controller]")]
public class MathController : ControllerBase
{
    [HttpGet("double/{n:int}")] public int Double(int n) => n * 2;
}` },
      { lv: 'e', kind: 'write', q: 'Write a <code>HealthController</code> at route <code>api/health</code> with a GET action returning <code>ok</code>. Output: <code>ok</code>', id: 'web-controllers-p2', code: String.raw`
using Microsoft.AspNetCore.Mvc;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/api/health"));
await app.StopAsync();
[ApiController, Route("api/[controller]")]
public class HealthController : ControllerBase
{
    [HttpGet] public string Get() => "ok";
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'web-controllers-p3', code: String.raw`
using Microsoft.AspNetCore.Mvc;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine((int)(await http.GetAsync("/api/users/1")).StatusCode);
Console.WriteLine((int)(await http.GetAsync("/api/users/2")).StatusCode);
Console.WriteLine((int)(await http.DeleteAsync("/api/users/1")).StatusCode);
await app.StopAsync();
[ApiController, Route("api/users")]
public class UsersController : ControllerBase
{
    [HttpGet("{id:int}")] public IActionResult Get(int id) => id == 1 ? Ok("Asha") : NotFound();
}` },
      { lv: 'i', kind: 'write', q: 'Add an action <code>GET api/calc/div?a=..&amp;b=..</code> returning <code>ActionResult&lt;int&gt;</code>: <code>BadRequest("b is zero")</code> when b is 0, else the quotient. Print the bodies for <code>a=9&amp;b=3</code> and the status for <code>b=0</code>: <code>3</code> then <code>400</code>', id: 'web-controllers-p4', code: String.raw`
using Microsoft.AspNetCore.Mvc;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/api/calc/div?a=9&b=3"));
Console.WriteLine((int)(await http.GetAsync("/api/calc/div?a=9&b=0")).StatusCode);
await app.StopAsync();
[ApiController, Route("api/calc")]
public class CalcController : ControllerBase
{
    [HttpGet("div")]
    public ActionResult<int> Div(int a, int b) => b == 0 ? BadRequest("b is zero") : a / b;
}` },
      { lv: 'a', kind: 'write', q: 'Inject a singleton <code>Inventory</code> (a dictionary <code>{"pen": 5}</code>) into a controller. <code>POST api/inventory/{item}/take</code> decreases the count and returns the new count, or <code>Conflict()</code> when it would go below zero. Take a pen 6 times and print the last status code: <code>409</code>', id: 'web-controllers-p5', code: String.raw`
using Microsoft.AspNetCore.Mvc;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddControllers();
builder.Services.AddSingleton<Inventory>();
var app = builder.Build();
app.MapControllers();
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
HttpResponseMessage? last = null;
for (int i = 0; i < 6; i++) last = await http.PostAsync("/api/inventory/pen/take", null);
Console.WriteLine((int)last!.StatusCode);
await app.StopAsync();
public class Inventory { public Dictionary<string, int> Counts { get; } = new() { ["pen"] = 5 }; }
[ApiController, Route("api/inventory")]
public class InventoryController(Inventory inv) : ControllerBase
{
    [HttpPost("{item}/take")]
    public ActionResult<int> Take(string item)
    {
        if (!inv.Counts.TryGetValue(item, out var n)) return NotFound();
        if (n == 0) return Conflict();
        return inv.Counts[item] = n - 1;
    }
}` },
      { lv: 'h', kind: 'write', q: 'Write a controller with <code>[Range(1, 5)]</code> on a query parameter <code>stars</code> of <code>POST api/reviews</code>. With <code>[ApiController]</code> the framework returns 400 automatically. Print the codes for stars=3 and stars=9: <code>200 400</code>', id: 'web-controllers-p6', code: String.raw`
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var a = await http.PostAsync("/api/reviews?stars=3", null);
var b = await http.PostAsync("/api/reviews?stars=9", null);
Console.WriteLine($"{(int)a.StatusCode} {(int)b.StatusCode}");
await app.StopAsync();
[ApiController, Route("api/reviews")]
public class ReviewsController : ControllerBase
{
    [HttpPost] public IActionResult Post([FromQuery, Range(1, 5)] int stars) => Ok(stars);
}` },
      { lv: 'a', kind: 'think', q: 'Your team starts a new small service with five endpoints. Minimal APIs or controllers?', answer: 'Minimal APIs are the default choice for new, small services: less code, faster startup, and AOT-friendly. Controllers make sense when the team already has a large controller-based codebase, needs MVC features such as rich filters and model binding conventions everywhere, or wants one consistent style across many endpoints. Both run on the same pipeline, so mixing them is allowed.' }
    ] },

  { id: 'web-filters', title: 'Filters: code around endpoints',
    plain: 'A <b>filter</b> runs before and after one endpoint (or a group), like middleware that only applies where you attach it. Minimal APIs use <b>endpoint filters</b>; controllers have <b>action filters</b>.',
    think: 'Middleware is airport security that everyone passes. A filter is the extra check at one specific gate.',
    syntax: String.raw`app.MapGet("/x", handler)
   .AddEndpointFilter(async (ctx, next) =>
   {
       // before: read ctx.Arguments, maybe return early
       var result = await next(ctx);
       // after: inspect or replace the result
       return result;
   });

// controllers
public class LogFilter : IActionFilter { OnActionExecuting / OnActionExecuted }`,
    body: `<p>Filters see the handler\'s <b>bound arguments</b> (<code>ctx.Arguments</code>), which middleware cannot. That makes them a good place for validation, argument logging and per-endpoint rules. Several filters run in the order they were added, nesting like middleware.</p>`,
    examples: [
      { t: 'An endpoint filter that checks and times', id: 'web-filters-ex1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();

var log = new List<string>();
app.MapGet("/square/{n:int}", (int n) => { log.Add("handler"); return n * n; })
   .AddEndpointFilter(async (ctx, next) =>
   {
       var n = ctx.GetArgument<int>(0);
       log.Add($"filter in (n={n})");
       if (n > 1000) return Results.BadRequest("too big");
       var result = await next(ctx);
       log.Add("filter out");
       return result;
   });

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/square/12"));
Console.WriteLine((int)(await http.GetAsync("/square/5000")).StatusCode);
Console.WriteLine(string.Join(" | ", log));
await app.StopAsync();`, expect: 'For 5000 the filter returns early, so the handler never runs.' },
      { t: 'One filter for a whole group', id: 'web-filters-ex2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();

var admin = app.MapGroup("/admin").AddEndpointFilter(async (ctx, next) =>
    ctx.HttpContext.Request.Headers["X-Role"] == "admin" ? await next(ctx) : Results.StatusCode(403));
admin.MapGet("/users", () => "all users");
admin.MapGet("/stats", () => "stats");
app.MapGet("/public", () => "anyone");

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
foreach (var url in new[] { "/public", "/admin/users", "/admin/stats" })
    Console.WriteLine($"{url,-13} {(int)(await http.GetAsync(url)).StatusCode}");
http.DefaultRequestHeaders.Add("X-Role", "admin");
Console.WriteLine($"{"/admin/users",-13} {(int)(await http.GetAsync("/admin/users")).StatusCode} (with X-Role: admin)");
await app.StopAsync();`, expect: 'This shows how filters attach to groups. For real access control use authorization (next topics), not a header anyone can send.' },
      { t: 'An action filter for controllers', id: 'web-filters-ex3', code: String.raw`
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddControllers(o => o.Filters.Add<StampFilter>());
var app = builder.Build();
app.MapControllers();

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.GetAsync("/api/hello");
Console.WriteLine($"{await r.Content.ReadAsStringAsync()} / {r.Headers.GetValues("X-Action").First()}");
await app.StopAsync();

public class StampFilter : IActionFilter
{
    public void OnActionExecuting(ActionExecutingContext ctx) =>
        ctx.HttpContext.Response.Headers["X-Action"] = ctx.ActionDescriptor.DisplayName?.Split(' ')[0].Split('.').Last() ?? "?";
    public void OnActionExecuted(ActionExecutedContext ctx) { }
}

[ApiController, Route("api/hello")]
public class HelloController : ControllerBase
{
    [HttpGet] public string Get() => "hi";
}`, expect: 'A global action filter runs around every controller action.' }
    ],
    warn: ['Filters run only for the endpoints they are attached to. Something that must apply to every request, such as error handling or CORS, belongs in middleware.'],
    tips: ['Implement <code>IEndpointFilter</code> as a class when a filter is reused, and register it with <code>.AddEndpointFilter&lt;MyFilter&gt;()</code>; it can take services in its constructor.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-filters-p1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/", () => "core").AddEndpointFilter(async (ctx, next) => $"[{await next(ctx)}]");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/"));
await app.StopAsync();` },
      { lv: 'e', kind: 'write', q: 'Add a filter to <code>GET /echo/{text}</code> that returns 400 when the text is longer than 5 characters. Print codes for <code>hi</code> and <code>toolongtext</code>: <code>200 400</code>', id: 'web-filters-p2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/echo/{text}", (string text) => text)
   .AddEndpointFilter(async (ctx, next) => ctx.GetArgument<string>(0).Length > 5 ? Results.BadRequest() : await next(ctx));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var a = await http.GetAsync("/echo/hi");
var b = await http.GetAsync("/echo/toolongtext");
Console.WriteLine($"{(int)a.StatusCode} {(int)b.StatusCode}");
await app.StopAsync();` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'web-filters-p3', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
var order = "";
app.MapGet("/", () => { order += "H"; return order; })
   .AddEndpointFilter(async (c, n) => { order += "1"; var r = await n(c); order += "1"; return r; })
   .AddEndpointFilter(async (c, n) => { order += "2"; var r = await n(c); order += "2"; return r; });
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var body = await http.GetStringAsync("/");
Console.WriteLine($"{body} {order}");
await app.StopAsync();` },
      { lv: 'i', kind: 'write', q: 'Put a group <code>/v2</code> behind a filter that adds the header <code>X-Api-Version: 2</code> to every response. Map <code>GET /v2/info</code>. Print the header value: <code>2</code>', id: 'web-filters-p4', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
var v2 = app.MapGroup("/v2").AddEndpointFilter(async (ctx, next) =>
{
    ctx.HttpContext.Response.Headers["X-Api-Version"] = "2";
    return await next(ctx);
});
v2.MapGet("/info", () => "info");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.GetAsync("/v2/info");
Console.WriteLine(r.Headers.GetValues("X-Api-Version").First());
await app.StopAsync();` },
      { lv: 'a', kind: 'write', q: 'Write a class filter <code>UpperCaseFilter : IEndpointFilter</code> that turns a string result into upper case. Use it on <code>GET /shout/{w}</code>. Call with <code>hello</code>. Output: <code>HELLO</code>', id: 'web-filters-p5', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/shout/{w}", (string w) => w).AddEndpointFilter<UpperCaseFilter>();
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/shout/hello"));
await app.StopAsync();
class UpperCaseFilter : IEndpointFilter
{
    public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext ctx, EndpointFilterDelegate next)
    {
        var result = await next(ctx);
        return result is string s ? s.ToUpperInvariant() : result;
    }
}` },
      { lv: 'h', kind: 'write', q: 'Write a filter that caches results per argument in a dictionary: the first call for an id runs the handler, later calls return the stored result. The handler counts its runs. Call <code>/slow/1</code>, <code>/slow/1</code>, <code>/slow/2</code> and print the run count: <code>2</code>', id: 'web-filters-p6', code: String.raw`
using System.Collections.Concurrent;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
int runs = 0;
var cache = new ConcurrentDictionary<int, object?>();
app.MapGet("/slow/{id:int}", (int id) => { runs++; return $"value {id}"; })
   .AddEndpointFilter(async (ctx, next) =>
   {
       var id = ctx.GetArgument<int>(0);
       if (cache.TryGetValue(id, out var hit)) return hit;
       var result = await next(ctx);
       cache[id] = result;
       return result;
   });
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
await http.GetStringAsync("/slow/1");
await http.GetStringAsync("/slow/1");
await http.GetStringAsync("/slow/2");
Console.WriteLine(runs);
await app.StopAsync();` },
      { lv: 'a', kind: 'think', q: 'When is a filter a better choice than middleware?', answer: 'When the logic applies to specific endpoints, not every request, and when it needs the endpoint\'s bound arguments or its result object (not just raw bytes). Validation of a typed body, per-endpoint auditing, and shaping results are filter jobs. Cross-cutting concerns for all requests (errors, CORS, compression, auth) stay in middleware.' }
    ] },

  { id: 'web-auth', title: 'Authentication and authorization',
    plain: '<b>Authentication</b> answers "who are you?" and builds a <code>ClaimsPrincipal</code> for the request. <b>Authorization</b> answers "are you allowed?" using that principal, roles and policies. Missing identity gives <b>401</b>; known identity without permission gives <b>403</b>.',
    think: 'Authentication is showing your ID card at the building entrance. Authorization is whether that card opens the server room door.',
    syntax: String.raw`builder.Services.AddAuthentication("Cookies").AddCookie();      // or a JWT bearer scheme
builder.Services.AddAuthorizationBuilder()
    .AddPolicy("Admins", p => p.RequireRole("admin"));
app.UseAuthentication();
app.UseAuthorization();
app.MapGet("/me", (ClaimsPrincipal user) => ...).RequireAuthorization();
app.MapGet("/admin", ...).RequireAuthorization("Admins");
// controllers: [Authorize], [Authorize(Roles = "admin")], [AllowAnonymous]`,
    body: `<p>A <b>claim</b> is a fact about the user (name, email, role, tenant). An <b>authentication scheme</b> knows how to read identity from a request: cookies for browser apps, <b>JWT bearer tokens</b> for APIs, API keys, certificates. A <b>policy</b> is a named rule built from requirements (has role, has claim, custom check).</p>
<p>The examples use a tiny custom scheme that trusts an <code>X-User</code> header so the flow can run here. <b>Never ship that</b>: anyone can send any header. Real apps use cookies, JWTs from an identity provider (Entra ID, Auth0, Keycloak, Duende) or ASP.NET Core Identity.</p>`,
    examples: [
      { t: '401 vs 403 with a policy', id: 'web-auth-ex1', code: String.raw`
using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddAuthentication("Demo").AddScheme<AuthenticationSchemeOptions, DemoHeaderAuth>("Demo", null);
builder.Services.AddAuthorizationBuilder().AddPolicy("Admins", p => p.RequireRole("admin"));
var app = builder.Build();
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/public", () => "anyone can see this");
app.MapGet("/me", (ClaimsPrincipal user) => $"you are {user.Identity!.Name}").RequireAuthorization();
app.MapGet("/admin", () => "admin area").RequireAuthorization("Admins");

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
async Task Call(string url, string? user)
{
    var req = new HttpRequestMessage(HttpMethod.Get, url);
    if (user != null) req.Headers.Add("X-User", user);
    var r = await http.SendAsync(req);
    var body = r.IsSuccessStatusCode ? await r.Content.ReadAsStringAsync() : "";
    Console.WriteLine($"{url,-8} as {user ?? "nobody",-11} {(int)r.StatusCode} {body}");
}
await Call("/public", null);
await Call("/me", null);
await Call("/me", "asha");
await Call("/admin", "asha");
await Call("/admin", "ravi:admin");
await app.StopAsync();

// DEMO ONLY: trusts a header. Shows the flow; never use this in a real app.
class DemoHeaderAuth(IOptionsMonitor<AuthenticationSchemeOptions> o, ILoggerFactory l, UrlEncoder e)
    : AuthenticationHandler<AuthenticationSchemeOptions>(o, l, e)
{
    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        if (!Request.Headers.TryGetValue("X-User", out var value)) return Task.FromResult(AuthenticateResult.NoResult());
        var parts = value.ToString().Split(':');            // "name" or "name:role"
        var claims = new List<Claim> { new(ClaimTypes.Name, parts[0]) };
        if (parts.Length > 1) claims.Add(new Claim(ClaimTypes.Role, parts[1]));
        var principal = new ClaimsPrincipal(new ClaimsIdentity(claims, Scheme.Name));
        return Task.FromResult(AuthenticateResult.Success(new AuthenticationTicket(principal, Scheme.Name)));
    }
}`, expect: 'No identity: <b>401</b>. Asha is known but is not an admin: <b>403</b>.' },
      { t: 'Cookie sign-in and sign-out', id: 'web-auth-ex2', code: String.raw`
using System.Net;
using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(o => o.Events.OnRedirectToLogin = ctx => { ctx.Response.StatusCode = 401; return Task.CompletedTask; });
builder.Services.AddAuthorization();
var app = builder.Build();
app.UseAuthentication();
app.UseAuthorization();

app.MapPost("/login/{name}", async (string name, HttpContext ctx) =>
{
    var id = new ClaimsIdentity([new Claim(ClaimTypes.Name, name)], CookieAuthenticationDefaults.AuthenticationScheme);
    await ctx.SignInAsync(new ClaimsPrincipal(id));    // sends a Set-Cookie header
    return "signed in";
});
app.MapPost("/logout", async (HttpContext ctx) => { await ctx.SignOutAsync(); return "signed out"; });
app.MapGet("/profile", (ClaimsPrincipal u) => $"profile of {u.Identity!.Name}").RequireAuthorization();

await app.StartAsync();
var cookies = new CookieContainer();
using var http = new HttpClient(new HttpClientHandler { CookieContainer = cookies }) { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine((int)(await http.GetAsync("/profile")).StatusCode);
await http.PostAsync("/login/meena", null);
Console.WriteLine($"cookies stored: {cookies.Count}");
Console.WriteLine(await http.GetStringAsync("/profile"));
await http.PostAsync("/logout", null);
Console.WriteLine((int)(await http.GetAsync("/profile")).StatusCode);
await app.StopAsync();`, expect: 'The client stores the encrypted auth cookie and sends it back automatically, just like a browser.' },
      { t: 'JWT bearer tokens (needs a NuGet package)', src: String.raw`// dotnet add package Microsoft.AspNetCore.Authentication.JwtBearer
builder.Services.AddAuthentication().AddJwtBearer(o =>
{
    o.Authority = "https://login.example.com/";     // your identity provider
    o.Audience = "orders-api";
});
builder.Services.AddAuthorization();

app.UseAuthentication();
app.UseAuthorization();
app.MapGet("/orders", () => ...).RequireAuthorization();

// Client sends:  Authorization: Bearer eyJhbGciOi...
// The handler checks the signature, issuer, audience and expiry,
// then turns the token's claims into the ClaimsPrincipal.`, label: 'Program.cs' }
    ],
    warn: ['<code>UseAuthentication()</code> must come before <code>UseAuthorization()</code>. The other way round, every request looks anonymous.', 'Never build your own password storage or token signing. Use ASP.NET Core Identity or an identity provider; they handle hashing, lockout, rotation and many attacks you would miss.'],
    tips: ['Prefer <b>policies</b> over checking role names all over your code. A policy such as <code>"CanRefund"</code> can later change from "role is admin" to "is manager and amount &lt; 500" in one place.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print? (Same demo header scheme.)', id: 'web-auth-p1', code: String.raw`
using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Options;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddAuthentication("Demo").AddScheme<AuthenticationSchemeOptions, DemoAuth>("Demo", null);
builder.Services.AddAuthorization();
var app = builder.Build();
app.UseAuthentication();
app.UseAuthorization();
app.MapGet("/secret", () => "s").RequireAuthorization();
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var a = await http.GetAsync("/secret");
http.DefaultRequestHeaders.Add("X-User", "asha");
var b = await http.GetAsync("/secret");
Console.WriteLine($"{(int)a.StatusCode} {(int)b.StatusCode}");
await app.StopAsync();
class DemoAuth(IOptionsMonitor<AuthenticationSchemeOptions> o, ILoggerFactory l, UrlEncoder e) : AuthenticationHandler<AuthenticationSchemeOptions>(o, l, e)
{
    protected override Task<AuthenticateResult> HandleAuthenticateAsync() =>
        Task.FromResult(Request.Headers.TryGetValue("X-User", out var u)
            ? AuthenticateResult.Success(new AuthenticationTicket(new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.Name, u.ToString())], "Demo")), "Demo"))
            : AuthenticateResult.NoResult());
}` },
      { lv: 'e', kind: 'think', q: 'A logged-in user requests a page they are not allowed to see. Should the API answer 401 or 403?', answer: '403 Forbidden. The server knows who they are (authentication succeeded) but they lack permission. 401 Unauthorized means "I do not know who you are; please authenticate".' },
      { lv: 'i', kind: 'write', q: 'Using the demo header scheme from the examples (copy the handler), add a policy <code>"Editors"</code> requiring role <code>editor</code> on <code>POST /articles</code>. Print the codes for <code>X-User: ravi</code> and <code>X-User: meena:editor</code>: <code>403 200</code>', id: 'web-auth-p3', code: String.raw`
using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Options;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddAuthentication("Demo").AddScheme<AuthenticationSchemeOptions, DemoAuth>("Demo", null);
builder.Services.AddAuthorizationBuilder().AddPolicy("Editors", p => p.RequireRole("editor"));
var app = builder.Build();
app.UseAuthentication();
app.UseAuthorization();
app.MapPost("/articles", () => "saved").RequireAuthorization("Editors");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
async Task<int> Post(string user)
{
    var req = new HttpRequestMessage(HttpMethod.Post, "/articles");
    req.Headers.Add("X-User", user);
    return (int)(await http.SendAsync(req)).StatusCode;
}
Console.WriteLine($"{await Post("ravi")} {await Post("meena:editor")}");
await app.StopAsync();
class DemoAuth(IOptionsMonitor<AuthenticationSchemeOptions> o, ILoggerFactory l, UrlEncoder e) : AuthenticationHandler<AuthenticationSchemeOptions>(o, l, e)
{
    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        if (!Request.Headers.TryGetValue("X-User", out var v)) return Task.FromResult(AuthenticateResult.NoResult());
        var parts = v.ToString().Split(':');
        var claims = new List<Claim> { new(ClaimTypes.Name, parts[0]) };
        if (parts.Length > 1) claims.Add(new Claim(ClaimTypes.Role, parts[1]));
        return Task.FromResult(AuthenticateResult.Success(new AuthenticationTicket(new ClaimsPrincipal(new ClaimsIdentity(claims, "Demo")), "Demo")));
    }
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'web-auth-p4', code: String.raw`
using System.Security.Claims;
var identity = new ClaimsIdentity([new Claim(ClaimTypes.Name, "asha"), new Claim(ClaimTypes.Role, "admin"), new Claim("tenant", "acme")], "Demo");
var user = new ClaimsPrincipal(identity);
Console.WriteLine($"{user.Identity!.Name} {user.IsInRole("admin")} {user.IsInRole("editor")} {user.FindFirst("tenant")?.Value}");
var anonymous = new ClaimsPrincipal(new ClaimsIdentity());
Console.WriteLine(anonymous.Identity!.IsAuthenticated);` },
      { lv: 'a', kind: 'write', q: 'Create a policy <code>"AcmeOnly"</code> with <code>RequireClaim("tenant", "acme")</code>. Build principals in code and check them with <code>IAuthorizationService.AuthorizeAsync(user, "AcmeOnly")</code> from a <code>ServiceCollection</code> (no web server needed). Print the results for tenant acme and tenant globex: <code>True False</code>', hint: 'Add <code>AddLogging()</code> and <code>AddAuthorizationBuilder()</code> to a <code>ServiceCollection</code>, build it, resolve <code>IAuthorizationService</code>. Needs <code>using Microsoft.AspNetCore.Authorization;</code>.', id: 'web-auth-p5', code: String.raw`
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
var services = new ServiceCollection();
services.AddLogging();
services.AddAuthorizationBuilder().AddPolicy("AcmeOnly", p => p.RequireClaim("tenant", "acme"));
using var sp = services.BuildServiceProvider();
var auth = sp.GetRequiredService<IAuthorizationService>();
ClaimsPrincipal User(string tenant) => new(new ClaimsIdentity([new Claim("tenant", tenant)], "Demo"));
var a = await auth.AuthorizeAsync(User("acme"), "AcmeOnly");
var b = await auth.AuthorizeAsync(User("globex"), "AcmeOnly");
Console.WriteLine($"{a.Succeeded} {b.Succeeded}");` },
      { lv: 'h', kind: 'write', q: 'Write a custom requirement <code>MinimumAge(18)</code> with a handler that reads a <code>"birthyear"</code> claim and succeeds when <code>2026 - year &gt;= 18</code>. Check users born in 2000 and 2012 with <code>IAuthorizationService</code> (as in the previous question). Output: <code>True False</code>', id: 'web-auth-p6', code: String.raw`
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
var services = new ServiceCollection();
services.AddLogging();
services.AddSingleton<IAuthorizationHandler, MinimumAgeHandler>();
services.AddAuthorizationBuilder().AddPolicy("Adults", p => p.AddRequirements(new MinimumAge(18)));
using var sp = services.BuildServiceProvider();
var auth = sp.GetRequiredService<IAuthorizationService>();
ClaimsPrincipal Born(int year) => new(new ClaimsIdentity([new Claim("birthyear", year.ToString())], "Demo"));
Console.WriteLine($"{(await auth.AuthorizeAsync(Born(2000), "Adults")).Succeeded} {(await auth.AuthorizeAsync(Born(2012), "Adults")).Succeeded}");
record MinimumAge(int Years) : IAuthorizationRequirement;
class MinimumAgeHandler : AuthorizationHandler<MinimumAge>
{
    protected override Task HandleRequirementAsync(AuthorizationHandlerContext ctx, MinimumAge req)
    {
        if (int.TryParse(ctx.User.FindFirst("birthyear")?.Value, out var y) && 2026 - y >= req.Years) ctx.Succeed(req);
        return Task.CompletedTask;
    }
}` },
      { lv: 'a', kind: 'think', q: 'Why is the demo <code>X-User</code> header scheme dangerous in a real app?', answer: 'The server believes whatever the client writes. Any caller can send <code>X-User: anyone:admin</code> and become an admin. Real schemes rely on something the client cannot forge: a cookie or token signed with a server secret, a password checked against a hash, or a certificate.' }
    ] },

  { id: 'web-cors', title: 'CORS: letting browsers on other sites call your API',
    plain: 'Browsers block JavaScript on <code>https://shop.com</code> from reading responses from <code>https://api.other.com</code> unless the API says it is allowed. <b>CORS</b> (Cross-Origin Resource Sharing) is how the API says so, using <code>Access-Control-Allow-*</code> response headers.',
    think: 'The browser is a careful receptionist: before passing a message from a stranger, it checks the API\'s guest list (the CORS headers). Servers and tools such as curl ignore the guest list entirely.',
    syntax: String.raw`builder.Services.AddCors(o => o.AddPolicy("web", p => p
    .WithOrigins("https://shop.example.com")
    .WithMethods("GET", "POST")
    .WithHeaders("Content-Type")));
app.UseCors("web");          // or .RequireCors("web") per endpoint`,
    body: `<p>An <b>origin</b> is scheme + host + port. For "simple" requests the browser sends them and checks <code>Access-Control-Allow-Origin</code> on the response. For others (JSON POST, custom headers, PUT/DELETE) it first sends a <b>preflight</b>: an <code>OPTIONS</code> request asking which methods and headers are allowed.</p>
<p>CORS is a <b>browser</b> safety feature, not a security boundary for your API. It does not stop server-to-server calls or attackers with curl; authentication does that.</p>`,
    examples: [
      { t: 'Allowed and blocked origins, plus a preflight', id: 'web-cors-ex1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddCors(o => o.AddPolicy("shop", p => p
    .WithOrigins("https://shop.example.com")
    .WithMethods("GET", "POST")
    .WithHeaders("Content-Type")));
var app = builder.Build();
app.UseCors("shop");
app.MapGet("/prices", () => new { tea = 1.5 });

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
foreach (var origin in new[] { "https://shop.example.com", "https://evil.example.net" })
{
    var req = new HttpRequestMessage(HttpMethod.Get, "/prices");
    req.Headers.Add("Origin", origin);
    var r = await http.SendAsync(req);
    var allow = r.Headers.TryGetValues("Access-Control-Allow-Origin", out var v) ? v.First() : "(none)";
    Console.WriteLine($"GET from {origin}: {(int)r.StatusCode}, Allow-Origin = {allow}");
}
var pre = new HttpRequestMessage(HttpMethod.Options, "/prices");
pre.Headers.Add("Origin", "https://shop.example.com");
pre.Headers.Add("Access-Control-Request-Method", "POST");
pre.Headers.Add("Access-Control-Request-Headers", "content-type");
var p = await http.SendAsync(pre);
Console.WriteLine($"Preflight: {(int)p.StatusCode}, methods = {string.Join(",", p.Headers.GetValues("Access-Control-Allow-Methods"))}");
await app.StopAsync();`, expect: 'The server still answers <b>200</b> to the evil origin; it just leaves out the allow header, so the <b>browser</b> refuses to hand the response to that page\'s JavaScript.' }
    ],
    warn: ['<code>AllowAnyOrigin()</code> together with credentials (cookies) is not allowed, and <code>SetIsOriginAllowed(_ =&gt; true)</code> with <code>AllowCredentials()</code> lets every website act as the logged-in user. List your real origins.'],
    tips: ['Put <code>UseCors</code> after routing and before authentication and authorization, so preflight requests (which carry no credentials) are answered before auth rejects them.'],
    practice: [
      { lv: 'e', kind: 'think', q: 'Does CORS stop an attacker from calling your API with curl?', answer: 'No. CORS is enforced by browsers to protect users from malicious pages reading data with the user\'s cookies. curl, servers and scripts ignore it. Protect the API with authentication and authorization.' },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-cors-p2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins("https://a.com")));
var app = builder.Build();
app.UseCors();
app.MapGet("/", () => "x");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r1 = await http.GetAsync("/");
var req = new HttpRequestMessage(HttpMethod.Get, "/");
req.Headers.Add("Origin", "https://a.com");
var r2 = await http.SendAsync(req);
Console.WriteLine($"{r1.Headers.Contains("Access-Control-Allow-Origin")} {r2.Headers.GetValues("Access-Control-Allow-Origin").First()}");
await app.StopAsync();` },
      { lv: 'i', kind: 'write', q: 'Allow two origins, <code>https://a.com</code> and <code>https://b.com</code>, in a default policy. Send GET requests with Origin <code>https://b.com</code> and <code>https://c.com</code> and print whether each response has the allow header: <code>True False</code>', id: 'web-cors-p3', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins("https://a.com", "https://b.com")));
var app = builder.Build();
app.UseCors();
app.MapGet("/", () => "x");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
async Task<bool> Allowed(string origin)
{
    var req = new HttpRequestMessage(HttpMethod.Get, "/");
    req.Headers.Add("Origin", origin);
    return (await http.SendAsync(req)).Headers.Contains("Access-Control-Allow-Origin");
}
Console.WriteLine($"{await Allowed("https://b.com")} {await Allowed("https://c.com")}");
await app.StopAsync();` },
      { lv: 'i', kind: 'predict', q: 'What does this print? (A preflight for DELETE against a policy that allows only GET.)', id: 'web-cors-p4', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins("https://a.com").WithMethods("GET")));
var app = builder.Build();
app.UseCors();
app.MapDelete("/item", () => "deleted");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var pre = new HttpRequestMessage(HttpMethod.Options, "/item");
pre.Headers.Add("Origin", "https://a.com");
pre.Headers.Add("Access-Control-Request-Method", "DELETE");
var r = await http.SendAsync(pre);
Console.WriteLine($"{(int)r.StatusCode} {r.Headers.Contains("Access-Control-Allow-Methods")}");
await app.StopAsync();` },
      { lv: 'a', kind: 'write', q: 'Apply CORS to one endpoint only: a named policy <code>"partners"</code> allowing <code>https://partner.com</code>, used with <code>.RequireCors("partners")</code> on <code>GET /feed</code>; <code>GET /other</code> has no CORS. Send Origin <code>https://partner.com</code> to both and print whether each has the allow header: <code>True False</code>', id: 'web-cors-p5', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddCors(o => o.AddPolicy("partners", p => p.WithOrigins("https://partner.com")));
var app = builder.Build();
app.UseCors();
app.MapGet("/feed", () => "feed").RequireCors("partners");
app.MapGet("/other", () => "other");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
async Task<bool> Has(string url)
{
    var req = new HttpRequestMessage(HttpMethod.Get, url);
    req.Headers.Add("Origin", "https://partner.com");
    return (await http.SendAsync(req)).Headers.Contains("Access-Control-Allow-Origin");
}
Console.WriteLine($"{await Has("/feed")} {await Has("/other")}");
await app.StopAsync();` },
      { lv: 'h', kind: 'write', q: 'Allow credentials for <code>https://app.com</code> with <code>AllowCredentials()</code>. Send a GET with that Origin and print the two headers <code>Access-Control-Allow-Origin</code> and <code>Access-Control-Allow-Credentials</code>: <code>https://app.com true</code>', id: 'web-cors-p6', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins("https://app.com").AllowCredentials()));
var app = builder.Build();
app.UseCors();
app.MapGet("/", () => "x");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var req = new HttpRequestMessage(HttpMethod.Get, "/");
req.Headers.Add("Origin", "https://app.com");
var r = await http.SendAsync(req);
Console.WriteLine($"{r.Headers.GetValues("Access-Control-Allow-Origin").First()} {r.Headers.GetValues("Access-Control-Allow-Credentials").First()}");
await app.StopAsync();` }
    ] }
]},
{ name: 'Performance and operations', topics: [
  { id: 'web-caching', title: 'Caching: memory cache and output cache',
    plain: 'Caching keeps a computed answer so the next request can reuse it instead of doing the slow work again. <b>IMemoryCache</b> stores any object you choose inside the app; <b>output caching</b> stores whole HTTP responses for chosen endpoints.',
    think: 'A memory cache is the notepad by the phone where you jot down an answer you looked up. Output caching is a stack of photocopies of a page you hand out until it goes out of date.',
    syntax: String.raw`builder.Services.AddMemoryCache();
var value = await cache.GetOrCreateAsync(key, async entry =>
{
    entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5);
    return await LoadSlowly();
});

builder.Services.AddOutputCache();
app.UseOutputCache();
app.MapGet("/menu", ...).CacheOutput(p => p.Expire(TimeSpan.FromSeconds(30)).SetVaryByQuery("lang"));`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Kind</th><th>Where it lives</th><th>Good for</th></tr>
<tr><td><code>IMemoryCache</code></td><td>This server\'s memory</td><td>Lookups, reference data, expensive computations</td></tr>
<tr><td>Output cache</td><td>This server (or Redis with a package)</td><td>Whole GET responses that are the same for many users</td></tr>
<tr><td><code>IDistributedCache</code> / <code>HybridCache</code></td><td>Redis, SQL Server…</td><td>Sharing a cache across many servers</td></tr>
<tr><td>HTTP caching headers</td><td>Browsers, CDNs</td><td>Static files, public content</td></tr></table></div>
<p>The hard part of caching is <b>invalidation</b>: deciding when stored data is stale. Use expiry times, and evict entries (or output cache tags) when the underlying data changes.</p>`,
    examples: [
      { t: 'IMemoryCache: only the first call does the work', id: 'web-caching-ex1', code: String.raw`
using Microsoft.Extensions.Caching.Memory;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddMemoryCache();
var app = builder.Build();

int databaseCalls = 0;
app.MapGet("/rates/{currency}", async (string currency, IMemoryCache cache) =>
{
    var rate = await cache.GetOrCreateAsync($"rate:{currency}", async entry =>
    {
        entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10);
        databaseCalls++;
        await Task.Delay(10);                     // pretend this is slow
        return currency == "USD" ? 83.2m : 90.1m;
    });
    return $"{currency} = {rate}";
});

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
foreach (var c in new[] { "USD", "USD", "EUR", "USD" }) Console.WriteLine(await http.GetStringAsync($"/rates/{c}"));
Console.WriteLine($"database calls: {databaseCalls}");
await app.StopAsync();` },
      { t: 'Output caching and evicting by tag', id: 'web-caching-ex2', code: String.raw`
using Microsoft.AspNetCore.OutputCaching;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddOutputCache();
var app = builder.Build();
app.UseOutputCache();

int renders = 0;
var menu = new List<string> { "tea", "coffee" };
app.MapGet("/menu", () => $"render #{++renders}: {string.Join(", ", menu)}")
   .CacheOutput(p => p.Expire(TimeSpan.FromMinutes(5)).Tag("menu"));
app.MapPost("/menu/{item}", async (string item, IOutputCacheStore store, CancellationToken ct) =>
{
    menu.Add(item);
    await store.EvictByTagAsync("menu", ct);       // the cached page is now stale
    return Results.NoContent();
});

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/menu"));
Console.WriteLine(await http.GetStringAsync("/menu"));
await http.PostAsync("/menu/juice", null);
Console.WriteLine(await http.GetStringAsync("/menu"));
await app.StopAsync();`, expect: 'The second GET is served from the cache (still render #1). After the POST evicts the tag, the menu is rendered again.' }
    ],
    warn: ['Output caching is for responses that are the same for everyone. Never output-cache pages that contain one user\'s data unless you vary by user, or one user will see another\'s data. By default, requests with an <code>Authorization</code> header or cookies are not cached.'],
    tips: ['With several servers behind a load balancer, each has its own memory cache. Use a distributed cache or .NET 9+ <code>HybridCache</code> (memory + Redis) when all servers must agree.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-caching-p1', code: String.raw`
using Microsoft.Extensions.Caching.Memory;
using var cache = new MemoryCache(new MemoryCacheOptions());
int calls = 0;
string Get(string k) => cache.GetOrCreate(k, e => { calls++; return k.ToUpper(); })!;
Console.WriteLine(Get("a") + Get("b") + Get("a") + Get("a"));
Console.WriteLine(calls);` },
      { lv: 'e', kind: 'write', q: 'Use <code>MemoryCache</code> directly: <code>Set("greeting", "hello")</code>, then print <code>TryGetValue</code> for <code>"greeting"</code> and for <code>"missing"</code> on one line: <code>True False</code>', id: 'web-caching-p2', code: String.raw`
using Microsoft.Extensions.Caching.Memory;
using var cache = new MemoryCache(new MemoryCacheOptions());
cache.Set("greeting", "hello");
Console.WriteLine($"{cache.TryGetValue("greeting", out _)} {cache.TryGetValue("missing", out _)}");` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'web-caching-p3', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddOutputCache();
var app = builder.Build();
app.UseOutputCache();
int n = 0;
app.MapGet("/a", () => ++n).CacheOutput();
app.MapGet("/b", () => ++n);
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = new List<string>();
foreach (var u in new[] { "/a", "/a", "/b", "/b", "/a" }) r.Add(await http.GetStringAsync(u));
Console.WriteLine(string.Join(" ", r));
await app.StopAsync();` },
      { lv: 'i', kind: 'write', q: 'Cache <code>GET /square/{n:int}</code> output per route value (the default) and count handler runs. Request 3, 3, 4, 3 and print the run count: <code>2</code>', id: 'web-caching-p4', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddOutputCache();
var app = builder.Build();
app.UseOutputCache();
int runs = 0;
app.MapGet("/square/{n:int}", (int n) => { runs++; return n * n; }).CacheOutput();
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
foreach (var n in new[] { 3, 3, 4, 3 }) await http.GetStringAsync($"/square/{n}");
Console.WriteLine(runs);
await app.StopAsync();` },
      { lv: 'a', kind: 'write', q: 'Cache <code>GET /hello</code> but vary by the query value <code>lang</code>: return <code>hello</code> for <code>en</code> and <code>vanakkam</code> for <code>ta</code>, counting runs. Request en, ta, en, ta and print bodies of the last two plus the run count: <code>hello vanakkam 2</code>', id: 'web-caching-p5', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddOutputCache();
var app = builder.Build();
app.UseOutputCache();
int runs = 0;
app.MapGet("/hello", (string lang) => { runs++; return lang == "ta" ? "vanakkam" : "hello"; })
   .CacheOutput(p => p.SetVaryByQuery("lang"));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
await http.GetStringAsync("/hello?lang=en");
await http.GetStringAsync("/hello?lang=ta");
var a = await http.GetStringAsync("/hello?lang=en");
var b = await http.GetStringAsync("/hello?lang=ta");
Console.WriteLine($"{a} {b} {runs}");
await app.StopAsync();` },
      { lv: 'h', kind: 'write', q: 'Use <code>IMemoryCache</code> with an expiry and a manual removal: cache the product list under key <code>"products"</code>; <code>POST /products/{name}</code> adds a product and calls <code>cache.Remove("products")</code>. GET, POST <code>lamp</code>, GET again, and print the two GET bodies and the number of loads: <code>pen | pen,lamp | 2</code>', id: 'web-caching-p6', code: String.raw`
using Microsoft.Extensions.Caching.Memory;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddMemoryCache();
var app = builder.Build();
var db = new List<string> { "pen" };
int loads = 0;
app.MapGet("/products", (IMemoryCache cache) => cache.GetOrCreate("products", e =>
{
    e.SlidingExpiration = TimeSpan.FromMinutes(1);
    loads++;
    return string.Join(",", db);
}));
app.MapPost("/products/{name}", (string name, IMemoryCache cache) => { db.Add(name); cache.Remove("products"); return Results.NoContent(); });
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var first = await http.GetStringAsync("/products");
await http.PostAsync("/products/lamp", null);
var second = await http.GetStringAsync("/products");
Console.WriteLine($"{first} | {second} | {loads}");
await app.StopAsync();` },
      { lv: 'a', kind: 'think', q: 'Your API runs on four servers behind a load balancer and uses <code>IMemoryCache</code> for product prices. After a price change, some users still see the old price for ten minutes. Why, and how would you fix it?', answer: 'Each server has its own memory cache. The change evicted (or never touched) the entry on only one server, so the other three serve the old price until their entries expire. Use a shared cache (Redis via IDistributedCache or HybridCache), publish an invalidation message to all servers, or use shorter expiry for data that changes.' }
    ] },

  { id: 'web-rate-limiting', title: 'Rate limiting',
    plain: '<b>Rate limiting</b> caps how many requests a client may make in a period. Extra requests get <b>429 Too Many Requests</b>. It protects your app from abuse, runaway clients and expensive endpoints being hammered.',
    think: 'A theme park ride lets 20 people on every 5 minutes. Anyone beyond that waits for the next round (queue) or is turned away (429).',
    syntax: String.raw`using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;

builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    o.AddFixedWindowLimiter("per-minute", w => { w.PermitLimit = 60; w.Window = TimeSpan.FromMinutes(1); });
});
app.UseRateLimiter();
app.MapGet("/search", ...).RequireRateLimiting("per-minute");`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Algorithm</th><th>How it counts</th></tr>
<tr><td>Fixed window</td><td>N requests per window (resets every minute)</td></tr>
<tr><td>Sliding window</td><td>Window split into segments, smoother at the edges</td></tr>
<tr><td>Token bucket</td><td>Tokens refill at a steady rate; bursts allowed up to the bucket size</td></tr>
<tr><td>Concurrency</td><td>At most N requests running at the same time</td></tr></table></div>
<p>By default a named limiter is one shared bucket for everyone. A <b>partitioned</b> limiter gives each user, API key or IP address its own bucket.</p>`,
    examples: [
      { t: 'A fixed window: the third request is rejected', id: 'web-rate-limiting-ex1', code: String.raw`
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    o.AddFixedWindowLimiter("two-per-minute", w =>
    {
        w.PermitLimit = 2;
        w.Window = TimeSpan.FromMinutes(1);
        w.QueueLimit = 0;                 // no waiting: reject at once
    });
});
var app = builder.Build();
app.UseRateLimiter();
app.MapGet("/report", () => "expensive report").RequireRateLimiting("two-per-minute");
app.MapGet("/ping", () => "pong");

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
for (int i = 1; i <= 3; i++) Console.WriteLine($"report #{i}: {(int)(await http.GetAsync("/report")).StatusCode}");
Console.WriteLine($"ping:      {(int)(await http.GetAsync("/ping")).StatusCode}");
await app.StopAsync();`, expect: '<code>/ping</code> has no limiter, so it is unaffected.' },
      { t: 'A separate bucket per API key', id: 'web-rate-limiting-ex2', code: String.raw`
using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = 429;
    o.AddPolicy("per-key", ctx => RateLimitPartition.GetFixedWindowLimiter(
        partitionKey: ctx.Request.Headers["X-Api-Key"].ToString(),
        factory: _ => new FixedWindowRateLimiterOptions { PermitLimit = 1, Window = TimeSpan.FromMinutes(1) }));
});
var app = builder.Build();
app.UseRateLimiter();
app.MapGet("/data", () => "data").RequireRateLimiting("per-key");

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
async Task<int> Call(string key)
{
    var req = new HttpRequestMessage(HttpMethod.Get, "/data");
    req.Headers.Add("X-Api-Key", key);
    return (int)(await http.SendAsync(req)).StatusCode;
}
Console.WriteLine($"alice: {await Call("alice")} {await Call("alice")}");
Console.WriteLine($"bob:   {await Call("bob")}");
await app.StopAsync();`, expect: 'Alice used her one request; Bob still has his own.' }
    ],
    warn: ['Partitioning by IP address treats everyone behind one company proxy or mobile carrier NAT as one client. Prefer an authenticated user id or API key when you have one.'],
    tips: ['Add a <code>Retry-After</code> header in <code>OnRejected</code> so well-behaved clients know when to try again.'],
    practice: [
      { lv: 'e', kind: 'think', q: 'Which HTTP status code means "rate limited", and what should a client do when it gets one?', answer: '<b>429 Too Many Requests</b>. The client should back off: wait (honouring a <code>Retry-After</code> header if present), retry with exponential backoff, and not immediately resend the same request in a loop.' },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-rate-limiting-p2', code: String.raw`
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddRateLimiter(o => { o.RejectionStatusCode = 429; o.AddFixedWindowLimiter("one", w => { w.PermitLimit = 1; w.Window = TimeSpan.FromHours(1); }); });
var app = builder.Build();
app.UseRateLimiter();
app.MapGet("/", () => "ok").RequireRateLimiting("one");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var codes = new List<int>();
for (int i = 0; i < 4; i++) codes.Add((int)(await http.GetAsync("/")).StatusCode);
Console.WriteLine(string.Join(",", codes));
await app.StopAsync();` },
      { lv: 'i', kind: 'write', q: 'Allow 3 requests per hour on <code>GET /api</code>. Send 5 and print how many were rejected: <code>2</code>', id: 'web-rate-limiting-p3', code: String.raw`
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddRateLimiter(o => { o.RejectionStatusCode = 429; o.AddFixedWindowLimiter("three", w => { w.PermitLimit = 3; w.Window = TimeSpan.FromHours(1); }); });
var app = builder.Build();
app.UseRateLimiter();
app.MapGet("/api", () => "ok").RequireRateLimiting("three");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
int rejected = 0;
for (int i = 0; i < 5; i++) if ((int)(await http.GetAsync("/api")).StatusCode == 429) rejected++;
Console.WriteLine(rejected);
await app.StopAsync();` },
      { lv: 'i', kind: 'predict', q: 'What does this print? (The default rejection status is not set.)', id: 'web-rate-limiting-p4', code: String.raw`
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddRateLimiter(o => o.AddFixedWindowLimiter("one", w => { w.PermitLimit = 1; w.Window = TimeSpan.FromHours(1); }));
var app = builder.Build();
app.UseRateLimiter();
app.MapGet("/", () => "ok").RequireRateLimiting("one");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
await http.GetAsync("/");
Console.WriteLine((int)(await http.GetAsync("/")).StatusCode);
await app.StopAsync();` },
      { lv: 'a', kind: 'write', q: 'Set an <code>OnRejected</code> callback that writes the body <code>slow down</code> and the header <code>Retry-After: 60</code>. Limit to 1 request. Print the second response\'s status, header and body: <code>429 60 slow down</code>', id: 'web-rate-limiting-p5', code: String.raw`
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = 429;
    o.OnRejected = async (ctx, ct) =>
    {
        ctx.HttpContext.Response.Headers.RetryAfter = "60";
        await ctx.HttpContext.Response.WriteAsync("slow down", ct);
    };
    o.AddFixedWindowLimiter("one", w => { w.PermitLimit = 1; w.Window = TimeSpan.FromHours(1); });
});
var app = builder.Build();
app.UseRateLimiter();
app.MapGet("/", () => "ok").RequireRateLimiting("one");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
await http.GetAsync("/");
var r = await http.GetAsync("/");
Console.WriteLine($"{(int)r.StatusCode} {r.Headers.GetValues("Retry-After").First()} {await r.Content.ReadAsStringAsync()}");
await app.StopAsync();` },
      { lv: 'h', kind: 'write', q: 'Use a <b>concurrency limiter</b> allowing 1 request at a time with no queue on <code>GET /work</code>, where the handler waits on a <code>TaskCompletionSource</code> you control. Start one request, then send a second while the first is still running, then release the first. Print both status codes in order of sending: <code>200 503</code>', hint: 'Without setting <code>RejectionStatusCode</code> the rejection is 503. Start the first with <code>var first = http.GetAsync("/work");</code> and wait until the handler has started (another TaskCompletionSource) before sending the second.', id: 'web-rate-limiting-p6', code: String.raw`
using Microsoft.AspNetCore.RateLimiting;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddRateLimiter(o => o.AddConcurrencyLimiter("solo", c => { c.PermitLimit = 1; c.QueueLimit = 0; }));
var app = builder.Build();
app.UseRateLimiter();
var started = new TaskCompletionSource();
var release = new TaskCompletionSource();
app.MapGet("/work", async () => { started.TrySetResult(); await release.Task; return "done"; }).RequireRateLimiting("solo");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var first = http.GetAsync("/work");
await started.Task;
var second = await http.GetAsync("/work");
release.SetResult();
var firstResult = await first;
Console.WriteLine($"{(int)firstResult.StatusCode} {(int)second.StatusCode}");
await app.StopAsync();` }
    ] },

  { id: 'web-background', title: 'Background work: hosted services and queues',
    plain: 'A <b>hosted service</b> runs inside your app alongside request handling: it starts with the app and stops with it. <code>BackgroundService</code> is the easy base class. Pair it with a <b>Channel</b> to hand off slow jobs (emails, reports) so requests can return quickly.',
    think: 'A restaurant waiter takes your order and returns to you at once; the kitchen (the background service) works through the order tickets (the channel) at its own pace.',
    syntax: String.raw`builder.Services.AddHostedService<EmailSender>();

class EmailSender : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested) { ... }
    }
}`,
    body: `<p><code>ExecuteAsync</code> starts when the host starts. The <code>stoppingToken</code> is cancelled when the app shuts down, so loops must watch it to stop cleanly.</p>
<p>A hosted service is a <b>singleton</b>. To use scoped services such as a <code>DbContext</code>, create a scope for each job with <code>IServiceScopeFactory</code>. For work that must survive restarts or run on a schedule across servers, use a real queue (Azure Service Bus, RabbitMQ) or a job library (Hangfire, Quartz.NET).</p>`,
    examples: [
      { t: 'A queue drained by a background service', id: 'web-background-ex1', code: String.raw`
using System.Threading.Channels;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddSingleton(Channel.CreateUnbounded<string>());
builder.Services.AddSingleton<Outbox>();
builder.Services.AddHostedService<EmailWorker>();
var app = builder.Build();

app.MapPost("/signup/{email}", async (string email, Channel<string> queue) =>
{
    await queue.Writer.WriteAsync(email);      // hand off; do not send the email here
    return Results.Accepted();
});

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
foreach (var e in new[] { "a@x.com", "b@x.com", "c@x.com" })
    Console.WriteLine($"POST {e}: {(int)(await http.PostAsync($"/signup/{e}", null)).StatusCode}");
var outbox = app.Services.GetRequiredService<Outbox>();
await outbox.WaitFor(3);                       // only so this demo prints a stable result
Console.WriteLine(string.Join(Environment.NewLine, outbox.Sent));
await app.StopAsync();

class Outbox
{
    public List<string> Sent { get; } = new();
    readonly SemaphoreSlim _signal = new(0);
    public void Add(string s) { lock (Sent) Sent.Add(s); _signal.Release(); }
    public async Task WaitFor(int n) { for (int i = 0; i < n; i++) await _signal.WaitAsync(); }
}

class EmailWorker(Channel<string> queue, Outbox outbox) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await foreach (var email in queue.Reader.ReadAllAsync(stoppingToken))
            outbox.Add($"welcome email sent to {email}");
    }
}`, expect: 'Each POST returns <b>202 Accepted</b> at once; the worker sends the emails afterwards, in order.' },
      { t: 'Start and stop: the token tells the loop to finish', id: 'web-background-ex2', code: String.raw`
var builder = Host.CreateApplicationBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSingleton<List<string>>();
builder.Services.AddHostedService<Heartbeat>();
using var host = builder.Build();

await host.StartAsync();
await Task.Delay(50);
await host.StopAsync();
var log = host.Services.GetRequiredService<List<string>>();
Console.WriteLine(log.First());
Console.WriteLine(log.Last());

class Heartbeat(List<string> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        log.Add("started");
        try
        {
            while (true) await Task.Delay(TimeSpan.FromSeconds(10), stoppingToken);
        }
        catch (OperationCanceledException) { log.Add("stopping cleanly"); }
    }
}`, expect: 'A plain <code>Host</code> (no web server) runs hosted services too; this is the Worker Service template.' }
    ],
    warn: ['An unhandled exception in <code>ExecuteAsync</code> stops the whole host by default (since .NET 6). Catch and log errors per job so one bad message does not take the app down.'],
    tips: ['Return <code>202 Accepted</code> (with a URL to check status if needed) when a request queues work instead of finishing it.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-background-p1', code: String.raw`
using System.Threading.Channels;
var ch = Channel.CreateUnbounded<int>();
for (int i = 1; i <= 3; i++) await ch.Writer.WriteAsync(i * 10);
ch.Writer.Complete();
int sum = 0;
await foreach (var x in ch.Reader.ReadAllAsync()) sum += x;
Console.WriteLine(sum);` },
      { lv: 'e', kind: 'think', q: 'Why should a request handler not send an email directly when someone signs up?', answer: 'Sending can be slow or fail (SMTP down, timeouts). The user would wait, and a failure could turn a successful signup into an error. Queue the email and return quickly; a background worker sends it and can retry on failure.' },
      { lv: 'i', kind: 'write', q: 'Write a <code>BackgroundService</code> that adds <code>"ran"</code> to a singleton <code>List&lt;string&gt;</code> once and returns. Run it in a <code>Host.CreateApplicationBuilder</code> host, start, wait 50 ms, stop, and print the list count: <code>1</code>', id: 'web-background-p3', code: String.raw`
var builder = Host.CreateApplicationBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSingleton<List<string>>();
builder.Services.AddHostedService<Once>();
using var host = builder.Build();
await host.StartAsync();
await Task.Delay(50);
await host.StopAsync();
Console.WriteLine(host.Services.GetRequiredService<List<string>>().Count);
class Once(List<string> log) : BackgroundService
{
    protected override Task ExecuteAsync(CancellationToken stoppingToken) { log.Add("ran"); return Task.CompletedTask; }
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'web-background-p4', code: String.raw`
using System.Threading.Channels;
var ch = Channel.CreateBounded<string>(2);
Console.WriteLine(ch.Writer.TryWrite("a"));
Console.WriteLine(ch.Writer.TryWrite("b"));
Console.WriteLine(ch.Writer.TryWrite("c"));
Console.WriteLine(await ch.Reader.ReadAsync());` },
      { lv: 'a', kind: 'write', q: 'A singleton worker must use a scoped <code>Repo</code> (its constructor increments a static counter). In <code>ExecuteAsync</code>, process 3 jobs, creating a new scope for each with <code>IServiceScopeFactory</code>. After stopping, print the number of Repo instances created: <code>3</code>', id: 'web-background-p5', code: String.raw`
var builder = Host.CreateApplicationBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddScoped<Repo>();
builder.Services.AddHostedService<Worker>();
using var host = builder.Build();
await host.StartAsync();
await Worker.Done.Task;
await host.StopAsync();
Console.WriteLine(Repo.Created);
class Repo { public static int Created; public Repo() => Interlocked.Increment(ref Created); }
class Worker(IServiceScopeFactory scopes) : BackgroundService
{
    public static readonly TaskCompletionSource Done = new();
    protected override Task ExecuteAsync(CancellationToken stoppingToken)
    {
        for (int job = 0; job < 3; job++)
        {
            using var scope = scopes.CreateScope();
            scope.ServiceProvider.GetRequiredService<Repo>();
        }
        Done.SetResult();
        return Task.CompletedTask;
    }
}` },
      { lv: 'h', kind: 'write', q: 'Build a queue endpoint: <code>POST /jobs/{n:int}</code> writes n to a Channel and returns 202. A BackgroundService reads jobs and adds <code>n * n</code> to a results list; a <code>SemaphoreSlim</code> signals each finished job. Post 2, 3, 4, wait for 3 results and print their sum: <code>29</code>', id: 'web-background-p6', code: String.raw`
using System.Threading.Channels;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddSingleton(Channel.CreateUnbounded<int>());
builder.Services.AddSingleton<Results2>();
builder.Services.AddHostedService<Squarer>();
var app = builder.Build();
app.MapPost("/jobs/{n:int}", async (int n, Channel<int> ch) => { await ch.Writer.WriteAsync(n); return Results.Accepted(); });
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
foreach (var n in new[] { 2, 3, 4 }) await http.PostAsync($"/jobs/{n}", null);
var results = app.Services.GetRequiredService<Results2>();
for (int i = 0; i < 3; i++) await results.Done.WaitAsync();
Console.WriteLine(results.Values.Sum());
await app.StopAsync();
class Results2 { public List<int> Values { get; } = new(); public SemaphoreSlim Done { get; } = new(0); }
class Squarer(Channel<int> ch, Results2 results) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await foreach (var n in ch.Reader.ReadAllAsync(stoppingToken))
        {
            lock (results.Values) results.Values.Add(n * n);
            results.Done.Release();
        }
    }
}` }
    ] },

  { id: 'web-httpclient', title: 'Calling other APIs: HttpClient and IHttpClientFactory',
    plain: 'Use <b>IHttpClientFactory</b> to get <code>HttpClient</code> instances in web apps. It reuses the underlying connections correctly and lets you configure each external API once, as a <b>named</b> or <b>typed</b> client.',
    think: 'Creating a new HttpClient per call is like ordering a new phone line for every phone call. The factory keeps a few lines open and lends them out.',
    syntax: String.raw`builder.Services.AddHttpClient("github", c => c.BaseAddress = new Uri("https://api.github.com/"));
builder.Services.AddHttpClient<WeatherClient>(c => c.BaseAddress = new Uri("https://weather.example/"));

app.MapGet("/x", (IHttpClientFactory f) => f.CreateClient("github").GetStringAsync("users/x"));
app.MapGet("/y", (WeatherClient w) => w.TodayAsync());`,
    body: `<p>Two classic mistakes: <code>new HttpClient()</code> per request exhausts sockets under load, and one static <code>HttpClient</code> forever never notices DNS changes. The factory solves both by pooling and recycling the handlers behind the clients.</p>
<p>A <b>typed client</b> is a class that takes <code>HttpClient</code> in its constructor and wraps the calls to one API with real method names. It keeps URLs and JSON details out of your endpoints. Add resilience (retries, timeouts, circuit breakers) with <code>Microsoft.Extensions.Http.Resilience</code> (a NuGet package).</p>`,
    examples: [
      { t: 'A typed client (calling this same app for the demo)', id: 'web-httpclient-ex1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddHttpClient<QuoteClient>();     // base address is set after start, see below
var app = builder.Build();

// Pretend this is a separate "quotes" service
app.MapGet("/quotes/{id:int}", (int id) => new Quote(id, id == 1 ? "Simple is better." : "Ship it."));
// Our own endpoint that calls it through the typed client
app.MapGet("/daily", async (QuoteClient quotes) => (await quotes.GetAsync(2)).Text);

await app.StartAsync();
QuoteClient.BaseUrl = new Uri(app.Urls.First());
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/daily"));
await app.StopAsync();

record Quote(int Id, string Text);

class QuoteClient(HttpClient http)
{
    public static Uri? BaseUrl;
    public async Task<Quote> GetAsync(int id) =>
        (await http.GetFromJsonAsync<Quote>(new Uri(BaseUrl!, $"/quotes/{id}")))!;
}`, expect: 'Normally the base address comes from configuration in <code>AddHttpClient</code>. It is set after start here only because this demo calls its own random port.' },
      { t: 'Named clients with default headers', id: 'web-httpclient-ex2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddHttpClient("partner", c => c.DefaultRequestHeaders.Add("X-Api-Key", "demo-key"));
var app = builder.Build();

app.MapGet("/partner/echo", (HttpRequest req) => $"key seen: {req.Headers["X-Api-Key"]}");
app.MapGet("/call", async (IHttpClientFactory factory, HttpContext ctx) =>
{
    var client = factory.CreateClient("partner");
    return await client.GetStringAsync($"{ctx.Request.Scheme}://{ctx.Request.Host}/partner/echo");
});

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/call"));
await app.StopAsync();`, expect: 'Every request from the named client carries the configured header.' }
    ],
    warn: ['Do not wrap an <code>HttpClient</code> from the factory in <code>using</code> and do not cache it in a static field. Ask the factory each time (or inject a typed client); it is cheap.'],
    tips: ['Always set a timeout suitable for the remote API (<code>client.Timeout</code>, default 100 seconds) and pass the request\'s <code>CancellationToken</code>, so a slow partner does not tie up your server.'],
    practice: [
      { lv: 'e', kind: 'think', q: 'What goes wrong when a busy server does <code>using var client = new HttpClient();</code> for every outgoing call?', answer: 'Each disposed client closes its connection, but the operating system keeps the socket in TIME_WAIT for a while. Under load the server runs out of sockets (socket exhaustion) and outgoing calls start failing. Reusing pooled handlers via IHttpClientFactory avoids this.' },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-httpclient-p2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddHttpClient();
var app = builder.Build();
app.MapGet("/n", () => 21);
await app.StartAsync();
var factory = app.Services.GetRequiredService<IHttpClientFactory>();
var client = factory.CreateClient();
client.BaseAddress = new Uri(app.Urls.First());
var n = await client.GetFromJsonAsync<int>("/n");
Console.WriteLine(n * 2);
await app.StopAsync();` },
      { lv: 'i', kind: 'write', q: 'Register a named client <code>"self"</code>. After starting, create it from the factory, set its base address to the app URL, call <code>GET /hello</code> (returns <code>hi</code>) and print the body: <code>hi</code>', id: 'web-httpclient-p3', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddHttpClient("self");
var app = builder.Build();
app.MapGet("/hello", () => "hi");
await app.StartAsync();
var client = app.Services.GetRequiredService<IHttpClientFactory>().CreateClient("self");
client.BaseAddress = new Uri(app.Urls.First());
Console.WriteLine(await client.GetStringAsync("/hello"));
await app.StopAsync();` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'web-httpclient-p4', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/missing", () => Results.NotFound());
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.GetAsync("/missing");
Console.WriteLine(r.IsSuccessStatusCode);
try { await http.GetStringAsync("/missing"); }
catch (HttpRequestException e) { Console.WriteLine($"thrown: {(int?)e.StatusCode}"); }
await app.StopAsync();` },
      { lv: 'a', kind: 'write', q: 'Write a typed client <code>MathClient</code> with <code>Task&lt;int&gt; DoubleAsync(int n)</code> calling <code>GET /double/{n}</code> on the app. Register it with <code>AddHttpClient&lt;MathClient&gt;</code>, resolve it after start (inside a scope), set the base address through a static field as in the example, and print <code>DoubleAsync(8)</code>: <code>16</code>', id: 'web-httpclient-p5', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddHttpClient<MathClient>();
var app = builder.Build();
app.MapGet("/double/{n:int}", (int n) => n * 2);
await app.StartAsync();
MathClient.BaseUrl = new Uri(app.Urls.First());
using var scope = app.Services.CreateScope();
var math = scope.ServiceProvider.GetRequiredService<MathClient>();
Console.WriteLine(await math.DoubleAsync(8));
await app.StopAsync();
class MathClient(HttpClient http)
{
    public static Uri? BaseUrl;
    public Task<int> DoubleAsync(int n) => http.GetFromJsonAsync<int>(new Uri(BaseUrl!, $"/double/{n}"));
}` },
      { lv: 'h', kind: 'write', q: 'Give a client a 100 ms timeout and call an endpoint that waits 2 seconds. Catch the exception and print its type name: <code>TaskCanceledException</code>', id: 'web-httpclient-p6', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/slow", async (CancellationToken ct) => { await Task.Delay(2000, ct); return "late"; });
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()), Timeout = TimeSpan.FromMilliseconds(100) };
try { await http.GetStringAsync("/slow"); }
catch (Exception e) { Console.WriteLine(e.GetType().Name); }
await app.StopAsync();` }
    ] },

  { id: 'web-health', title: 'Health checks',
    plain: 'A <b>health check</b> endpoint tells load balancers, Kubernetes and monitoring whether your app can serve traffic. It reports <b>Healthy</b>, <b>Degraded</b> or <b>Unhealthy</b>, and can check dependencies such as a database.',
    think: 'It is the "Open / Closed" sign on a shop door. The orchestrator reads it and only sends customers to shops that are open.',
    syntax: String.raw`builder.Services.AddHealthChecks()
    .AddCheck("self", () => HealthCheckResult.Healthy())
    .AddCheck<DatabaseCheck>("db", tags: ["ready"]);
app.MapHealthChecks("/health/live", new() { Predicate = _ => false });         // process is up
app.MapHealthChecks("/health/ready", new() { Predicate = c => c.Tags.Contains("ready") });`,
    body: `<p><b>Liveness</b> asks "is the process stuck?" (restart it if not). <b>Readiness</b> asks "can it take traffic right now?" (remove it from the load balancer if not, but do not restart). Keep liveness cheap and free of dependencies, or a database outage would make the orchestrator restart every instance in a loop.</p>
<p>Unhealthy returns status <b>503</b>; Healthy and Degraded return <b>200</b>.</p>`,
    examples: [
      { t: 'A custom check and the status codes', id: 'web-health-ex1', code: String.raw`
using Microsoft.Extensions.Diagnostics.HealthChecks;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddSingleton<Database>();
builder.Services.AddHealthChecks().AddCheck<DatabaseCheck>("database");
var app = builder.Build();
app.MapHealthChecks("/health");

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
async Task Show()
{
    var r = await http.GetAsync("/health");
    Console.WriteLine($"{(int)r.StatusCode} {await r.Content.ReadAsStringAsync()}");
}
await Show();
app.Services.GetRequiredService<Database>().Online = false;   // simulate an outage
await Show();
await app.StopAsync();

class Database { public bool Online { get; set; } = true; }

class DatabaseCheck(Database db) : IHealthCheck
{
    public Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext context, CancellationToken ct = default) =>
        Task.FromResult(db.Online ? HealthCheckResult.Healthy("db reachable") : HealthCheckResult.Unhealthy("db unreachable"));
}` },
      { t: 'Separate liveness and readiness', id: 'web-health-ex2', code: String.raw`
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.Extensions.Diagnostics.HealthChecks;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddHealthChecks()
    .AddCheck("cache-warm", () => HealthCheckResult.Unhealthy("cache still loading"), tags: ["ready"]);
var app = builder.Build();
app.MapHealthChecks("/health/live", new HealthCheckOptions { Predicate = _ => false });
app.MapHealthChecks("/health/ready", new HealthCheckOptions { Predicate = c => c.Tags.Contains("ready") });

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
foreach (var url in new[] { "/health/live", "/health/ready" })
{
    var r = await http.GetAsync(url);
    Console.WriteLine($"{url,-14} {(int)r.StatusCode} {await r.Content.ReadAsStringAsync()}");
}
await app.StopAsync();`, expect: 'Live runs no checks, so it stays healthy; ready fails until the cache is warm. Kubernetes would keep the pod running but send it no traffic yet.' }
    ],
    warn: ['Do not expose detailed health output (connection strings, versions, internal hostnames) publicly. Keep the public endpoint to a status word and put details behind authorization or an internal port.'],
    tips: ['Packages such as <code>AspNetCore.HealthChecks.SqlServer</code> and <code>AspNetCore.HealthChecks.Redis</code> provide ready-made checks for common dependencies.'],
    practice: [
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-health-p1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddHealthChecks();
var app = builder.Build();
app.MapHealthChecks("/healthz");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.GetAsync("/healthz");
Console.WriteLine($"{(int)r.StatusCode} {await r.Content.ReadAsStringAsync()}");
await app.StopAsync();` },
      { lv: 'e', kind: 'write', q: 'Add a lambda check that is always <b>Degraded</b>. Map <code>/health</code> and print status and body: <code>200 Degraded</code>', id: 'web-health-p2', code: String.raw`
using Microsoft.Extensions.Diagnostics.HealthChecks;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddHealthChecks().AddCheck("slow-disk", () => HealthCheckResult.Degraded());
var app = builder.Build();
app.MapHealthChecks("/health");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.GetAsync("/health");
Console.WriteLine($"{(int)r.StatusCode} {await r.Content.ReadAsStringAsync()}");
await app.StopAsync();` },
      { lv: 'i', kind: 'predict', q: 'What does this print? (One healthy check, one unhealthy.)', id: 'web-health-p3', code: String.raw`
using Microsoft.Extensions.Diagnostics.HealthChecks;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddHealthChecks()
    .AddCheck("a", () => HealthCheckResult.Healthy())
    .AddCheck("b", () => HealthCheckResult.Unhealthy());
var app = builder.Build();
app.MapHealthChecks("/health");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.GetAsync("/health");
Console.WriteLine($"{(int)r.StatusCode} {await r.Content.ReadAsStringAsync()}");
await app.StopAsync();` },
      { lv: 'i', kind: 'think', q: 'Why should the liveness probe not check the database?', answer: 'If the database goes down, every instance would fail liveness and the orchestrator would restart all of them over and over. Restarting does not fix the database, and the restarts add load and downtime. Put dependency checks in readiness so instances stop receiving traffic but stay alive and recover when the database returns.' },
      { lv: 'a', kind: 'write', q: 'Write a custom response writer that prints each check as <code>name=status</code> joined by commas. Register checks <code>db</code> (Healthy) and <code>queue</code> (Degraded) and print the body: <code>db=Healthy,queue=Degraded</code>', hint: 'Set <code>ResponseWriter</code> in <code>HealthCheckOptions</code>; the report has <code>Entries</code>.', id: 'web-health-p5', code: String.raw`
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.Extensions.Diagnostics.HealthChecks;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddHealthChecks()
    .AddCheck("db", () => HealthCheckResult.Healthy())
    .AddCheck("queue", () => HealthCheckResult.Degraded());
var app = builder.Build();
app.MapHealthChecks("/health", new HealthCheckOptions
{
    ResponseWriter = (ctx, report) => ctx.Response.WriteAsync(string.Join(",", report.Entries.Select(e => $"{e.Key}={e.Value.Status}")))
});
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/health"));
await app.StopAsync();` },
      { lv: 'h', kind: 'write', q: 'Make Degraded return <b>503</b> instead of 200 using <code>ResultStatusCodes</code>. With one Degraded check, print the status code: <code>503</code>', id: 'web-health-p6', code: String.raw`
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.Extensions.Diagnostics.HealthChecks;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddHealthChecks().AddCheck("q", () => HealthCheckResult.Degraded());
var app = builder.Build();
app.MapHealthChecks("/health", new HealthCheckOptions
{
    ResultStatusCodes =
    {
        [HealthStatus.Healthy] = 200,
        [HealthStatus.Degraded] = 503,
        [HealthStatus.Unhealthy] = 503
    }
});
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine((int)(await http.GetAsync("/health")).StatusCode);
await app.StopAsync();` }
    ] }
]},
{ name: 'Data, testing and production', topics: [
  { id: 'web-data', title: 'Data access: repositories and EF Core',
    plain: 'Most APIs store data in a database. <b>Entity Framework Core</b> (EF Core) maps C# classes to tables and turns LINQ queries into SQL. Keep data access behind a small <b>repository</b> or service so endpoints stay thin and testable.',
    think: 'The endpoint is the shop counter; the repository is the stock room. Customers never walk into the stock room, and you can reorganise the shelves without changing the counter.',
    syntax: String.raw`// EF Core (NuGet: Microsoft.EntityFrameworkCore.SqlServer)
builder.Services.AddDbContext<ShopDb>(o => o.UseSqlServer(builder.Configuration.GetConnectionString("Main")));
app.MapGet("/products", async (ShopDb db) => await db.Products.Where(p => p.Price < 100).ToListAsync());

public class ShopDb(DbContextOptions<ShopDb> o) : DbContext(o)
{
    public DbSet<Product> Products => Set<Product>();
}`,
    body: `<p>EF Core needs a NuGet package, so its code is shown as snippets here. The runnable examples use the same shape with an in-memory store, so you can see the endpoint and repository pattern working.</p>
<div class="tbl-wrap"><table class="t"><tr><th>EF Core idea</th><th>What to know</th></tr>
<tr><td><code>DbContext</code></td><td>Scoped: one per request. Tracks loaded entities; <code>SaveChangesAsync</code> writes changes.</td></tr>
<tr><td>Migrations</td><td><code>dotnet ef migrations add Init</code>, <code>dotnet ef database update</code> keep the schema in step with your classes.</td></tr>
<tr><td>Async</td><td>Always use <code>ToListAsync</code>, <code>FirstOrDefaultAsync</code>, <code>SaveChangesAsync</code> in web apps.</td></tr>
<tr><td><code>AsNoTracking()</code></td><td>Faster read-only queries.</td></tr>
<tr><td>N+1 problem</td><td>Loading a list, then one query per item for its children. Fix with <code>Include</code> or a projection with <code>Select</code>.</td></tr></table></div>`,
    examples: [
      { t: 'EF Core in a minimal API', src: String.raw`using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<ShopDb>(o =>
    o.UseSqlServer(builder.Configuration.GetConnectionString("Main")));
var app = builder.Build();

app.MapGet("/products/{id:int}", async (int id, ShopDb db) =>
    await db.Products.FindAsync(id) is { } p ? Results.Ok(p) : Results.NotFound());

app.MapPost("/products", async (Product p, ShopDb db) =>
{
    db.Products.Add(p);
    await db.SaveChangesAsync();
    return Results.Created($"/products/{p.Id}", p);
});

// N+1 fixed: one query with a JOIN instead of one query per order
app.MapGet("/orders", async (ShopDb db) =>
    await db.Orders.AsNoTracking()
        .Select(o => new { o.Id, Customer = o.Customer.Name, Lines = o.Lines.Count })
        .ToListAsync());

app.Run();

public class ShopDb(DbContextOptions<ShopDb> o) : DbContext(o)
{
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Order> Orders => Set<Order>();
}`, label: 'Program.cs (EF Core)' },
      { t: 'The same shape, runnable: a repository over a list', id: 'web-data-ex2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddSingleton<IProductRepository, InMemoryProductRepository>();
var app = builder.Build();

app.MapGet("/products", async (IProductRepository repo) => await repo.ListAsync());
app.MapGet("/products/{id:int}", async (int id, IProductRepository repo) =>
    await repo.FindAsync(id) is { } p ? Results.Ok(p) : Results.NotFound());
app.MapPost("/products", async (Product p, IProductRepository repo) =>
{
    var saved = await repo.AddAsync(p);
    return Results.Created($"/products/{saved.Id}", saved);
});

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
await http.PostAsJsonAsync("/products", new Product(0, "Notebook", 3.25m));
await http.PostAsJsonAsync("/products", new Product(0, "Pen", 1.50m));
Console.WriteLine(await http.GetStringAsync("/products"));
Console.WriteLine(await http.GetStringAsync("/products/2"));
Console.WriteLine((int)(await http.GetAsync("/products/9")).StatusCode);
await app.StopAsync();

public record Product(int Id, string Name, decimal Price);

public interface IProductRepository
{
    Task<IReadOnlyList<Product>> ListAsync();
    Task<Product?> FindAsync(int id);
    Task<Product> AddAsync(Product p);
}

// Swap this class for an EF Core version later; the endpoints do not change.
class InMemoryProductRepository : IProductRepository
{
    readonly List<Product> _items = new();
    readonly Lock _gate = new();
    public Task<IReadOnlyList<Product>> ListAsync() { lock (_gate) return Task.FromResult<IReadOnlyList<Product>>(_items.ToList()); }
    public Task<Product?> FindAsync(int id) { lock (_gate) return Task.FromResult(_items.FirstOrDefault(p => p.Id == id)); }
    public Task<Product> AddAsync(Product p)
    {
        lock (_gate)
        {
            var saved = p with { Id = _items.Count + 1 };
            _items.Add(saved);
            return Task.FromResult(saved);
        }
    }
}`, expect: '<code>System.Threading.Lock</code> (C# 13) is the dedicated lock type; <code>lock</code> works on it the same way.' },
      { t: 'The N+1 problem, made visible', id: 'web-data-ex3', code: String.raw`
// A fake "database" that counts round trips, to show why N+1 hurts
var db = new FakeDb();
var orders = db.Query("SELECT * FROM Orders", () => new[] { 1, 2, 3, 4, 5 });
foreach (var id in orders)
    db.Query($"SELECT * FROM Lines WHERE OrderId = {id}", () => id);    // one query per order
Console.WriteLine($"N+1 way: {db.Queries} queries");

db = new FakeDb();
db.Query("SELECT o.*, l.* FROM Orders o JOIN Lines l ON ...", () => 0); // what Include/Select produce
Console.WriteLine($"Join way: {db.Queries} query");

class FakeDb
{
    public int Queries { get; private set; }
    public T Query<T>(string sql, Func<T> result) { Queries++; return result(); }
}`, expect: 'With 1,000 orders the first way makes 1,001 round trips to the database.' }
    ],
    warn: ['Never build SQL by concatenating user input (<code>$"... WHERE Name = \'{name}\'"</code>). That is SQL injection. EF Core LINQ and <code>FromSql($"...{name}")</code> (interpolated, parameterised) are safe; <code>FromSqlRaw</code> with string concatenation is not.'],
    tips: ['Return DTOs (records shaped for the API), not EF entities. Entities can expose columns you did not mean to share and can cause JSON cycles through navigation properties.'],
    practice: [
      { lv: 'e', kind: 'think', q: 'Why is <code>DbContext</code> registered as scoped?', answer: 'It tracks the entities loaded during one unit of work and is not thread-safe. One per request keeps each request\'s changes separate and lets the context be disposed when the request ends.' },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-data-p2', code: String.raw`
var repo = new Repo();
repo.Add("pen"); repo.Add("ink"); repo.Add("pad");
Console.WriteLine(string.Join(",", repo.All().Where(x => x.Id > 1).Select(x => x.Name)));
record Item(int Id, string Name);
class Repo
{
    readonly List<Item> _items = new();
    public void Add(string name) => _items.Add(new Item(_items.Count + 1, name));
    public IEnumerable<Item> All() => _items;
}` },
      { lv: 'i', kind: 'write', q: 'Add <code>DELETE /products/{id:int}</code> to a repository-backed API (start with products 1 and 2 named <code>a</code>, <code>b</code>): 204 when removed, 404 when missing. Delete 1 twice and then GET <code>/products</code>. Output: <code>204 404</code> then <code>[{"id":2,"name":"b"}]</code>', id: 'web-data-p3', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddSingleton<Store>();
var app = builder.Build();
app.MapGet("/products", (Store s) => s.Items);
app.MapDelete("/products/{id:int}", (int id, Store s) => s.Items.RemoveAll(p => p.Id == id) > 0 ? Results.NoContent() : Results.NotFound());
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var a = await http.DeleteAsync("/products/1");
var b = await http.DeleteAsync("/products/1");
Console.WriteLine($"{(int)a.StatusCode} {(int)b.StatusCode}");
Console.WriteLine(await http.GetStringAsync("/products"));
await app.StopAsync();
record P(int Id, string Name);
class Store { public List<P> Items { get; } = [new(1, "a"), new(2, "b")]; }` },
      { lv: 'i', kind: 'write', q: 'Return a DTO instead of the full entity: entity <code>User(int Id, string Name, string PasswordHash)</code>, DTO <code>UserDto(int Id, string Name)</code>. <code>GET /users/1</code> maps one to the other. Output: <code>{"id":1,"name":"Asha"}</code>', id: 'web-data-p4', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
var users = new List<User> { new(1, "Asha", "x9$hash") };
app.MapGet("/users/{id:int}", (int id) => users.FirstOrDefault(u => u.Id == id) is { } u ? Results.Ok(new UserDto(u.Id, u.Name)) : Results.NotFound());
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/users/1"));
await app.StopAsync();
record User(int Id, string Name, string PasswordHash);
record UserDto(int Id, string Name);` },
      { lv: 'a', kind: 'predict', q: 'What does this print? (Counting queries for a page of orders.)', id: 'web-data-p5', code: String.raw`
int queries = 0;
List<int> LoadOrders() { queries++; return Enumerable.Range(1, 20).ToList(); }
int LoadCustomerFor(int order) { queries++; return order % 3; }
Dictionary<int, int> LoadCustomersFor(List<int> orders) { queries++; return orders.ToDictionary(o => o, o => o % 3); }
var page = LoadOrders().Take(10).ToList();
foreach (var o in page) LoadCustomerFor(o);
var a = queries;
queries = 0;
page = LoadOrders().Take(10).ToList();
var map = LoadCustomersFor(page);
Console.WriteLine($"{a} {queries}");` },
      { lv: 'h', kind: 'write', q: 'Add paging to a repository endpoint: <code>GET /items?page=2&amp;size=3</code> over items 1..10 returning <code>{ "page": 2, "total": 10, "items": [4,5,6] }</code>. Output exactly: <code>{"page":2,"total":10,"items":[4,5,6]}</code>', id: 'web-data-p6', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
var all = Enumerable.Range(1, 10).ToList();
app.MapGet("/items", (int page = 1, int size = 10) =>
    new { page, total = all.Count, items = all.Skip((page - 1) * size).Take(size) });
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/items?page=2&size=3"));
await app.StopAsync();` }
    ] },

  { id: 'web-testing', title: 'Testing web apps',
    plain: '<b>Unit tests</b> check one class or handler in isolation. <b>Integration tests</b> start the whole app in memory and send real HTTP requests, which catches routing, binding, DI and middleware mistakes. <code>WebApplicationFactory</code> is the standard tool for the second kind.',
    think: 'Unit tests check each brick. Integration tests check that the finished wall stands up when you lean on it.',
    syntax: String.raw`// NuGet: Microsoft.AspNetCore.Mvc.Testing, xunit
public class ApiTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public async Task Ping_returns_pong()
    {
        var client = factory.CreateClient();
        Assert.Equal("pong", await client.GetStringAsync("/ping"));
    }
}`,
    body: `<p><code>WebApplicationFactory&lt;Program&gt;</code> runs your real <code>Program.cs</code> on an in-memory server (no network port) and gives you an <code>HttpClient</code>. <code>WithWebHostBuilder</code> lets a test replace services, for example swapping the real email sender or database for a fake.</p>
<p>It needs the test packages, so it is shown as a snippet. The runnable examples show the same idea with the self-hosting pattern used throughout this track and print PASS or FAIL for each check.</p>`,
    examples: [
      { t: 'Integration test with WebApplicationFactory', src: String.raw`using System.Net;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

public class OrdersTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public async Task Unknown_order_is_404()
    {
        var client = factory.CreateClient();
        var response = await client.GetAsync("/orders/999");
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Uses_fake_clock()
    {
        var client = factory.WithWebHostBuilder(b => b.ConfigureServices(s =>
            s.AddSingleton<IClock>(new FixedClock(new DateTime(2026, 1, 1))))).CreateClient();
        Assert.Equal("2026", await client.GetStringAsync("/year"));
    }
}

// In Program.cs add this line so the test project can see the Program class:
// public partial class Program { }`, label: 'OrdersTests.cs' },
      { t: 'The same idea, runnable: checks against a live app', id: 'web-testing-ex2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddSingleton<IClock>(new FixedClock(new DateTime(2026, 1, 1)));   // the test replaces the clock
var app = builder.Build();
app.MapGet("/ping", () => "pong");
app.MapGet("/year", (IClock clock) => clock.Now.Year);
app.MapGet("/orders/{id:int}", (int id) => id == 1 ? Results.Ok(new { id }) : Results.NotFound());

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
int passed = 0, failed = 0;
async Task Check(string name, Func<Task<bool>> test)
{
    bool ok = await test();
    if (ok) passed++; else failed++;
    Console.WriteLine($"{(ok ? "PASS" : "FAIL")}  {name}");
}
await Check("ping returns pong", async () => await http.GetStringAsync("/ping") == "pong");
await Check("year comes from the clock", async () => await http.GetStringAsync("/year") == "2026");
await Check("unknown order is 404", async () => (int)(await http.GetAsync("/orders/999")).StatusCode == 404);
await Check("known order is 200", async () => (await http.GetAsync("/orders/1")).IsSuccessStatusCode);
Console.WriteLine($"{passed} passed, {failed} failed");
await app.StopAsync();

interface IClock { DateTime Now { get; } }
class FixedClock(DateTime now) : IClock { public DateTime Now => now; }`, expect: 'Depending on <code>IClock</code> instead of <code>DateTime.Now</code> is what makes the year testable.' },
      { t: 'Unit testing a handler without HTTP', id: 'web-testing-ex3', code: String.raw`
using Microsoft.AspNetCore.Http.HttpResults;

// TypedResults make handlers easy to unit test: call the method, check the result type
var found = OrderHandlers.Get(1);
var missing = OrderHandlers.Get(42);
Console.WriteLine(found.Result is Ok<Order> ok ? $"PASS  found order {ok.Value!.Id}" : "FAIL");
Console.WriteLine(missing.Result is NotFound ? "PASS  missing order is NotFound" : "FAIL");

record Order(int Id);
static class OrderHandlers
{
    public static Results<Ok<Order>, NotFound> Get(int id) =>
        id == 1 ? TypedResults.Ok(new Order(1)) : TypedResults.NotFound();
}` }
    ],
    warn: ['Tests that call <code>DateTime.Now</code>, <code>Guid.NewGuid()</code> or a real network service fail randomly. Hide such things behind an interface (or .NET 8\'s <code>TimeProvider</code>) and give tests a fixed fake.'],
    tips: ['Use <code>TimeProvider</code> (built into .NET 8+) instead of your own clock interface; <code>Microsoft.Extensions.TimeProvider.Testing</code> gives a <code>FakeTimeProvider</code> you can move forward in tests.'],
    practice: [
      { lv: 'e', kind: 'think', q: 'What can an integration test catch that a unit test of the handler cannot?', answer: 'Wrong routes or HTTP methods, binding problems (a parameter read from the wrong place), missing service registrations, middleware order bugs, authorization rules, serialization settings and status codes produced by the framework. A unit test calls the method directly and skips all of that.' },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-testing-p2', code: String.raw`
int passed = 0;
void Check(bool ok) { if (ok) passed++; Console.Write(ok ? "." : "F"); }
Check(Add(2, 2) == 4);
Check(Add(-1, 1) == 0);
Check(Add(2, 3) == 6);
Console.WriteLine($" {passed}/3");
static int Add(int a, int b) => a + b;` },
      { lv: 'i', kind: 'write', q: 'Write three PASS/FAIL checks against a live app with <code>GET /double/{n:int}</code>: double of 4 is 8, of 0 is 0, and <code>/double/x</code> is 404. Print each line and then <code>3 passed</code>.', id: 'web-testing-p3', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/double/{n:int}", (int n) => n * 2);
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
int passed = 0;
async Task Check(string name, Func<Task<bool>> t)
{
    var ok = await t();
    if (ok) passed++;
    Console.WriteLine($"{(ok ? "PASS" : "FAIL")}  {name}");
}
await Check("double 4", async () => await http.GetStringAsync("/double/4") == "8");
await Check("double 0", async () => await http.GetStringAsync("/double/0") == "0");
await Check("not a number", async () => (int)(await http.GetAsync("/double/x")).StatusCode == 404);
Console.WriteLine($"{passed} passed");
await app.StopAsync();` },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'web-testing-p4', code: String.raw`
using Microsoft.AspNetCore.Http.HttpResults;
var r = Handlers.Divide(10, 0);
Console.WriteLine(r.Result.GetType().Name.Split((char)96)[0]);   // generic type names end in a backtick and the type-argument count
var r2 = Handlers.Divide(10, 4);
if (r2.Result is Ok<double> ok) Console.WriteLine(ok.Value);
static class Handlers
{
    public static Results<Ok<double>, BadRequest> Divide(double a, double b) =>
        b == 0 ? TypedResults.BadRequest() : TypedResults.Ok(a / b);
}` },
      { lv: 'a', kind: 'write', q: 'Use .NET\'s <code>TimeProvider</code>: register a custom subclass <code>FixedTime</code> whose <code>GetUtcNow()</code> returns 2026-03-15 UTC, inject <code>TimeProvider</code> into <code>GET /today</code> returning <code>yyyy-MM-dd</code>. Output: <code>2026-03-15</code>', id: 'web-testing-p5', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddSingleton<TimeProvider>(new FixedTime());
var app = builder.Build();
app.MapGet("/today", (TimeProvider time) => time.GetUtcNow().ToString("yyyy-MM-dd"));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.GetStringAsync("/today"));
await app.StopAsync();
class FixedTime : TimeProvider
{
    public override DateTimeOffset GetUtcNow() => new(2026, 3, 15, 9, 0, 0, TimeSpan.Zero);
}` },
      { lv: 'h', kind: 'write', q: 'Test a service swap: register <code>IEmailSender</code> as a real sender, then (like <code>WithWebHostBuilder</code> would) register a <code>FakeEmailSender</code> afterwards that records addresses; the last registration wins. Call <code>POST /invite/x@y.com</code> and print the fake\'s recorded list: <code>x@y.com</code>', id: 'web-testing-p6', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddSingleton<IEmailSender, SmtpSender>();
var fake = new FakeEmailSender();
builder.Services.AddSingleton<IEmailSender>(fake);      // the test's override
var app = builder.Build();
app.MapPost("/invite/{email}", (string email, IEmailSender sender) => { sender.Send(email); return Results.Accepted(); });
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
await http.PostAsync("/invite/x@y.com", null);
Console.WriteLine(string.Join(",", fake.Sent));
await app.StopAsync();
interface IEmailSender { void Send(string to); }
class SmtpSender : IEmailSender { public void Send(string to) => throw new InvalidOperationException("no SMTP in tests"); }
class FakeEmailSender : IEmailSender { public List<string> Sent { get; } = new(); public void Send(string to) => Sent.Add(to); }` }
    ] },

  { id: 'web-realtime', title: 'Real-time: Server-Sent Events, SignalR and gRPC',
    plain: 'Some apps must push data to clients as it happens: chat, live prices, progress bars. <b>Server-Sent Events</b> stream text events over one HTTP response. <b>SignalR</b> adds two-way messaging over WebSockets with fallbacks. <b>gRPC</b> is a fast, typed, binary RPC protocol for service-to-service calls.',
    think: 'Polling is phoning the shop every minute to ask "is my order ready?". Server-Sent Events and SignalR are the shop calling you when it is.',
    syntax: String.raw`// Server-Sent Events (.NET 10)
app.MapGet("/ticks", () => TypedResults.ServerSentEvents(StreamTicks()));

// SignalR
builder.Services.AddSignalR();
app.MapHub<ChatHub>("/chat");
public class ChatHub : Hub
{
    public Task Send(string user, string text) => Clients.All.SendAsync("message", user, text);
}`,
    body: `<div class="tbl-wrap"><table class="t"><tr><th>Option</th><th>Direction</th><th>Good for</th></tr>
<tr><td>Polling</td><td>Client asks repeatedly</td><td>Rare updates, simplest</td></tr>
<tr><td>Server-Sent Events</td><td>Server → client</td><td>Feeds, notifications, AI token streams</td></tr>
<tr><td>SignalR</td><td>Both ways</td><td>Chat, collaboration, dashboards, games</td></tr>
<tr><td>gRPC (+ streaming)</td><td>Both ways, typed</td><td>Microservices talking to each other</td></tr></table></div>
<p>The SignalR server is part of ASP.NET Core, but the .NET client and gRPC need packages, so those are shown as snippets. Server-Sent Events need nothing extra and run below.</p>`,
    examples: [
      { t: 'Server-Sent Events: a stream of events', id: 'web-realtime-ex1', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();

app.MapGet("/progress", () => TypedResults.ServerSentEvents(Progress(), eventType: "progress"));

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.GetAsync("/progress");
Console.WriteLine(r.Content.Headers.ContentType);
Console.Write(await r.Content.ReadAsStringAsync());
await app.StopAsync();

static async IAsyncEnumerable<string> Progress()
{
    foreach (var pct in new[] { 0, 50, 100 })
    {
        await Task.Delay(10);          // real work would happen here
        yield return $"{pct}%";
    }
}`, expect: 'Each event is an <code>event:</code> line plus a <code>data:</code> line, followed by a blank line. Browsers read this with <code>new EventSource("/progress")</code>.' },
      { t: 'A SignalR chat hub', src: String.raw`// Server (Program.cs) — no extra package needed
builder.Services.AddSignalR();
app.MapHub<ChatHub>("/hubs/chat");

public class ChatHub : Hub
{
    public async Task Join(string room)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, room);
        await Clients.Group(room).SendAsync("system", $"{Context.ConnectionId} joined {room}");
    }

    public Task Send(string room, string text) =>
        Clients.Group(room).SendAsync("message", Context.UserIdentifier, text);
}

// JavaScript client (@microsoft/signalr)
// const conn = new signalR.HubConnectionBuilder().withUrl("/hubs/chat").build();
// conn.on("message", (user, text) => show(user, text));
// await conn.start(); await conn.invoke("Join", "general");`, label: 'ChatHub.cs' },
      { t: 'gRPC service', src: String.raw`// greet.proto
syntax = "proto3";
service Greeter {
  rpc SayHello (HelloRequest) returns (HelloReply);
}
message HelloRequest { string name = 1; }
message HelloReply { string message = 1; }

// Server (NuGet: Grpc.AspNetCore) — C# classes are generated from the .proto file
builder.Services.AddGrpc();
app.MapGrpcService<GreeterService>();

public class GreeterService : Greeter.GreeterBase
{
    public override Task<HelloReply> SayHello(HelloRequest request, ServerCallContext context) =>
        Task.FromResult(new HelloReply { Message = $"Hello {request.Name}" });
}`, label: 'greet.proto + GreeterService.cs' }
    ],
    warn: ['Each open SSE or SignalR connection holds a server resource for as long as it lasts. With many servers behind a load balancer, SignalR needs a <b>backplane</b> (Redis or Azure SignalR Service) so a message sent on one server reaches clients connected to another.'],
    tips: ['For a streaming AI chat response, Server-Sent Events are usually enough: the server streams tokens, and the client never needs to send while it is streaming.'],
    practice: [
      { lv: 'e', kind: 'think', q: 'A dashboard shows a number that changes once a day. Which approach fits: polling, SSE, or SignalR?', answer: 'Polling, or even just reloading on page open. Keeping a live connection open all day for one daily change wastes server resources. Real-time push pays off when updates are frequent or must arrive within seconds.' },
      { lv: 'e', kind: 'write', q: 'Map <code>GET /hi</code> returning <code>TypedResults.ServerSentEvents</code> of the two strings <code>hello</code> and <code>world</code>. Count the lines that start with <code>data:</code> and print the count: <code>2</code>', id: 'web-realtime-p1b', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/hi", () => TypedResults.ServerSentEvents(Words()));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var body = await http.GetStringAsync("/hi");
Console.WriteLine(body.Split('\n').Count(l => l.StartsWith("data:")));
await app.StopAsync();
static async IAsyncEnumerable<string> Words() { await Task.Yield(); yield return "hello"; yield return "world"; }` },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-realtime-p2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/n", () => TypedResults.ServerSentEvents(Nums()));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var text = await http.GetStringAsync("/n");
Console.WriteLine(text.Split('\n', StringSplitOptions.RemoveEmptyEntries).Length);
await app.StopAsync();
static async IAsyncEnumerable<string> Nums() { for (int i = 0; i < 4; i++) { await Task.Yield(); yield return i.ToString(); } }` },
      { lv: 'i', kind: 'write', q: 'Stream a countdown <code>3, 2, 1, go</code> as Server-Sent Events from <code>GET /countdown</code>. Read the body, keep the lines that start with <code>data: </code>, strip that prefix and print them joined by spaces: <code>3 2 1 go</code>', id: 'web-realtime-p3', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/countdown", () => TypedResults.ServerSentEvents(Countdown()));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var body = await http.GetStringAsync("/countdown");
var items = body.Split('\n').Where(l => l.StartsWith("data: ")).Select(l => l["data: ".Length..]);
Console.WriteLine(string.Join(" ", items));
await app.StopAsync();
static async IAsyncEnumerable<string> Countdown()
{
    foreach (var s in new[] { "3", "2", "1", "go" }) { await Task.Yield(); yield return s; }
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print? (Reading the stream line by line as it arrives.)', id: 'web-realtime-p4', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/s", () => TypedResults.ServerSentEvents(Words(), eventType: "word"));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
using var stream = await http.GetStreamAsync("/s");
using var reader = new StreamReader(stream);
string? line;
var events = new List<string>();
while ((line = await reader.ReadLineAsync()) != null)
    if (line.StartsWith("event: ")) events.Add(line[7..]);
Console.WriteLine($"{events.Count} {events.Distinct().Single()}");
await app.StopAsync();
static async IAsyncEnumerable<string> Words() { foreach (var w in new[] { "a", "b" }) { await Task.Yield(); yield return w; } }` },
      { lv: 'a', kind: 'write', q: 'Stream JSON objects: yield <code>new Price("TEA", 1.5m)</code> and <code>new Price("COFFEE", 2m)</code> from an <code>IAsyncEnumerable&lt;Price&gt;</code> via <code>TypedResults.ServerSentEvents</code>. Print the data lines without the prefix: <code>{"symbol":"TEA","value":1.5}</code> then <code>{"symbol":"COFFEE","value":2}</code>', id: 'web-realtime-p5', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/prices", () => TypedResults.ServerSentEvents(Prices()));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var body = await http.GetStringAsync("/prices");
foreach (var l in body.Split('\n').Where(l => l.StartsWith("data: "))) Console.WriteLine(l[6..]);
await app.StopAsync();
static async IAsyncEnumerable<Price> Prices()
{
    await Task.Yield(); yield return new Price("TEA", 1.5m);
    await Task.Yield(); yield return new Price("COFFEE", 2m);
}
record Price(string Symbol, decimal Value);` },
      { lv: 'h', kind: 'think', q: 'You run three servers behind a load balancer. User A is connected to server 1 and sends a SignalR chat message; user B is connected to server 3 and never sees it. Why, and what fixes it?', answer: 'SignalR keeps connections in each server\'s memory, so <code>Clients.All</code> on server 1 only reaches clients connected to server 1. Add a backplane: Redis (<code>AddStackExchangeRedis</code>) relays messages between servers, or use Azure SignalR Service, which holds all connections for you. Sticky sessions are also needed for the non-WebSocket transports.' },
      { lv: 'a', kind: 'think', q: 'Why is gRPC popular between microservices but rarely used directly from browsers?', answer: 'gRPC uses HTTP/2 with binary Protocol Buffers and generated, strongly typed clients, which makes service-to-service calls fast and contract-checked. Browsers cannot control HTTP/2 framing the way gRPC needs, so they need gRPC-Web and a proxy or a JSON transcoding layer, which removes most of the benefit for public web clients.' }
    ] },

  { id: 'web-deploy', title: 'Production: hosting, HTTPS, secrets and logging',
    plain: 'Shipping a web app means more than <code>dotnet run</code>: publish a release build, serve it over <b>HTTPS</b> behind a reverse proxy or in a container, keep <b>secrets</b> out of code, and write <b>structured logs</b> you can search when something breaks.',
    think: 'Development is cooking in your own kitchen. Production is running a restaurant: health inspections (HTTPS, security headers), a locked safe for the keys (secrets), and a logbook of everything that happened (logging).',
    syntax: String.raw`dotnet publish -c Release -o ./out          # framework-dependent build
dotnet publish -c Release -p:PublishAot=true  # native AOT (minimal APIs, faster start)
ASPNETCORE_ENVIRONMENT=Production
ASPNETCORE_URLS=http://+:8080
ConnectionStrings__Main=...                  # secrets via environment, not appsettings.json`,
    body: `<ul>
<li><b>Kestrel</b> is production-ready, usually behind a reverse proxy (nginx, IIS, Azure Front Door, YARP) that handles TLS, compression and load balancing. Call <code>app.UseForwardedHeaders()</code> so the app sees the client\'s real IP and scheme.</li>
<li><b>HTTPS</b>: <code>app.UseHttpsRedirection()</code> and <code>app.UseHsts()</code> (outside Development).</li>
<li><b>Secrets</b>: user secrets in development; environment variables, Key Vault or a secret manager in production. Never commit them.</li>
<li><b>Logging</b>: use <code>ILogger&lt;T&gt;</code> with message templates (<code>"Order {OrderId} paid"</code>), not string concatenation, so log systems can index the values. Add OpenTelemetry for traces and metrics.</li>
<li><b>Containers</b>: .NET can build images without a Dockerfile: <code>dotnet publish -t:PublishContainer</code>.</li></ul>`,
    examples: [
      { t: 'A production-shaped Program.cs', src: String.raw`var builder = WebApplication.CreateBuilder(args);
builder.Services.AddProblemDetails();
builder.Services.AddHealthChecks();
builder.Services.AddOpenTelemetry().WithTracing(t => t.AddAspNetCoreInstrumentation());  // NuGet packages

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler();
    app.UseHsts();
}
app.UseForwardedHeaders();       // behind nginx / a load balancer
app.UseHttpsRedirection();
app.MapHealthChecks("/health/ready");
app.MapGet("/", () => "ok");
app.Run();`, label: 'Program.cs' },
      { t: 'Dockerfile for an ASP.NET Core app', src: String.raw`FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY . .
RUN dotnet publish -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "Shop.Api.dll"]`, label: 'Dockerfile' },
      { t: 'Structured logging with message templates', id: 'web-deploy-ex3', code: String.raw`
// A tiny logger provider that prints the template's named values, to show what
// log systems such as Seq, Elastic or Application Insights receive.
var factory = LoggerFactory.Create(b => b.AddProvider(new ShowValuesProvider()));
var log = factory.CreateLogger("Orders");

int orderId = 1042;
decimal total = 59.90m;
log.LogInformation("Order {OrderId} paid, total {Total}", orderId, total);
log.LogWarning("Payment retry {Attempt} for order {OrderId}", 2, orderId);

class ShowValuesProvider : ILoggerProvider
{
    public ILogger CreateLogger(string category) => new ShowValuesLogger(category);
    public void Dispose() { }
}
class ShowValuesLogger(string category) : ILogger
{
    public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
    public bool IsEnabled(LogLevel level) => true;
    public void Log<TState>(LogLevel level, EventId id, TState state, Exception? ex, Func<TState, Exception?, string> format)
    {
        Console.WriteLine($"[{level}] {category}: {format(state, ex)}");
        if (state is IReadOnlyList<KeyValuePair<string, object?>> values)
            foreach (var kv in values.Where(kv => kv.Key != "{OriginalFormat}"))
                Console.WriteLine($"    {kv.Key} = {kv.Value}");
    }
}`, expect: 'The values arrive as separate named fields (OrderId, Total), so you can search "all logs for OrderId 1042". With <code>$"Order {orderId}"</code> they would be lost inside one string.' }
    ],
    warn: ['Do not run with <code>ASPNETCORE_ENVIRONMENT=Development</code> in production: the developer exception page shows stack traces and code to anyone.', 'Do not log secrets or personal data (passwords, tokens, full card numbers). Logs are copied to many systems and kept for a long time.'],
    tips: ['Native AOT publishing (<code>PublishAot</code>) gives minimal APIs a small, fast-starting executable, which suits containers and serverless. Some reflection-heavy libraries do not support it yet.'],
    practice: [
      { lv: 'e', kind: 'think', q: 'Where should a production database password live?', answer: 'Outside the code and outside committed config files: in environment variables set by the hosting platform, or better in a secret store such as Azure Key Vault, AWS Secrets Manager or HashiCorp Vault, read at startup. In development, use <code>dotnet user-secrets</code>.' },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-deploy-p2', code: String.raw`
var builder = WebApplication.CreateBuilder(new WebApplicationOptions { EnvironmentName = "Production" });
var app = builder.Build();
Console.WriteLine($"{app.Environment.EnvironmentName} {app.Environment.IsDevelopment()} {app.Environment.IsProduction()}");` },
      { lv: 'i', kind: 'write', q: 'Create a logger with a provider like the example\'s and log <code>"User {UserId} signed in from {City}"</code> with values 7 and Chennai. Print only the named values as <code>UserId=7 City=Chennai</code>', id: 'web-deploy-p3', code: String.raw`
var factory = LoggerFactory.Create(b => b.AddProvider(new ValuesProvider()));
factory.CreateLogger("Auth").LogInformation("User {UserId} signed in from {City}", 7, "Chennai");
class ValuesProvider : ILoggerProvider
{
    public ILogger CreateLogger(string c) => new ValuesLogger();
    public void Dispose() { }
}
class ValuesLogger : ILogger
{
    public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
    public bool IsEnabled(LogLevel level) => true;
    public void Log<TState>(LogLevel level, EventId id, TState state, Exception? ex, Func<TState, Exception?, string> format)
    {
        if (state is IReadOnlyList<KeyValuePair<string, object?>> values)
            Console.WriteLine(string.Join(" ", values.Where(v => v.Key != "{OriginalFormat}").Select(v => $"{v.Key}={v.Value}")));
    }
}` },
      { lv: 'i', kind: 'predict', q: 'What does this print? (Log level filtering.)', id: 'web-deploy-p4', code: String.raw`
var lines = new List<string>();
var factory = LoggerFactory.Create(b => b.SetMinimumLevel(LogLevel.Warning).AddProvider(new ListProvider(lines)));
var log = factory.CreateLogger("x");
log.LogDebug("d"); log.LogInformation("i"); log.LogWarning("w"); log.LogError("e");
Console.WriteLine(string.Join(",", lines));
class ListProvider(List<string> lines) : ILoggerProvider
{
    public ILogger CreateLogger(string c) => new L(lines);
    public void Dispose() { }
    class L(List<string> lines) : ILogger
    {
        public IDisposable? BeginScope<TState>(TState s) where TState : notnull => null;
        public bool IsEnabled(LogLevel l) => true;
        public void Log<TState>(LogLevel l, EventId id, TState s, Exception? e, Func<TState, Exception?, string> f) => lines.Add(f(s, e));
    }
}` },
      { lv: 'a', kind: 'write', q: 'Behind a proxy the app must trust <code>X-Forwarded-Proto</code>. Configure <code>ForwardedHeadersOptions</code> for <code>XForwardedProto</code> (clear <code>KnownProxies</code>/<code>KnownNetworks</code> for the demo), call <code>UseForwardedHeaders</code>, and map <code>GET /scheme</code> returning <code>Request.Scheme</code>. Send <code>X-Forwarded-Proto: https</code> and print the body: <code>https</code>', hint: 'Needs <code>using Microsoft.AspNetCore.HttpOverrides;</code>. In .NET 10 the list is <code>KnownIPNetworks</code>.', id: 'web-deploy-p5', code: String.raw`
using Microsoft.AspNetCore.HttpOverrides;
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.Configure<ForwardedHeadersOptions>(o =>
{
    o.ForwardedHeaders = ForwardedHeaders.XForwardedProto;
    o.KnownProxies.Clear();
    o.KnownIPNetworks.Clear();
});
var app = builder.Build();
app.UseForwardedHeaders();
app.MapGet("/scheme", (HttpRequest req) => req.Scheme);
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
http.DefaultRequestHeaders.Add("X-Forwarded-Proto", "https");
Console.WriteLine(await http.GetStringAsync("/scheme"));
await app.StopAsync();` },
      { lv: 'h', kind: 'write', q: 'Use a logging <b>scope</b> to attach a request id to every log line inside it: <code>using (log.BeginScope("req-{Id}", 42))</code>, then log two messages. Write a provider that prints the active scope before each message: <code>[req-42] start</code> and <code>[req-42] done</code>', hint: 'Keep the current scope in an <code>AsyncLocal&lt;string?&gt;</code> inside the logger; return an <code>IDisposable</code> from <code>BeginScope</code> that restores the old value.', id: 'web-deploy-p6', code: String.raw`
var factory = LoggerFactory.Create(b => b.AddProvider(new ScopeProvider()));
var log = factory.CreateLogger("x");
using (log.BeginScope("req-{Id}", 42))
{
    log.LogInformation("start");
    log.LogInformation("done");
}
class ScopeProvider : ILoggerProvider
{
    public ILogger CreateLogger(string c) => new ScopeLogger();
    public void Dispose() { }
}
class ScopeLogger : ILogger
{
    static readonly AsyncLocal<string?> Current = new();
    public IDisposable? BeginScope<TState>(TState state) where TState : notnull
    {
        var old = Current.Value;
        Current.Value = state.ToString();
        return new Restore(() => Current.Value = old);
    }
    public bool IsEnabled(LogLevel level) => true;
    public void Log<TState>(LogLevel level, EventId id, TState state, Exception? ex, Func<TState, Exception?, string> format) =>
        Console.WriteLine($"[{Current.Value}] {format(state, ex)}");
    sealed class Restore(Action undo) : IDisposable { public void Dispose() => undo(); }
}` }
    ] }
]},
{ name: 'Review', topics: [
  { id: 'web-bugs', title: 'Spot the bug: ASP.NET Core edition',
    plain: 'These mistakes are common in real ASP.NET Core code reviews. Each one looks fine at first glance. Read the code, find the problem, then open the answer.',
    body: '<p>Several bugs are timing- or load-dependent, so they are shown as snippets; the ones that can be shown deterministically run for real.</p>',
    bugs: [
      { t: 'Authorization runs before authentication', id: 'web-bugs-bug1', code: String.raw`
using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddAuthentication("Demo").AddScheme<AuthenticationSchemeOptions, DemoAuth>("Demo", null);
builder.Services.AddAuthorization();
var app = builder.Build();
app.UseAuthorization();      // <- order
app.UseAuthentication();
app.MapGet("/me", (ClaimsPrincipal u) => u.Identity!.Name).RequireAuthorization();
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
http.DefaultRequestHeaders.Add("X-User", "asha");
Console.WriteLine((int)(await http.GetAsync("/me")).StatusCode);
await app.StopAsync();

class DemoAuth(IOptionsMonitor<AuthenticationSchemeOptions> o, ILoggerFactory l, UrlEncoder e) : AuthenticationHandler<AuthenticationSchemeOptions>(o, l, e)
{
    protected override Task<AuthenticateResult> HandleAuthenticateAsync() =>
        Task.FromResult(Request.Headers.TryGetValue("X-User", out var u)
            ? AuthenticateResult.Success(new AuthenticationTicket(new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.Name, u.ToString())], "Demo")), "Demo"))
            : AuthenticateResult.NoResult());
}`, a: 'The request sends a valid <code>X-User</code> header, yet the answer is <b>401</b>. <code>UseAuthorization</code> runs first, when nobody has authenticated the request yet, so the user looks anonymous and is rejected before <code>UseAuthentication</code> ever runs. Always call <code>UseAuthentication()</code> before <code>UseAuthorization()</code>.' },
      { t: 'A scoped service captured by a singleton', src: String.raw`builder.Services.AddDbContext<ShopDb>(...);          // scoped
builder.Services.AddSingleton<PriceCache>();           // singleton

public class PriceCache(ShopDb db)                     // captures ONE DbContext forever
{
    public Task<decimal> PriceOf(int id) => db.Products.Where(p => p.Id == id).Select(p => p.Price).SingleAsync();
}`, a: 'The singleton keeps the first request\'s <code>DbContext</code> for the life of the app: it is used from many threads at once (it is not thread-safe), its change tracker grows forever, and it may be used after disposal. Inject <code>IServiceScopeFactory</code> (or <code>IDbContextFactory&lt;ShopDb&gt;</code>) and create a short-lived context per call. In Development, scope validation reports this at startup.' },
      { t: 'Sync over async', src: String.raw`app.MapGet("/weather", (IHttpClientFactory f) =>
{
    var client = f.CreateClient("weather");
    var json = client.GetStringAsync("today").Result;   // blocks a thread-pool thread
    return json;
});`, a: '<code>.Result</code> (or <code>.Wait()</code>) blocks a thread while waiting for I/O. Under load, all thread-pool threads end up blocked waiting, new requests queue up, and the server stalls (thread-pool starvation) even though the CPU is idle. Make the handler <code>async</code> and <code>await</code> the call.' },
      { t: 'Fire-and-forget without await', id: 'web-bugs-bug4', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
var saved = new List<string>();
app.MapPost("/notes/{text}", (string text) =>
{
    _ = SaveAsync(text);             // "fire and forget"
    return Results.Ok($"saved: {saved.Count} notes");
});
async Task SaveAsync(string text) { await Task.Delay(50); saved.Add(text); }
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine(await http.PostAsync("/notes/hello", null).Result.Content.ReadAsStringAsync());
await app.StopAsync();`, a: 'The response says 0 notes because the save has not happened yet; if it throws, the exception is lost; and if the request ends first, any scoped services it used are disposed. Make the handler <code>async</code> and <code>await SaveAsync(text)</code>, or queue the work properly to a background service. Without the <code>_ =</code> the compiler would warn (CS4014); the discard silences that warning, which is exactly how this bug gets past code review.' },
      { t: 'Errors returned as 200 OK', id: 'web-bugs-bug5', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/users/{id:int}", (int id) => id == 1
    ? new { success = true, error = (string?)null, name = (string?)"Asha" }
    : new { success = false, error = (string?)"not found", name = (string?)null });
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.GetAsync("/users/9");
Console.WriteLine($"{(int)r.StatusCode} {await r.Content.ReadAsStringAsync()}");
await app.StopAsync();`, a: 'A missing user comes back as <b>200</b>. Caches may store the "error", monitoring counts it as success, retries and client libraries cannot react, and every client must parse the body to find out it failed. Return <code>Results.NotFound()</code> (404) or a ProblemDetails with the right status code.' },
      { t: 'CORS that trusts every site with cookies', src: String.raw`builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .SetIsOriginAllowed(_ => true)      // any website
    .AllowCredentials()                 // with the user's cookies
    .AllowAnyHeader()
    .AllowAnyMethod()));`, a: 'Any website a logged-in user visits can call your API with their cookies and read the responses: account data, CSRF-style actions, everything. List the exact origins you trust with <code>WithOrigins(...)</code>. Only combine <code>AllowCredentials</code> with a short, explicit list.' },
      { t: 'Middleware that sets a header too late', id: 'web-bugs-bug7', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.Use(async (ctx, next) =>
{
    await next(ctx);
    try { ctx.Response.Headers["X-Version"] = "1.2"; }
    catch (InvalidOperationException e) { Console.WriteLine("server: " + e.Message); }
});
app.MapGet("/", () => "hello");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.GetAsync("/");
Console.WriteLine($"client: header present = {r.Headers.Contains("X-Version")}");
await app.StopAsync();`, a: 'Once the endpoint has written the body, the headers have already been sent, so they are read-only. Set headers before calling <code>next</code>, or register <code>ctx.Response.OnStarting(() =&gt; { ...; return Task.CompletedTask; })</code> to add them just before the response starts.' }
    ],
    practice: [
      { lv: 'e', kind: 'think', q: 'Which of these must come first: <code>UseExceptionHandler</code>, <code>UseAuthentication</code>, <code>UseAuthorization</code>?', answer: '<code>UseExceptionHandler</code> first so it wraps everything, then <code>UseAuthentication</code>, then <code>UseAuthorization</code>.' },
      { lv: 'e', kind: 'predict', q: 'What does this print?', id: 'web-bugs-p2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
var log = new List<string>();
app.MapPost("/a", () => { _ = Later(); return log.Count; });
async Task Later() { await Task.Delay(30); log.Add("x"); }
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await (await http.PostAsync("/a", null)).Content.ReadAsStringAsync();
await Task.Delay(200);
Console.WriteLine($"{r} {log.Count}");
await app.StopAsync();` },
      { lv: 'i', kind: 'write', q: 'Fix the "header too late" bug: set <code>X-Version: 1.2</code> using <code>ctx.Response.OnStarting</code> in middleware that runs before the endpoint. Print whether the client sees it: <code>True</code>', id: 'web-bugs-p3', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.Use(async (ctx, next) =>
{
    ctx.Response.OnStarting(() => { ctx.Response.Headers["X-Version"] = "1.2"; return Task.CompletedTask; });
    await next(ctx);
});
app.MapGet("/", () => "hello");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine((await http.GetAsync("/")).Headers.Contains("X-Version"));
await app.StopAsync();` },
      { lv: 'i', kind: 'write', q: 'Fix the "errors returned as 200" bug: <code>GET /users/{id:int}</code> returns the name with 200 for id 1 and <code>Results.NotFound()</code> otherwise. Print the codes for 1 and 9: <code>200 404</code>', id: 'web-bugs-p4', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/users/{id:int}", (int id) => id == 1 ? Results.Ok("Asha") : Results.NotFound());
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine($"{(int)(await http.GetAsync("/users/1")).StatusCode} {(int)(await http.GetAsync("/users/9")).StatusCode}");
await app.StopAsync();` },
      { lv: 'a', kind: 'write', q: 'Fix the fire-and-forget bug: make the handler async and await the save, so the response reports the note. Post <code>hello</code> and print the body: <code>"saved: 1 notes"</code>', id: 'web-bugs-p5', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
var saved = new List<string>();
app.MapPost("/notes/{text}", async (string text) =>
{
    await SaveAsync(text);
    return Results.Ok($"saved: {saved.Count} notes");
});
async Task SaveAsync(string text) { await Task.Delay(20); saved.Add(text); }
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.PostAsync("/notes/hello", null);
Console.WriteLine(await r.Content.ReadAsStringAsync());
await app.StopAsync();` },
      { lv: 'h', kind: 'write', q: 'Show the captive-dependency check catching the singleton-holds-scoped bug at build time in Development: register scoped <code>Db</code> and singleton <code>Cache(Db db)</code>, build with environment Development inside try/catch, and print <code>caught</code> when an <code>AggregateException</code> is thrown.', id: 'web-bugs-p6', code: String.raw`
var builder = WebApplication.CreateBuilder(new WebApplicationOptions { EnvironmentName = "Development" });
builder.Logging.ClearProviders();
builder.Services.AddScoped<Db>();
builder.Services.AddSingleton<Cache>();
try { builder.Build(); Console.WriteLine("built"); }
catch (AggregateException) { Console.WriteLine("caught"); }
class Db { }
class Cache(Db db) { public Db Db { get; } = db; }` }
    ] },

  { id: 'web-cheat', title: 'Cheat sheet: ASP.NET Core',
    plain: 'The building blocks of this track on one page.',
    body: `<h2>Result helpers</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Helper</th><th>Status</th><th>When</th></tr>
<tr><td><code>Results.Ok(x)</code> / <code>TypedResults.Ok(x)</code></td><td>200</td><td>Success with a body</td></tr>
<tr><td><code>Results.Created(url, x)</code></td><td>201</td><td>POST created something</td></tr>
<tr><td><code>Results.Accepted()</code></td><td>202</td><td>Work queued, not done yet</td></tr>
<tr><td><code>Results.NoContent()</code></td><td>204</td><td>Done, nothing to return</td></tr>
<tr><td><code>Results.BadRequest()</code> / <code>ValidationProblem(errors)</code></td><td>400</td><td>Bad input</td></tr>
<tr><td><code>Results.Unauthorized()</code></td><td>401</td><td>Not authenticated</td></tr>
<tr><td><code>Results.Forbid()</code></td><td>403</td><td>Authenticated, not allowed</td></tr>
<tr><td><code>Results.NotFound()</code></td><td>404</td><td>No such resource</td></tr>
<tr><td><code>Results.Conflict()</code></td><td>409</td><td>State conflict (duplicate, version)</td></tr>
<tr><td><code>Results.Problem(...)</code></td><td>any</td><td>RFC 9457 error body</td></tr></table></div>
<h2>Service lifetimes</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Lifetime</th><th>One instance per</th><th>May depend on</th></tr>
<tr><td>Singleton</td><td>App</td><td>Singletons only</td></tr>
<tr><td>Scoped</td><td>Request</td><td>Singletons, scoped</td></tr>
<tr><td>Transient</td><td>Resolution</td><td>Anything</td></tr></table></div>
<h2>Middleware order</h2>
<div class="tbl-wrap"><table class="t"><tr><th>#</th><th>Middleware</th></tr>
<tr><td>1</td><td><code>UseExceptionHandler</code>, <code>UseHsts</code></td></tr>
<tr><td>2</td><td><code>UseForwardedHeaders</code>, <code>UseHttpsRedirection</code></td></tr>
<tr><td>3</td><td><code>UseStaticFiles</code></td></tr>
<tr><td>4</td><td><code>UseRouting</code> (implicit)</td></tr>
<tr><td>5</td><td><code>UseCors</code></td></tr>
<tr><td>6</td><td><code>UseAuthentication</code>, <code>UseAuthorization</code></td></tr>
<tr><td>7</td><td><code>UseRateLimiter</code>, <code>UseOutputCache</code></td></tr>
<tr><td>8</td><td>Endpoints (<code>Map...</code>)</td></tr></table></div>
<h2>Binding sources</h2>
<div class="tbl-wrap"><table class="t"><tr><th>Attribute</th><th>Reads from</th></tr>
<tr><td><code>[FromRoute]</code></td><td><code>/orders/{id}</code></td></tr>
<tr><td><code>[FromQuery]</code></td><td><code>?page=2</code></td></tr>
<tr><td><code>[FromHeader]</code></td><td>Request headers</td></tr>
<tr><td><code>[FromBody]</code></td><td>JSON body (one per request)</td></tr>
<tr><td><code>[FromForm]</code></td><td>Form fields and files</td></tr>
<tr><td><code>[FromServices]</code></td><td>DI container</td></tr>
<tr><td><code>[AsParameters]</code></td><td>A type whose properties bind individually</td></tr></table></div>`,
    examples: [
      { t: 'A compact API using most of the track', id: 'web-cheat-ex1', code: String.raw`
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddProblemDetails();
builder.Services.AddOutputCache();
builder.Services.AddHealthChecks();
builder.Services.AddRateLimiter(o => { o.RejectionStatusCode = 429; o.AddFixedWindowLimiter("api", w => { w.PermitLimit = 100; w.Window = TimeSpan.FromMinutes(1); }); });
builder.Services.AddSingleton<Catalog>();
var app = builder.Build();
app.UseExceptionHandler();
app.UseRateLimiter();
app.UseOutputCache();
app.MapHealthChecks("/health");

var api = app.MapGroup("/api").RequireRateLimiting("api");
api.MapGet("/items", (Catalog c) => c.Items).CacheOutput();
api.MapGet("/items/{id:int}", (int id, Catalog c) => c.Items.FirstOrDefault(i => i.Id == id) is { } i ? Results.Ok(i) : Results.NotFound());
api.MapPost("/items", (Item i, Catalog c) =>
{
    if (string.IsNullOrWhiteSpace(i.Name)) return Results.ValidationProblem(new Dictionary<string, string[]> { ["name"] = ["Required."] });
    c.Items.Add(i);
    return Results.Created($"/api/items/{i.Id}", i);
});

await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
Console.WriteLine($"health  {await http.GetStringAsync("/health")}");
Console.WriteLine($"list    {await http.GetStringAsync("/api/items")}");
Console.WriteLine($"get 9   {(int)(await http.GetAsync("/api/items/9")).StatusCode}");
Console.WriteLine($"bad     {(int)(await http.PostAsJsonAsync("/api/items", new Item(3, ""))).StatusCode}");
Console.WriteLine($"create  {(int)(await http.PostAsJsonAsync("/api/items", new Item(3, "Lamp"))).StatusCode}");
await app.StopAsync();

record Item(int Id, string Name);
class Catalog { public List<Item> Items { get; } = [new(1, "Pen"), new(2, "Book")]; }` }
    ],
    practice: [
      { lv: 'e', kind: 'think', q: 'Which status code for: a successful DELETE with nothing to return; a request with a malformed email; a request without a login token?', answer: '204 No Content; 400 Bad Request (a ValidationProblem); 401 Unauthorized.' },
      { lv: 'i', kind: 'predict', q: 'What does this print?', id: 'web-cheat-p2', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapGet("/a", () => Results.Accepted());
app.MapGet("/b", () => Results.Conflict());
app.MapGet("/c", () => Results.StatusCode(418));
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
foreach (var u in new[] { "/a", "/b", "/c", "/d" }) Console.Write((int)(await http.GetAsync(u)).StatusCode + " ");
Console.WriteLine();
await app.StopAsync();` },
      { lv: 'a', kind: 'write', q: 'Build an API group <code>/api/v1</code> with a filter adding <code>X-Api: v1</code>, one endpoint <code>GET /api/v1/ping</code> returning <code>pong</code>, and health checks at <code>/health</code>. Print <code>pong v1 Healthy</code>', id: 'web-cheat-p3', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddHealthChecks();
var app = builder.Build();
app.MapHealthChecks("/health");
var v1 = app.MapGroup("/api/v1").AddEndpointFilter(async (ctx, next) =>
{
    ctx.HttpContext.Response.Headers["X-Api"] = "v1";
    return await next(ctx);
});
v1.MapGet("/ping", () => "pong");
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var r = await http.GetAsync("/api/v1/ping");
Console.WriteLine($"{await r.Content.ReadAsStringAsync()} {r.Headers.GetValues("X-Api").First()} {await http.GetStringAsync("/health")}");
await app.StopAsync();` },
      { lv: 'h', kind: 'write', q: 'Combine DI lifetimes, validation and results: a scoped <code>Basket</code> per request with <code>Add(string)</code>; <code>POST /checkout</code> takes a JSON array of item names, returns 400 ValidationProblem when it is empty, else adds each item to the basket and returns the count. Post <code>[]</code> and <code>["a","b","c"]</code>; print <code>400 3</code>', id: 'web-cheat-p4', code: String.raw`
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddScoped<Basket>();
var app = builder.Build();
app.MapPost("/checkout", (string[] items, Basket basket) =>
{
    if (items.Length == 0) return Results.ValidationProblem(new Dictionary<string, string[]> { ["items"] = ["At least one item."] });
    foreach (var i in items) basket.Add(i);
    return Results.Ok(basket.Count);
});
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var a = await http.PostAsJsonAsync("/checkout", Array.Empty<string>());
var b = await http.PostAsJsonAsync("/checkout", new[] { "a", "b", "c" });
Console.WriteLine($"{(int)a.StatusCode} {await b.Content.ReadAsStringAsync()}");
await app.StopAsync();
class Basket { readonly List<string> _items = new(); public void Add(string s) => _items.Add(s); public int Count => _items.Count; }` }
    ] }
]}
]};
