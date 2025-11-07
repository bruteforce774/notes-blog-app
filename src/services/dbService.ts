// Database service - backend handles database, frontend uses API

export async function initializeDatabase(): Promise<void> {
  // Database is managed by backend
  console.log('Database managed by backend server');
}

export function getDatabase(): never {
  throw new Error('Direct database access not available. Use API methods instead.');
}

export function closeDatabase(): void {
  // Database is managed by backend
  console.log('Database managed by backend server');
}

export async function healthCheck(): Promise<boolean> {
  try {
    const response = await fetch('http://localhost:3001/api/health');
    return response.ok;
  } catch {
    return false;
  }
}
