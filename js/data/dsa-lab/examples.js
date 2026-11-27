/* Concept library: each program is short enough to step through by hand. */
const EXAMPLES = [
{ group: 'Arrays', id: 'linear-search', title: 'Linear search',
  concept: 'Check every element from left to right until you find the target. The marker <b>i</b> walks along the array.',
  time: 'O(n)', space: 'O(1)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {7, 3, 9, 4, 6, 1};
    int target = 4;
    int found = -1;
    for (int i = 0; i < nums.size(); i++) {
        if (nums[i] == target) {
            found = i;
            break;
        }
    }
    cout << "Found at index " << found << endl;
}` },
{ group: 'Arrays', id: 'binary-search', title: 'Binary search',
  concept: 'In a <b>sorted</b> array, look at the middle. If the target is bigger, throw away the left half; if smaller, the right half. <b>lo</b> and <b>hi</b> close in on the answer.',
  time: 'O(log n)', space: 'O(1)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int binarySearch(const vector<int>& a, int target) {
    int lo = 0, hi = a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}

int main() {
    vector<int> a = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};
    cout << binarySearch(a, 23) << endl;
    cout << binarySearch(a, 7) << endl;
}` },
{ group: 'Arrays', id: 'two-pointers', title: 'Two pointers: reverse in place',
  concept: 'Start one pointer at each end and swap, then move both toward the middle. Stop when they meet.',
  time: 'O(n)', space: 'O(1)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a = {1, 2, 3, 4, 5, 6};
    int left = 0, right = a.size() - 1;
    while (left < right) {
        swap(a[left], a[right]);
        left++;
        right--;
    }
    for (int x : a) cout << x << " ";
    cout << endl;
}` },
{ group: 'Arrays', id: 'sliding-window', title: 'Sliding window: best sum of k',
  concept: 'Keep a running sum of a window of k elements. To slide, add the element that enters on the right and subtract the one that leaves on the left.',
  time: 'O(n)', space: 'O(1)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a = {2, 1, 5, 1, 3, 2, 7};
    int k = 3;
    int sum = 0;
    for (int i = 0; i < k; i++) sum += a[i];
    int best = sum;
    for (int right = k; right < a.size(); right++) {
        int left = right - k;
        sum += a[right] - a[left];
        best = max(best, sum);
    }
    cout << "Best sum of " << k << ": " << best << endl;
}` },
{ group: 'Arrays', id: 'prefix-sum', title: 'Prefix sums',
  concept: '<b>pre[i]</b> holds the sum of the first i elements. Then the sum of any range l..r is one subtraction: pre[r + 1] - pre[l].',
  time: 'O(n) to build, O(1) per query', space: 'O(n)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a = {3, 1, 4, 1, 5, 9};
    vector<int> pre(a.size() + 1, 0);
    for (int i = 0; i < a.size(); i++) {
        pre[i + 1] = pre[i] + a[i];
    }
    int l = 1, r = 4;
    cout << "Sum of a[1..4] = " << pre[r + 1] - pre[l] << endl;
}` },
{ group: 'Sorting', id: 'bubble-sort', title: 'Bubble sort',
  concept: 'Compare neighbours and swap them when they are out of order. After each pass the biggest remaining value has bubbled to the end.',
  time: 'O(n²)', space: 'O(1)', bars: true,
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a = {5, 1, 4, 2, 8, 3};
    int n = a.size();
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - 1 - i; j++) {
            if (a[j] > a[j + 1]) {
                swap(a[j], a[j + 1]);
            }
        }
    }
    for (int x : a) cout << x << " ";
    cout << endl;
}` },
{ group: 'Sorting', id: 'selection-sort', title: 'Selection sort',
  concept: 'Find the smallest value in the unsorted part (<b>minIdx</b>) and swap it to the front. The sorted part grows by one each pass.',
  time: 'O(n²)', space: 'O(1)', bars: true,
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a = {29, 10, 14, 37, 13};
    int n = a.size();
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (a[j] < a[minIdx]) minIdx = j;
        }
        swap(a[i], a[minIdx]);
    }
    for (int x : a) cout << x << " ";
    cout << endl;
}` },
{ group: 'Sorting', id: 'insertion-sort', title: 'Insertion sort',
  concept: 'Take the next value (<b>key</b>) and shift bigger values right until its spot opens up, like sorting cards in your hand.',
  time: 'O(n²), O(n) if nearly sorted', space: 'O(1)', bars: true,
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a = {12, 11, 13, 5, 6};
    for (int i = 1; i < a.size(); i++) {
        int key = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
    for (int x : a) cout << x << " ";
    cout << endl;
}` },
{ group: 'Sorting', id: 'merge-sort', title: 'Merge sort',
  concept: 'Split the array in half, sort each half by calling yourself, then merge the two sorted halves. Watch the call stack grow and shrink.',
  time: 'O(n log n)', space: 'O(n)', bars: true,
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

void merge(vector<int>& a, int lo, int mid, int hi) {
    vector<int> tmp;
    int i = lo, j = mid + 1;
    while (i <= mid && j <= hi) {
        if (a[i] <= a[j]) tmp.push_back(a[i++]);
        else tmp.push_back(a[j++]);
    }
    while (i <= mid) tmp.push_back(a[i++]);
    while (j <= hi) tmp.push_back(a[j++]);
    for (int k = 0; k < tmp.size(); k++) a[lo + k] = tmp[k];
}

void mergeSort(vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    int mid = (lo + hi) / 2;
    mergeSort(a, lo, mid);
    mergeSort(a, mid + 1, hi);
    merge(a, lo, mid, hi);
}

int main() {
    vector<int> a = {38, 27, 43, 3, 9, 82};
    mergeSort(a, 0, a.size() - 1);
    for (int x : a) cout << x << " ";
    cout << endl;
}` },
{ group: 'Sorting', id: 'quick-sort', title: 'Quick sort',
  concept: 'Pick a <b>pivot</b>, move smaller values to its left and bigger ones to its right (partition), then sort each side the same way.',
  time: 'O(n log n) average, O(n²) worst', space: 'O(log n)', bars: true,
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int partition(vector<int>& a, int lo, int hi) {
    int pivot = a[hi];
    int i = lo;
    for (int j = lo; j < hi; j++) {
        if (a[j] < pivot) {
            swap(a[i], a[j]);
            i++;
        }
    }
    swap(a[i], a[hi]);
    return i;
}

void quickSort(vector<int>& a, int lo, int hi) {
    if (lo < hi) {
        int p = partition(a, lo, hi);
        quickSort(a, lo, p - 1);
        quickSort(a, p + 1, hi);
    }
}

int main() {
    vector<int> a = {10, 7, 8, 9, 1, 5};
    quickSort(a, 0, a.size() - 1);
    for (int x : a) cout << x << " ";
    cout << endl;
}` },
{ group: 'Linked lists', id: 'list-build', title: 'Build and walk a linked list',
  concept: 'Each node holds a value and a pointer to the next node. <b>head</b> points to the first node; the last one points to nullptr.',
  time: 'O(n) to walk', space: 'O(n)',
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

    Node* curr = head;
    while (curr != nullptr) {
        cout << curr->val << " -> ";
        curr = curr->next;
    }
    cout << "null" << endl;
}` },
{ group: 'Linked lists', id: 'list-reverse', title: 'Reverse a linked list',
  concept: 'Walk the list once and flip each <b>next</b> arrow to point backwards. Three pointers do the work: <b>prev</b>, <b>curr</b> and <b>nxt</b>.',
  time: 'O(n)', space: 'O(1)',
  code: String.raw`#include <iostream>
