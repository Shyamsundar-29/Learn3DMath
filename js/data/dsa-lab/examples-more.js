/* More concepts, each tagged with a difficulty level. */
EXAMPLES.push(
{ level: 'easy', group: 'Arrays', id: 'find-max', title: 'Largest value in an array',
  concept: 'Keep the biggest value seen so far in <b>best</b>. Compare every element with it once.',
  time: 'O(n)', space: 'O(1)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a = {12, 45, 7, 63, 28, 51};
    int best = a[0];
    for (int i = 1; i < a.size(); i++) {
        if (a[i] > best) best = a[i];
    }
    cout << "Largest: " << best << endl;
}` },
{ level: 'easy', group: 'Strings', id: 'palindrome', title: 'Palindrome check',
  concept: 'A palindrome reads the same both ways. <b>left</b> and <b>right</b> start at the ends and must match as they move inward.',
  time: 'O(n)', space: 'O(1)',
  code: String.raw`#include <iostream>
#include <string>
using namespace std;

bool isPalindrome(const string& s) {
    int left = 0, right = s.size() - 1;
    while (left < right) {
        if (s[left] != s[right]) return false;
        left++;
        right--;
    }
    return true;
}

int main() {
    cout << isPalindrome("racecar") << endl;
    cout << isPalindrome("rocket") << endl;
}` },
{ level: 'easy', group: 'Math', id: 'sum-digits', title: 'Sum of digits',
  concept: '<b>n % 10</b> gives the last digit and <b>n / 10</b> drops it. Repeat until n is 0.',
  time: 'O(digits)', space: 'O(1)',
  code: String.raw`#include <iostream>
using namespace std;

int main() {
    int n = 4729;
    int sum = 0;
    while (n > 0) {
        int digit = n % 10;
        sum += digit;
        n = n / 10;
    }
    cout << "Sum of digits: " << sum << endl;
}` },
{ level: 'easy', group: 'Stacks and queues', id: 'stack-basics', title: 'Stack basics: push, top, pop',
  concept: 'A stack is like a pile of plates: <b>push</b> puts one on top, <b>top</b> looks at it, <b>pop</b> takes it off.',
  time: 'O(1) per operation', space: 'O(n)',
  code: String.raw`#include <iostream>
#include <stack>
using namespace std;

int main() {
    stack<int> st;
    st.push(10);
    st.push(20);
    st.push(30);
    cout << "Top: " << st.top() << endl;
    st.pop();
    cout << "Top after pop: " << st.top() << endl;
    cout << "Size: " << st.size() << endl;
}` },

{ level: 'intermediate', group: 'Arrays', id: 'kadane', title: "Kadane's algorithm: best subarray sum",
  concept: '<b>cur</b> is the best sum of a subarray ending here. If it drops below the current element alone, start fresh. <b>best</b> keeps the overall winner.',
  time: 'O(n)', space: 'O(1)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
    int cur = a[0], best = a[0];
    for (int i = 1; i < a.size(); i++) {
        cur = max(a[i], cur + a[i]);
        best = max(best, cur);
    }
    cout << "Best subarray sum: " << best << endl;
}` },
{ level: 'intermediate', group: 'Arrays', id: 'move-zeros', title: 'Move zeros to the end',
  concept: '<b>k</b> marks where the next non-zero value goes. <b>i</b> scans the array; each non-zero is swapped forward to k.',
  time: 'O(n)', space: 'O(1)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a = {0, 1, 0, 3, 12};
    int k = 0;
    for (int i = 0; i < a.size(); i++) {
        if (a[i] != 0) {
            swap(a[k], a[i]);
            k++;
        }
    }
    for (int x : a) cout << x << " ";
    cout << endl;
}` },
{ level: 'intermediate', group: 'Strings', id: 'anagram', title: 'Anagram check with letter counts',
  concept: 'Two words are anagrams if they use the same letters. Add 1 to <b>count</b> for each letter of the first word, subtract 1 for the second, and check that everything is back to 0.',
  time: 'O(n)', space: 'O(1)',
  code: String.raw`#include <iostream>
