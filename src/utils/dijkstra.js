export function calculateDijkstra(graph, startNode, endNode) {
  if (!graph[startNode] || !graph[endNode]) {
    return { path: [], totalDistance: 0, estimatedMinutes: 0 };
  }
  if (startNode === endNode) {
    return { path: [startNode], totalDistance: 0, estimatedMinutes: 0 };
  }

  const distances = {};
  const previous = {};
  let unvisited = Object.keys(graph);

  for (const node of unvisited) {
    distances[node] = Infinity;
    previous[node] = null;
  }
  distances[startNode] = 0;

  while (unvisited.length > 0) {
    let currentNode = null;
    for (const node of unvisited) {
      if (currentNode === null || distances[node] < distances[currentNode]) {
        currentNode = node;
      }
    }

    if (distances[currentNode] === Infinity || currentNode === endNode) break;

    unvisited = unvisited.filter((node) => node !== currentNode);

    for (const neighbor in graph[currentNode]) {
      const candidate = distances[currentNode] + graph[currentNode][neighbor];
      if (candidate < distances[neighbor]) {
        distances[neighbor] = candidate;
        previous[neighbor] = currentNode;
      }
    }
  }

  if (distances[endNode] === Infinity) {
    return { path: [], totalDistance: 0, estimatedMinutes: 0 };
  }

  const path = [];
  let current = endNode;
  while (current !== null) {
    path.unshift(current);
    current = previous[current];
  }

  const totalDistance = distances[endNode];
  const estimatedMinutes = Math.max(1, Math.round(totalDistance / 80));

  return { path, totalDistance, estimatedMinutes };
}