using namespace std;

struct Node {
    int val;
    Node* next;
    Node(int v) : val(v), next(nullptr) {}
};

Node* reverseList(Node* head) {
    Node* prev = nullptr;
    Node* curr = head;
    while (curr != nullptr) {
        Node* nxt = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nxt;
    }
    return prev;
}

int main() {
    Node* head = new Node(1);
    head->next = new Node(2);
    head->next->next = new Node(3);
    head->next->next->next = new Node(4);
    head = reverseList(head);
    for (Node* p = head; p != nullptr; p = p->next) cout << p->val << " ";
    cout << endl;
}` },
{ group: 'Linked lists', id: 'list-middle', title: 'Middle node: slow and fast pointers',
  concept: '<b>fast</b> moves two steps for every one step of <b>slow</b>. When fast reaches the end, slow is in the middle.',
  time: 'O(n)', space: 'O(1)',
  code: String.raw`#include <iostream>
using namespace std;

struct Node {
    int val;
    Node* next;
    Node(int v) : val(v), next(nullptr) {}
};

int main() {
    Node* head = nullptr;
    for (int v = 5; v >= 1; v--) {
        Node* n = new Node(v);
        n->next = head;
        head = n;
    }
    Node* slow = head;
    Node* fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
    }
    cout << "Middle: " << slow->val << endl;
}` },
{ group: 'Linked lists', id: 'list-delete', title: 'Delete a node',
  concept: 'To remove a node, point the node before it past it, then <b>delete</b> it to give the memory back. Forgetting delete leaks memory.',
  time: 'O(n) to find it', space: 'O(1)',
  code: String.raw`#include <iostream>