#include <string>
using namespace std;

int main() {
    string s = "listen", t = "silent";
    int count[26] = {0};
    for (char c : s) count[c - 'a']++;
    for (char c : t) count[c - 'a']--;
    bool ok = s.size() == t.size();
    for (int i = 0; i < 26; i++) {
        if (count[i] != 0) ok = false;
    }
    cout << (ok ? "Anagrams" : "Not anagrams") << endl;
}` },
{ level: 'intermediate', group: 'Stacks and queues', id: 'next-greater', title: 'Next greater element (monotonic stack)',
  concept: 'The stack <b>st</b> holds indexes still waiting for a bigger value. When a bigger one arrives, it answers everyone smaller on top of the stack.',
  time: 'O(n)', space: 'O(n)',
  code: String.raw`#include <iostream>
#include <stack>
#include <vector>
using namespace std;

int main() {
    vector<int> a = {4, 5, 2, 10, 8};
    vector<int> ans(a.size(), -1);
    stack<int> st;
    for (int i = 0; i < a.size(); i++) {
        while (!st.empty() && a[st.top()] < a[i]) {
            ans[st.top()] = a[i];
            st.pop();
        }
        st.push(i);
    }
    for (int x : ans) cout << x << " ";
    cout << endl;
}` },
{ level: 'intermediate', group: 'Linked lists', id: 'merge-lists', title: 'Merge two sorted lists',
  concept: 'A <b>dummy</b> node gives the new list a fixed start. <b>tail</b> always takes the smaller front node from <b>a</b> or <b>b</b>.',
  time: 'O(n + m)', space: 'O(1)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

struct Node {
    int val;
    Node* next;
    Node(int v) : val(v), next(nullptr) {}
};

Node* build(const vector<int>& v) {
    Node* head = nullptr;
    for (int i = v.size() - 1; i >= 0; i--) {
        Node* n = new Node(v[i]);
        n->next = head;
        head = n;
    }
    return head;
}

int main() {
    Node* a = build({1, 4, 7});
    Node* b = build({2, 3, 8});
    Node* dummy = new Node(0);
    Node* tail = dummy;
    while (a != nullptr && b != nullptr) {
        if (a->val <= b->val) { tail->next = a; a = a->next; }
        else { tail->next = b; b = b->next; }
        tail = tail->next;
    }
    tail->next = (a != nullptr) ? a : b;
    for (Node* p = dummy->next; p != nullptr; p = p->next) cout << p->val << " ";
    cout << endl;
}` },
{ level: 'intermediate', group: 'Trees', id: 'bst-search', title: 'Search a binary search tree',
  concept: 'Start at the root. Go left if the target is smaller, right if bigger. <b>curr</b> follows one path down, never the whole tree.',
  time: 'O(h)', space: 'O(1)',
  code: String.raw`#include <iostream>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left = nullptr;
    TreeNode* right = nullptr;
    TreeNode(int v) : val(v) {}
};

TreeNode* insert(TreeNode* root, int v) {
    if (!root) return new TreeNode(v);
    if (v < root->val) root->left = insert(root->left, v);
    else root->right = insert(root->right, v);
    return root;
}

int main() {
    TreeNode* root = nullptr;
    int values[] = {40, 20, 60, 10, 30, 50, 70};
    for (int v : values) root = insert(root, v);

    int target = 50;
    TreeNode* curr = root;
    while (curr != nullptr && curr->val != target) {
        if (target < curr->val) curr = curr->left;
        else curr = curr->right;
    }
    cout << (curr ? "Found " : "Not found ") << target << endl;
}` },
{ level: 'intermediate', group: 'Recursion', id: 'fast-power', title: 'Fast power (exponentiation by squaring)',
  concept: 'x to the n equals (x to the n/2) squared, times x once more if n is odd. Each call halves <b>n</b>, so there are only about log n calls.',
  time: 'O(log n)', space: 'O(log n) stack',
  code: String.raw`#include <iostream>
using namespace std;

long long power(long long x, int n) {
    if (n == 0) return 1;
    long long half = power(x, n / 2);
    if (n % 2 == 0) return half * half;
    return half * half * x;
}

int main() {
    cout << power(2, 10) << endl;
    cout << power(3, 5) << endl;
}` },
{ level: 'intermediate', group: 'Sorting', id: 'counting-sort', title: 'Counting sort',
  concept: 'When values are small, count how many times each appears in <b>count</b>, then write them back out in order. No comparisons needed.',
  time: 'O(n + k)', space: 'O(k)', bars: true,
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a = {4, 2, 2, 8, 3, 3, 1};
    int maxVal = 8;
    vector<int> count(maxVal + 1, 0);
    for (int x : a) count[x]++;
    int k = 0;
    for (int v = 0; v <= maxVal; v++) {
        while (count[v] > 0) {
            a[k] = v;
            k++;
            count[v]--;
        }
    }
    for (int x : a) cout << x << " ";
    cout << endl;
}` },
{ level: 'intermediate', group: 'Arrays', id: 'rotate-matrix', title: 'Rotate a matrix 90 degrees',
  concept: 'Flip the matrix over its diagonal (transpose), then reverse each row. The result is the matrix turned clockwise.',
  time: 'O(n²)', space: 'O(1)',
  code: String.raw`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<vector<int>> m = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
    int n = m.size();
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            swap(m[i][j], m[j][i]);
        }
    }
    for (int i = 0; i < n; i++) {
        reverse(m[i].begin(), m[i].end());
    }
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) cout << m[i][j] << " ";
        cout << endl;
    }
}` },
{ level: 'intermediate', group: 'Strings', id: 'longest-substring', title: 'Longest substring without repeats',
  concept: 'A window from <b>left</b> to <b>right</b> holds no repeated letter. <b>last</b> remembers where each letter was seen; on a repeat, left jumps past it.',
  time: 'O(n)', space: 'O(alphabet)',
  code: String.raw`#include <iostream>
