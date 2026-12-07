let databaseQueue: Promise<void> = Promise.resolve();

// Execute database operations sequentially
export function executeDatabaseOperation<T>(
    operation: () => Promise<T>
): Promise<T> {
    const result = databaseQueue.then(() => operation());

    // Keep the queue running even if an operation fails
    databaseQueue = result.then(
        () => undefined,
        () => undefined
    );

    return result;
}