using namespace std;

struct Node {
    int val;
    Node* next;
    Node(int v) : val(v), next(nullptr) {}
};

int main() {
    Node* head = new Node(10);
    head->next = new Node(20);
    head->next->next = new Node(30);

    // remove the node holding 20
    Node* prev = head;
    Node* target = head->next;
    prev->next = target->next;
    delete target;
    target = nullptr;

    for (Node* p = head; p; p = p->next) cout << p->val << " ";
    cout << endl;
}` },
{ group: 'Stacks and queues', id: 'stack-parens', title: 'Stack: balanced brackets',
  concept: 'Push every opening bracket. On a closing bracket, the top of the stack must be its partner. Last in, first out.',
  time: 'O(n)', space: 'O(n)',
  code: String.raw`#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool balanced(const string& s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') {
            st.push(c);
        } else {
            if (st.empty()) return false;
            char open = st.top();
            st.pop();
            if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{'))
                return false;
        }
    }
    return st.empty();
}

int main() {
    cout << balanced("{[()]}") << endl;
    cout << balanced("([)]") << endl;
}` },
{ group: 'Stacks and queues', id: 'queue-basic', title: 'Queue: first in, first out',
  concept: 'A queue serves items in arrival order: push adds at the <b>back</b>, pop removes from the <b>front</b>.',
  time: 'O(1) per push and pop', space: 'O(n)',
  code: String.raw`#include <iostream>
#include <queue>
#include <string>
using namespace std;

int main() {
    queue<string> line;
    line.push("Asha");
    line.push("Ravi");
    line.push("Meena");
    while (!line.empty()) {
        cout << "Serving " << line.front() << endl;
        line.pop();
    }
}` },
{ group: 'Stacks and queues', id: 'heap-topk', title: 'Priority queue: k largest',
  concept: 'A min-heap of size k keeps the k largest values seen so far. Its <b>top</b> is the smallest of them, so it is the one to drop.',
  time: 'O(n log k)', space: 'O(k)',
  code: String.raw`#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {4, 1, 7, 3, 8, 5};
    int k = 3;
    priority_queue<int, vector<int>, greater<int>> pq;
    for (int x : nums) {
        pq.push(x);
        if (pq.size() > k) pq.pop();
    }
    cout << "k-th largest: " << pq.top() << endl;
}` },
{ group: 'Recursion', id: 'factorial', title: 'Factorial',
  concept: 'A recursive function calls itself on a smaller input until it hits the <b>base case</b>. Each call gets its own frame on the call stack.',
  time: 'O(n)', space: 'O(n) stack',
  code: String.raw`#include <iostream>