#include <string>
#include <unordered_map>
using namespace std;

int main() {
    string s = "abcabcbb";
    unordered_map<char, int> last;
    int left = 0, best = 0;
    for (int right = 0; right < s.size(); right++) {
        char c = s[right];
        if (last.count(c) && last[c] >= left) {
            left = last[c] + 1;
        }
        last[c] = right;
        best = max(best, right - left + 1);
    }
    cout << "Longest: " << best << endl;
}` },

{ level: 'advanced', group: 'Dynamic programming', id: 'lis', title: 'Longest increasing subsequence',
  concept: '<b>dp[i]</b> is the length of the longest increasing run that ends at a[i]. Look back at every smaller earlier value and extend the best one.',
  time: 'O(n²)', space: 'O(n)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a = {10, 9, 2, 5, 3, 7, 101, 18};
    int n = a.size();
    vector<int> dp(n, 1);
    int best = 1;
    for (int i = 1; i < n; i++) {
        for (int j = 0; j < i; j++) {
            if (a[j] < a[i]) dp[i] = max(dp[i], dp[j] + 1);
        }
        best = max(best, dp[i]);
    }
    cout << "LIS length: " << best << endl;
}` },
{ level: 'advanced', group: 'Dynamic programming', id: 'knapsack', title: '0/1 knapsack',
  concept: '<b>dp[i][w]</b> is the best value using the first i items with capacity w. For each item, either skip it or take it if it fits.',
  time: 'O(n × W)', space: 'O(n × W)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> wt = {1, 3, 4};
    vector<int> val = {15, 20, 30};
    int n = wt.size(), W = 4;
    vector<vector<int>> dp(n + 1, vector<int>(W + 1, 0));
    for (int i = 1; i <= n; i++) {
        for (int w = 0; w <= W; w++) {
            dp[i][w] = dp[i - 1][w];
            if (wt[i - 1] <= w)
                dp[i][w] = max(dp[i][w], dp[i - 1][w - wt[i - 1]] + val[i - 1]);
        }
    }
    cout << "Best value: " << dp[n][W] << endl;
}` },
{ level: 'advanced', group: 'Dynamic programming', id: 'lcs', title: 'Longest common subsequence',
  concept: '<b>dp[i][j]</b> is the LCS of the first i letters of a and the first j letters of b. Matching letters extend the diagonal; otherwise take the better neighbour.',
  time: 'O(n × m)', space: 'O(n × m)',
  code: String.raw`#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    string a = "ABCD", b = "ACBD";
    int n = a.size(), m = b.size();
    vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            if (a[i - 1] == b[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
            else dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
        }
    }
    cout << "LCS length: " << dp[n][m] << endl;
}` },
{ level: 'advanced', group: 'Graphs', id: 'topo-sort', title: "Topological sort (Kahn's algorithm)",
  concept: 'Order tasks so every arrow points forward. <b>indeg</b> counts unmet prerequisites; a node with 0 can go next, and removing it frees its neighbours.',
  time: 'O(V + E)', space: 'O(V)',
  code: String.raw`#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
    int n = 6;
    vector<vector<int>> adj = {{2, 3}, {3, 4}, {5}, {5}, {5}, {}};
    vector<int> indeg(n, 0);
    for (int u = 0; u < n; u++)
        for (int v : adj[u]) indeg[v]++;
    queue<int> q;
    for (int i = 0; i < n; i++)
        if (indeg[i] == 0) q.push(i);
    vector<int> order;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        order.push_back(u);
        for (int v : adj[u]) {
            indeg[v]--;
            if (indeg[v] == 0) q.push(v);
        }
    }
    for (int x : order) cout << x << " ";
    cout << endl;
}` },
{ level: 'advanced', group: 'Recursion', id: 'permutations', title: 'All permutations (backtracking)',
  concept: 'Fill <b>path</b> one slot at a time with a number not yet <b>used</b>. After exploring, undo the choice so the next number can try that slot.',
  time: 'O(n × n!)', space: 'O(n)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

void permute(const vector<int>& a, vector<bool>& used, vector<int>& path) {
    if (path.size() == a.size()) {
        for (int x : path) cout << x << " ";
        cout << endl;
        return;
    }
    for (int i = 0; i < a.size(); i++) {
        if (used[i]) continue;
        used[i] = true;
        path.push_back(a[i]);
        permute(a, used, path);
        path.pop_back();
        used[i] = false;
    }
}

int main() {
    vector<int> a = {1, 2, 3};
    vector<bool> used(a.size(), false);
    vector<int> path;
    permute(a, used, path);
}` },
{ level: 'advanced', group: 'Sorting', id: 'heap-sort', title: 'Heap sort',
  concept: 'First arrange the array as a max-heap (each parent bigger than its children at 2i+1 and 2i+2). Then swap the top to the end and fix the heap again.',
  time: 'O(n log n)', space: 'O(1)', bars: true,
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

void heapify(vector<int>& a, int n, int i) {
    int largest = i;
    int left = 2 * i + 1, right = 2 * i + 2;
    if (left < n && a[left] > a[largest]) largest = left;
    if (right < n && a[right] > a[largest]) largest = right;
    if (largest != i) {
        swap(a[i], a[largest]);
        heapify(a, n, largest);
    }
}

int main() {
    vector<int> a = {4, 10, 3, 5, 1, 8};
    int n = a.size();
    for (int i = n / 2 - 1; i >= 0; i--) heapify(a, n, i);
    for (int end = n - 1; end > 0; end--) {
        swap(a[0], a[end]);
        heapify(a, end, 0);
    }
    for (int x : a) cout << x << " ";
    cout << endl;
}` },
{ level: 'advanced', group: 'Linked lists', id: 'cycle-detect', title: 'Detect a cycle (Floyd)',
  concept: 'If the list loops, <b>fast</b> (two steps) will eventually land on <b>slow</b> (one step). If fast reaches nullptr, there is no loop.',
  time: 'O(n)', space: 'O(1)',
  code: String.raw`#include <iostream>
using namespace std;

struct Node {
    int val;
    Node* next;
    Node(int v) : val(v), next(nullptr) {}
};

int main() {
    Node* head = new Node(1);
    head->next = new Node(2);
    head->next->next = new Node(3);
    head->next->next->next = new Node(4);
    head->next->next->next->next = new Node(5);
    // the tail points back to the third node, making a loop
    head->next->next->next->next->next = head->next->next;

    Node* slow = head;
    Node* fast = head;
    bool hasCycle = false;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            hasCycle = true;
            break;
        }
    }
    cout << (hasCycle ? "Cycle found" : "No cycle") << endl;
}` },
{ level: 'hard', group: 'Graphs', id: 'dijkstra', title: "Dijkstra's shortest paths",
  concept: 'Always settle the closest unsettled node next. The priority queue <b>pq</b> hands out the smallest distance; each edge may improve <b>dist</b> of a neighbour.',
  time: 'O((V + E) log V)', space: 'O(V + E)',
  code: String.raw`#include <iostream>
