export const DEFAULT_EXAMPLE_ID = 'taskflow-product';

export const JSON_EXAMPLES = [
  {
    id: 'taskflow-product',
    name: 'Product Release Config (Default)',
    description: 'Nested object configuration and feature array changes.',
    original: JSON.stringify(
      {
        product: {
          id: 'PROD-1001',
          name: 'TaskFlow Pro',
          version: '1.2.0',
          price: 49.99,
          currency: 'USD',
          features: ['Tasks', 'Projects', 'Reports'],
          settings: {
            theme: 'light',
            notifications: true,
            autoSave: true,
          },
        },
      },
      null,
      2
    ),
    modified: JSON.stringify(
      {
        product: {
          id: 'PROD-1001',
          name: 'TaskFlow Pro',
          version: '1.3.0',
          price: 59.99,
          currency: 'USD',
          features: ['Tasks', 'AI Assistant', 'Reports', 'Analytics'],
          settings: {
            theme: 'dark',
            notifications: true,
            autoSave: false,
          },
        },
      },
      null,
      2
    ),
  },
  {
    id: 'api-contract-types',
    name: 'API Payload (Types & Null vs Missing)',
    description: 'Demonstrates null vs removed properties, type changes, and special keys.',
    original: JSON.stringify(
      {
        endpoint: '/v1/workspaces',
        active: true,
        retryLimit: 3,
        deprecatedNote: null,
        headers: {
          'content-type': 'application/json',
          'x-trace.mode': 'compact',
        },
        tags: ['core', 'public', 'legacy'],
      },
      null,
      2
    ),
    modified: JSON.stringify(
      {
        active: 'true',
        endpoint: '/v1/workspaces',
        retryLimit: 5,
        timeoutMs: 2500,
        headers: {
          'x-trace.mode': 'verbose',
          'content-type': 'application/json',
        },
        tags: ['core', 'public'],
      },
      null,
      2
    ),
  },
  {
    id: 'identical-reordered',
    name: 'Structurally Equal (Key Order & Formatting)',
    description: 'Same semantic JSON with reordered object keys.',
    original: JSON.stringify(
      {
        service: 'billing-worker',
        region: 'ap-south-1',
        replicas: 2,
        limits: {
          cpuMillis: 500,
          memoryMb: 256,
        },
      },
      null,
      2
    ),
    modified:
      '{\n  "limits": {\n    "memoryMb": 256,\n    "cpuMillis": 500\n  },\n  "replicas": 2,\n  "service": "billing-worker",\n  "region": "ap-south-1"\n}',
  },
];

export function getExampleById(id) {
  return JSON_EXAMPLES.find((item) => item.id === id) || JSON_EXAMPLES[0];
}
