import type { Worker } from 'node:worker_threads';

/**
 * Shape of every reply posted back by the workers
 */
export interface WorkerReply {
  order_id: string;
  success: boolean;
  error: Error;
}

/**
 * Sends `inputs` to a worker and resolves with its reply for `order_id`.
 *
 * The workers are shared, so replies for other orders may arrive first:
 * keep listening until ours does.
 */
export function requestWorker<T extends WorkerReply>(
  worker: Worker,
  order_id: string,
  inputs: unknown
): Promise<T> {
  return new Promise((resolve, reject) => {
    const onMessage = (result: T) => {
      if (result.order_id !== order_id) {
        return;
      }

      worker.off('message', onMessage);

      if (result.success) {
        resolve(result);
      } else {
        reject(result.error);
      }
    };

    worker.on('message', onMessage);
    worker.postMessage(inputs);
  });
}