using namespace std;

int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}

int main() {
    cout << factorial(5) << endl;
}` },
{ group: 'Recursion', id: 'fibonacci', title: 'Fibonacci: why plain recursion is slow',
  concept: 'fib(n) calls fib(n-1) and fib(n-2), so the same values are computed again and again. Count how many frames appear.',
  time: 'O(2ⁿ)', space: 'O(n) stack',
  code: String.raw`#include <iostream>
using namespace std;

int fib(int n) {
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);
}

int main() {
    cout << fib(5) << endl;
}` },
{ group: 'Recursion', id: 'subsets', title: 'Backtracking: all subsets',
  concept: 'At each element choose: take it or skip it. <b>path</b> grows on the way down and shrinks on the way back (backtracking).',
  time: 'O(2ⁿ)', space: 'O(n)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

void subsets(const vector<int>& a, int i, vector<int>& path) {
    if (i == a.size()) {
        cout << "{ ";
        for (int x : path) cout << x << " ";
        cout << "}" << endl;
        return;
    }
    path.push_back(a[i]);
    subsets(a, i + 1, path);
    path.pop_back();
    subsets(a, i + 1, path);
}

int main() {
    vector<int> a = {1, 2, 3};
    vector<int> path;
    subsets(a, 0, path);
}` },
{ group: 'Trees', id: 'bst-insert', title: 'Binary search tree: insert and in-order',
  concept: 'Smaller values go left, bigger values go right. An <b>in-order</b> walk (left, node, right) visits the values in sorted order.',
  time: 'O(h) per insert', space: 'O(n)',
  code: String.raw`#include <iostream>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}
};

TreeNode* insert(TreeNode* root, int v) {
    if (root == nullptr) return new TreeNode(v);
    if (v < root->val) root->left = insert(root->left, v);
    else root->right = insert(root->right, v);
    return root;
}

void inorder(TreeNode* root) {
    if (root == nullptr) return;
    inorder(root->left);
    cout << root->val << " ";
    inorder(root->right);
}

int main() {
    TreeNode* root = nullptr;
    int values[] = {50, 30, 70, 20, 40, 60, 80};
    for (int v : values) root = insert(root, v);
    inorder(root);
    cout << endl;
}` },
{ group: 'Trees', id: 'tree-bfs', title: 'Level-order traversal (BFS)',
  concept: 'A queue visits the tree one level at a time: take a node from the front, then add its children to the back.',
  time: 'O(n)', space: 'O(width)',
  code: String.raw`#include <iostream>
#include <queue>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}
};

int main() {
    TreeNode* root = new TreeNode(1);
    root->left = new TreeNode(2);
    root->right = new TreeNode(3);
    root->left->left = new TreeNode(4);
    root->left->right = new TreeNode(5);
    root->right->right = new TreeNode(6);

    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        TreeNode* node = q.front();
        q.pop();
        cout << node->val << " ";
        if (node->left) q.push(node->left);
        if (node->right) q.push(node->right);
    }
    cout << endl;
}` },
{ group: 'Trees', id: 'tree-height', title: 'Height of a tree',
  concept: 'The height of a node is 1 + the taller of its two subtrees. An empty tree has height 0. Watch each call wait for its children.',
  time: 'O(n)', space: 'O(h)',
  code: String.raw`#include <iostream>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left = nullptr;
    TreeNode* right = nullptr;
    TreeNode(int v) : val(v) {}
};

int height(TreeNode* root) {
    if (!root) return 0;
    int l = height(root->left);
    int r = height(root->right);
    return 1 + max(l, r);
}

int main() {
    TreeNode* root = new TreeNode(8);
    root->left = new TreeNode(3);
    root->right = new TreeNode(10);
    root->left->left = new TreeNode(1);
    root->left->right = new TreeNode(6);
    root->left->right->left = new TreeNode(4);
    cout << "Height: " << height(root) << endl;
}` },
{ group: 'Graphs', id: 'graph-bfs', title: 'Breadth-first search',
  concept: 'BFS explores a graph in rings: all nodes 1 edge away, then 2, and so on. <b>dist</b> records how many edges each node is from the start.',
  time: 'O(V + E)', space: 'O(V)',
  code: String.raw`#include <iostream>
#include <vector>
#include <queue>
using namespace std;

int main() {
    int n = 6;
    vector<vector<int>> adj(n);
    int edges[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 4}, {3, 5}, {4, 5}};
    for (auto& e : edges) {
        adj[e[0]].push_back(e[1]);
        adj[e[1]].push_back(e[0]);
    }
    vector<int> dist(n, -1);
    queue<int> q;
    dist[0] = 0;
    q.push(0);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.push(v);
            }
        }
    }
    for (int i = 0; i < n; i++) cout << i << ": " << dist[i] << endl;
}` },
{ group: 'Graphs', id: 'graph-dfs', title: 'Depth-first search',
  concept: 'DFS goes as deep as it can along one path, then backs up. The call stack remembers where to come back to.',
  time: 'O(V + E)', space: 'O(V)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

vector<vector<int>> adj;
vector<bool> visited;

void dfs(int u) {
    visited[u] = true;
    cout << u << " ";
    for (int v : adj[u]) {
        if (!visited[v]) dfs(v);
    }
}

int main() {
    adj = {{1, 2}, {0, 3, 4}, {0, 5}, {1}, {1}, {2}};
    visited.assign(adj.size(), false);
    dfs(0);
    cout << endl;
}` },
{ group: 'Graphs', id: 'grid-islands', title: 'Grid: count islands',
  concept: 'A grid is a graph where each cell links to its neighbours. Each time you find unvisited land, flood-fill it and count one island.',
  time: 'O(rows × cols)', space: 'O(rows × cols)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

vector<vector<int>> grid = {
    {1, 1, 0, 0},
    {1, 0, 0, 1},
    {0, 0, 1, 1},
    {1, 0, 0, 0}
};

void sink(int r, int c) {
    if (r < 0 || c < 0 || r >= grid.size() || c >= grid[0].size()) return;
    if (grid[r][c] == 0) return;
    grid[r][c] = 0;
    sink(r + 1, c);
    sink(r - 1, c);
    sink(r, c + 1);
    sink(r, c - 1);
}

int main() {
    int islands = 0;
    for (int i = 0; i < grid.size(); i++) {
        for (int j = 0; j < grid[0].size(); j++) {
            if (grid[i][j] == 1) {
                islands++;
                sink(i, j);
            }
        }
    }
    cout << "Islands: " << islands << endl;
}` },
{ group: 'Hashing', id: 'freq-count', title: 'Count with a hash map',
  concept: 'A map stores key → value pairs. Here each word is a key and its count is the value; <b>freq[w]++</b> creates the entry the first time.',
  time: 'O(n)', space: 'O(distinct)',
  code: String.raw`#include <iostream>
#include <map>
#include <string>
#include <vector>
using namespace std;

int main() {
    vector<string> words = {"red", "blue", "red", "green", "blue", "red"};
    map<string, int> freq;
    for (const string& w : words) {
        freq[w]++;
    }
    for (auto& [word, count] : freq) {
        cout << word << ": " << count << endl;
    }
}` },
{ group: 'Hashing', id: 'two-sum', title: 'Two sum',
  concept: 'For each number, ask the map: have I already seen <b>target - x</b>? One pass instead of checking every pair.',
  time: 'O(n)', space: 'O(n)',
  code: String.raw`#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {2, 7, 11, 15};
    int target = 18;
    unordered_map<int, int> seen;
    for (int i = 0; i < nums.size(); i++) {
        int need = target - nums[i];
        if (seen.count(need)) {
            cout << seen[need] << " " << i << endl;
            break;
        }
        seen[nums[i]] = i;
    }
}` },
{ group: 'Hashing', id: 'set-dupes', title: 'Find duplicates with a set',
  concept: 'A set keeps each value once. If a value is already in the set, it is a duplicate.',
  time: 'O(n log n)', space: 'O(n)',
  code: String.raw`#include <iostream>
#include <set>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {4, 2, 7, 2, 9, 4};
    set<int> seen;
    for (int x : nums) {
        if (seen.count(x)) cout << "Duplicate: " << x << endl;
        else seen.insert(x);
    }
}` },
{ group: 'Dynamic programming', id: 'dp-fib', title: 'Fibonacci with a table',
  concept: 'Store each answer once in <b>dp</b> and build up from the smallest case. Compare the number of steps with the recursive version.',
  time: 'O(n)', space: 'O(n)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n = 10;
    vector<long long> dp(n + 1, 0);
    dp[1] = 1;
    for (int i = 2; i <= n; i++) {
        dp[i] = dp[i - 1] + dp[i - 2];
    }
    cout << "fib(" << n << ") = " << dp[n] << endl;
}` },
{ group: 'Dynamic programming', id: 'dp-grid', title: 'Grid paths',
  concept: 'The number of ways to reach a cell is the ways from above plus the ways from the left. Fill the table row by row.',
  time: 'O(rows × cols)', space: 'O(rows × cols)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    int rows = 3, cols = 4;
    vector<vector<int>> dp(rows, vector<int>(cols, 0));
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (i == 0 || j == 0) dp[i][j] = 1;
            else dp[i][j] = dp[i - 1][j] + dp[i][j - 1];
        }
    }
    cout << "Paths: " << dp[rows - 1][cols - 1] << endl;
}` },
{ group: 'Dynamic programming', id: 'dp-coins', title: 'Coin change: fewest coins',
  concept: '<b>dp[x]</b> is the fewest coins that make amount x. For each amount, try every coin and keep the best.',
  time: 'O(amount × coins)', space: 'O(amount)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> coins = {1, 3, 4};
    int amount = 6;
    vector<int> dp(amount + 1, 1000);
    dp[0] = 0;
    for (int x = 1; x <= amount; x++) {
        for (int c : coins) {
            if (c <= x) dp[x] = min(dp[x], dp[x - c] + 1);
        }
    }
    cout << "Fewest coins: " << dp[amount] << endl;
}` },
{ group: 'Your input', id: 'read-input', title: 'Read numbers with cin',
  concept: 'Programs can read from the <b>Input</b> box. Change the numbers there and press Visualize again.',
  time: 'O(n)', space: 'O(n)', input: '5\n4 8 15 16 23',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    int total = 0;
    for (int x : a) total += x;
    cout << "Sum: " << total << endl;
}` }
];

/* Difficulty of the original concepts */
{
  const LEVEL_OF = {
    easy: ['linear-search', 'two-pointers', 'prefix-sum', 'bubble-sort', 'selection-sort', 'list-build', 'queue-basic', 'factorial', 'freq-count', 'set-dupes', 'read-input', 'dp-fib'],
    intermediate: ['binary-search', 'sliding-window', 'insertion-sort', 'list-middle', 'list-delete', 'list-reverse', 'stack-parens', 'fibonacci', 'two-sum', 'dp-grid', 'tree-bfs', 'bst-insert', 'tree-height'],
    advanced: ['merge-sort', 'quick-sort', 'heap-topk', 'subsets', 'graph-bfs', 'graph-dfs', 'grid-islands', 'dp-coins']
  };
  for (const [lv, ids] of Object.entries(LEVEL_OF)) ids.forEach(id => { const e = EXAMPLES.find(x => x.id === id); if (e) e.level = lv; });
}
