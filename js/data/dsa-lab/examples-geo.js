/* Geometry and 3D concepts. The 3D view turns with the arrow buttons or by dragging. */
EXAMPLES.push(
{ level: 'easy', group: 'Geometry and 3D', id: 'vec3-basics', title: 'Vectors: dot, cross and length',
  concept: 'A 3D vector has x, y and z. The <b>dot</b> product is 0 when two vectors are at right angles; the <b>cross</b> product gives a vector at right angles to both. Each vector is drawn as an arrow from the origin.',
  time: 'O(1)', space: 'O(1)',
  code: String.raw`#include <iostream>
#include <cmath>
using namespace std;

struct Vec3 { double x, y, z; };

double dot(Vec3 a, Vec3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }

Vec3 cross(Vec3 a, Vec3 b) {
    return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x};
}

double length(Vec3 a) { return sqrt(dot(a, a)); }

int main() {
    Vec3 u = {2, 0, 0};
    Vec3 v = {0, 0, 3};
    double d = dot(u, v);
    Vec3 n = cross(u, v);
    double len = length(n);
    cout << "dot = " << d << endl;
    cout << "cross = (" << n.x << ", " << n.y << ", " << n.z << ")" << endl;
    cout << "length = " << len << endl;
}` },
{ level: 'easy', group: 'Geometry and 3D', id: 'aabb-contains', title: 'Point inside a box (AABB)',
  concept: 'An axis-aligned bounding box is stored as its <b>min</b> and <b>max</b> corners. A point is inside when it is between them on every axis: x, y and z.',
  time: 'O(1) per point', space: 'O(1)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

struct Vec3 { double x, y, z; };
struct Box { Vec3 min, max; };

bool contains(const Box& b, const Vec3& p) {
    return p.x >= b.min.x && p.x <= b.max.x &&
           p.y >= b.min.y && p.y <= b.max.y &&
           p.z >= b.min.z && p.z <= b.max.z;
}

int main() {
    Box room = {{0, 0, 0}, {4, 3, 5}};
    vector<Vec3> pts = {{1, 1, 1}, {5, 1, 2}, {2, 2, 4}, {3, 4, 1}};
    for (int i = 0; i < pts.size(); i++) {
        bool in = contains(room, pts[i]);
        cout << "point " << i << (in ? " inside" : " outside") << endl;
    }
}` },
{ level: 'intermediate', group: 'Geometry and 3D', id: 'segment-intersect', title: 'Do two segments cross?',
  concept: 'The sign of a <b>cross</b> product says whether a point is left or right of a line. Two segments cross when each one has the other\'s ends on opposite sides.',
  time: 'O(1)', space: 'O(1)',
  code: String.raw`#include <iostream>
using namespace std;

struct P { double x, y; };

// > 0: b is left of the line o -> a, < 0: right, 0: on the line
double cross(P o, P a, P b) {
    return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

bool crosses(P p1, P p2, P p3, P p4) {
    double d1 = cross(p3, p4, p1);
    double d2 = cross(p3, p4, p2);
    double d3 = cross(p1, p2, p3);
    double d4 = cross(p1, p2, p4);
    return ((d1 > 0) != (d2 > 0)) && ((d3 > 0) != (d4 > 0));
}

int main() {
    P p1 = {0, 0}, p2 = {4, 4}, p3 = {0, 4}, p4 = {4, 0};
    cout << (crosses(p1, p2, p3, p4) ? "cross" : "apart") << endl;
    p3 = {3, 0};
    p4 = {5, 2};
    cout << (crosses(p1, p2, p3, p4) ? "cross" : "apart") << endl;
}` },
{ level: 'intermediate', group: 'Geometry and 3D', id: 'point-in-triangle', title: 'Point inside a triangle',
  concept: 'Walk around the triangle <b>a</b> → <b>b</b> → <b>c</b>. If point <b>p</b> is on the same side of all three edges, it is inside. Each side test is one cross product.',
  time: 'O(1)', space: 'O(1)',
  code: String.raw`#include <iostream>
using namespace std;

struct P { double x, y; };

double side(P a, P b, P p) {
    return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
}

int main() {
    P a = {0, 0}, b = {6, 0}, c = {2, 5};
    P p = {2, 2};
    double s1 = side(a, b, p);
    double s2 = side(b, c, p);
    double s3 = side(c, a, p);
    bool inside = (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0);
    cout << (inside ? "inside" : "outside") << endl;
    p = {5, 4};
    s1 = side(a, b, p);
    s2 = side(b, c, p);
    s3 = side(c, a, p);
    inside = (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0);
    cout << (inside ? "inside" : "outside") << endl;
}` },
{ level: 'intermediate', group: 'Geometry and 3D', id: 'closest-pair', title: 'Closest pair of points',
  concept: 'Check every pair <b>i</b>, <b>j</b> and remember the pair with the smallest distance in <b>bestI</b> and <b>bestJ</b>. Comparing squared distances avoids sqrt in the loop.',
  time: 'O(n²)', space: 'O(1)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

struct P { double x, y; };

int main() {
    vector<P> pts = {{1, 5}, {4, 1}, {6, 6}, {3, 4}, {8, 2}, {7, 5}};
    double best = 1e18;
    int bestI = 0, bestJ = 1;
    for (int i = 0; i < pts.size(); i++) {
        for (int j = i + 1; j < pts.size(); j++) {
            double dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
            double d2 = dx * dx + dy * dy;
            if (d2 < best) {
                best = d2;
                bestI = i;
                bestJ = j;
            }
        }
    }
    cout << "Closest: " << bestI << " and " << bestJ << endl;
    cout << "(" << pts[bestI].x << ", " << pts[bestI].y << ") (" << pts[bestJ].x << ", " << pts[bestJ].y << ")" << endl;
}` },
{ level: 'intermediate', group: 'Geometry and 3D', id: 'rotate-3d', title: 'Rotate a cube in 3D',
  concept: 'Turning around the y axis keeps y and mixes x and z: x\' = x·cos θ + z·sin θ, z\' = −x·sin θ + z·cos θ. Every <b>corner</b> of the cube is turned by the same angle.',
  time: 'O(n) per turn', space: 'O(1)',
  code: String.raw`#include <iostream>
#include <vector>
#include <cmath>
using namespace std;

struct Vec3 { double x, y, z; };

Vec3 rotateY(Vec3 p, double angle) {
    double c = cos(angle), s = sin(angle);
    return {p.x * c + p.z * s, p.y, -p.x * s + p.z * c};
}

int main() {
    vector<Vec3> cube = {
        {-1, -1, -1}, {1, -1, -1}, {1, 1, -1}, {-1, 1, -1},
        {-1, -1, 1}, {1, -1, 1}, {1, 1, 1}, {-1, 1, 1}
    };
    double angle = M_PI / 6; // 30 degrees
    for (int turn = 0; turn < 2; turn++) {
        for (int i = 0; i < cube.size(); i++) {
            cube[i] = rotateY(cube[i], angle);
        }
    }
    cout << fixed << setprecision(2);
    cout << "corner 0: (" << cube[0].x << ", " << cube[0].y << ", " << cube[0].z << ")" << endl;
}` },
{ level: 'intermediate', group: 'Geometry and 3D', id: 'ray-sphere', title: 'Ray hits a sphere',
  concept: 'A ray is <b>origin</b> + t·<b>dir</b>. Put that into the sphere equation and you get a quadratic in t. A negative discriminant means a miss; otherwise the smaller <b>t</b> is the first hit.',
  time: 'O(1)', space: 'O(1)',
  code: String.raw`#include <iostream>
#include <cmath>
using namespace std;

struct Vec3 { double x, y, z; };

Vec3 sub(Vec3 a, Vec3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
double dot(Vec3 a, Vec3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }

int main() {
    Vec3 origin = {0, 1, -5};
    Vec3 dir = {0, 0, 1};       // length 1
    Vec3 center = {0, 0, 0};
    double radius = 2;

    Vec3 oc = sub(origin, center);
    double b = dot(oc, dir);
    double c = dot(oc, oc) - radius * radius;
    double disc = b * b - c;
    if (disc < 0) {
        cout << "miss" << endl;
        return 0;
    }
    double t = -b - sqrt(disc);
    Vec3 hit = {origin.x + dir.x * t, origin.y + dir.y * t, origin.z + dir.z * t};
    cout << "hit at t = " << t << endl;
    cout << "point (" << hit.x << ", " << hit.y << ", " << hit.z << ")" << endl;
}` },
{ level: 'intermediate', group: 'Geometry and 3D', id: 'aabb-overlap', title: 'Do two boxes overlap?',
  concept: 'Two axis-aligned boxes overlap only if their ranges overlap on x, on y and on z. One axis that does not overlap is enough to separate them. Games use this as a cheap first collision test.',
  time: 'O(1)', space: 'O(1)',
  code: String.raw`#include <iostream>
using namespace std;

struct Vec3 { double x, y, z; };
struct Box { Vec3 min, max; };

bool overlap(const Box& a, const Box& b) {
    if (a.max.x < b.min.x || b.max.x < a.min.x) return false;
    if (a.max.y < b.min.y || b.max.y < a.min.y) return false;
    if (a.max.z < b.min.z || b.max.z < a.min.z) return false;
    return true;
}

int main() {
    Box player = {{0, 0, 0}, {2, 3, 2}};
    Box crate = {{1, 0, 1}, {4, 2, 4}};
    cout << (overlap(player, crate) ? "collide" : "clear") << endl;
    crate = {{3, 0, 0}, {5, 2, 2}};
    cout << (overlap(player, crate) ? "collide" : "clear") << endl;
}` },
{ level: 'intermediate', group: 'Geometry and 3D', id: 'bresenham', title: 'Draw a line on a grid (Bresenham)',
  concept: 'To draw a line with whole cells, step along x and keep an <b>err</b> value that says when the true line has drifted half a cell, then step y too. Only integer adds, no division.',
  time: 'O(length)', space: 'O(1)',
  code: String.raw`#include <iostream>
#include <vector>
#include <cstdlib>
using namespace std;

int main() {
    vector<vector<int>> grid(6, vector<int>(9, 0));
    int x0 = 0, y0 = 0, x1 = 8, y1 = 5;
    int dx = abs(x1 - x0), dy = -abs(y1 - y0);
    int sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    int err = dx + dy;
    int col = x0, row = y0;
    while (true) {
        grid[row][col] = 2;
        if (col == x1 && row == y1) break;
        int e2 = 2 * err;
        if (e2 >= dy) { err += dy; col += sx; }
        if (e2 <= dx) { err += dx; row += sy; }
    }
    for (auto& r : grid) {
        for (int v : r) cout << (v ? '#' : '.');
        cout << endl;
    }
}` },
{ level: 'advanced', group: 'Geometry and 3D', id: 'convex-hull', title: 'Convex hull (monotone chain)',
  concept: 'Sort the points, then build the lower and upper halves of the hull. When the last two hull points and the new point turn the wrong way (<b>cross</b> ≤ 0), pop the middle one. Like stretching a rubber band around nails.',
  time: 'O(n log n)', space: 'O(n)',
  code: String.raw`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

struct P {
    int x, y;
    bool operator<(const P& o) const { return x < o.x || (x == o.x && y < o.y); }
};

int cross(P o, P a, P b) {
    return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

int main() {
    vector<P> pts = {{0, 3}, {1, 1}, {2, 2}, {4, 4}, {0, 0}, {1, 2}, {3, 1}, {3, 3}};
    sort(pts.begin(), pts.end());
    vector<P> hull;
    // lower half
    for (int i = 0; i < pts.size(); i++) {
        while (hull.size() >= 2 && cross(hull[hull.size() - 2], hull.back(), pts[i]) <= 0)
            hull.pop_back();
        hull.push_back(pts[i]);
    }
    // upper half
    int lower = hull.size();
    for (int i = pts.size() - 2; i >= 0; i--) {
        while (hull.size() > lower && cross(hull[hull.size() - 2], hull.back(), pts[i]) <= 0)
            hull.pop_back();
        hull.push_back(pts[i]);
    }
    hull.pop_back(); // the first point was added twice
    cout << "Hull has " << hull.size() << " points:" << endl;
    for (P p : hull) cout << "(" << p.x << ", " << p.y << ")" << endl;
}` },
{ level: 'hard', group: 'Geometry and 3D', id: 'a-star', title: 'A* path finding',
  concept: 'A* always expands the cell with the smallest <b>f = cost + heuristic</b>, where the heuristic is the Manhattan distance to the goal. It reaches the goal while exploring fewer cells than BFS. Walls are 1, explored cells 3, the final path 2.',
  time: 'O(E log V)', space: 'O(V)',
  code: String.raw`#include <iostream>
#include <vector>
#include <queue>
#include <cstdlib>
using namespace std;

int heuristic(int r, int c, int gr, int gc) {
    return abs(r - gr) + abs(c - gc);
}

int main() {
    vector<vector<int>> grid = {
        {0, 0, 0, 0, 0, 0},
        {0, 1, 1, 1, 1, 0},
        {0, 0, 0, 0, 1, 0},
        {1, 1, 1, 0, 1, 0},
        {0, 0, 0, 0, 1, 0},
        {0, 1, 1, 0, 0, 0}
    };
    int rows = 6, cols = 6;
    int sr = 0, sc = 0, gr = 4, gc = 0;
    vector<vector<int>> cost(rows, vector<int>(cols, 1000));
    vector<int> parent(rows * cols, -1);
    // (f, cell id), smallest f first
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> open;
    cost[sr][sc] = 0;
    open.push({heuristic(sr, sc, gr, gc), sr * cols + sc});
    int dr[] = {1, -1, 0, 0};
    int dc[] = {0, 0, 1, -1};
    while (!open.empty()) {
        int cell = open.top().second;
        open.pop();
        int r = cell / cols, c = cell % cols;
        if (r == gr && c == gc) break;
        grid[r][c] = 3;
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || grid[nr][nc] == 1) continue;
            if (cost[r][c] + 1 < cost[nr][nc]) {
                cost[nr][nc] = cost[r][c] + 1;
                parent[nr * cols + nc] = cell;
                open.push({cost[nr][nc] + heuristic(nr, nc, gr, gc), nr * cols + nc});
            }
        }
    }
    for (int cell = gr * cols + gc; cell != -1; cell = parent[cell]) {
        grid[cell / cols][cell % cols] = 2;
    }
    cout << "Path length: " << cost[gr][gc] << endl;
}` },
{ level: 'advanced', group: 'Geometry and 3D', id: 'spatial-hash', title: 'Spatial hash: find nearby points',
  concept: 'Split space into square cells of size <b>cellSize</b> and put each point in a bucket keyed by its cell. To find points near the <b>query</b>, check only its cell and the 8 around it instead of every point.',
  time: 'O(1) average per query', space: 'O(n)',
  code: String.raw`#include <iostream>
#include <vector>
#include <unordered_map>
#include <cmath>
using namespace std;

struct P { double x, y; };

int main() {
    vector<P> pts = {{1, 1}, {2, 3.5}, {3.5, 2}, {6, 5}, {7, 7}, {8, 6}, {2, 8}, {5, 1}};
    double cellSize = 3;
    unordered_map<int, vector<int>> buckets;
    for (int i = 0; i < pts.size(); i++) {
        int cx = (int)(pts[i].x / cellSize), cy = (int)(pts[i].y / cellSize);
        buckets[cx * 100 + cy].push_back(i);
    }
    P query = {2.5, 2.5};
    double radius = 1.8;
    int qx = (int)(query.x / cellSize), qy = (int)(query.y / cellSize);
    for (int dx = -1; dx <= 1; dx++) {
        for (int dy = -1; dy <= 1; dy++) {
            int key = (qx + dx) * 100 + (qy + dy);
            if (!buckets.count(key)) continue;
            for (int j : buckets[key]) {
                double d = hypot(pts[j].x - query.x, pts[j].y - query.y);
                if (d <= radius) cout << "near: point " << j << endl;
            }
        }
    }
}` },
{ level: 'advanced', group: 'Geometry and 3D', id: 'quadtree', title: 'Quadtree',
  concept: 'A quadtree cell holds a few points. When it gets too full it splits into four smaller squares and hands its points down. Dense areas end up with small cells, empty areas with big ones.',
  time: 'O(log n) per insert on average', space: 'O(n)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

struct P { double x, y; };

struct QNode {
    double x, y, half;          // center and half the side
    vector<P> pts;
    QNode* child[4];
    QNode(double cx, double cy, double h) : x(cx), y(cy), half(h) {}
};

const int CAP = 1;

void insert(QNode* node, P p, int depth) {
    if (node->child[0] == nullptr) {
        if (node->pts.size() < CAP || depth == 4) {
            node->pts.push_back(p);
            return;
        }
        double h = node->half / 2;
        node->child[0] = new QNode(node->x - h, node->y - h, h);
        node->child[1] = new QNode(node->x + h, node->y - h, h);
        node->child[2] = new QNode(node->x - h, node->y + h, h);
        node->child[3] = new QNode(node->x + h, node->y + h, h);
        vector<P> old = node->pts;
        node->pts.clear();
        for (P q : old) insert(node, q, depth);
    }
    int i = (p.x > node->x ? 1 : 0) + (p.y > node->y ? 2 : 0);
    insert(node->child[i], p, depth + 1);
}

int main() {
    QNode* root = new QNode(4, 4, 4);
    vector<P> pts = {{1, 1}, {6, 6}, {2, 3}, {7, 2}, {1.5, 1.5}};
    for (P p : pts) insert(root, p, 0);
    cout << "Root split into 4: " << (root->child[0] != nullptr) << endl;
}` },
{ level: 'advanced', group: 'Geometry and 3D', id: 'ray-aabb', title: 'Ray hits a box (slab test)',
  concept: 'On each axis the box is a slab between two planes. Work out where the ray enters and leaves each slab; the ray hits the box if the latest entry <b>tmin</b> comes before the earliest exit <b>tmax</b>.',
  time: 'O(1)', space: 'O(1)',
  code: String.raw`#include <iostream>
#include <algorithm>
using namespace std;

struct Vec3 { double x, y, z; };

void slab(double o, double d, double lo, double hi, double& tmin, double& tmax) {
    double t1 = (lo - o) / d, t2 = (hi - o) / d;
    if (t1 > t2) swap(t1, t2);
    tmin = max(tmin, t1);
    tmax = min(tmax, t2);
}

int main() {
    Vec3 origin = {-2, 1, 1};
    Vec3 dir = {1, 0.2, 0.1};
    Vec3 boxMin = {0, 0, 0}, boxMax = {3, 2, 2};
    double tmin = -1e9, tmax = 1e9;
    slab(origin.x, dir.x, boxMin.x, boxMax.x, tmin, tmax);
    slab(origin.y, dir.y, boxMin.y, boxMax.y, tmin, tmax);
    slab(origin.z, dir.z, boxMin.z, boxMax.z, tmin, tmax);
    if (tmin <= tmax && tmax >= 0) {
        double t = tmin;
        Vec3 hit = {origin.x + dir.x * t, origin.y + dir.y * t, origin.z + dir.z * t};
        cout << "hit at t = " << t << endl;
        cout << "point (" << hit.x << ", " << hit.y << ", " << hit.z << ")" << endl;
    } else {
        cout << "miss" << endl;
    }
}` },
{ level: 'hard', group: 'Geometry and 3D', id: 'octree', title: 'Octree',
  concept: 'An octree is the 3D quadtree: a full cube splits into 8 child cubes, picked by 3 yes/no questions (x, y and z bigger than the center?). It speeds up collision checks and ray casting in 3D scenes.',
  time: 'O(log n) per insert on average', space: 'O(n)',
  code: String.raw`#include <iostream>
#include <vector>
using namespace std;

struct Vec3 { double x, y, z; };

struct Octree {
    double cx, cy, cz, half;    // center and half the side
    vector<Vec3> pts;
    Octree* child[8];
    Octree(double x, double y, double z, double h) : cx(x), cy(y), cz(z), half(h) {}
};

const int CAP = 2;

void insert(Octree* node, Vec3 p, int depth) {
    if (node->child[0] == nullptr) {
        if (node->pts.size() < CAP || depth == 3) {
            node->pts.push_back(p);
            return;
        }
        double h = node->half / 2;
        for (int i = 0; i < 8; i++) {
            node->child[i] = new Octree(node->cx + (i & 1 ? h : -h),
                                        node->cy + (i & 2 ? h : -h),
                                        node->cz + (i & 4 ? h : -h), h);
        }
        vector<Vec3> old = node->pts;
        node->pts.clear();
        for (Vec3 q : old) insert(node, q, depth);
    }
    int i = (p.x > node->cx ? 1 : 0) | (p.y > node->cy ? 2 : 0) | (p.z > node->cz ? 4 : 0);
    insert(node->child[i], p, depth + 1);
}

int main() {
    Octree* root = new Octree(4, 4, 4, 4);
    vector<Vec3> pts = {{1, 1, 1}, {7, 7, 7}, {2, 1, 2}, {6, 2, 1}, {1, 6, 6}};
    for (Vec3 p : pts) insert(root, p, 0);
    int used = 0;
    for (int i = 0; i < 8; i++)
        if (root->child[i] && !root->child[i]->pts.empty()) used++;
    cout << "Children holding points: " << used << endl;
}` },
{ level: 'hard', group: 'Geometry and 3D', id: 'kd-tree', title: 'k-d tree: nearest neighbour',
  concept: 'A k-d tree splits points by x, then y, then x again, at the median (dashed lines). To find the point nearest the <b>q</b>uery, go down the side q is on, then only check the other side if it could hold something closer than <b>best</b>.',
  time: 'O(log n) average per query', space: 'O(n)',
  code: String.raw`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

struct P { double x, y; };

struct KD {
    P p;
    int axis;                   // 0: split by x, 1: split by y
    KD* left = nullptr;
    KD* right = nullptr;
    KD(P q, int a) : p(q), axis(a) {}
};

KD* build(vector<P> pts, int depth) {
    if (pts.empty()) return nullptr;
    int axis = depth % 2;
    sort(pts.begin(), pts.end(), [axis](const P& a, const P& b) {
        return axis == 0 ? a.x < b.x : a.y < b.y;
    });
    int mid = pts.size() / 2;
    KD* node = new KD(pts[mid], axis);
    vector<P> lo(pts.begin(), pts.begin() + mid);
    vector<P> hi(pts.begin() + mid + 1, pts.end());
    node->left = build(lo, depth + 1);
    node->right = build(hi, depth + 1);
    return node;
}

double dist2(P a, P b) { return (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y); }

void nearest(KD* node, P q, KD*& best) {
    if (node == nullptr) return;
    if (best == nullptr || dist2(node->p, q) < dist2(best->p, q)) best = node;
    double diff = node->axis == 0 ? q.x - node->p.x : q.y - node->p.y;
    KD* nearSide = diff < 0 ? node->left : node->right;
    KD* farSide = diff < 0 ? node->right : node->left;
    nearest(nearSide, q, best);
    if (diff * diff < dist2(best->p, q)) nearest(farSide, q, best);
}

int main() {
    vector<P> pts = {{2, 3}, {5, 4}, {9, 6}, {4, 7}, {8, 1}, {7, 2}};
    KD* root = build(pts, 0);
    P q = {8.5, 3};
    KD* best = nullptr;
    nearest(root, q, best);
    cout << "Nearest to (8.5, 3): (" << best->p.x << ", " << best->p.y << ")" << endl;
}` },
{ level: 'hard', group: 'Geometry and 3D', id: 'ray-triangle', title: 'Ray hits a triangle (Möller–Trumbore)',
  concept: 'Graphics and physics engines test rays against triangles millions of times. This method solves for the hit distance <b>t</b> and the position inside the triangle (u, v) with a few cross and dot products; u, v ≥ 0 and u + v ≤ 1 means a hit.',
  time: 'O(1)', space: 'O(1)',
  code: String.raw`#include <iostream>
#include <cmath>
using namespace std;

struct Vec3 { double x, y, z; };

Vec3 sub(Vec3 a, Vec3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
double dot(Vec3 a, Vec3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
Vec3 cross(Vec3 a, Vec3 b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }

int main() {
    Vec3 v0 = {0, 0, 0}, v1 = {2, 0, 0}, v2 = {0, 2, 0};
    Vec3 orig = {0.5, 0.5, -2};
    Vec3 dir = {0, 0, 1};

    Vec3 e1 = sub(v1, v0), e2 = sub(v2, v0);
    Vec3 h = cross(dir, e2);
    double a = dot(e1, h);
    if (fabs(a) < 1e-9) { cout << "parallel, no hit" << endl; return 0; }
    double f = 1 / a;
    Vec3 s = sub(orig, v0);
    double u = f * dot(s, h);
    Vec3 q = cross(s, e1);
    double v = f * dot(dir, q);
    if (u < 0 || v < 0 || u + v > 1) { cout << "miss" << endl; return 0; }
    double t = f * dot(e2, q);
    Vec3 hit = {orig.x + dir.x * t, orig.y + dir.y * t, orig.z + dir.z * t};
    cout << "hit at t = " << t << ", u = " << u << ", v = " << v << endl;
    cout << "point (" << hit.x << ", " << hit.y << ", " << hit.z << ")" << endl;
}` }
);