#include <vector>
#include <queue>
#include <climits>
using namespace std;

int main() {
    int n = 5;
    vector<vector<pair<int, int>>> adj(n);
    int edges[][3] = {{0, 1, 4}, {0, 2, 1}, {2, 1, 2}, {1, 3, 1}, {2, 3, 5}, {3, 4, 3}};
    for (auto& e : edges) {
        adj[e[0]].push_back({e[1], e[2]});
        adj[e[1]].push_back({e[0], e[2]});
    }
    vector<int> dist(n, INT_MAX);
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;
    dist[0] = 0;
    pq.push({0, 0});
    while (!pq.empty()) {
        auto [d, u] = pq.top();
        pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.push({dist[v], v});
            }
        }
    }
    for (int i = 0; i < n; i++) cout << i << ": " << dist[i] << endl;
}` },

{ level: 'hard', group: 'Recursion', id: 'n-queens', title: 'N-Queens (4 × 4)',
  concept: 'Place one queen per row on <b>board</b>. Try each column; if no queen above can attack it, go to the next row. If a row has no safe column, back up and move the queen above.',
  time: 'O(n!)', space: 'O(n²)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int n = 4;
vector<vector<int>> board(4, vector<int>(4, 0));

bool safe(int row, int col) {
    for (int i = 0; i < row; i++) {
        if (board[i][col] == 1) return false;
        int d = row - i;
        if (col - d >= 0 && board[i][col - d] == 1) return false;
        if (col + d < n && board[i][col + d] == 1) return false;
    }
    return true;
}

int solve(int row) {
    if (row == n) return 1;
    int count = 0;
    for (int col = 0; col < n; col++) {
        if (safe(row, col)) {
            board[row][col] = 1;
            count += solve(row + 1);
            board[row][col] = 0;
        }
    }
    return count;
}

int main() {
    cout << "Solutions: " << solve(0) << endl;
}` },
{ level: 'hard', group: 'Dynamic programming', id: 'edit-distance', title: 'Edit distance',
  concept: '<b>dp[i][j]</b> is the fewest inserts, deletes or replacements to turn the first i letters of a into the first j letters of b.',
  time: 'O(n × m)', space: 'O(n × m)',
  code: String.raw`#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    string a = "horse", b = "ros";
    int n = a.size(), m = b.size();
    vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
    for (int i = 0; i <= n; i++) dp[i][0] = i;
    for (int j = 0; j <= m; j++) dp[0][j] = j;
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            if (a[i - 1] == b[j - 1]) dp[i][j] = dp[i - 1][j - 1];
            else dp[i][j] = 1 + min(dp[i - 1][j - 1], min(dp[i - 1][j], dp[i][j - 1]));
        }
    }
    cout << "Edit distance: " << dp[n][m] << endl;
}` },
{ level: 'hard', group: 'Trees', id: 'trie', title: 'Trie: a tree of letters',
  concept: 'Each node maps a letter to the next node in <b>next</b>. Words that share a beginning share a path; <b>end</b> marks where a word stops.',
  time: 'O(length) per word', space: 'O(total letters)',
  code: String.raw`#include <iostream>
#include <map>
#include <string>
using namespace std;

struct TrieNode {
    map<char, TrieNode*> next;
    bool end = false;
};

void insert(TrieNode* root, const string& word) {
    TrieNode* node = root;
    for (char c : word) {
        if (!node->next.count(c)) node->next[c] = new TrieNode();
        node = node->next[c];
    }
    node->end = true;
}

bool search(TrieNode* root, const string& word) {
    TrieNode* node = root;
    for (char c : word) {
        if (!node->next.count(c)) return false;
        node = node->next[c];
    }
    return node->end;
}

int main() {
    TrieNode* root = new TrieNode();
    insert(root, "car");
    insert(root, "cat");
    insert(root, "dog");
    cout << search(root, "cat") << endl;
    cout << search(root, "ca") << endl;
}` },
{ level: 'hard', group: 'Graphs', id: 'kruskal', title: "Kruskal's minimum spanning tree",
  concept: 'Sort edges by weight and take each one unless it would close a loop. Union-find (<b>parent</b>) tells whether two nodes are already connected.',
  time: 'O(E log E)', space: 'O(V)',
  code: String.raw`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

vector<int> parent;

int find(int x) {
    if (parent[x] != x) parent[x] = find(parent[x]);
    return parent[x];
}

int main() {
    int n = 4;
    parent = {0, 1, 2, 3};
    vector<vector<int>> edges = {{10, 0, 1}, {6, 0, 2}, {5, 0, 3}, {15, 1, 3}, {4, 2, 3}};
    sort(edges.begin(), edges.end());
    int total = 0;
    for (auto& e : edges) {
        int ru = find(e[1]), rv = find(e[2]);
        if (ru != rv) {
            parent[ru] = rv;
            total += e[0];
            cout << "Take " << e[1] << "-" << e[2] << " (" << e[0] << ")" << endl;
        }
    }
    cout << "Total weight: " << total << endl;
}` },
{ level: 'hard', group: 'Stacks and queues', id: 'sliding-window-max', title: 'Sliding window maximum (deque)',
  concept: 'The deque <b>dq</b> keeps indexes whose values are in decreasing order. Its front is always the maximum of the current window.',
  time: 'O(n)', space: 'O(k)',
  code: String.raw`#include <iostream>
#include <deque>
#include <vector>
using namespace std;

int main() {
    vector<int> a = {1, 3, -1, -3, 5, 3, 6, 7};
    int k = 3;
    deque<int> dq;
    for (int i = 0; i < a.size(); i++) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && a[dq.back()] < a[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) cout << a[dq.front()] << " ";
    }
    cout << endl;
}` },
{ level: 'hard', group: 'Graphs', id: 'grid-shortest-path', title: 'Shortest path in a grid (BFS)',
  concept: 'BFS spreads out from the start one ring at a time, so <b>dist</b> of a cell is the fewest moves to reach it. Walls (1) are skipped.',
  time: 'O(rows × cols)', space: 'O(rows × cols)',
  code: String.raw`#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
    vector<vector<int>> grid = {
        {0, 0, 0, 0},
        {1, 1, 0, 1},
        {0, 0, 0, 0},
        {0, 1, 1, 0}
    };
    int rows = grid.size(), cols = grid[0].size();
    vector<vector<int>> dist(rows, vector<int>(cols, -1));
    int dr[] = {1, -1, 0, 0};
    int dc[] = {0, 0, 1, -1};
    queue<pair<int, int>> q;
    dist[0][0] = 0;
    q.push({0, 0});
    while (!q.empty()) {
        auto [r, c] = q.front();
        q.pop();
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
            if (grid[nr][nc] == 1 || dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;
            q.push({nr, nc});
        }
    }
    cout << "Steps to bottom-right: " << dist[rows - 1][cols - 1] << endl;
}` }
);
